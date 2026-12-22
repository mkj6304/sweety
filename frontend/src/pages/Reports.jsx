
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Download,
  FileText,
  RefreshCw,
  Droplet,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "../services/api";

const REPORT_TYPES = [
  { value: "daily", label: "Daily report" },
  { value: "month-to-date", label: "Month to date" },
  { value: "previous-month", label: "Previous month" },
];

function getLocalDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getPreviousMonthDate() {
  const now = new Date();
  now.setDate(1);
  now.setMonth(now.getMonth() - 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

function extractReport(response) {
  return response?.data?.report || response?.report || response?.data || response;
}

function extractReadings(report) {
  const candidates = [
    report?.readings,
    report?.data?.readings,
    report?.items,
  ];
  return candidates.find(Array.isArray) || [];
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
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function formatSlot(value) {
  const slots = {
    MORNING: "Morning",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner",
  };
  return slots[value] || value || "—";
}

function downloadCSV(readings, filename) {
  const headers = ["Date", "Time", "Reading Slot", "Glucose (mg/dL)"];
  const rows = readings.map((item) => [
    String(item.reading_date || "").slice(0, 10),
    String(item.reading_time || "").slice(0, 5),
    formatSlot(item.time_slot),
    item.glucose_value,
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [type, setType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadReport() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({ type });

      if (type !== "previous-month") {
        params.set("date", selectedDate);
      } else {
        params.set("date", selectedDate);
      }

      const response = await apiRequest(`/reports?${params.toString()}`);
      setReport(extractReport(response));
    } catch (err) {
      setReport(null);
      setError(err.message || "Unable to load this report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
  }, [type, selectedDate]);

  const readings = useMemo(
    () => extractReadings(report),
    [report]
  );

  const summary = report?.summary || report?.statistics || report || {};

  const count = Number(
    summary.count ?? summary.total_readings ?? summary.reading_count ?? readings.length
  );

  const average = summary.average ?? summary.avg ?? summary.average_glucose;
  const highest = summary.highest ?? summary.max ?? summary.highest_glucose;
  const lowest = summary.lowest ?? summary.min ?? summary.lowest_glucose;

  const chartData = readings.map((item) => ({
    slot: formatSlot(item.time_slot),
    glucose: Number(item.glucose_value),
  }));

  const reportTitle =
    REPORT_TYPES.find((item) => item.value === type)?.label || "Glucose report";

  const periodLabel = useMemo(() => {
    if (type === "daily") return selectedDate;

    if (type === "month-to-date") {
      return `1st of month – ${selectedDate}`;
    }

    const previous = new Date(`${selectedDate}T12:00:00`);
    previous.setDate(1);
    previous.setMonth(previous.getMonth() - 1);

    return previous.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [type, selectedDate]);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-700 p-2 text-white">
              <BarChart3 size={21} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Glucose reports</h1>
              <p className="text-xs text-slate-500">Review your recorded measurements</p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadReport}
            disabled={loading}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            aria-label="Refresh report"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            Required glucose tracking
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Reports & summaries
          </h2>
          <p className="mt-2 text-slate-500">
            Understand your recorded glucose measurements across different periods.
          </p>
        </div>

        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Report period
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-600"
              >
                {REPORT_TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Reference date
              </label>
              <input
                type="date"
                max={getLocalDate()}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-600"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarDays size={16} />
              {reportTitle}: {periodLabel}
            </p>

            <button
              type="button"
              onClick={() =>
                downloadCSV(readings, `sweety-${type}-report.csv`)
              }
              disabled={readings.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 px-4 py-2.5 text-sm font-semibold text-teal-800 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </section>

        {error && (
          <div role="alert" className="mt-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            <div>
              <p className="font-semibold">Report could not be loaded</p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center text-slate-500">
            Loading report...
          </div>
        ) : !error && report && (
          <>
            <section className="mt-7">
              <div className="mb-4 flex items-center gap-2">
                <Activity size={19} className="text-teal-700" />
                <h3 className="font-bold text-slate-900">Summary statistics</h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total readings"
                  value={count}
                  subtitle="Measurements in this period"
                  icon={Droplet}
                />
                <StatCard
                  title="Average glucose"
                  value={average != null ? Number(average).toFixed(1) : "--"}
                  subtitle="mg/dL"
                  icon={Activity}
                />
                <StatCard
                  title="Highest reading"
                  value={highest ?? "--"}
                  subtitle="mg/dL"
                  icon={TrendingUp}
                />
                <StatCard
                  title="Lowest reading"
                  value={lowest ?? "--"}
                  subtitle="mg/dL"
                  icon={TrendingDown}
                />
              </div>
            </section>

            <section className="mt-7 grid gap-6 lg:grid-cols-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
                <h3 className="font-bold text-slate-900">Recorded glucose values</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Individual measurements in this report
                </p>

                <div className="mt-5 h-72">
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="slot" tick={{ fontSize: 11 }} />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => [`${value} mg/dL`, "Glucose"]}
                        />
                        <Bar
                          dataKey="glucose"
                          fill="#0f766e"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <BarChart3 size={32} className="text-slate-300" />
                      <p className="mt-3 font-semibold text-slate-700">
                        No chart data available
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Recorded measurements will appear here.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                <div className="flex items-center gap-2">
                  <FileText size={19} className="text-teal-700" />
                  <h3 className="font-bold text-slate-900">Report overview</h3>
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  This report summarizes the glucose measurements saved during
                  the selected period. The statistics describe recorded values
                  only and do not establish a diagnosis.
                </p>
                <div className="mt-5 rounded-xl bg-teal-50 p-4">
                  <p className="text-sm font-semibold text-teal-900">
                    Data completeness
                  </p>
                  <p className="mt-1 text-sm text-teal-800">
                    {count} measurement(s) recorded in this period.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Detailed readings</h3>

              {readings.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No readings found for this report period.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Slot</th>
                        <th className="px-4 py-3">Glucose</th>
                      </tr>
                    </thead>
                    <tbody>
                      {readings.map((reading) => (
                        <tr
                          key={reading.id}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-4 py-4 text-sm text-slate-700">
                            {String(reading.reading_date || "").slice(0, 10)}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            {String(reading.reading_time || "").slice(0, 5)}
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-700">
                            {formatSlot(reading.time_slot)}
                          </td>
                          <td className="px-4 py-4 text-sm font-bold text-slate-900">
                            {reading.glucose_value} mg/dL
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
