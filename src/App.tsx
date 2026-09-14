/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ScreeningProvider } from './context/ScreeningContext';
import Layout from './components/layout/Layout';

import Welcome from './pages/Welcome';
import Dashboard from './pages/Dashboard';
import OfficerLogin from './pages/OfficerLogin';
import DocumentScreening from './pages/DocumentScreening';
import OcrExtraction from './pages/OcrExtraction';
import DocumentValidation from './pages/DocumentValidation';
import TamperingDetection from './pages/TamperingDetection';
import FaceVerification from './pages/FaceVerification';
import RiskAssessment from './pages/RiskAssessment';
import Settings from './pages/Settings';
import ScreeningResult from './pages/ScreeningResult';
import HelpAbout from './pages/HelpAbout';
import Analytics from './pages/Analytics';
import ScreeningHistory from './pages/ScreeningHistory';
import Alerts from './pages/Alerts';

// Placeholder components


const About = () => (
  <div className="p-8 text-slate-400">About the System</div>
);

export default function App() {

  // =====================================================
  // GLOBAL THEME HANDLER
  // =====================================================

  useEffect(() => {

    const applyTheme = () => {

      const savedSettings = localStorage.getItem("aiShieldSettings");

      let theme = "System";

      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          theme = parsed.theme || "System";
        } catch {
          theme = "System";
        }
      }

      const root = document.documentElement;

      // Remove previous theme classes
      root.classList.remove(
        "dark",
        "ai-theme-light",
        "ai-theme-system"
      );

      // DARK
      if (theme === "Dark") {
        root.classList.add("dark");
      }

      // LIGHT
      else if (theme === "Light") {
        root.classList.add("ai-theme-light");
      }

      // SYSTEM
      else {
        root.classList.add("ai-theme-system");

        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;

        if (prefersDark) {
          root.classList.add("dark");
        } else {
          root.classList.add("ai-theme-light");
        }
      }
    };

    // Apply theme when application starts
    applyTheme();

    // Listen for theme changes from Settings
    window.addEventListener(
      "aiShieldThemeChange",
      applyTheme
    );

    // Cleanup
    return () => {
      window.removeEventListener(
        "aiShieldThemeChange",
        applyTheme
      );
    };

  }, []);

  return (
    <BrowserRouter>
      <ScreeningProvider>

        <Routes>

          {/* Welcome */}
          <Route path="/" element={<Welcome />} />

          {/* Officer Login */}
          <Route path="/login" element={<OfficerLogin />} />

          {/* Main Layout */}
          <Route element={<Layout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/screening"
              element={<DocumentScreening />}
            />

            <Route
              path="/ocr"
              element={<OcrExtraction />}
            />

            <Route
              path="/validation"
              element={<DocumentValidation />}
            />

            <Route
              path="/tampering"
              element={<TamperingDetection />}
            />

            <Route
              path="/face"
              element={<FaceVerification />}
            />

            <Route
              path="/risk"
              element={<RiskAssessment />}
            />

            <Route
              path="/result"
              element={<ScreeningResult />}
            />

            <Route
              path="/history"
              element={<ScreeningHistory />}
            />

            <Route
              path="/alerts"
              element={<Alerts />}
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

            <Route
              path="/about"
              element={<HelpAbout />}
            />

          </Route>

          {/* Unknown route */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </ScreeningProvider>
    </BrowserRouter>
  );
}
















