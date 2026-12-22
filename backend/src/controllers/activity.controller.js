const activityService = require("../services/activity.service");

function handleError(res, error) {
    console.error("Activity API error:", error.message);

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode
            ? error.message
            : "An unexpected error occurred."
    });
}

async function addActivity(req, res) {
    try {
        const activity = await activityService.createActivity(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Activity logged successfully.",
            data: { activity }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function listActivities(req, res) {
    try {
        const limit = Math.min(
            Math.max(Number.parseInt(req.query.limit, 10) || 20, 1),
            100
        );

        const page = Math.max(
            Number.parseInt(req.query.page, 10) || 1,
            1
        );

        const offset = (page - 1) * limit;

        const activities = await activityService.getActivities(
            req.user.id,
            limit,
            offset
        );

        return res.status(200).json({
            success: true,
            data: { activities, page, limit }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function getSingleActivity(req, res) {
    try {
        const activity = await activityService.getActivityById(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data: { activity }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function editActivity(req, res) {
    try {
        const activity = await activityService.updateActivity(
            req.user.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Activity updated successfully.",
            data: { activity }
        });
    } catch (error) {
        return handleError(res, error);
    }
}

async function removeActivity(req, res) {
    try {
        await activityService.deleteActivity(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Activity deleted successfully."
        });
    } catch (error) {
        return handleError(res, error);
    }
}

module.exports = {
    addActivity,
    listActivities,
    getSingleActivity,
    editActivity,
    removeActivity
};