
const {
    createBloodPressure,
    getBloodPressureReadings,
    getBloodPressureById,
    updateBloodPressure,
    deleteBloodPressure
} = require("../services/bloodPressure.service");

async function addBloodPressure(req, res) {
    try {
        const reading = await createBloodPressure(req.user.id, req.body);

        return res.status(201).json({
            success: true,
            message: "Blood pressure reading added successfully.",
            data: { reading }
        });
    } catch (error) {
        console.error("Add BP error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to add blood pressure reading."
        });
    }
}

async function listBloodPressure(req, res) {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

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

        const result = await getBloodPressureReadings(
            req.user.id,
            page,
            limit
        );

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error("List BP error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve blood pressure readings."
        });
    }
}

async function getSingleBloodPressure(req, res) {
    try {
        const reading = await getBloodPressureById(
            req.user.id,
            req.params.id
        );

        return res.status(200).json({
            success: true,
            data: { reading }
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to retrieve blood pressure reading."
        });
    }
}

async function editBloodPressure(req, res) {
    try {
        const reading = await updateBloodPressure(
            req.user.id,
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Blood pressure reading updated successfully.",
            data: { reading }
        });
    } catch (error) {
        console.error("Update BP error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to update blood pressure reading."
        });
    }
}

async function removeBloodPressure(req, res) {
    try {
        await deleteBloodPressure(req.user.id, req.params.id);

        return res.status(200).json({
            success: true,
            message: "Blood pressure reading deleted successfully."
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Unable to delete blood pressure reading."
        });
    }
}

module.exports = {
    addBloodPressure,
    listBloodPressure,
    getSingleBloodPressure,
    editBloodPressure,
    removeBloodPressure
};
