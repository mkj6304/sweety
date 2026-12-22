const { z } = require("zod");

const activitySchema = z.object({
    activity_type: z.enum(
        ["WALKING", "RUNNING", "CYCLING", "STRENGTH", "YOGA", "OTHER"],
        { error: "Please select a valid activity type." }
    ),

    started_at: z.string().datetime({
        offset: true,
        message: "Please enter a valid activity date and time."
    }),

    duration_minutes: z.number()
        .int("Duration must be a whole number.")
        .min(1, "Duration must be at least 1 minute.")
        .max(1440, "Duration cannot exceed 1440 minutes."),

    intensity: z.enum(["LIGHT", "MODERATE", "VIGOROUS"])
        .nullable()
        .optional()
});

module.exports = { activitySchema };