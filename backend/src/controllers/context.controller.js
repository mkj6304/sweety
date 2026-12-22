
const {
    saveDailyContext,
    getDailyContext,
    getContextHistory
} = require("../services/context.service");

async function saveContext(req, res) {
    try {
        const context = await saveDailyContext(
            req.user.id,
            req.params.date,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Daily context saved successfully.",
            data: { context }
        });
    } catch (error) {
        console.error("Save context error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to save daily context."
        });
    }
}

async function readContext(req, res) {
    try {
        const context = await getDailyContext(
            req.user.id,
            req.params.date
        );

        return res.status(200).json({
            success: true,
            data: { context }
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to retrieve daily context."
        });
    }
}

async function readContextHistory(req, res) {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Start date and end date are required."
            });
        }

        const contexts = await getContextHistory(
            req.user.id,
            startDate,
            endDate
        );

        return res.status(200).json({
            success: true,
            data: { contexts }
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to retrieve context history."
        });
    }
}

module.exports = {
    saveContext,
    readContext,
    readContextHistory
};
