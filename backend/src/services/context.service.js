
const pool = require("../config/db");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsed = new Date(`${date}T00:00:00.000Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
}

async function validateContextDate(date) {
    if (!isValidDate(date)) {
        throw createError("Please provide a valid date.", 400);
    }

    const result = await pool.query(
        `SELECT $1::date <= CURRENT_DATE AS is_valid`,
        [date]
    );

    if (!result.rows[0].is_valid) {
        throw createError("Date cannot be in the future.", 400);
    }
}

async function saveDailyContext(userId, date, data) {
    await validateContextDate(date);

    const result = await pool.query(
        `INSERT INTO daily_context (
            user_id,
            context_date,
            sleep_hours,
            sleep_quality,
            stress_level,
            felt_unwell,
            water_glasses
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)

        ON CONFLICT (user_id, context_date)
        DO UPDATE SET
            sleep_hours = EXCLUDED.sleep_hours,
            sleep_quality = EXCLUDED.sleep_quality,
            stress_level = EXCLUDED.stress_level,
            felt_unwell = EXCLUDED.felt_unwell,
            water_glasses = EXCLUDED.water_glasses,
            updated_at = NOW()

        RETURNING *`,
        [
            userId,
            date,
            data.sleep_hours ?? null,
            data.sleep_quality ?? null,
            data.stress_level ?? null,
            data.felt_unwell ?? false,
            data.water_glasses ?? null
        ]
    );

    return result.rows[0];
}

async function getDailyContext(userId, date) {
    await validateContextDate(date);

    const result = await pool.query(
        `SELECT *
         FROM daily_context
         WHERE user_id = $1 AND context_date = $2`,
        [userId, date]
    );

    return result.rows[0] || null;
}

async function getContextHistory(userId, startDate, endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate) ||
        startDate > endDate) {
        throw createError("Invalid date range.", 400);
    }

    const result = await pool.query(
        `SELECT *
         FROM daily_context
         WHERE user_id = $1
           AND context_date BETWEEN $2 AND $3
         ORDER BY context_date DESC`,
        [userId, startDate, endDate]
    );

    return result.rows;
}

module.exports = {
    saveDailyContext,
    getDailyContext,
    getContextHistory
};
