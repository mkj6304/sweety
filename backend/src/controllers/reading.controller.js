
const {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} = require("../services/reading.service");

// Create a new reading
async function addReading(req, res) {
    try {
        const reading = await createReading(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Reading added successfully.",
            data: { reading }
        });

    } catch (error) {
        console.error("Add reading error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to add reading."
        });
    }
}

// Get all readings with pagination

async function listReadings(req, res) {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const { date, startDate, endDate } = req.query;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters."
            });
        }

        function isValidDate(value) {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                return false;
            }

            const [year, month, day] = value.split("-").map(Number);
            const parsed = new Date(Date.UTC(year, month - 1, day));

            return (
                parsed.getUTCFullYear() === year &&
                parsed.getUTCMonth() === month - 1 &&
                parsed.getUTCDate() === day
            );
        }

        if (
            (date && (startDate || endDate)) ||
            (date && !isValidDate(date)) ||
            (startDate && !isValidDate(startDate)) ||
            (endDate && !isValidDate(endDate)) ||
            (startDate && endDate && startDate > endDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid date filter parameters."
            });
        }

        const result = await getReadings(
            req.user.id,
            page,
            limit,
            { date, startDate, endDate }
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error("List readings error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to retrieve readings."
        });
    }
}


// Get one reading
async function getSingleReading(req, res) {
    try {
        const reading = await getReadingById(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data: { reading }
        });

    } catch (error) {
        console.error("Get reading error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to retrieve reading."
        });
    }
}

// Update a reading
async function editReading(req, res) {
    try {
        const reading = await updateReading(
            req.user.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Reading updated successfully.",
            data: { reading }
        });

    } catch (error) {
        console.error("Update reading error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to update reading."
        });
    }
}

// Delete a reading
async function removeReading(req, res) {
    try {
        await deleteReading(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            message: "Reading deleted successfully."
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to delete reading."
        });
    }
}

module.exports = {
    addReading,
    listReadings,
    getSingleReading,
    editReading,
    removeReading
};
