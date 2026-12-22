const analyticsService = require("../services/analytics.service");

async function getAnalytics(req, res) {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide startDate and endDate."
            });
        }

        const analytics = await analyticsService.getHealthAnalytics(
            req.user.id,
            startDate,
            endDate
        );

        return res.status(200).json({
            success: true,
            data: { analytics }
        });
    } catch (error) {
        console.error("Analytics API error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to generate health analytics."
        });
    }
}

module.exports = { getAnalytics };