
const pool = require("../config/db");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function validateMeasurementDate(measuredAt) {
    const result = await pool.query(
        `SELECT $1::timestamptz <= NOW() AS is_valid`,
        [measuredAt]
    );

    if (!result.rows[0].is_valid) {
        throw createError(
            "Measurement date and time cannot be in the future.",
            400
        );
    }
}

async function createBloodPressure(userId, data) {
    await validateMeasurementDate(data.measured_at);

    const result = await pool.query(
        `INSERT INTO blood_pressure_readings (
            user_id,
            systolic,
            diastolic,
            pulse_rate,
            measured_at,
            measurement_setting,
            notes
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            userId,
            data.systolic,
            data.diastolic,
            data.pulse_rate ?? null,
            data.measured_at,
            data.measurement_setting,
            data.notes ?? null
        ]
    );

    return result.rows[0];
}

async function getBloodPressureReadings(userId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;

    const result = await pool.query(
        `SELECT *
         FROM blood_pressure_readings
         WHERE user_id = $1
         ORDER BY measured_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
    );

    const countResult = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM blood_pressure_readings
         WHERE user_id = $1`,
        [userId]
    );

    const total = countResult.rows[0].total;

    return {
        readings: result.rows,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
}

async function getBloodPressureById(userId, readingId) {
    const result = await pool.query(
        `SELECT *
         FROM blood_pressure_readings
         WHERE id = $1 AND user_id = $2`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Blood pressure reading not found.", 404);
    }

    return result.rows[0];
}

async function updateBloodPressure(userId, readingId, data) {
    await validateMeasurementDate(data.measured_at);

    const result = await pool.query(
        `UPDATE blood_pressure_readings
         SET
            systolic = $1,
            diastolic = $2,
            pulse_rate = $3,
            measured_at = $4,
            measurement_setting = $5,
            notes = $6,
            updated_at = NOW()
         WHERE id = $7 AND user_id = $8
         RETURNING *`,
        [
            data.systolic,
            data.diastolic,
            data.pulse_rate ?? null,
            data.measured_at,
            data.measurement_setting,
            data.notes ?? null,
            readingId,
            userId
        ]
    );

    if (result.rows.length === 0) {
        throw createError("Blood pressure reading not found.", 404);
    }

    return result.rows[0];
}

async function deleteBloodPressure(userId, readingId) {
    const result = await pool.query(
        `DELETE FROM blood_pressure_readings
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [readingId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Blood pressure reading not found.", 404);
    }

    return result.rows[0];
}

module.exports = {
    createBloodPressure,
    getBloodPressureReadings,
    getBloodPressureById,
    updateBloodPressure,
    deleteBloodPressure
};
