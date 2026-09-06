/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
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
import ScreeningResult from './pages/ScreeningResult';

// Placeholder components for the rest
const ScreeningHistory = () => <div className="p-8 text-slate-400">Screening History Module</div>;
const Alerts = () => <div className="p-8 text-slate-400">Alerts Module</div>;
const Analytics = () => <div className="p-8 text-slate-400">Analytics Module</div>;
const Settings = () => <div className="p-8 text-slate-400">Settings Module</div>;
const About = () => <div className="p-8 text-slate-400">About the System</div>;

export default function App() {
  return (
    <BrowserRouter>
      <ScreeningProvider>
        <Routes>
// purani line(phle welcome page):
<Route path="/" element={<Welcome />} />
<Route path="/login" element={<OfficerLogin />} />  {/* Yeh nayi line hai */}          
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/screening" element={<DocumentScreening />} />
            <Route path="/ocr" element={<OcrExtraction />} />
            <Route path="/validation" element={<DocumentValidation />} />
            <Route path="/tampering" element={<TamperingDetection />} />
            <Route path="/face" element={<FaceVerification />} />
            <Route path="/risk" element={<RiskAssessment />} />
            <Route path="/result" element={<ScreeningResult />} />
            
            <Route path="/history" element={<ScreeningHistory />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/about" element={<About />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ScreeningProvider>
    </BrowserRouter>
  );
}
