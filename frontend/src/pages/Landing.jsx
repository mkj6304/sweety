
import {
  Activity,
  ArrowDown,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  LockKeyhole,
  Moon,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Utensils,
  Footprints,
  Droplets,
  Clock3,
} from "lucide-react";

import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

const features = [
  {
    icon: Activity,
    title: "Daily glucose tracking",
    description:
      "Record up to four glucose readings each day, organized by measurement slot. Update or remove entries whenever needed.",
    tag: "Core feature",
  },
  {
    icon: CalendarDays,
    title: "Clear health reports",
    description:
      "Review daily, month-to-date, and previous-month summaries with average, highest, lowest, and total readings.",
    tag: "Core feature",
  },
  {
    icon: HeartPulse,
    title: "Blood pressure journal",
    description:
      "Optionally record systolic and diastolic pressure, pulse, measurement time, and measurement setting.",
    tag: "Additional feature",
  },
  {
    icon: ClipboardList,
    title: "Daily health context",
    description:
      "Add optional information about sleep, stress, hydration, and how you felt that day.",
    tag: "Additional feature",
  },
  {
    icon: Utensils,
    title: "Meal and activity logs",
    description:
      "Keep optional records of meals, estimated carbohydrates, physical activity, and exercise duration.",
    tag: "Additional feature",
  },
  {
    icon: BarChart3,
    title: "Context-aware analytics",
    description:
      "Explore patterns across your recorded data, with sample-size indicators and clear explanations of limitations.",
    tag: "Additional feature",
  },
];

const workflow = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register securely and access your personal health-tracking workspace.",
  },
  {
    number: "02",
    title: "Record your readings",
    description:
      "Enter glucose readings in the appropriate daily time slots. Optional health logs are available separately.",
  },
  {
    number: "03",
    title: "Understand your trends",
    description:
      "Use reports and analytics to review recorded measurements and explore possible patterns over time.",
  },
];

