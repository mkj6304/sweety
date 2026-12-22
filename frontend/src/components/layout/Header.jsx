
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  UserRound,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName = user?.name || "User";
  const email = user?.email || "";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
      setAccountOpen(false);
    }
  }

  return (
    <header className="relative z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:h-20 lg:px-8">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          Health Workspace
        </p>
        <p className="hidden text-xs text-slate-500 sm:block">
          Manage your health records in one place
        </p>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setAccountOpen((open) => !open)}
          aria-expanded={accountOpen}
          aria-label="Open account menu"
          className="flex items-center gap-2 rounded-xl p-2 transition hover:bg-slate-50"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
            {initials || "U"}
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
              {displayName}
            </p>
            <p className="text-xs text-slate-500">Account</p>
          </div>

          <ChevronDown size={16} className="text-slate-500" />
        </button>

        {accountOpen && (
          <>
            <button
              type="button"
              aria-label="Close account menu"
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setAccountOpen(false)}
            />

            <div className="absolute right-0 top-14 z-20 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                    {initials || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-2">
                <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600">
                  <UserRound size={17} />
                  <span>Signed-in account</span>
                </div>

                <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-xs text-slate-500">
                  <ShieldCheck size={17} />
                  <span>Your session is protected</span>
                </div>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {loggingOut ? "Logging out..." : "Log out"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
