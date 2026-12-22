const mealService = require("../services/meal.service");

function handleError(res, error) {
    console.error("Meal API error:", error.message);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode ? error.message : "An unexpected error occurred."
    });
}

async function addMeal(req, res) {
    try {
        const meal = await mealService.createMeal(req.user.id, req.body);

        return res.status(201).json({
            success: true,
            message: "Meal logged successfully.",
            data: { meal }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function listMeals(req, res) {
    try {
        const limit = Math.min(
            Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
            100
        );
        const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
        const offset = (page - 1) * limit;

        const meals = await mealService.getMeals(
            req.user.id,
            limit,
            offset
        );

        return res.status(200).json({
            success: true,
            data: { meals, page, limit }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function getSingleMeal(req, res) {
    try {
        const meal = await mealService.getMealById(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data: { meal }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function editMeal(req, res) {
    try {
        const meal = await mealService.updateMeal(
            req.user.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Meal updated successfully.",
            data: { meal }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function removeMeal(req, res) {
    try {
        await mealService.deleteMeal(req.user.id, req.params.id);

        return res.status(200).json({
            success: true,
            message: "Meal deleted successfully."
        });
    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    addMeal,
    listMeals,
    getSingleMeal,
    editMeal,
    removeMeal
};