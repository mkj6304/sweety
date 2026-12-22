
const { z } = require("zod");

const bloodPressureSchema = z.object({
    systolic: z.number({
        error: "Please enter systolic blood pressure."
    })
        .int("Systolic pressure must be a whole number.")
        .min(50, "Systolic pressure must be between 50 and 300.")
        .max(300, "Systolic pressure must be between 50 and 300."),

    diastolic: z.number({
        error: "Please enter diastolic blood pressure."
    })
        .int("Diastolic pressure must be a whole number.")
        .min(30, "Diastolic pressure must be between 30 and 200.")
        .max(200, "Diastolic pressure must be between 30 and 200."),

    pulse_rate: z.number()
        .int("Pulse rate must be a whole number.")
        .min(30, "Pulse rate must be between 30 and 220.")
        .max(220, "Pulse rate must be between 30 and 220.")
        .nullable()
        .optional(),

    measured_at: z.string()
        .datetime({ offset: true, message: "Please enter a valid measurement date and time." }),

    measurement_setting: z.enum(["HOME", "CLINIC", "OTHER"])
        .default("HOME"),

    notes: z.string()
        .trim()
        .max(1000, "Notes cannot exceed 1000 characters.")
        .nullable()
        .optional()
}).refine(
    (data) => data.systolic > data.diastolic,
    {
        message: "Systolic pressure must be greater than diastolic pressure.",
        path: ["systolic"]
    }
);

module.exports = { bloodPressureSchema };
