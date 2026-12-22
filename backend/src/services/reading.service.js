
const pool = require("../config/db");

const SLOT_LABELS = {
    MORNING: "Morning",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner"
};

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

// Check whether a date is a real calendar date.
function isValidDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

// Reject invalid or future dates.
async function validateReadingDate(readingDate) {
    if (!isValidDate(readingDate)) {
        throw createError("Please enter a valid date.", 400);
    }

    const result = await pool.query(
        "SELECT $1::date > CURRENT_DATE AS is_future",
        [readingDate]
    );

    if (result.rows[0].is_future) {
        throw createError("Date cannot be in the future.", 400);
    }
}

// Create a reading.
async function createReading(userId, data) {
    const {
        reading_date,
        reading_time,
        time_slot,
        glucose_value
    } = data;

    await validateReadingDate(reading_date);

    // Check the daily limit first.
    const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2`,
        [userId, reading_date]
    );

    if (countResult.rows[0].total >= 4) {
        throw createError(
            "You can add only 4 readings per day.",
            400
        );
    }

    // Check whether this slot already exists.
    const duplicateResult = await pool.query(
        `SELECT id
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         AND time_slot = $3`,
        [userId, reading_date, time_slot]
    );

    if (duplicateResult.rows.length > 0) {
        throw createError(
            `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
            409
        );
    }

    try {
        const result = await pool.query(
            `INSERT INTO readings (
                user_id,
                reading_date,
                reading_time,
                time_slot,
                glucose_value
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                userId,
                reading_date,
                reading_time,
                time_slot,
                glucose_value
            ]
        );

        return result.rows[0];

    } catch (error) {
        // Database unique constraint is the final protection
        // against simultaneous duplicate requests.
        if (error.code === "23505") {
            throw createError(
                `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
                409
            );
        }

        throw error;
    }
}

// Get paginated readings belonging to one user.

async function getReadings(userId, page = 1, limit = 10, filters = {}) {
    const offset = (page - 1) * limit;

    const conditions = ["user_id = $1"];
    const values = [userId];

    if (filters.date) {
        values.push(filters.date);
        conditions.push(`reading_date = $${values.length}::date`);
    } else {
        if (filters.startDate) {
            values.push(filters.startDate);
            conditions.push(`reading_date >= $${values.length}::date`);
        }

        if (filters.endDate) {
            values.push(filters.endDate);
            conditions.push(`reading_date <= $${values.length}::date`);
        }
    }

    const whereClause = conditions.join(" AND ");

    const result = await pool.query(
        `SELECT *
         FROM readings
         WHERE ${whereClause}
         ORDER BY reading_date DESC, reading_time DESC
         LIMIT $${values.length + 1}
         OFFSET $${values.length + 2}`,
        [...values, limit, offset]
    );

    const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM readings
         WHERE ${whereClause}`,
        values
    );

    return {
        readings: result.rows,
        pagination: {
            page,
            limit,
            total: countResult.rows[0].total,
            totalPages: Math.ceil(countResult.rows[0].total / limit)
        }
    };
}


// Get one reading belonging to one user.
async function getReadingById(userId, readingId) {
    const result = await pool.query(
        `SELECT *
         FROM readings
         WHERE id = $1 AND user_id = $2`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Reading not found.", 404);
    }

    return result.rows[0];
}

// Update an existing reading.
async function updateReading(userId, readingId, data) {
    const {
        reading_date,
        reading_time,
        time_slot,
        glucose_value
    } = data;

    await validateReadingDate(reading_date);

    // Confirm ownership before attempting an update.
    await getReadingById(userId, readingId);

    // Count other readings on the target date.
    const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         AND id <> $3`,
        [userId, reading_date, readingId]
    );

    if (countResult.rows[0].total >= 4) {
        throw createError(
            "You can add only 4 readings per day.",
            400
        );
    }

    // Check for another reading occupying the target slot.
    const duplicateResult = await pool.query(
        `SELECT id
         FROM readings
         WHERE user_id = $1
         AND reading_date = $2
         AND time_slot = $3
         AND id <> $4`,
        [userId, reading_date, time_slot, readingId]
    );

    if (duplicateResult.rows.length > 0) {
        throw createError(
            `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
            409
        );
    }

    try {
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 reading_time = $2,
                 time_slot = $3,
                 glucose_value = $4,
                 updated_at = NOW()
             WHERE id = $5 AND user_id = $6
             RETURNING *`,
            [
                reading_date,
                reading_time,
                time_slot,
                glucose_value,
                readingId,
                userId
            ]
        );

        if (result.rows.length === 0) {
            throw createError("Reading not found.", 404);
        }

        return result.rows[0];

    } catch (error) {
        if (error.code === "23505") {
            throw createError(
                `You already have a ${SLOT_LABELS[time_slot]} reading for this date.`,
                409
            );
        }

        throw error;
    }
}

// Delete a reading.
async function deleteReading(userId, readingId) {
    const result = await pool.query(
        `DELETE FROM readings
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Reading not found.", 404);
    }

    return result.rows[0];
}

module.exports = {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
};
