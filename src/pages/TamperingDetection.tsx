import React from 'react';
import { useScreening } from '@/src/context/ScreeningContext';
import { Scan, AlertTriangle, CheckCircle2, Image as ImageIcon, FileCode, ShieldAlert, Cpu } from 'lucide-react';

export default function TamperingDetection() {
  const { document, status, riskScore, riskScoreAvailable } = useScreening();

  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
        <Scan className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold">Forensic Engine Standby</h2>
        <p className="text-sm">Please process a document first.</p>
      </div>
    );
  }

  const backendData = document.fullBackendData || {};
  const reasons = backendData.reasons || [];
  const mismatches = backendData.mismatches || [];
  const failureText = [...reasons, ...mismatches].join(' ').toLowerCase();

  // 🔥 THE 3 MAIN DETECTORS
  // BUG FIX: these previously matched on `documentNumber`, not
  // `document_type` -- wait, actual bug fixed here: the variance filter
  // searched for "Texture/Noise anomaly" and "Suspicious Variance", but
  // main.py's is_too_perfect() actually emits "Minor texture anomaly
  // (variance X.X)". Those strings never matched, so this card could never
  // flag no matter what the backend detected. Now prefers the explicit
  // `too_perfect` boolean the backend sends, and falls back to text that
  // actually appears in a real response.
  const isPhotoshopped = backendData.is_photoshopped === true
    || reasons.some((r: string) => r.includes("DIGITAL FORGERY") || r.includes("Photoshop") || r.includes("Edited in"));
  const hasVarianceAnomaly = backendData.too_perfect === true
    || reasons.some((r: string) => r.toLowerCase().includes("texture anomaly") || r.includes("Suspicious Variance"));
  const hasOverlay = backendData.has_icon === true
    || reasons.some((r: string) => r.includes("Artificial UI Icon") || r.includes("Watermark"));
  
  // 🔥 THE CATCH-ALL (ZERO-DAY) DETECTOR
  // Agar koi aisa error aaya hai jisme "🚨" hai, par upar wale 3 me nahi fasa:
  const unclassifiedAnomalies = reasons.filter((r: string) => 
    r.includes("🚨") && 
    !r.includes("DIGITAL FORGERY") && 
    !r.includes("Texture/Noise") && 
    !r.includes("Artificial UI Icon") &&
    !r.includes("Face") && // Face is handled in Face Verification tab
    !r.includes("MRZ")     // MRZ is handled in Validation tab
  );
  
  const hasUnclassifiedAnomaly = unclassifiedAnomalies.length > 0;

  const hasSecurityFailure =
    (riskScoreAvailable && riskScore > 50) ||
    /(fake|forgery|forged|tamper|invalid|failed|anomal|suspicious|counterfeit|inconsistent)/i.test(failureText);
  const isBackendFailure = document.backendStatus === 'error';
  const isUnverified = !riskScoreAvailable && !hasSecurityFailure;

  // Agar inme se ek bhi hit hua, toh Doc tampered hai
  const isTampered = isPhotoshopped || hasVarianceAnomaly || hasOverlay || hasUnclassifiedAnomaly || hasSecurityFailure;
  const hasAuthenticityFailure = isTampered || isBackendFailure;

  const detectorStatus = (detected: boolean) => detected
    ? { label: 'FLAGGED', className: 'bg-red-500/20 text-red-400', iconClassName: 'text-red-500' }
    : hasAuthenticityFailure
      ? { label: 'NOT DETECTED', className: 'bg-slate-700/50 text-slate-400', iconClassName: 'text-slate-400' }
      : isUnverified
        ? { label: 'UNVERIFIED', className: 'bg-amber-500/20 text-amber-400', iconClassName: 'text-amber-400' }
        : { label: 'CLEAR', className: 'bg-emerald-500/20 text-emerald-400', iconClassName: 'text-emerald-400' };

  const exifStatus = detectorStatus(isPhotoshopped);
  const varianceStatus = detectorStatus(hasVarianceAnomaly);
  const overlayStatus = detectorStatus(hasOverlay);
  const heuristicStatus = detectorStatus(hasUnclassifiedAnomaly);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">AI Tampering Detection</h1>
        <p className="text-slate-400 text-sm mt-1">Analyze visual characteristics and metadata for potential signs of document manipulation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: Visual Analysis Overlay */}
        <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-6 shadow-lg h-[500px] flex flex-col">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-6">Visual Analysis Overlay</h3>
          
          <div className="flex-1 bg-slate-900/50 rounded-lg border border-slate-700/30 relative flex items-center justify-center overflow-hidden">
            {/* The ID Card Mockup */}
            <div className="w-64 h-40 bg-slate-800 rounded-md border border-slate-600 relative shadow-2xl">
              
              {/* Profile Photo Area (Dynamic Box) */}
              <div className={`absolute top-4 left-4 w-16 h-20 rounded border-2 flex items-start justify-center pt-1
                ${hasOverlay || hasVarianceAnomaly || hasUnclassifiedAnomaly ? 'border-amber-500 bg-amber-500/10' : 'border-emerald-500/50 bg-emerald-500/10'}`}>
                {(hasOverlay || hasVarianceAnomaly || hasUnclassifiedAnomaly) && (
                  <span className="bg-amber-500 text-black text-[8px] font-bold px-1 py-0.5 rounded-sm absolute -top-2">
                    ANOMALY
                  </span>
                )}
              </div>

              {/* Text Lines (Dynamic Boxes) */}
              <div className={`absolute top-4 left-24 right-4 h-3 rounded border 
                ${isPhotoshopped ? 'border-amber-500 bg-amber-500/10' : 'border-emerald-500/30'}`}></div>
              <div className={`absolute top-10 left-24 w-20 h-3 rounded border 
                ${isPhotoshopped ? 'border-amber-500 bg-amber-500/10' : 'border-emerald-500/30'}`}></div>
              <div className={`absolute top-16 left-24 w-24 h-3 rounded border border-emerald-500/30`}></div>
              
              {/* Scanning Line Animation */}
              <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.5)] animate-[scan_3s_ease-in-out_infinite]"></div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Forensic Analysis Breakdown */}
        <div className="space-y-4">
          
          {/* Status Banner */}
          <div className={`p-4 rounded-xl border flex items-center gap-4 ${
          hasAuthenticityFailure ? 'bg-red-500/10 border-red-500/30' : isUnverified ? 'bg-amber-500/10 border-amber-500/30' : 'bg-emerald-500/10 border-emerald-500/30'
          }`}>
            {hasAuthenticityFailure ? <AlertTriangle className="w-8 h-8 text-red-500" /> : isUnverified ? <AlertTriangle className="w-8 h-8 text-amber-500" /> : <CheckCircle2 className="w-8 h-8 text-emerald-500" />}
            <div>
              <h3 className={`text-lg font-bold ${hasAuthenticityFailure ? 'text-red-500' : isUnverified ? 'text-amber-500' : 'text-emerald-500'}`}>
                {hasAuthenticityFailure ? 'FAILED: Fake or Tampered Risk' : isUnverified ? 'UNVERIFIED: Analysis Incomplete' : 'PASSED: Authenticity Checks Clear'}
              </h3>
              <p className="text-sm text-slate-400">
                {hasAuthenticityFailure
                  ? isBackendFailure && !isTampered
                    ? document.backendMessage || 'The screening service rejected this document.'
                    : 'This document cannot be approved because screening found suspicious or invalid evidence.'
                  : isUnverified
                    ? 'No complete risk assessment was returned. This document must not be approved.'
                    : 'Document visual and metadata layers are clean.'}
              </p>
            </div>
          </div>

          {/* 1. Metadata / EXIF Card */}
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-4 flex items-start gap-4">
            <FileCode className={`w-6 h-6 mt-1 ${exifStatus.iconClassName}`} />
            <div className="flex-1">
              <div className="flex justify-between">
                <h4 className="text-white font-semibold">EXIF Metadata Forgery</h4>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${exifStatus.className}`}>
                  {exifStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Digital Render / Variance Card */}
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-4 flex items-start gap-4">
            <ImageIcon className={`w-6 h-6 mt-1 ${varianceStatus.iconClassName}`} />
            <div className="flex-1">
              <div className="flex justify-between">
                <h4 className="text-white font-semibold">Digital Render Variance</h4>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${varianceStatus.className}`}>
                  {varianceStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Watermark / Overlay Card */}
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-4 flex items-start gap-4">
            <ShieldAlert className={`w-6 h-6 mt-1 ${overlayStatus.iconClassName}`} />
            <div className="flex-1">
              <div className="flex justify-between">
                <h4 className="text-white font-semibold">Artificial Overlay</h4>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${overlayStatus.className}`}>
                  {overlayStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* 🔥 4. THE CATCH-ALL (Unclassified AI Heuristics) Card */}
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-4 flex items-start gap-4">
            <Cpu className={`w-6 h-6 mt-1 ${heuristicStatus.iconClassName}`} />
            <div className="flex-1">
              <div className="flex justify-between">
                <h4 className="text-white font-semibold">Deep AI Heuristics</h4>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${heuristicStatus.className}`}>
                  {heuristicStatus.label}
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-1">
                {hasUnclassifiedAnomaly 
                  ? `Unknown Anomaly: ${unclassifiedAnomalies[0].replace("🚨 ", "")}` 
                  : "No unclassified visual anomalies detected by the deep learning engine."}
              </p>
            </div>
          </div>

        </div>
      </div>
      
      {/* Required for the scanning animation */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}