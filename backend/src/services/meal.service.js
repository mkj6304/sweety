const pool = require("../config/db");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function validateMealTime(mealTime) {
    const result = await pool.query(
        `SELECT $1::timestamptz <= NOW() AS is_valid`,
        [mealTime]
    );

    if (!result.rows[0].is_valid) {
        throw createError("Meal time cannot be in the future.", 400);
    }
}

async function createMeal(userId, data) {
    await validateMealTime(data.meal_time);

    const result = await pool.query(
        `INSERT INTO meal_logs (
            user_id,
            meal_type,
            meal_time,
            meal_description,
            carbohydrate_level,
            estimated_carbs_grams
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            userId,
            data.meal_type,
            data.meal_time,
            data.meal_description ?? null,
            data.carbohydrate_level ?? null,
            data.estimated_carbs_grams ?? null
        ]
    );

    return result.rows[0];
}

async function getMeals(userId, limit = 20, offset = 0) {
    const result = await pool.query(
        `SELECT *
         FROM meal_logs
         WHERE user_id = $1
         ORDER BY meal_time DESC
         LIMIT $2 OFFSET $3`,
        [userId, limit, offset]
    );

    return result.rows;
}

async function getMealById(userId, mealId) {
    const result = await pool.query(
        `SELECT *
         FROM meal_logs
         WHERE id = $1 AND user_id = $2`,
        [mealId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Meal record not found.", 404);
    }

    return result.rows[0];
}

async function updateMeal(userId, mealId, data) {
    await validateMealTime(data.meal_time);

    const result = await pool.query(
        `UPDATE meal_logs
         SET meal_type = $1,
             meal_time = $2,
             meal_description = $3,
             carbohydrate_level = $4,
             estimated_carbs_grams = $5
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [
            data.meal_type,
            data.meal_time,
            data.meal_description ?? null,
            data.carbohydrate_level ?? null,
            data.estimated_carbs_grams ?? null,
            mealId,
            userId
        ]
    );

    if (result.rows.length === 0) {
        throw createError("Meal record not found.", 404);
    }

    return result.rows[0];
}

async function deleteMeal(userId, mealId) {
    const result = await pool.query(
        `DELETE FROM meal_logs
         WHERE id = $1 AND user_id = $2
         RETURNING id`,
        [mealId, userId]
    );

    if (result.rows.length === 0) {
        throw createError("Meal record not found.", 404);
    }

    return result.rows[0];
}

module.exports = {
    createMeal,
    getMeals,
    getMealById,
    updateMeal,
    deleteMeal
};