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

function getDateRange(type, selectedDate) {
    if (!isValidDate(selectedDate)) {
        throw createError("Please provide a valid date in YYYY-MM-DD format.", 400);
    }

    const date = new Date(`${selectedDate}T00:00:00.000Z`);

    if (type === "daily") {
        return {
            startDate: selectedDate,
            endDate: selectedDate,
            label: "Daily Report"
        };
    }

    if (type === "month-to-date") {
        const startDate = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            1
        )).toISOString().slice(0, 10);

        return {
            startDate,
            endDate: selectedDate,
            label: "Month-to-Date Report"
        };
    }

    if (type === "previous-month") {
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth();

        const startDate = new Date(
            Date.UTC(year, month - 1, 1)
        ).toISOString().slice(0, 10);

        const endDate = new Date(
            Date.UTC(year, month, 0)
        ).toISOString().slice(0, 10);

        return {
            startDate,
            endDate,
            label: "Previous Calendar Month Report"
        };
    }

    throw createError(
        "Invalid report type. Use daily, month-to-date, or previous-month.",
        400
    );
}

async function getGlucoseReport(userId, type, selectedDate) {
    const range = getDateRange(type, selectedDate);

    const summaryResult = await pool.query(
        `SELECT
            COUNT(*)::integer AS total_readings,
            MAX(glucose_value) AS highest,
            MIN(glucose_value) AS lowest,
            ROUND(AVG(glucose_value)::numeric, 1) AS average
         FROM readings
         WHERE user_id = $1
           AND reading_date BETWEEN $2::date AND $3::date`,
        [userId, range.startDate, range.endDate]
    );

    const readingsResult = await pool.query(
        `SELECT
            id,
            reading_date,
            reading_time,
            time_slot,
            glucose_value,
            created_at,
            updated_at
         FROM readings
         WHERE user_id = $1
           AND reading_date BETWEEN $2::date AND $3::date
         ORDER BY reading_date DESC, reading_time ASC`,
        [userId, range.startDate, range.endDate]
    );

    const summary = summaryResult.rows[0];

    return {
        report_type: type,
        report_label: range.label,
        date_range: {
            start_date: range.startDate,
            end_date: range.endDate
        },
        summary: {
            total_readings: summary.total_readings,
            highest: summary.highest,
            lowest: summary.lowest,
            average: summary.average === null
                ? null
                : Number(summary.average)
        },
        readings: readingsResult.rows
    };
}

module.exports = {
    getGlucoseReport
};