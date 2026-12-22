const { z } = require("zod");

const mealSchema = z.object({
    meal_type: z.enum(
        ["BREAKFAST", "LUNCH", "DINNER", "SNACK"],
        { error: "Please select a valid meal type." }
    ),

    meal_time: z.string().datetime({
        offset: true,
        message: "Please enter a valid meal date and time."
    }),

    meal_description: z.string()
        .trim()
        .max(1000, "Meal description cannot exceed 1000 characters.")
        .nullable()
        .optional(),

    carbohydrate_level: z.enum(
        ["LOW", "MODERATE", "HIGH", "UNKNOWN"]
    ).nullable().optional(),

    estimated_carbs_grams: z.number()
        .min(0, "Estimated carbohydrates cannot be negative.")
        .max(10000, "Please enter a valid carbohydrate amount.")
        .nullable()
        .optional()
});

module.exports = { mealSchema };