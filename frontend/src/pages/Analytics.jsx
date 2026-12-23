//Analytics
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  HeartPulse,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Droplets,
  Moon,
  Utensils,
  Footprints,
} from "lucide-react";
import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  BarChart,
  Bar,
} from "recharts";

import { apiRequest } from "../services/api";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

const number = (value) => {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
};

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-gray-200 rounded-2xl p-5 shadow-sm ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-start gap-3 mb-5">
    <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
      <Icon size={20} />
    </div>
    <div>
      <h2 className="font-semibold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
  </div>
);

const EmptyChart = ({ message = "No records available for this period." }) => (
  <div className="h-64 flex items-center justify-center text-sm text-gray-400">
    {message}
  </div>
);

const StatCard = ({ title, value, unit, icon: Icon, description }) => (
  <Card>
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500">{title}</p>
      <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
        <Icon size={19} />
      </div>
    </div>
    <div className="mt-3 flex items-baseline gap-1">
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      {unit && <span className="text-sm text-gray-500">{unit}</span>}
    </div>
    <p className="text-xs text-gray-400 mt-2">{description}</p>
  </Card>
);

function Analytics() {
  const [draftStart, setDraftStart] = useState(daysAgo(89));
  const [draftEnd, setDraftEnd] = useState(today());
  const [dateRange, setDateRange] = useState({
    startDate: daysAgo(89),
    endDate: today(),
  });

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiRequest(
        `/analytics?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`
      );

      const result = response?.data?.analytics;

      if (!result) {
        throw new Error("Analytics data was not returned by the server.");
      }

      setAnalytics(result);
    } catch (err) {
      setError(err.message || "Unable to load analytics.");
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const applyPreset = (days) => {
    const start = daysAgo(days - 1);
    const end = today();

    setDraftStart(start);
    setDraftEnd(end);
    setDateRange({ startDate: start, endDate: end });
  };

  const applyCustomRange = () => {
    if (!draftStart || !draftEnd || draftStart > draftEnd) {
      setError("Please select a valid date range.");
      return;
    }

    setDateRange({
      startDate: draftStart,
      endDate: draftEnd,
    });
  };

  if (loading && !analytics) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <RefreshCw className="animate-spin text-indigo-600 mr-3" />
        <span className="text-gray-500">Loading analytics...</span>
      </div>
    );
  }

  const glucose = analytics?.glucose;
  const bp = analytics?.blood_pressure;
  const context = analytics?.daily_context || [];
  const meals = analytics?.meals || [];
  const activities = analytics?.activities || [];
  const correlations = analytics?.correlations || [];

  const glucoseData = (glucose?.daily_data || []).map((item) => ({
    ...item,
    dateLabel: formatDate(item.date),
    glucose_average: number(item.glucose_average),
    glucose_highest: number(item.glucose_highest),
    glucose_lowest: number(item.glucose_lowest),
  }));

  const bpData = (bp?.daily_data || []).map((item) => ({
    ...item,
    dateLabel: formatDate(item.date),
    average_systolic: number(item.average_systolic),
    average_diastolic: number(item.average_diastolic),
  }));

  const slotData = (glucose?.time_slot_analysis || []).map((item) => ({
    ...item,
    label: item.time_slot.replaceAll("_", " "),
    average: number(item.average_glucose),
  }));

  const contextData = context.map((item) => ({
    ...item,
    dateLabel: formatDate(item.date),
    sleep_hours: number(item.sleep_hours),
    stress_level: number(item.stress_level),
  }));

  const mealData = meals.map((item) => ({
    ...item,
    dateLabel: formatDate(item.date),
    total_estimated_carbs: number(item.total_estimated_carbs),
  }));

  const activityData = activities.map((item) => ({
    ...item,
    dateLabel: formatDate(item.date),
    activity_minutes: number(item.activity_minutes),
  }));

  const totalReadings = number(glucose?.total_readings);
  const totalDays = glucoseData.length;

  const averageGlucose =
    totalReadings > 0
      ? (
          glucoseData.reduce(
            (sum, item) =>
              sum + item.glucose_average * item.reading_count,
            0
          ) / totalReadings
        ).toFixed(1)
      : "--";

  const highestGlucose =
    glucoseData.length > 0
      ? Math.max(...glucoseData.map((item) => item.glucose_highest))
      : "--";

  const lowestGlucose =
    glucoseData.length > 0
      ? Math.min(...glucoseData.map((item) => item.glucose_lowest))
      : "--";

  const correlationColor = (status) => {
    if (status === "EXPLORATORY") return "bg-blue-50 text-blue-700";
    if (status === "PRELIMINARY") return "bg-amber-50 text-amber-700";
    return "bg-gray-100 text-gray-600";
  };

  const correlationValue = (value) =>
    value === null || value === undefined
      ? "Not available"
      : number(value).toFixed(3);

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Health Analytics</h1>
          <p className="text-gray-500 mt-1">
            Explore trends and patterns across your recorded health data.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Date filters */}
      <Card>
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays size={19} className="text-indigo-600" />
          <h2 className="font-semibold text-gray-900">Analysis period</h2>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {[
            { label: "7 days", days: 7 },
            { label: "30 days", days: 30 },
            { label: "90 days", days: 90 },
            { label: "120 days", days: 120 },
          ].map((preset) => (
            <button
              key={preset.days}
              onClick={() => applyPreset(preset.days)}
              className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-indigo-50 hover:border-indigo-200"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-end gap-3">
          <div className="w-full">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Start date
            </label>
            <input
              type="date"
              value={draftStart}
              max={draftEnd || today()}
              onChange={(e) => setDraftStart(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <div className="w-full">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              End date
            </label>
            <input
              type="date"
              value={draftEnd}
              min={draftStart}
              max={today()}
              onChange={(e) => setDraftEnd(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm"
            />
          </div>

          <button
            onClick={applyCustomRange}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
          >
            Apply
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-3">
          Showing {dateRange.startDate} to {dateRange.endDate}
        </p>
      </Card>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div className="text-sm">{error}</div>
        </div>
      )}

      {loading && analytics && (
        <p className="text-sm text-indigo-600">Updating analytics...</p>
      )}

      {!analytics ? (
        <Card>
          <EmptyChart message="Analytics could not be loaded. Please try refreshing." />
        </Card>
      ) : (
        <>
          {/* Glucose overview */}
          <div>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Glucose overview
              </h2>
              <p className="text-sm text-gray-500">
                Your recorded blood glucose measurements.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Total readings"
                value={totalReadings}
                icon={Activity}
                description={`${totalDays} days with glucose records`}
              />
              <StatCard
                title="Average glucose"
                value={averageGlucose}
                unit="mg/dL"
                icon={TrendingUp}
                description="Weighted average of recorded readings"
              />
              <StatCard
                title="Highest recorded"
                value={highestGlucose}
                unit="mg/dL"
                icon={TrendingUp}
                description="Highest individual reading in this period"
              />
              <StatCard
                title="Lowest recorded"
                value={lowestGlucose}
                unit="mg/dL"
                icon={TrendingDown}
                description="Lowest individual reading in this period"
              />
            </div>
          </div>

          {/* Glucose trend */}
          <Card>
            <SectionTitle
              icon={Activity}
              title="Glucose trend"
              subtitle="Daily average, highest and lowest recorded values (mg/dL)"
            />

            {glucoseData.length ? (
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={glucoseData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="dateLabel"
                      tick={{ fontSize: 11 }}
                      minTickGap={25}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="glucose_average"
                      name="Daily average"
                      stroke="#4f46e5"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="glucose_highest"
                      name="Highest"
                      stroke="#ef4444"
                      strokeWidth={1.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="glucose_lowest"
                      name="Lowest"
                      stroke="#10b981"
                      strokeWidth={1.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </Card>

          {/* Time slot analysis */}
          <Card>
            <SectionTitle
              icon={CalendarDays}
              title="Glucose by time slot"
              subtitle="Average glucose across your four daily reading slots"
            />

            {slotData.length ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={slotData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={145}
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="average"
                      name="Average glucose (mg/dL)"
                      fill="#6366f1"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart />
            )}
          </Card>

          {/* Blood pressure */}
          <Card>
            <SectionTitle
              icon={HeartPulse}
              title="Blood pressure trends"
              subtitle={`${number(bp?.days_with_readings)} days with BP readings. Values are daily averages (mmHg).`}
            />

            {bpData.length ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bpData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="dateLabel"
                      tick={{ fontSize: 11 }}
                      minTickGap={25}
                    />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="average_systolic"
                      name="Systolic"
                      stroke="#e11d48"
                      strokeWidth={2}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="average_diastolic"
                      name="Diastolic"
                      stroke="#2563eb"
                      strokeWidth={2}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyChart message="No blood pressure records in this period." />
            )}

            <p className="text-xs text-gray-400 mt-3">
              Individual readings and trends are not a diagnosis. BP interpretation
              should consider repeated measurements and clinical context.
            </p>
          </Card>

          {/* Lifestyle */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Lifestyle patterns
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Explore recorded sleep, meals and physical activity.
            </p>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <Card>
                <SectionTitle
                  icon={Moon}
                  title="Sleep duration"
                  subtitle="Recorded sleep hours per day"
                />
                {contextData.length ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={contextData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} minTickGap={25} />
                        <YAxis />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="sleep_hours"
                          name="Sleep (hours)"
                          stroke="#8b5cf6"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </Card>

              <Card>
                <SectionTitle
                  icon={Utensils}
                  title="Estimated meal carbohydrates"
                  subtitle="Daily estimated carbohydrate totals (grams)"
                />
                {mealData.length ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={mealData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} minTickGap={25} />
                        <YAxis />
                        <Tooltip />
                        <Bar
                          dataKey="total_estimated_carbs"
                          name="Estimated carbs (g)"
                          fill="#f59e0b"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </Card>

              <Card className="xl:col-span-2">
                <SectionTitle
                  icon={Footprints}
                  title="Physical activity"
                  subtitle="Recorded activity duration per day (minutes)"
                />
                {activityData.length ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activityData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 10 }} minTickGap={25} />
                        <YAxis />
                        <Tooltip />
                        <Bar
                          dataKey="activity_minutes"
                          name="Activity (minutes)"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyChart />
                )}
              </Card>
            </div>
          </div>

          {/* Correlations */}
          <Card>
            <SectionTitle
              icon={Droplets}
              title="Lifestyle correlations"
              subtitle="Statistical associations between recorded factors and glucose"
            />

            {correlations.length ? (
              <div className="space-y-3">
                {correlations.map((item) => (
                  <div
                    key={item.factor}
                    className="border border-gray-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-gray-900">
                        {item.factor.replaceAll("_", " ")}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">
                        r = {correlationValue(item.correlation)}
                      </span>
                      <span className="text-xs text-gray-500">
                        n = {item.sample_size}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${correlationColor(item.status)}`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyChart message="Not enough data to calculate correlations." />
            )}

            <p className="text-xs text-gray-400 mt-4">
              Correlation describes an observed statistical association. It does
              not prove that one factor causes another. Results depend on the
              quantity and quality of available records.
            </p>
          </Card>

          {/* Disclaimer */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex gap-3">
              <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={19} />
              <div>
                <h3 className="font-semibold text-amber-900 text-sm">
                  Health information notice
                </h3>
                <p className="text-sm text-amber-800 mt-1">
                  {analytics.disclaimer}
                </p>
                <p className="text-xs text-amber-700 mt-2">
                  These analytics are intended for record review and educational
                  purposes, not diagnosis or treatment decisions.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
