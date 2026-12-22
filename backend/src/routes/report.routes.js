const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const { getReport } = require("../controllers/report.controller");

router.use(authenticate);

router.get("/", getReport);

module.exports = router;