function MiniMetric({ label, value, detail }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function DashboardPreview() {
  const bars = [34, 49, 42, 67, 54, 76, 61, 83, 58, 72, 48, 64];

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-5 rounded-[2rem] bg-teal-200/30 blur-3xl" />

      <div className="relative overflow-hidden rounded-3xl border border-white/70 bg-white p-5 shadow-2xl shadow-slate-900/10 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Activity size={21} />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Health overview</p>
              <p className="text-xs text-slate-500">Your tracking workspace</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            Dashboard preview
          </span>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <MiniMetric label="Readings" value="12" detail="Illustrative data" />
          <MiniMetric label="Average" value="112" detail="mg/dL · example" />
          <MiniMetric label="Tracked days" value="07" detail="Example period" />
        </div>

        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800">Glucose activity</p>
              <p className="mt-1 text-xs text-slate-500">
                Example visualization · not real patient data
              </p>
            </div>
            <TrendingUp className="text-teal-700" size={20} />
          </div>

          <div className="mt-5 flex h-32 items-end gap-2">
            {bars.map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-md bg-gradient-to-t from-teal-600 to-teal-300"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-slate-400">
            <span>Day 1</span>
            <span>Day 4</span>
            <span>Day 7</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
              <Droplets size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">Glucose</p>
              <p className="text-[11px] text-slate-500">Daily records</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
            <div className="rounded-lg bg-rose-50 p-2 text-rose-700">
              <HeartPulse size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">Blood pressure</p>
              <p className="text-[11px] text-slate-500">Optional records</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white shadow-lg shadow-teal-700/20">
              <Activity size={22} />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight">sweety</span>
              <p className="-mt-1 text-[10px] font-medium tracking-[0.18em] text-slate-400">
                HEALTH INTELLIGENCE
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a className="transition hover:text-teal-700" href="#home">Overview</a>
            <a className="transition hover:text-teal-700" href="#features">Features</a>
            <a className="transition hover:text-teal-700" href="#workflow">How it works</a>
            <a className="transition hover:text-teal-700" href="#responsible">Our approach</a>
          </div>

          
<div className="flex items-center gap-3">
  <Link
    to="/login"
    className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-teal-700 sm:inline-flex"
  >
    Sign in
  </Link>

  <Link
    to="/register"
    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800"
  >
    Get started <ArrowRight size={16} />
  </Link>
</div>

        </nav>
      </header>

      {/* Hero */}
      <section id="home" className="relative bg-gradient-to-br from-teal-50 via-white to-cyan-50">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="relative">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white/80 px-4 py-2 text-xs font-semibold text-teal-800 shadow-sm">
              <Sparkles size={15} />
              A smarter way to understand your health records
            </div>

            <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl">
              Your health data.
              <span className="mt-2 block text-teal-700">
                More meaningful.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
              Sweety brings daily blood glucose tracking, clear reports, and
              optional health context together in one organized workspace.
              Track consistently. Review your history. Explore patterns.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 font-semibold text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800"
              >
                Discover features <ArrowRight size={18} />
              </a>
              <a
                href="#workflow"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-800"
              >
                How it works <ArrowDown size={17} />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal-700" />
                Simple daily tracking
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-teal-700" />
                Clear historical reports
              </span>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>

      {/* Feature overview */}
      <section id="features" className="scroll-mt-24 px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
              What Sweety offers
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Essential tracking, with room for deeper insights.
            </h2>
            <p className="mt-5 leading-7 text-slate-600">
              Start with the glucose-tracking essentials. Add other health
              information only when you want to explore a broader picture.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              const isCore = feature.tag === "Core feature";

              return (
                <article
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-teal-900/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-700 group-hover:text-white">
                      <Icon size={23} />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                        isCore
                          ? "bg-teal-50 text-teal-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {feature.tag}
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-teal-100 bg-teal-50/70 p-5 sm:flex-row sm:items-center">
            <ShieldCheck className="shrink-0 text-teal-800" size={24} />
            <p className="text-sm leading-6 text-teal-950">
              <strong>Designed around the essentials:</strong> glucose tracking
              and its reports work independently. Blood pressure, meals,
              activity, sleep, and other context are optional additions.
            </p>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="scroll-mt-24 bg-slate-950 px-5 py-24 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-300">
              A simple workflow
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              From daily readings to a clearer picture.
            </h2>
            <p className="mt-5 leading-7 text-slate-300">
              A straightforward experience that keeps your records organized
              without making everyday tracking complicated.
            </p>
          </div>

          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {workflow.map((step) => (
              <div key={step.number} className="relative">
                <p className="text-5xl font-bold tracking-tight text-teal-400/80">
                  {step.number}
                </p>
                <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Responsible use */}
      <section id="responsible" className="scroll-mt-24 px-5 py-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-700">
              Built with responsibility
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Health information deserves context, not assumptions.
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              Sweety is designed to organize recorded measurements and help
              users explore their own data. Analytics should communicate
              uncertainty and data limitations rather than imply medical
              conclusions.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <LockKeyhole className="mt-1 shrink-0 text-teal-700" size={22} />
              <div>
                <h3 className="font-semibold text-slate-900">Account-protected records</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Personal records are associated with authenticated user
                  accounts and protected API access.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <BarChart3 className="mt-1 shrink-0 text-teal-700" size={22} />
              <div>
                <h3 className="font-semibold text-slate-900">Transparent analytics</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Trends and correlations are presented as observations, not
                  proof of cause and effect.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-slate-200 p-5">
              <ShieldCheck className="mt-1 shrink-0 text-teal-700" size={22} />
              <div>
                <h3 className="font-semibold text-slate-900">Not a diagnostic tool</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Sweety supports record-keeping and reflection. It does not
                  replace professional medical advice or diagnosis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="px-5 pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-teal-800 to-teal-600 px-7 py-12 text-white sm:px-12 sm:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-teal-100">
              Sweety · Health tracking
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Make every record count.
            </h2>
            <p className="mt-4 leading-7 text-teal-50">
              A more organized way to record glucose readings, review reports,
              and explore optional health context.
            </p>
            <a
              href="#home"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-teal-800 transition hover:bg-teal-50"
            >
              Back to top <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-5 py-7 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Sweety. Blood glucose and health tracking.</p>
          <p>For informational and record-keeping purposes only.</p>
        </div>
      </footer>
    </main>
  );
}
