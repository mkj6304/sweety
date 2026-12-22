const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/auth");
const validate = require("../middleware/validate");
const { mealSchema } = require("../validators/meal.validator");

const {
    addMeal,
    listMeals,
    getSingleMeal,
    editMeal,
    removeMeal
} = require("../controllers/meal.controller");

router.use(authenticate);

router.post("/", validate(mealSchema), addMeal);
router.get("/", listMeals);
router.get("/:id", getSingleMeal);
router.put("/:id", validate(mealSchema), editMeal);
router.delete("/:id", removeMeal);

module.exports = router;