const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const validate = require("../middleware/validate");
const { activitySchema } = require("../validators/activity.validator");

const {
    addActivity,
    listActivities,
    getSingleActivity,
    editActivity,
    removeActivity
} = require("../controllers/activity.controller");

router.use(authenticate);

router.post("/", validate(activitySchema), addActivity);
router.get("/", listActivities);
router.get("/:id", getSingleActivity);
router.put("/:id", validate(activitySchema), editActivity);
router.delete("/:id", removeActivity);

module.exports = router;