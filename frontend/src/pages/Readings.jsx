
import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api";
import {
  Plus, Pencil, Trash2, RefreshCw, Droplet, X, AlertCircle
} from "lucide-react";

const SLOTS = [
  { value: "MORNING", label: "Morning" },
  { value: "AFTER_BREAKFAST", label: "After breakfast" },
  { value: "AFTER_LUNCH", label: "After lunch" },
  { value: "AFTER_DINNER", label: "After dinner" },
];

function todayDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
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

function ReadingForm({ initial, onSave, onCancel, saving, error }) {
  const [form, setForm] = useState(initial);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(form);
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Date</label>
          <input
            type="date"
            required
            max={todayDate()}
            value={form.reading_date}
            onChange={(e) => update("reading_date", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Time</label>
          <input
            type="time"
            required
            value={form.reading_time}
            onChange={(e) => update("reading_time", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Reading slot</label>
          <select
            required
            value={form.time_slot}
            onChange={(e) => update("time_slot", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 outline-none focus:border-teal-600"
          >
            <option value="">Select slot</option>
            {SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Glucose (mg/dL)</label>
          <input
            type="number"
            required
            min="40"
            max="600"
            step="1"
            value={form.glucose_value}
            onChange={(e) => update("glucose_value", e.target.value)}
            placeholder="e.g. 110"
            className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none focus:border-teal-600"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save reading"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Readings() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filterDate, setFilterDate] = useState("");

  const emptyForm = {
    reading_date: todayDate(),
    reading_time: new Date().toTimeString().slice(0, 5),
    time_slot: "",
    glucose_value: "",
  };

  const loadReadings = useCallback(async () => {
    setError("");
    try {
      const response = await apiRequest("/readings?page=1&limit=100");
      setReadings(extractReadings(response));
    } catch (err) {
      setError(err.message || "Unable to load readings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReadings();
  }, [loadReadings]);

  const filteredReadings = useMemo(() => {
    return [...readings]
      .filter((reading) => {
        return !filterDate || String(reading.reading_date).slice(0, 10) === filterDate;
      })
      .sort((a, b) => {
        const dateCompare = String(b.reading_date).localeCompare(String(a.reading_date));
        return dateCompare || String(b.reading_time).localeCompare(String(a.reading_time));
      });
  }, [readings, filterDate]);

  function startAdd() {
    setEditing(null);
    setFormError("");
    setShowForm(true);
  }

  function startEdit(reading) {
    setEditing(reading);
    setFormError("");
    setShowForm(true);
  }

  async function saveReading(form) {
    setFormError("");

    const glucose = Number(form.glucose_value);

    if (!Number.isInteger(glucose) || glucose < 40 || glucose > 600) {
      setFormError("Enter a whole-number glucose value between 40 and 600.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        glucose_value: glucose,
      };

      if (editing) {
        await apiRequest(`/readings/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/readings", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setShowForm(false);
      setEditing(null);
      await loadReadings();
    } catch (err) {
      setFormError(err.message || "Unable to save reading.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteReading(reading) {
    const confirmed = window.confirm(
      `Delete the ${reading.glucose_value} mg/dL reading from ${String(reading.reading_date).slice(0, 10)}?`
    );

    if (!confirmed) return;

    setError("");

    try {
      await apiRequest(`/readings/${reading.id}`, {
        method: "DELETE",
      });
      await loadReadings();
    } catch (err) {
      setError(err.message || "Unable to delete reading.");
    }
  }

  function slotLabel(value) {
    return SLOTS.find((slot) => slot.value === value)?.label || value;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-700 p-2 text-white">
              <Droplet size={21} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Glucose readings</h1>
              <p className="text-xs text-slate-500">Manage your recorded measurements</p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadReadings}
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
            aria-label="Refresh readings"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
              Required glucose tracking
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Your readings</h2>
            <p className="mt-2 text-slate-500">
              Add, review and manage your daily glucose measurements.
            </p>
          </div>

          <button
            type="button"
            onClick={startAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white hover:bg-teal-800"
          >
            <Plus size={19} />
            Add reading
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-6 flex gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {showForm && (
          <section className="mt-7 rounded-2xl border border-teal-100 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editing ? "Edit reading" : "Add a glucose reading"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditing(null);
                }}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <ReadingForm
              key={editing?.id || "new"}
              initial={
                editing
                  ? {
                      reading_date: String(editing.reading_date).slice(0, 10),
                      reading_time: String(editing.reading_time).slice(0, 5),
                      time_slot: editing.time_slot,
                      glucose_value: String(editing.glucose_value),
                    }
                  : emptyForm
              }
              onSave={saveReading}
              onCancel={() => {
                setShowForm(false);
                setEditing(null);
              }}
              saving={saving}
              error={formError}
            />
          </section>
        )}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Reading history</h3>
              <p className="mt-1 text-sm text-slate-500">
                {filteredReadings.length} reading(s) displayed
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Filter by date
              </label>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-600"
                />
                {filterDate && (
                  <button
                    type="button"
                    onClick={() => setFilterDate("")}
                    className="rounded-xl border border-slate-200 px-3 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">Loading readings...</p>
          ) : filteredReadings.length === 0 ? (
            <div className="py-14 text-center">
              <Droplet size={32} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">No readings found</p>
              <p className="mt-1 text-sm text-slate-500">
                {filterDate
                  ? "There are no readings for this date."
                  : "Add your first glucose reading to get started."}
              </p>
              {!filterDate && (
                <button
                  type="button"
                  onClick={startAdd}
                  className="mt-4 font-semibold text-teal-700 hover:text-teal-900"
                >
                  Add your first reading
                </button>
              )}
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Time</th>
                    <th className="px-4 py-3 font-semibold">Reading slot</th>
                    <th className="px-4 py-3 font-semibold">Glucose</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReadings.map((reading) => (
                    <tr key={reading.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {String(reading.reading_date).slice(0, 10)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {String(reading.reading_time).slice(0, 5)}
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-700">
                        {slotLabel(reading.time_slot)}
                      </td>
                      <td className="px-4 py-4">
                        <span className="font-bold text-slate-900">
                          {reading.glucose_value}
                        </span>
                        <span className="ml-1 text-xs text-slate-500">mg/dL</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(reading)}
                            aria-label="Edit reading"
                            className="rounded-lg p-2 text-slate-500 hover:bg-teal-50 hover:text-teal-700"
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReading(reading)}
                            aria-label="Delete reading"
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
