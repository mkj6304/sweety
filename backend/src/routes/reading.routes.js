
const express = require("express");

const router = express.Router();

const authenticate = require("../middleware/auth");
const validate = require("../middleware/validate");

const {
    readingSchema
} = require("../validators/reading.validator");

const {
    addReading,
    listReadings,
    getSingleReading,
    editReading,
    removeReading
} = require("../controllers/reading.controller");

// All reading routes require authentication.
router.use(authenticate);

// POST /api/readings
router.post(
    "/",
    validate(readingSchema),
    addReading
);

// GET /api/readings
router.get(
    "/",
    listReadings
);

// GET /api/readings/:id
router.get(
    "/:id",
    getSingleReading
);

// PUT /api/readings/:id
router.put(
    "/:id",
    validate(readingSchema),
    editReading
);

// DELETE /api/readings/:id
router.delete(
    "/:id",
    removeReading
);

module.exports = router;
