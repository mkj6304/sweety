const reportService = require("../services/report.service");

async function getReport(req, res) {
    try {
        const { type, date } = req.query;

        if (!type || !date) {
            return res.status(400).json({
                success: false,
                message: "Please provide report type and date."
            });
        }

        const report = await reportService.getGlucoseReport(
            req.user.id,
            type,
            date
        );

        return res.status(200).json({
            success: true,
            data: { report }
        });

    } catch (error) {
        console.error("Report API error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to generate glucose report."
        });
    }
}

module.exports = { getReport };