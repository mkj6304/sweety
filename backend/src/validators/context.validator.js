
const { z } = require("zod");

const dailyContextSchema = z.object({
    sleep_hours: z.number()
        .min(0, "Sleep hours cannot be negative.")
        .max(24, "Sleep hours cannot exceed 24.")
        .nullable()
        .optional(),

    sleep_quality: z.number()
        .int("Sleep quality must be a whole number.")
        .min(1, "Sleep quality must be between 1 and 5.")
        .max(5, "Sleep quality must be between 1 and 5.")
        .nullable()
        .optional(),

    stress_level: z.number()
        .int("Stress level must be a whole number.")
        .min(1, "Stress level must be between 1 and 5.")
        .max(5, "Stress level must be between 1 and 5.")
        .nullable()
        .optional(),

    felt_unwell: z.boolean().optional(),

    water_glasses: z.number()
        .int("Water intake must be a whole number.")
        .min(0, "Water intake cannot be negative.")
        .max(50, "Water intake cannot exceed 50 glasses.")
        .nullable()
        .optional()
}).refine(
    data => Object.keys(data).length > 0,
    { message: "Please provide at least one context field." }
);

module.exports = { dailyContextSchema };
