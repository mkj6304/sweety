
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  Droplet,
  Plus,
  RefreshCw,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

const SLOTS = [
  { value: "MORNING", label: "Morning" },
  { value: "AFTER_BREAKFAST", label: "After breakfast" },
  { value: "AFTER_LUNCH", label: "After lunch" },
  { value: "AFTER_DINNER", label: "After dinner" },
];

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getReadingDate(value) {
  if (!value) return "";
  return String(value).slice(0, 10);
}

function extractReadings(response) {
  const candidates = [
    response?.data?.readings,
    response?.readings,
    response?.data?.items,
    response?.data,
  ];

  return candidates.find(Array.isArray) || [];
}

function formatSlot(value) {
  return SLOTS.find((slot) => slot.value === value)?.label || value;
}

function formatTime(value) {
  if (!value) return "--";
  return String(value).slice(0, 5);
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-teal-50 p-2.5 text-teal-700">
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    reading_date: getLocalDate(),
    reading_time: new Date().toTimeString().slice(0, 5),
    time_slot: "",
    glucose_value: "",
  });

  const today = getLocalDate();

  const loadReadings = useCallback(async () => {
    setError("");

    try {
      const response = await apiRequest("/readings?page=1&limit=100");
      setReadings(extractReadings(response));
    } catch (err) {
      setError(err.message || "Unable to load your glucose readings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const todayReadings = useMemo(
    () =>
      readings
        .filter((reading) => getReadingDate(reading.reading_date) === today)
        .sort((a, b) => String(a.reading_time).localeCompare(String(b.reading_time))),
    [readings, today]
  );

  const values = todayReadings
    .map((reading) => Number(reading.glucose_value))
    .filter(Number.isFinite);

  const average =
    values.length > 0
      ? (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1)
      : "--";

  const highest = values.length ? Math.max(...values) : "--";
  const lowest = values.length ? Math.min(...values) : "--";

  const occupiedSlots = new Set(todayReadings.map((reading) => reading.time_slot));

  const trendData = useMemo(() => {
    const days = [];

    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date();
      date.setDate(date.getDate() - offset);

      const key = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const dayReadings = readings.filter(
        (reading) => getReadingDate(reading.reading_date) === key
      );

      const dayValues = dayReadings
        .map((reading) => Number(reading.glucose_value))
        .filter(Number.isFinite);

      days.push({
        date: key,
        label: date.toLocaleDateString("en-IN", { weekday: "short" }),
        average:
          dayValues.length > 0
            ? Number(
                (
                  dayValues.reduce((sum, value) => sum + value, 0) /
                  dayValues.length
                ).toFixed(1)
              )
            : null,
      });
    }

    return days;
  }, [readings]);

  async function handleAddReading(event) {
    event.preventDefault();
    setFormError("");

    const glucose = Number(form.glucose_value);

    if (!form.time_slot) {
      setFormError("Please select a reading slot.");
      return;
    }

    if (!Number.isInteger(glucose) || glucose < 40 || glucose > 600) {
      setFormError("Glucose value must be a whole number between 40 and 600.");
      return;
    }

    setSaving(true);

    try {
      await apiRequest("/readings", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          glucose_value: glucose,
        }),
      });

      setForm({
        reading_date: getLocalDate(),
        reading_time: new Date().toTimeString().slice(0, 5),
        time_slot: "",
        glucose_value: "",
      });

      setShowForm(false);
      await loadReadings();
    } catch (err) {
      setFormError(err.message || "Unable to save this reading.");
    } finally {
      setSaving(false);
    }
  }

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-700 p-2 text-white">
              <Activity size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                sweety
              </h1>
              <p className="text-xs text-slate-500">Glucose tracking workspace</p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadReadings}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-teal-700">
              YOUR GLUCOSE OVERVIEW
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Welcome{user?.name ? `, ${user.name}` : " back"}
            </h2>
            <p className="mt-2 text-slate-500">
              Here's your glucose tracking summary for today.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError("");
              setShowForm((current) => !current);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Plus size={19} />
            Add glucose reading
          </button>
        </section>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Couldn't load readings</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={loadReadings}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {showForm && (
          <section className="mt-7 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                Record a glucose reading
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Enter the date, time, prescribed slot and measured value.
              </p>
            </div>

            <form onSubmit={handleAddReading}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    max={today}
                    value={form.reading_date}
                    onChange={(event) =>
                      updateForm("reading_date", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Time
                  </label>
                  <input
                    type="time"
                    required
                    value={form.reading_time}
                    onChange={(event) =>
                      updateForm("reading_time", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Reading slot
                  </label>
                  <select
                    required
                    value={form.time_slot}
                    onChange={(event) =>
                      updateForm("time_slot", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Select slot</option>
                    {SLOTS.map((slot) => (
                      <option
                        key={slot.value}
                        value={slot.value}
                        disabled={
                          form.reading_date === today &&
                          occupiedSlots.has(slot.value)
                        }
                      >
                        {slot.label}
                        {form.reading_date === today &&
                        occupiedSlots.has(slot.value)
                          ? " (already recorded)"
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Glucose (mg/dL)
                  </label>
                  <input
                    type="number"
                    required
                    min="40"
                    max="600"
                    step="1"
                    value={form.glucose_value}
                    onChange={(event) =>
                      updateForm("glucose_value", event.target.value)
                    }
                    placeholder="e.g. 110"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save reading"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormError("");
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays size={19} className="text-teal-700" />
            <h3 className="font-bold text-slate-900">Today's summary</h3>
            <span className="text-sm text-slate-400">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Readings recorded"
              value={`${todayReadings.length} / 4`}
              subtitle="Prescribed daily slots"
              icon={Droplet}
            />
            <StatCard
              title="Average glucose"
              value={average}
              subtitle="mg/dL · today's recorded values"
              icon={Activity}
            />
            <StatCard
              title="Highest reading"
              value={highest}
              subtitle="mg/dL · today"
              icon={TrendingUp}
            />
            <StatCard
              title="Lowest reading"
              value={lowest}
              subtitle="mg/dL · today"
              icon={TrendingUp}
            />
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Glucose trend</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Daily average over the last seven days
                </p>
              </div>
              <span className="rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700">
                7 days
              </span>
            </div>

            <div className="mt-5 h-64">
              {trendData.some((day) => day.average !== null) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={trendData}
                    margin={{ top: 10, right: 12, left: -15, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value) => [`${value} mg/dL`, "Average"]}
                      labelFormatter={(label) => `Day: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="average"
                      stroke="#0f766e"
                      strokeWidth={3}
                      connectNulls={false}
                      dot={{ r: 4, fill: "#0f766e" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <TrendingUp size={30} className="text-slate-300" />
                  <p className="mt-3 font-medium text-slate-700">
                    No trend data yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Your chart will appear as you record readings.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <h3 className="font-bold text-slate-900">Today's readings</h3>
            <p className="mt-1 text-sm text-slate-500">
              Your four prescribed recording slots
            </p>

            <div className="mt-5 space-y-3">
              {SLOTS.map((slot) => {
                const reading = todayReadings.find(
                  (item) => item.time_slot === slot.value
                );

                return (
                  <div
                    key={slot.value}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {slot.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {reading
                          ? `Recorded at ${formatTime(reading.reading_time)}`
                          : "Not recorded yet"}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-slate-900">
                      {reading ? `${reading.glucose_value}` : "—"}
                      {reading && (
                        <span className="ml-1 text-xs font-medium text-slate-500">
                          mg/dL
                        </span>
                      )}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-teal-100 bg-teal-50/60 p-5">
          <p className="text-sm font-bold text-teal-900">
            Required Glucose Tracking
          </p>
          <p className="mt-1 text-sm leading-6 text-teal-800">
            Record up to four readings each day and review your daily and
            monthly reports. Blood pressure, meals, activity and other health
            context are optional additions and are not required for glucose
            tracking.
          </p>
        </section>

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          Sweety is a tracking and reporting tool, not a diagnostic system.
          Interpret readings with your healthcare professional.
        </p>
      </div>
    </main>
  );
}
