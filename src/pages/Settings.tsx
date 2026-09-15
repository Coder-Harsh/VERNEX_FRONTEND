import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Camera,
  FileText,
  Save,
  CheckCircle2,
  Lock,
  LogOut,
  User,
} from "lucide-react";

interface SettingsData {
  theme: string;
  notifications: boolean;
  screeningNotifications: boolean;
  alertNotifications: boolean;
  language: string;
  recentActivity: boolean;
  riskStatistics: boolean;
  systemStatus: boolean;
  preferredCamera: string;
  ocrLanguage: string;
  autoEnhancement: boolean;
  automaticOCR: boolean;
}

const defaultSettings: SettingsData = {
  theme: "Light",
  notifications: true,
  screeningNotifications: true,
  alertNotifications: true,
  language: "English",
  recentActivity: true,
  riskStatistics: true,
  systemStatus: true,
  preferredCamera: "Default Camera",
  ocrLanguage: "English",
  autoEnhancement: true,
  automaticOCR: true,
};

export default function Settings() {
  const navigate = useNavigate();

  const [settings, setSettings] =
    useState<SettingsData>(defaultSettings);

  const [saved, setSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  /* =====================================================
     APPLY THEME
  ===================================================== */

  const applyTheme = (theme: string) => {
    const root = document.documentElement;

    root.classList.remove(
      "dark",
      "ai-theme-light",
      "ai-theme-system"
    );

    if (theme === "Dark") {
      root.classList.add("dark");
    } else {
      // Light is the default AI SHIELD appearance
      root.classList.add("ai-theme-light");
    }
  };

  /* =====================================================
     LOAD SAVED SETTINGS
  ===================================================== */

  useEffect(() => {
    const stored = localStorage.getItem("aiShieldSettings");

    if (!stored) {
      applyTheme("Light");
      return;
    }

    try {
      const parsed = JSON.parse(stored);

      const merged: SettingsData = {
        ...defaultSettings,
        ...parsed,
      };

      setSettings(merged);
      applyTheme(merged.theme);
    } catch (error) {
      console.error("Unable to load settings:", error);

      setSettings(defaultSettings);
      applyTheme("Light");
    }
  }, []);

  /* =====================================================
     UPDATE SETTING
  ===================================================== */

  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    if (key === "theme") {
      applyTheme(value as string);
    }

    // Notify the rest of the application
    window.dispatchEvent(
      new CustomEvent("aiShieldSettingsChange", {
        detail: {
          key,
          value,
        },
      })
    );
  };

  /* =====================================================
     SAVE SETTINGS
  ===================================================== */

  const saveChanges = () => {
    localStorage.setItem(
      "aiShieldSettings",
      JSON.stringify(settings)
    );

    applyTheme(settings.theme);

    // Tell other pages that settings changed
    window.dispatchEvent(
      new Event("aiShieldThemeChange")
    );

    window.dispatchEvent(
      new CustomEvent("aiShieldLanguageChange", {
        detail: settings.language,
      })
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  /* =====================================================
     PASSWORD UPDATE
  ===================================================== */

  const updatePassword = () => {
    setPasswordMessage("");

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      setPasswordMessage(
        "Please fill in all password fields."
      );
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage(
        "New password must contain at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage(
        "New passwords do not match."
      );
      return;
    }

    const savedPassword =
      localStorage.getItem("aiShieldPassword") ||
      "admin123";

    if (currentPassword !== savedPassword) {
      setPasswordMessage(
        "Current password is incorrect."
      );
      return;
    }

    localStorage.setItem(
      "aiShieldPassword",
      newPassword
    );

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setPasswordMessage(
      "Password updated successfully."
    );
  };

  /* =====================================================
     LOGOUT
  ===================================================== */

  const handleLogout = () => {
    localStorage.removeItem("aiShieldLoggedIn");
    navigate("/login");
  };

  return (
    <div className="min-h-full bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="mb-8">
        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 dark:border-cyan-900/50 dark:bg-cyan-950/40">
            <SettingsIcon
              size={22}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Settings
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Configure AI SHIELD system preferences
            </p>
          </div>

        </div>
      </div>

      {/* =================================================
          APPEARANCE
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <SettingsIcon
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Appearance
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize the application appearance
            </p>
          </div>

        </div>

        <div className="max-w-md">

          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Theme
          </label>

          <select
            value={settings.theme}
            onChange={(e) =>
              updateSetting(
                "theme",
                e.target.value
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-900/50"
          >
            <option value="Light" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              Light
            </option>

            <option value="Dark" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              Dark
            </option>
          </select>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Light mode is recommended for the AI SHIELD dashboard.
          </p>

        </div>
      </section>

      {/* =================================================
          NOTIFICATIONS
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <Bell
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Notifications
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage system notifications
            </p>
          </div>

        </div>

        <div className="space-y-5">

          <ToggleRow
            title="Enable Notifications"
            description="Allow AI SHIELD to display notifications"
            enabled={settings.notifications}
            onChange={(value) =>
              updateSetting(
                "notifications",
                value
              )
            }
          />

          <ToggleRow
            title="Screening Notifications"
            description="Receive notifications when screening is completed"
            enabled={settings.screeningNotifications}
            onChange={(value) =>
              updateSetting(
                "screeningNotifications",
                value
              )
            }
          />

          <ToggleRow
            title="Alert Notifications"
            description="Receive notifications for high-risk results"
            enabled={settings.alertNotifications}
            onChange={(value) =>
              updateSetting(
                "alertNotifications",
                value
              )
            }
          />

        </div>
      </section>

      {/* =================================================
          SCREENING PREFERENCES
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <Shield
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Screening Preferences
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure document screening behavior
            </p>
          </div>

        </div>

        <div className="space-y-5">

          <ToggleRow
            title="Automatic OCR"
            description="Automatically extract text from uploaded documents"
            enabled={settings.automaticOCR}
            onChange={(value) =>
              updateSetting(
                "automaticOCR",
                value
              )
            }
          />

          <ToggleRow
            title="Automatic Image Enhancement"
            description="Enhance document images before analysis"
            enabled={settings.autoEnhancement}
            onChange={(value) =>
              updateSetting(
                "autoEnhancement",
                value
              )
            }
          />

          <ToggleRow
            title="Recent Activity"
            description="Show recent screening activity on the dashboard"
            enabled={settings.recentActivity}
            onChange={(value) =>
              updateSetting(
                "recentActivity",
                value
              )
            }
          />

          <ToggleRow
            title="Risk Statistics"
            description="Display risk statistics on the dashboard"
            enabled={settings.riskStatistics}
            onChange={(value) =>
              updateSetting(
                "riskStatistics",
                value
              )
            }
          />

          <ToggleRow
            title="System Status"
            description="Display system health information"
            enabled={settings.systemStatus}
            onChange={(value) =>
              updateSetting(
                "systemStatus",
                value
              )
            }
          />

        </div>
      </section>

      {/* =================================================
          CAMERA & OCR
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <Camera
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Camera & OCR
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure camera and OCR preferences
            </p>
          </div>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {/* CAMERA */}

          <div>

            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Preferred Camera
            </label>

            <select
              value={settings.preferredCamera}
              onChange={(e) =>
                updateSetting(
                  "preferredCamera",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-900/50"
            >
              <option value="Default Camera" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                Default Camera
              </option>

              <option value="Integrated Camera" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                Integrated Camera
              </option>

              <option value="External Camera" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                External Camera
              </option>
            </select>

          </div>

          {/* OCR */}

          <div>

            <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
              OCR Language
            </label>

            <select
              value={settings.ocrLanguage}
              onChange={(e) =>
                updateSetting(
                  "ocrLanguage",
                  e.target.value
                )
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-900/50"
            >
              <option value="English" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                English
              </option>

              <option value="Hindi" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                Hindi
              </option>

              <option value="English + Hindi" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                English + Hindi
              </option>
            </select>

          </div>

        </div>
      </section>

      {/* =================================================
          LANGUAGE
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <FileText
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Language
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose the application language
            </p>
          </div>

        </div>

        <div className="max-w-md">

          <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Application Language
          </label>

          <select
            value={settings.language}
            onChange={(e) =>
              updateSetting(
                "language",
                e.target.value
              )
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:ring-cyan-900/50"
          >
            <option value="English" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              English
            </option>

            <option value="Hindi" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              Hindi
            </option>
          </select>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            The selected language is saved for the AI SHIELD application.
          </p>

        </div>
      </section>

      {/* =================================================
          SECURITY
      ================================================= */}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-cyan-50 p-2 dark:bg-cyan-950/40">
            <Lock
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Security
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage account security
            </p>
          </div>

        </div>

        {/* PASSWORD */}

       
        {/* SESSION */}

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 dark:bg-cyan-950">
            <User
              size={18}
              className="text-cyan-600"
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white dark:text-white">
              Screening Officer One
            </p>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current active session
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2 text-xs font-medium text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Active
          </div>

        </div>
      </section>

      {/* =================================================
          ACTION BUTTONS
      ================================================= */}

      <div className="mb-8 flex flex-wrap items-center gap-3">

        {/* SAVE */}

        <button
          onClick={saveChanges}
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-cyan-600"
        >

          {saved ? (
            <CheckCircle2 size={18} />
          ) : (
            <Save size={18} />
          )}

          {saved
            ? "SAVED"
            : "SAVE CHANGES"}

        </button>

        {/* LOGOUT */}

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-6 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          <LogOut size={18} />
          LOGOUT
        </button>

      </div>

    </div>
  );
}

/* =====================================================
   TOGGLE COMPONENT
===================================================== */

function ToggleRow({
  title,
  description,
  enabled,
  onChange,
}: {
  title: string;
  description: string;
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-slate-100 pb-4 last:border-0 dark:border-slate-800">

      <div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {title}
        </p>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 dark:text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        aria-label={`Toggle ${title}`}
        onClick={() => onChange(!enabled)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          enabled
            ? "bg-cyan-500"
            : "bg-slate-300 dark:bg-slate-700"
        }`}
      >

        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            enabled
              ? "translate-x-6"
              : "translate-x-1"
          }`}
        />

      </button>

    </div>
  );
}