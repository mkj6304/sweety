
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const validate = require("../middleware/validate");

const {
    bloodPressureSchema
} = require("../validators/bloodPressure.validator");

const {
    addBloodPressure,
    listBloodPressure,
    getSingleBloodPressure,
    editBloodPressure,
    removeBloodPressure
} = require("../controllers/bloodPressure.controller");

router.use(authenticate);

router.post("/", validate(bloodPressureSchema), addBloodPressure);

router.get("/", listBloodPressure);

router.get("/:id", getSingleBloodPressure);

router.put("/:id", validate(bloodPressureSchema), editBloodPressure);

router.delete("/:id", removeBloodPressure);

module.exports = router;
