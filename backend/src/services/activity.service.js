const pool = require("../config/db");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function validateActivityTime(startedAt) {
    const result = await pool.query(
        `SELECT $1::timestamptz <= NOW() AS is_valid`,
        [startedAt]
    );

    if (!result.rows[0].is_valid) {
        throw createError("Activity time cannot be in the future.", 400);
    }
}

async function createActivity(userId, data) {
    await validateActivityTime(data.started_at);

    const result = await pool.query(
        `INSERT INTO activity_logs (
            user_id,
            activity_type,
            started_at,
            duration_minutes,
            intensity
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
            userId,
            data.activity_type,
            data.started_at,
            data.duration_minutes,
            data.intensity ?? null
        ]
    );

    return result.rows[0];
}

async function getActivities(userId, limit = 20, offset = 0) {
    const result = await pool.query(
        `SELECT *
         FROM activity_logs
         WHERE user_id = $1
         ORDER BY started_at DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
    );

    return result.rows;
}

async function getActivityById(userId, activityId) {
    const result = await pool.query(
        `SELECT *
         FROM activity_logs
         WHERE id = $1 AND user_id = $2`,
        [activityId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Activity record not found.", 404);
    }

    return result.rows[0];
}

async function updateActivity(userId, activityId, data) {
    await validateActivityTime(data.started_at);

    const result = await pool.query(
        `UPDATE activity_logs
         SET activity_type = $1,
             started_at = $2,
             duration_minutes = $3,
             intensity = $4
         WHERE id = $5 AND user_id = $6
         RETURNING *`,
        [
            data.activity_type,
            data.started_at,
            data.duration_minutes,
            data.intensity ?? null,
            activityId,
            userId
        ]
    );

    if (result.rows.length === 0) {
        throw createError("Activity record not found.", 404);
    }

    return result.rows[0];
}

async function deleteActivity(userId, activityId) {
    const result = await pool.query(
        `DELETE FROM activity_logs
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [activityId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Activity record not found.", 404);
    }

    return result.rows[0];
}

module.exports = {
    createActivity,
    getActivities,
    getActivityById,
    updateActivity,
    deleteActivity
};