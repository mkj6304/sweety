const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const { getAnalytics } = require("../controllers/analytics.controller");

router.use(authenticate);

router.get("/", getAnalytics);

module.exports = router;