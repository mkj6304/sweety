
const { z } = require("zod");

const readingSchema = z.object({
    reading_date: z
        .string()
        .regex(
            /^\d{4}-\d{2}-\d{2}$/,
            "Please enter a valid date."
        ),

    reading_time: z
        .string()
        .regex(
            /^([01]\d|2[0-3]):[0-5]\d$/,
            "Please enter a valid time."
        ),

    time_slot: z.enum([
        "MORNING",
        "AFTER_BREAKFAST",
        "AFTER_LUNCH",
        "AFTER_DINNER"
    ]),

    glucose_value: z
        .number({
            error: "Please enter a glucose value."
        })
        .int("Value must be between 40 and 600 mg/dl.")
        .min(40, "Value must be between 40 and 600 mg/dl.")
        .max(600, "Value must be between 40 and 600 mg/dl.")
});

module.exports = {
    readingSchema
};
