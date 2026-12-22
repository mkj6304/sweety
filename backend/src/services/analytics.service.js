const pool = require("../config/db");

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

    const parsed = new Date(`${date}T00:00:00.000Z`);

    return !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date;
}

function calculateCorrelation(records, field) {
    const pairs = records.filter(row =>
        Number.isFinite(Number(row.glucose_average)) &&
        row[field] !== null &&
        row[field] !== undefined &&
        Number.isFinite(Number(row[field]))
    );

    const count = pairs.length;

    if (count < 5) {
        return {
            factor: field,
            sample_size: count,
            status: "INSUFFICIENT_DATA",
            correlation: null,
            message: "At least 5 paired days are needed for an exploratory comparison."
        };
    }

    const x = pairs.map(row => Number(row.glucose_average));
    const y = pairs.map(row => Number(row[field]));

    const meanX = x.reduce((a, b) => a + b, 0) / count;
    const meanY = y.reduce((a, b) => a + b, 0) / count;

    let numerator = 0;
    let sumX = 0;
    let sumY = 0;

    for (let i = 0; i < count; i++) {
        const dx = x[i] - meanX;
        const dy = y[i] - meanY;

        numerator += dx * dy;
        sumX += dx * dx;
        sumY += dy * dy;
    }

    const denominator = Math.sqrt(sumX * sumY);

    if (denominator === 0) {
        return {
            factor: field,
            sample_size: count,
            status: count < 10 ? "PRELIMINARY" : "EXPLORATORY",
            correlation: null,
            message: "Correlation could not be calculated because one variable has no variation."
        };
    }

    const correlation = Number((numerator / denominator).toFixed(3));

    return {
        factor: field,
        sample_size: count,
        status: count < 10 ? "PRELIMINARY" : "EXPLORATORY",
        correlation,
        direction: correlation > 0.1
            ? "POSITIVE"
            : correlation < -0.1
                ? "NEGATIVE"
                : "WEAK_OR_NONE",
        message: "This is an observed association, not evidence of causation."
    };
}

async function getHealthAnalytics(userId, startDate, endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw createError("Please provide valid dates in YYYY-MM-DD format.", 400);
    }

    if (startDate > endDate) {
        throw createError("Start date cannot be after end date.", 400);
    }

    const params = [userId, startDate, endDate];

    const [
        glucoseResult,
        slotResult,
        bpResult,
        contextResult,
        mealResult,
        activityResult
    ] = await Promise.all([
        pool.query(
            `SELECT
                reading_date::text AS date,
                COUNT(*)::integer AS reading_count,
                ROUND(AVG(glucose_value)::numeric, 1) AS glucose_average,
                MAX(glucose_value)::integer AS glucose_highest,
                MIN(glucose_value)::integer AS glucose_lowest
             FROM readings
             WHERE user_id = $1
               AND reading_date BETWEEN $2::date AND $3::date
             GROUP BY reading_date
             ORDER BY reading_date`,
            params
        ),

        pool.query(
            `SELECT
                time_slot,
                COUNT(*)::integer AS reading_count,
                ROUND(AVG(glucose_value)::numeric, 1) AS average_glucose,
                MAX(glucose_value)::integer AS highest_glucose,
                MIN(glucose_value)::integer AS lowest_glucose
             FROM readings
             WHERE user_id = $1
               AND reading_date BETWEEN $2::date AND $3::date
             GROUP BY time_slot
             ORDER BY time_slot`,
            params
        ),

        pool.query(
            `SELECT
                (measured_at AT TIME ZONE 'Asia/Kolkata')::date::text AS date,
                COUNT(*)::integer AS bp_reading_count,
                ROUND(AVG(systolic)::numeric, 1) AS average_systolic,
                ROUND(AVG(diastolic)::numeric, 1) AS average_diastolic,
                ROUND(AVG(pulse_rate)::numeric, 1) AS average_pulse
             FROM blood_pressure_readings
             WHERE user_id = $1
               AND (measured_at AT TIME ZONE 'Asia/Kolkata')::date
                   BETWEEN $2::date AND $3::date
             GROUP BY (measured_at AT TIME ZONE 'Asia/Kolkata')::date
             ORDER BY date`,
            params
        ),

        pool.query(
            `SELECT
                context_date::text AS date,
                sleep_hours,
                sleep_quality,
                stress_level,
                water_glasses,
                felt_unwell
             FROM daily_context
             WHERE user_id = $1
               AND context_date BETWEEN $2::date AND $3::date`,
            params
        ),

        pool.query(
            `SELECT
                (meal_time AT TIME ZONE 'Asia/Kolkata')::date::text AS date,
                COUNT(*)::integer AS meal_count,
                SUM(estimated_carbs_grams) AS total_estimated_carbs
             FROM meal_logs
             WHERE user_id = $1
               AND (meal_time AT TIME ZONE 'Asia/Kolkata')::date
                   BETWEEN $2::date AND $3::date
             GROUP BY (meal_time AT TIME ZONE 'Asia/Kolkata')::date`,
            params
        ),

        pool.query(
            `SELECT
                (started_at AT TIME ZONE 'Asia/Kolkata')::date::text AS date,
                COUNT(*)::integer AS activity_count,
                SUM(duration_minutes)::integer AS activity_minutes
             FROM activity_logs
             WHERE user_id = $1
               AND (started_at AT TIME ZONE 'Asia/Kolkata')::date
                   BETWEEN $2::date AND $3::date
             GROUP BY (started_at AT TIME ZONE 'Asia/Kolkata')::date`,
            params
        )
    ]);

    const dailyMap = new Map();

    function getDay(date) {
        if (!dailyMap.has(date)) {
            dailyMap.set(date, { date });
        }
        return dailyMap.get(date);
    }

    glucoseResult.rows.forEach(row => {
        Object.assign(getDay(row.date), row);
    });

    bpResult.rows.forEach(row => {
        Object.assign(getDay(row.date), row);
    });

    contextResult.rows.forEach(row => {
        Object.assign(getDay(row.date), row);
    });

    mealResult.rows.forEach(row => {
        Object.assign(getDay(row.date), row);
    });

    activityResult.rows.forEach(row => {
        Object.assign(getDay(row.date), row);
    });

    const dailyData = Array.from(dailyMap.values())
        .sort((a, b) => a.date.localeCompare(b.date));

    const correlations = [
        "sleep_hours",
        "sleep_quality",
        "stress_level",
        "water_glasses",
        "total_estimated_carbs",
        "activity_minutes",
        "average_systolic",
        "average_diastolic"
    ].map(field => calculateCorrelation(dailyData, field));

    const totalReadings = glucoseResult.rows.reduce(
        (sum, row) => sum + Number(row.reading_count), 0
    );

    return {
        date_range: { start_date: startDate, end_date: endDate },

        glucose: {
            total_readings: totalReadings,
            daily_data: glucoseResult.rows,
            time_slot_analysis: slotResult.rows
        },

        blood_pressure: {
            days_with_readings: bpResult.rows.length,
            daily_data: bpResult.rows
        },

        daily_context: contextResult.rows,
        meals: mealResult.rows,
        activities: activityResult.rows,

        correlations,

        disclaimer: "These comparisons describe observed patterns in the available records. They do not establish causation or provide a medical diagnosis."
    };
}

module.exports = { getHealthAnalytics };