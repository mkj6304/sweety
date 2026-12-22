
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  FileBarChart,
  ChartLine,
  HeartPulse,
  ChevronRight,
} from "lucide-react";
import { CodeXml } from "lucide-react";

const navigation = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { name: "Glucose Readings", path: "/readings", icon: Activity },
      { name: "Reports", path: "/reports", icon: FileBarChart },
      { name: "Analytics", path: "/analytics", icon: ChartLine },
      {
  name: "API Documentation",
  path: "/api-docs",
  icon: CodeXml,
}
    ],

    
  },
];

export default function Sidebar() {
  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center gap-3 px-5 lg:h-20">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl font-bold text-white">
          S
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Sweety
          </h1>
          <p className="text-xs text-slate-500">Health Intelligence</p>
        </div>
      </div>

      <div className="px-3 pb-4 pt-3 lg:px-4 lg:pt-6">
        {navigation.map((section) => (
          <div key={section.label} className="mb-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {section.label}
            </p>

            <nav className="flex gap-2 overflow-x-auto lg:flex-col">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`
                    }
                  >
                    <Icon size={19} />
                    <span>{item.name}</span>
                    <ChevronRight
                      size={15}
                      className="ml-auto hidden lg:block"
                    />
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="hidden px-5 pb-6 lg:block">
        <div className="rounded-2xl bg-slate-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-emerald-700">
            <HeartPulse size={18} />
            <span className="text-sm font-semibold">Your health matters</span>
          </div>
          <p className="text-xs leading-5 text-slate-500">
            Track your readings consistently and use your reports to discuss
            trends with your healthcare professional.
          </p>
        </div>
      </div>
    </aside>
  );
}
