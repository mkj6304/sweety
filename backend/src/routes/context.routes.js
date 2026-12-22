
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const validate = require("../middleware/validate");

const {
    dailyContextSchema
} = require("../validators/context.validator");

const {
    saveContext,
    readContext,
    readContextHistory
} = require("../controllers/context.controller");

router.use(authenticate);

router.put("/:date", validate(dailyContextSchema), saveContext);

router.get("/:date", readContext);

router.get("/", readContextHistory);

module.exports = router;
