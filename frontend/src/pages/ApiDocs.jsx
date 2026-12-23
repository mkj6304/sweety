//api-docs
import { useMemo, useState } from "react";
import {
  BookOpen, ChevronDown, ChevronRight, Code2, Search,
  ShieldCheck, LockKeyhole, Server, CircleHelp
} from "lucide-react";

const groups = [
  {
    name: "Health Check",
    purpose: "Checks API and database connectivity.",
    endpoints: [
      {
        method: "GET", path: "/api/health", title: "Check API health",
        how: ["Send a GET request to this endpoint.", "A successful response confirms that the API can communicate with PostgreSQL."],
        response: { success: true, message: "Sweety API and database are running" },
        errors: ["503 — Database connection unavailable."]
      }
    ]
  },
  {
    name: "Authentication",
    purpose: "Registration, login, logout and authenticated user information.",
    endpoints: [
      {
        method: "POST", path: "/api/auth/register", title: "Register",
        fields: [
          ["name", "String", "Required; 2–100 characters after trimming."],
          ["email", "String", "Required; valid email; normalized to lowercase."],
          ["password", "String", "Required; minimum 8 characters and maximum 72 UTF-8 bytes."]
        ],
        body: { name: "Demo User", email: "demo@example.com", password: "StrongPass123" },
        how: ["Send the user's name, email and password as JSON.", "The backend validates the fields and hashes the password before storing the account.", "Use the returned user details in the frontend; passwords are never returned."],
        response: { success: true, message: "Registration successful.", data: { user: { id: "user-uuid", name: "Demo User", email: "demo@example.com" } } },
        errors: ["400 — Invalid request or validation failure.", "409 — Email already registered."]
      },
      {
        method: "POST", path: "/api/auth/login", title: "Login",
        fields: [
          ["email", "String", "Required; valid email."],
          ["password", "String", "Required; non-empty."]
        ],
        body: { email: "demo@example.com", password: "StrongPass123" },
        how: ["Submit registered credentials.", "On success, the server sets the HttpOnly sweety_token cookie.", "Browser clients must send credentials: include to retain and use the cookie."],
        response: { success: true, message: "Login successful.", data: { user: { id: "user-uuid", name: "Demo User", email: "demo@example.com" } } },
        errors: ["400 — Validation failure.", "401 — Invalid email or password."]
      },
      {
        method: "POST", path: "/api/auth/logout", title: "Logout",
        how: ["Send a POST request.", "The server clears the authentication cookie.", "This route clears the cookie without requiring authentication middleware."],
        response: { success: true, message: "Logged out successfully." }
      },
      {
        method: "GET", path: "/api/auth/me", title: "Get current user",
        auth: true,
        how: ["Call after login with the authentication cookie included.", "Use this endpoint when the application starts or refreshes to restore the current session."],
        response: { success: true, data: { user: { id: "user-uuid", name: "Demo User", email: "demo@example.com" } } },
        errors: ["401 — Missing, invalid or expired authentication cookie.", "404 — User record not found."]
      }
    ]
  },
  {
    name: "Glucose Readings — Core Feature",
    purpose: "The primary assignment functionality. Users can record up to four readings per day.",
    endpoints: [
      {
        method: "POST", path: "/api/readings", title: "Create glucose reading",
        auth: true,
        fields: [
          ["reading_date", "String", "Required; YYYY-MM-DD; real date; cannot be future."],
          ["reading_time", "String", "Required; 24-hour HH:mm format."],
          ["time_slot", "Enum", "MORNING, AFTER_BREAKFAST, AFTER_LUNCH, AFTER_DINNER."],
          ["glucose_value", "Integer", "Required; 40–600 mg/dL."]
        ],
        body: { reading_date: "2026-12-22", reading_time: "08:00", time_slot: "MORNING", glucose_value: 110 },
        how: ["Authenticate first.", "Send the date, time, time slot and glucose value.", "Each time slot can be recorded only once per day. The maximum is four readings per day."],
        response: { success: true, message: "Reading added successfully.", data: { reading: { id: "reading-uuid", reading_date: "2026-12-22", reading_time: "08:00", time_slot: "MORNING", glucose_value: 110 } } },
        errors: ["400 — Invalid fields, future date or daily limit exceeded.", "409 — Duplicate time slot."]
      },
      {
        method: "GET", path: "/api/readings", title: "List glucose readings",
        auth: true,
        query: [
          ["page", "Optional; default 1."],
          ["limit", "Optional; default 10; maximum 100."],
          ["date", "Optional exact date in YYYY-MM-DD format."],
          ["startDate", "Optional beginning of an inclusive date range."],
          ["endDate", "Optional end of an inclusive date range."]
        ],
        examples: ["?page=1&limit=10", "?date=2026-12-22", "?startDate=2026-12-01&endDate=2026-12-22"],
        how: ["Use this endpoint to populate the glucose readings list.", "Use date to retrieve one day's records.", "Use startDate and endDate to retrieve a date range.", "Do not combine date with the date-range filters."],
        response: { success: true, data: { readings: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } } },
        errors: ["400 — Invalid date, pagination or reversed date range."]
      },
      {
        method: "GET", path: "/api/readings/:id", title: "Get one reading",
        auth: true,
        how: ["Replace :id with the reading UUID returned by the create or list endpoint.", "Only the authenticated user's reading can be retrieved."],
        response: { success: true, data: { reading: { id: "reading-uuid", reading_date: "2026-12-22", reading_time: "08:00", time_slot: "MORNING", glucose_value: 110 } } },
        errors: ["404 — Reading not found or not owned by the authenticated user."]
      },
      {
        method: "PUT", path: "/api/readings/:id", title: "Update reading",
        auth: true,
        fields: [
          ["reading_date", "String", "Required; YYYY-MM-DD; cannot be future."],
          ["reading_time", "String", "Required; HH:mm."],
          ["time_slot", "Enum", "MORNING, AFTER_BREAKFAST, AFTER_LUNCH, AFTER_DINNER."],
          ["glucose_value", "Integer", "Required; 40–600 mg/dL."]
        ],
        body: { reading_date: "2026-12-22", reading_time: "08:15", time_slot: "MORNING", glucose_value: 115 },
        how: ["Replace :id with the reading UUID.", "Send the complete reading object. This endpoint validates the full schema, not a partial update.", "The backend checks duplicate slots and the daily limit."],
        response: { success: true, message: "Reading updated successfully.", data: { reading: { id: "reading-uuid", reading_date: "2026-12-22", reading_time: "08:15", time_slot: "MORNING", glucose_value: 115 } } },
        errors: ["400 — Validation failure or daily limit exceeded.", "404 — Reading not found.", "409 — Duplicate time slot."]
      },
      {
        method: "DELETE", path: "/api/readings/:id", title: "Delete reading",
        auth: true,
        how: ["Replace :id with the reading UUID.", "The backend deletes only a record owned by the authenticated user."],
        response: { success: true, message: "Reading deleted successfully." },
        errors: ["404 — Reading not found."]
      }
    ]
  },
  {
    name: "Glucose Reports",
    purpose: "Daily, month-to-date and previous-calendar-month summaries.",
    endpoints: [
      {
        method: "GET", path: "/api/reports", title: "Generate glucose report",
        auth: true,
        query: [
          ["type", "Required: daily, month-to-date or previous-month."],
          ["date", "Required; YYYY-MM-DD reference date."]
        ],
        examples: [
          "?type=daily&date=2026-12-22",
          "?type=month-to-date&date=2026-12-22",
          "?type=previous-month&date=2026-12-22"
        ],
        how: ["Choose the report type.", "Supply a reference date for all three report types.", "The result includes the date range, total readings, highest, lowest, average and the readings used."],
        response: {
          success: true,
          data: {
            report: {
              report_type: "daily",
              date_range: { start_date: "2026-12-22", end_date: "2026-12-22" },
              summary: { total_readings: 2, highest: 145, lowest: 110, average: 127.5 },
              readings: []
            }
          }
        },
        errors: ["400 — Missing or invalid type/date, unsupported report type."]
      }
    ]
  },
  {
    name: "Blood Pressure",
    purpose: "Optional tracking of blood pressure and pulse measurements.",
    endpoints: [
      {
        method: "POST", path: "/api/blood-pressure", title: "Create blood pressure record",
        auth: true,
        fields: [
          ["systolic", "Integer", "Required; 50–300 and greater than diastolic."],
          ["diastolic", "Integer", "Required; 30–200 and less than systolic."],
          ["pulse_rate", "Integer or null", "Optional; 30–220."],
          ["measured_at", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["measurement_setting", "Enum", "HOME, CLINIC or OTHER; default HOME."],
          ["notes", "String or null", "Optional; maximum 1000 characters."]
        ],
        body: { systolic: 120, diastolic: 80, pulse_rate: 72, measured_at: "2026-12-22T08:30:00+05:30", measurement_setting: "HOME", notes: "Morning measurement" },
        how: ["Send the measurement as JSON.", "Use an ISO 8601 timestamp with a timezone offset.", "Measurement setting and notes provide additional context."],
        response: { success: true, message: "Blood pressure reading added successfully.", data: { reading: { id: "bp-uuid", systolic: 120, diastolic: 80, pulse_rate: 72, measurement_setting: "HOME" } } },
        errors: ["400 — Invalid values, systolic not greater than diastolic, invalid timestamp or setting."]
      },
      {
        method: "GET", path: "/api/blood-pressure", title: "List blood pressure records",
        auth: true,
        query: [["page", "Optional; default 1."], ["limit", "Optional; default 10; maximum 100."]],
        examples: ["?page=1&limit=10"],
        how: ["Use the readings array to display measurements.", "Use pagination metadata to navigate through records."],
        response: { success: true, data: { readings: [], pagination: { page: 1, limit: 10, total: 0, totalPages: 0 } } },
        errors: ["400 — Invalid pagination values."]
      },
      {
        method: "GET", path: "/api/blood-pressure/:id", title: "Get one blood pressure record",
        auth: true,
        how: ["Replace :id with the record UUID."],
        response: { success: true, data: { reading: { id: "bp-uuid", systolic: 120, diastolic: 80, pulse_rate: 72 } } },
        errors: ["404 — Record not found."]
      },
      {
        method: "PUT", path: "/api/blood-pressure/:id", title: "Update blood pressure record",
        auth: true,
        fields: [
          ["systolic", "Integer", "Required; 50–300 and greater than diastolic."],
          ["diastolic", "Integer", "Required; 30–200."],
          ["pulse_rate", "Integer or null", "Optional; 30–220."],
          ["measured_at", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["measurement_setting", "Enum", "HOME, CLINIC or OTHER."],
          ["notes", "String or null", "Optional; maximum 1000 characters."]
        ],
        body: { systolic: 122, diastolic: 82, pulse_rate: 74, measured_at: "2026-12-22T08:30:00+05:30", measurement_setting: "HOME", notes: "Updated measurement" },
        how: ["Replace :id with the record UUID.", "Submit the complete validated record."],
        response: { success: true, message: "Blood pressure reading updated successfully.", data: { reading: { id: "bp-uuid", systolic: 122, diastolic: 82 } } },
        errors: ["400 — Validation failure.", "404 — Record not found."]
      },
      {
        method: "DELETE", path: "/api/blood-pressure/:id", title: "Delete blood pressure record",
        auth: true,
        how: ["Replace :id with the record UUID. Only the owner's record can be deleted."],
        response: { success: true, message: "Blood pressure reading deleted successfully." },
        errors: ["404 — Record not found."]
      }
    ]
  },
  {
    name: "Daily Context",
    purpose: "Optional lifestyle information associated with a particular date.",
    endpoints: [
      {
        method: "PUT", path: "/api/context/:date", title: "Create or update daily context",
        auth: true,
        fields: [
          ["sleep_hours", "Number or null", "Optional; 0–24."],
          ["sleep_quality", "Integer or null", "Optional; 1–5."],
          ["stress_level", "Integer or null", "Optional; 1–5."],
          ["felt_unwell", "Boolean", "Optional."],
          ["water_glasses", "Integer or null", "Optional; 0–50."]
        ],
        body: { sleep_hours: 7.5, sleep_quality: 4, stress_level: 2, felt_unwell: false, water_glasses: 8 },
        how: ["Replace :date with YYYY-MM-DD.", "Send one or more context fields.", "This is an upsert: the user's record for that date is created or updated.", "Future dates are rejected."],
        response: { success: true, message: "Daily context saved successfully.", data: { context: { context_date: "2026-12-22", sleep_hours: 7.5, sleep_quality: 4, stress_level: 2, felt_unwell: false, water_glasses: 8 } } },
        errors: ["400 — No fields provided, invalid values or future date."]
      },
      {
        method: "GET", path: "/api/context/:date", title: "Get daily context",
        auth: true,
        how: ["Replace :date with YYYY-MM-DD.", "If no record exists for that day, the context value is null."],
        response: { success: true, data: { context: null } },
        errors: ["400 — Invalid or future date."]
      },
      {
        method: "GET", path: "/api/context", title: "Get context history",
        auth: true,
        query: [
          ["startDate", "Required; YYYY-MM-DD."],
          ["endDate", "Required; YYYY-MM-DD; same day or later than startDate."]
        ],
        examples: ["?startDate=2026-12-01&endDate=2026-12-22"],
        how: ["Supply both date parameters.", "The endpoint returns the user's context records for the requested range."],
        response: { success: true, data: { contexts: [] } },
        errors: ["400 — Missing dates, invalid dates or reversed date range."]
      }
    ]
  },
  {
    name: "Meals",
    purpose: "Optional meal and carbohydrate logging.",
    endpoints: [
      {
        method: "POST", path: "/api/meals", title: "Create meal",
        auth: true,
        fields: [
          ["meal_type", "Enum", "Required: BREAKFAST, LUNCH, DINNER, SNACK."],
          ["meal_time", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["meal_description", "String or null", "Optional; maximum 1000 characters."],
          ["carbohydrate_level", "Enum or null", "Optional: LOW, MODERATE, HIGH, UNKNOWN."],
          ["estimated_carbs_grams", "Number or null", "Optional; 0–10000."]
        ],
        body: { meal_type: "BREAKFAST", meal_time: "2026-12-22T08:00:00+05:30", meal_description: "Oats and fruit", carbohydrate_level: "MODERATE", estimated_carbs_grams: 45 },
        how: ["Select a meal type and provide the timestamp.", "Description and carbohydrate information are optional.", "The meal is associated with the authenticated user."],
        response: { success: true, message: "Meal logged successfully.", data: { meal: { id: "meal-uuid", meal_type: "BREAKFAST", meal_description: "Oats and fruit", carbohydrate_level: "MODERATE", estimated_carbs_grams: 45 } } },
        errors: ["400 — Invalid type, timestamp or carbohydrate value."]
      },
      {
        method: "GET", path: "/api/meals", title: "List meals",
        auth: true,
        query: [["page", "Optional; default 1."], ["limit", "Optional; default 20; maximum 100."]],
        examples: ["?page=1&limit=20"],
        how: ["Use the meals array to display records.", "The response contains page and limit; unlike the blood pressure endpoint, it does not include total-count pagination metadata."],
        response: { success: true, data: { meals: [], page: 1, limit: 20 } },
        errors: ["500 — Unable to retrieve meal records."]
      },
      {
        method: "GET", path: "/api/meals/:id", title: "Get one meal",
        auth: true,
        how: ["Replace :id with the meal UUID."],
        response: { success: true, data: { meal: { id: "meal-uuid", meal_type: "BREAKFAST" } } },
        errors: ["404 — Meal not found."]
      },
      {
        method: "PUT", path: "/api/meals/:id", title: "Update meal",
        auth: true,
        fields: [
          ["meal_type", "Enum", "Required: BREAKFAST, LUNCH, DINNER, SNACK."],
          ["meal_time", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["meal_description", "String or null", "Optional; maximum 1000 characters."],
          ["carbohydrate_level", "Enum or null", "Optional: LOW, MODERATE, HIGH, UNKNOWN."],
          ["estimated_carbs_grams", "Number or null", "Optional; 0–10000."]
        ],
        body: { meal_type: "BREAKFAST", meal_time: "2026-12-22T08:15:00+05:30", meal_description: "Oats, fruit and yogurt", carbohydrate_level: "MODERATE", estimated_carbs_grams: 48 },
        how: ["Replace :id with the meal UUID.", "Send the complete meal object; this endpoint does not accept a partial update."],
        response: { success: true, message: "Meal updated successfully.", data: { meal: { id: "meal-uuid", meal_type: "BREAKFAST" } } },
        errors: ["400 — Validation failure.", "404 — Meal not found."]
      },
      {
        method: "DELETE", path: "/api/meals/:id", title: "Delete meal",
        auth: true,
        how: ["Replace :id with the meal UUID.", "Only the owner's meal can be deleted."],
        response: { success: true, message: "Meal deleted successfully." },
        errors: ["404 — Meal not found."]
      }
    ]
  },
  {
    name: "Activities",
    purpose: "Optional physical activity and exercise logging.",
    endpoints: [
      {
        method: "POST", path: "/api/activities", title: "Create activity",
        auth: true,
        fields: [
          ["activity_type", "Enum", "Required: WALKING, RUNNING, CYCLING, STRENGTH, YOGA, OTHER."],
          ["started_at", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["duration_minutes", "Integer", "Required; 1–1440."],
          ["intensity", "Enum or null", "Optional: LIGHT, MODERATE, VIGOROUS."]
        ],
        body: { activity_type: "WALKING", started_at: "2026-12-22T18:00:00+05:30", duration_minutes: 30, intensity: "MODERATE" },
        how: ["Choose the activity type.", "Provide its start time and duration in minutes.", "Intensity is optional."],
        response: { success: true, message: "Activity logged successfully.", data: { activity: { id: "activity-uuid", activity_type: "WALKING", duration_minutes: 30, intensity: "MODERATE" } } },
        errors: ["400 — Invalid activity type, timestamp or duration."]
      },
      {
        method: "GET", path: "/api/activities", title: "List activities",
        auth: true,
        query: [["page", "Optional; default 1."], ["limit", "Optional; default 20; maximum 100."]],
        examples: ["?page=1&limit=20"],
        how: ["Use the activities array to display the activity log.", "The response contains page and limit, but not total-count pagination metadata."],
        response: { success: true, data: { activities: [], page: 1, limit: 20 } },
        errors: ["500 — Unable to retrieve activity records."]
      },
      {
        method: "GET", path: "/api/activities/:id", title: "Get one activity",
        auth: true,
        how: ["Replace :id with the activity UUID."],
        response: { success: true, data: { activity: { id: "activity-uuid", activity_type: "WALKING", duration_minutes: 30 } } },
        errors: ["404 — Activity not found."]
      },
      {
        method: "PUT", path: "/api/activities/:id", title: "Update activity",
        auth: true,
        fields: [
          ["activity_type", "Enum", "Required: WALKING, RUNNING, CYCLING, STRENGTH, YOGA, OTHER."],
          ["started_at", "ISO datetime", "Required; timezone offset; cannot be future."],
          ["duration_minutes", "Integer", "Required; 1–1440."],
          ["intensity", "Enum or null", "Optional: LIGHT, MODERATE, VIGOROUS."]
        ],
        body: { activity_type: "WALKING", started_at: "2026-12-22T18:00:00+05:30", duration_minutes: 35, intensity: "MODERATE" },
        how: ["Replace :id with the activity UUID.", "Send the complete activity object."],
        response: { success: true, message: "Activity updated successfully.", data: { activity: { id: "activity-uuid", activity_type: "WALKING", duration_minutes: 35 } } },
        errors: ["400 — Validation failure.", "404 — Activity not found."]
      },
      {
        method: "DELETE", path: "/api/activities/:id", title: "Delete activity",
        auth: true,
        how: ["Replace :id with the activity UUID.", "Only the owner's activity can be deleted."],
        response: { success: true, message: "Activity deleted successfully." },
        errors: ["404 — Activity not found."]
      }
    ]
  },
  {
    name: "Analytics",
    purpose: "Combines available records into summaries and exploratory statistical comparisons.",
    endpoints: [
      {
        method: "GET", path: "/api/analytics", title: "Get health analytics",
        auth: true,
        query: [
          ["startDate", "Required; YYYY-MM-DD."],
          ["endDate", "Required; YYYY-MM-DD; must be on or after startDate."]
        ],
        examples: ["?startDate=2026-12-01&endDate=2026-12-22"],
        how: [
          "Provide both dates to select the analysis window.",
          "The response includes glucose daily trends and time-slot summaries, blood pressure daily summaries, daily context, meal summaries, activity summaries and correlations.",
          "Correlations are calculated in JavaScript from paired daily observations.",
          "The response labels fewer than 5 paired observations as insufficient, 5–9 as preliminary, and 10 or more as exploratory. These are data sufficiency labels, not clinical thresholds."
        ],
        response: {
          success: true,
          data: {
            analytics: {
              date_range: { start_date: "2026-12-01", end_date: "2026-12-22" },
              glucose: { total_readings: 0, daily_data: [], time_slot_analysis: [] },
              blood_pressure: { days_with_readings: 0, daily_data: [] },
              daily_context: [],
              meals: [],
              activities: [],
              correlations: [],
              disclaimer: "These comparisons describe observed patterns in the available records. They do not establish causation or provide a medical diagnosis."
            }
          }
        },
        errors: ["400 — Missing dates, invalid dates or reversed date range."]
      }
    ]
  }
];

const methodStyles = {
  GET: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  POST: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  PUT: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  DELETE: "bg-red-500/10 text-red-600 border-red-500/20"
};

function CodeSample({ label, value }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">{label}</p>
      <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-xs leading-5">
        {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function EndpointCard({ endpoint }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <button
        type="button"
        onClick={() => setExpanded(value => !value)}
        className="flex w-full flex-wrap items-center justify-between gap-3 p-4 text-left transition hover:bg-[var(--surface)]"
        aria-expanded={expanded}
      >
        <span className="flex min-w-0 flex-wrap items-center gap-3">
          <span className={`rounded-md border px-2.5 py-1 text-[11px] font-extrabold ${methodStyles[endpoint.method]}`}>
            {endpoint.method}
          </span>
          <code className="break-all text-sm font-semibold">{endpoint.path}</code>
          <span className="w-full text-xs text-[var(--muted)] sm:w-auto">{endpoint.title}</span>
        </span>
        {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </button>

      {expanded && (
        <div className="space-y-5 border-t border-[var(--border)] p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {endpoint.auth ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-amber-600">
                <LockKeyhole size={13} /> Login required
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-600">
                <ShieldCheck size={13} /> Public endpoint
              </span>
            )}
            <span className="text-[var(--muted)]">Content-Type: application/json</span>
          </div>

          {endpoint.how && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">How to use</h4>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--muted)]">
                {endpoint.how.map((item, index) => <li key={index}>{item}</li>)}
              </ol>
            </div>
          )}

          {endpoint.fields && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Request fields</h4>
              <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead className="bg-[var(--surface)] text-[var(--muted)]">
                    <tr>
                      <th className="p-3">Field</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Requirement / validation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {endpoint.fields.map(([field, type, rule]) => (
                      <tr key={field} className="border-t border-[var(--border)]">
                        <td className="p-3 font-mono font-semibold">{field}</td>
                        <td className="p-3">{type}</td>
                        <td className="p-3 text-[var(--muted)]">{rule}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {endpoint.query && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Query parameters</h4>
              <ul className="space-y-2 text-sm">
                {endpoint.query.map(([name, description]) => (
                  <li key={name} className="rounded-lg bg-[var(--surface)] p-3">
                    <code className="font-semibold">{name}</code>
                    <p className="mt-1 text-[var(--muted)]">{description}</p>
                  </li>
                ))}
              </ul>
              {endpoint.examples && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Example query strings</p>
                  {endpoint.examples.map(example => (
                    <code key={example} className="block break-all rounded-md bg-[var(--surface)] p-2 text-xs">{example}</code>
                  ))}
                </div>
              )}
            </div>
          )}

          {endpoint.body && <CodeSample label="Example request body" value={endpoint.body} />}
          {endpoint.response && <CodeSample label="Example success response" value={endpoint.response} />}

          {endpoint.errors && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">Possible errors / behaviour</h4>
              <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--muted)]">
                {endpoint.errors.map((error, index) => <li key={index}>{error}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function ApiDocs() {
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("ALL");

  const totalEndpoints = groups.reduce(
    (sum, group) => sum + group.endpoints.length,
    0
  );

  const filteredGroups = useMemo(() => {
    const term = search.trim().toLowerCase();

    return groups.map(group => ({
      ...group,
      endpoints: group.endpoints.filter(endpoint => {
        const matchesMethod = method === "ALL" || endpoint.method === method;
        const searchable = [
          group.name,
          endpoint.path,
          endpoint.title,
          ...(endpoint.how || [])
        ].join(" ").toLowerCase();

        return matchesMethod && (!term || searchable.includes(term));
      })
    })).filter(group => group.endpoints.length > 0);
  }, [search, method]);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-7 pb-12">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[var(--primary)]/10 p-3 text-[var(--primary)]">
            <BookOpen size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">API Documentation</h1>
            <p className="text-sm text-[var(--muted)]">Developer reference · Sweety REST API</p>
          </div>
        </div>
        <p className="max-w-3xl text-sm leading-6 text-[var(--muted)]">
          Explore the backend endpoints, request formats, validation rules,
          authentication requirements, usage instructions and example responses.
          This is a read-only reference and does not execute API requests.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <Server className="mb-2 text-[var(--primary)]" size={20} />
          <p className="text-2xl font-bold">{groups.length}</p>
          <p className="text-xs text-[var(--muted)]">API modules</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <Code2 className="mb-2 text-[var(--primary)]" size={20} />
          <p className="text-2xl font-bold">{totalEndpoints}</p>
          <p className="text-xs text-[var(--muted)]">Documented endpoints</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <ShieldCheck className="mb-2 text-[var(--primary)]" size={20} />
          <p className="text-2xl font-bold">JWT Cookie</p>
          <p className="text-xs text-[var(--muted)]">Authentication mechanism</p>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="flex items-center gap-2">
          <Server size={17} className="text-[var(--primary)]" />
          <h2 className="font-semibold">Base URL and authentication</h2>
        </div>
        <code className="block rounded-lg bg-[var(--surface)] p-3 text-sm">
          http://localhost:5000
        </code>
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-[var(--muted)]">
          <li>Successful login sets an HttpOnly cookie named <code>sweety_token</code>.</li>
          <li>Browser clients must send requests with <code>credentials: "include"</code>.</li>
          <li>Protected routes require a valid authentication cookie.</li>
          <li>Dates use <code>YYYY-MM-DD</code>.</li>
          <li>Timestamp fields use ISO 8601 with a timezone offset.</li>
          <li>JSON request bodies use <code>Content-Type: application/json</code>.</li>
          <li>Records are scoped to the authenticated user.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search endpoint, module or purpose..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-3 pl-10 pr-3 text-sm outline-none focus:border-[var(--primary)]"
            />
          </label>
          <select
            value={method}
            onChange={event => setMethod(event.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-3 text-sm"
            aria-label="Filter by HTTP method"
          >
            {["ALL", "GET", "POST", "PUT", "DELETE"].map(value => (
              <option key={value} value={value}>
                {value === "ALL" ? "All methods" : value}
              </option>
            ))}
          </select>
        </div>

        {filteredGroups.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--muted)]">
            No endpoints match this search.
          </div>
        ) : filteredGroups.map(group => (
          <section key={group.name} className="space-y-3">
            <div>
              <h2 className="text-lg font-bold">{group.name}</h2>
              <p className="text-sm text-[var(--muted)]">{group.purpose}</p>
            </div>
            <div className="space-y-2">
              {group.endpoints.map(endpoint => (
                <EndpointCard
                  key={`${endpoint.method}-${endpoint.path}`}
                  endpoint={endpoint}
                />
              ))}
            </div>
          </section>
        ))}
      </section>

      <footer className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <CircleHelp className="mt-0.5 shrink-0 text-[var(--primary)]" size={19} />
        <div className="space-y-1 text-sm">
          <p className="font-semibold">Important data and medical disclaimer</p>
          <p className="text-[var(--muted)]">
            Analytics show descriptive summaries and exploratory associations.
            Correlation does not establish causation. Sweety is a tracking
            application, not a diagnostic system or substitute for professional
            medical advice. Example IDs and values are illustrative.
          </p>
        </div>
      </footer>
    </main>
  );
}
