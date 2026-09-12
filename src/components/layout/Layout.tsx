import React from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  FileScan,
  ScanText,
  FileCheck2,
  ShieldAlert,
  UserCheck,
  Activity,
  History,
  Bell,
  BarChart3,
  Settings as SettingsIcon,
  HelpCircle,
  Menu,
  X,
  Search,
  LogOut,
} from "lucide-react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { cn } from "@/src/lib/utils";

function Sidebar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Document Screening", path: "/screening", icon: FileScan },
    { name: "OCR Extraction", path: "/ocr", icon: ScanText },
    { name: "Validation", path: "/validation", icon: FileCheck2 },
    { name: "Tampering Detection", path: "/tampering", icon: ShieldAlert },
    { name: "Face Verification", path: "/face", icon: UserCheck },
    { name: "Risk Assessment", path: "/risk", icon: Activity },
    { name: "Screening History", path: "/history", icon: History },
    { name: "Alerts", path: "/alerts", icon: Bell },
    { name: "Analytics", path: "/analytics", icon: BarChart3 },
  ];

  const bottomItems = [
    { name: "Settings", path: "/settings", icon: SettingsIcon },
    { name: "Help & About", path: "/about", icon: HelpCircle },
  ];

  return (
    <>
      {/* Mobile button */}
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      >
        {mobileOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-transparent lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950",
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500">
            <ShieldCheck
              size={21}
              strokeWidth={2.5}
              className="text-white"
            />
          </div>

          <div>
            <div className="text-sm font-bold tracking-wide text-slate-900 dark:text-white">
              AI SHIELD
            </div>

            <div className="text-[9px] font-bold tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
              SECURE SCAN
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-5">

          <div className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Main Menu
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all",
                    isActive
                      ? "border-cyan-100 bg-cyan-50 text-cyan-700 dark:border-cyan-900/50 dark:bg-cyan-950/50 dark:text-cyan-400"
                      : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-cyan-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-cyan-400"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      size={17}
                      className={
                        isActive
                          ? "text-cyan-600 dark:text-cyan-400"
                          : "text-slate-400 group-hover:text-cyan-600 dark:text-slate-500"
                      }
                    />

                    <span className="truncate">
                      {item.name}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="my-5 border-t border-slate-200 dark:border-slate-800" />

          <div className="mb-2 px-3 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
            System
          </div>

          <nav className="space-y-1">
            {bottomItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "group flex items-center gap-3 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all",
                    isActive
                      ? "border-cyan-100 bg-cyan-50 text-cyan-700 dark:border-cyan-900/50 dark:bg-cyan-950/50 dark:text-cyan-400"
                      : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-cyan-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-cyan-400"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      size={17}
                      className={
                        isActive
                          ? "text-cyan-600 dark:text-cyan-400"
                          : "text-slate-400 group-hover:text-cyan-600 dark:text-slate-500"
                      }
                    />

                    <span>
                      {item.name}
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* System status */}
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">

            <div className="mb-3 flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                System Status
              </span>

              <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                ONLINE
              </span>
            </div>

            <div className="mb-2 flex items-center gap-2 text-[10px] text-slate-600 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              AI Engine Online
            </div>

            <div className="flex items-center gap-2 text-[10px] text-slate-600 dark:text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Secure Database Active
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("aiShieldLoggedIn");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950 lg:px-8">

      {/* Search */}
      <div className="ml-12 lg:ml-0">
        <div className="hidden h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 sm:flex dark:border-slate-700 dark:bg-slate-900">

          <Search
            size={16}
            className="text-slate-400"
          />

          <input
            type="text"
            placeholder="Search documents..."
            className="w-48 border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-0 dark:text-slate-200"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">

        {/* Alerts - NO COUNT */}
        <button
          type="button"
          title="Alerts"
          onClick={() => navigate("/alerts")}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white"
        >
          <Bell size={19} />
        </button>

        {/* Profile */}
        <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex dark:border-slate-800">

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-100 text-xs font-bold text-cyan-700 dark:bg-cyan-950 dark:text-cyan-400">
            SO
          </div>

          <div className="hidden lg:block">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Screening Officer
            </p>

            <p className="text-[10px] text-slate-400">
              Secure Session
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          title="Logout"
          onClick={handleLogout}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default function Layout() {
  return (
    <div className="flex h-screen min-h-screen overflow-hidden bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">

        <Header />

        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          <div className="min-h-full p-4 lg:p-8">
            <Outlet />
          </div>
        </main>

        <footer className="hidden h-10 shrink-0 items-center justify-between border-t border-slate-200 bg-white px-8 md:flex dark:border-slate-800 dark:bg-slate-950">

          <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400">
            <span className="font-bold text-cyan-600 dark:text-cyan-400">
              AI SHIELD
            </span>
            <span>•</span>
            <span>SECURE</span>
            <span>•</span>
            <span>ACCURATE</span>
            <span>•</span>
            <span>TRUSTED</span>
          </div>

          <span className="text-[10px] text-slate-400">
            AI-Powered Document Verification
          </span>

        </footer>
      </div>
    </div>
  );
}