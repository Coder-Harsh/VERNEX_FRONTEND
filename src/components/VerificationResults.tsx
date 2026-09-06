import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Context import karna zaroori hai taaki backend ka data mil sake
import { useScreening } from '@/src/context/ScreeningContext';

const FORGERY_KEYWORDS = [
  'DIGITAL FORGERY', 'texture anomaly', 'Artificial UI Icon',
  'checksum invalid', 'signature failed', 'FAKE TEMPLATE', 'DUMMY',
];

export default function VerificationResults() {
  // 🔥 NAYA FIX: context se 'status' bhi nikal liya
  const { riskScore, riskScoreAvailable, document, status } = useScreening();
  const navigate = useNavigate(); // Redirect karne ke liye hook

  // 🔥 NAYA FIX: The Refresh Lock!
  useEffect(() => {
    // Agar page refresh hua aur data udd gaya, toh wapas upload pe bhej do
    if (!document || status === 'idle') {
      navigate('/screening'); // Agar tera upload page ka route kuch aur hai (jaise '/'), toh isko change kar lena
    }
  }, [document, status, navigate]);

  // Jab tak redirect ho raha hai, tab tak fokat me galat UI load mat karo
  if (!document) return null;

  const backendData = document.fullBackendData || {};
  const reasons = backendData.reasons || [];
  const mismatches = backendData.mismatches || [];

  // BUG FIX: this used to be `riskScore > 50` deciding EVERY card on the
  // page, including cards (Face Matching, Forgery Detection) that have their
  // own real backend fields sitting right there in `fullBackendData`. Each
  // card below now reads its own signal; `isFailed` remains only for the
  // top badge, which is legitimately about the overall score.
  const isFailed = riskScoreAvailable && riskScore > 50;
  const isUnverified = !riskScoreAvailable;

  // --- Face Matching: real score/pass when a selfie was compared ---
  const faceDetected = backendData.face_detected ?? false;
  let faceMatchPass: boolean | null = backendData.face_match_pass ?? null;
  let faceMatchScore: number | null = backendData.face_match_score ?? null;
  if (faceMatchPass === null) {
    const faceLine = reasons.find((r) => r.includes('Face similarity metric:'));
    if (faceLine) {
      faceMatchPass = faceLine.includes('pass=True');
      const m = faceLine.match(/metric:\s*([0-9.]+)/);
      if (m) faceMatchScore = parseFloat(m[1]);
    }
  }
  const faceConfidencePct = faceMatchScore !== null
    ? Math.max(0, (1 - faceMatchScore) * 100).toFixed(1)
    : null;

  // --- Doc Authenticity: real mismatch/OCR signal, not the overall score ---
  const hasOcrText = (document.rawText || '').trim().length > 0
    && document.rawText !== 'No raw text extracted';
  const docAuthenticityFailed = mismatches.length > 0 || !hasOcrText;

  // --- Forgery Detection: prefer explicit booleans, fall back to reasons ---
  const explicitForgerySignal = [backendData.is_photoshopped, backendData.too_perfect]
    .some((v) => v === true);
  const reasonForgerySignal = reasons.some((r) =>
    FORGERY_KEYWORDS.some((kw) => r.toLowerCase().includes(kw.toLowerCase())));
  const forgeryDetected = explicitForgerySignal || reasonForgerySignal;

  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-6 mt-8 w-full max-w-4xl mx-auto shadow-lg">
      {/* Top Header & Status Badge */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700/50">
        <div>
          <h3 className="text-xl font-bold text-white">AI Analysis Breakdown</h3>
          <p className="text-sm font-medium mt-1 text-cyan-400">
            {document.type || 'Unknown Document'}
          </p>
        </div>
        {isFailed ? (
          <span className="px-5 py-1.5 bg-red-500/20 text-red-400 font-extrabold tracking-widest text-sm rounded-full border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse">
            FLAGGED
          </span>
        ) : (
          <span className="px-5 py-1.5 bg-green-500/20 text-green-400 font-extrabold tracking-widest text-sm rounded-full border border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            {isUnverified ? 'UNVERIFIED' : 'CLEARED'}
          </span>
        )}
      </div>

      {/* 4 Detailed Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* 1. Face Matching */}
        <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700/50 hover:border-slate-500 transition-colors">
          <p className="text-sm text-slate-400 mb-1 uppercase tracking-wider text-xs">Face Matching</p>
          <div className="flex justify-between items-end">
            <span className={`text-2xl font-bold ${!faceDetected || faceMatchPass === false ? 'text-red-400' : 'text-white'}`}>
              {isUnverified ? 'N/A'
                : !faceDetected ? '0.0%'
                : faceConfidencePct !== null ? `${faceConfidencePct}%`
                : '—'}
            </span>
            <span className={`text-xs font-medium ${!faceDetected || faceMatchPass === false ? 'text-red-400' : 'text-green-400'}`}>
              {isUnverified ? 'Not verified'
                : !faceDetected ? 'No Face Detected'
                : faceMatchPass === false ? 'No Match'
                : faceMatchPass === true ? 'High Confidence'
                : 'Face Detected (No Selfie Compared)'}
            </span>
          </div>
          <div className="w-full bg-slate-700 h-1.5 mt-3 rounded-full overflow-hidden">
            <div
              className={`${!faceDetected || faceMatchPass === false ? 'bg-red-500' : 'bg-blue-500'} h-full transition-all duration-1000`}
              style={{ width: `${faceConfidencePct ?? (faceDetected ? 50 : 0)}%` }}
            ></div>
          </div>
        </div>

        {/* 2. Document Authenticity */}
        <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700/50 hover:border-slate-500 transition-colors">
          <p className="text-sm text-slate-400 mb-1 uppercase tracking-wider text-xs">Doc Authenticity</p>
          <div className="flex justify-between items-end mt-2">
            <span className="text-lg font-bold text-white">OCR Consistency</span>
            {isUnverified ? (
              <span className="text-sm text-amber-400 font-medium bg-amber-400/10 px-2 py-0.5 rounded">Unverified</span>
            ) : docAuthenticityFailed ? (
              <span className="text-sm text-red-400 font-medium bg-red-400/10 px-2 py-0.5 rounded">Failed</span>
            ) : (
              <span className="text-sm text-green-400 font-medium bg-green-400/10 px-2 py-0.5 rounded">Passed</span>
            )}
          </div>
        </div>

        {/* 3. Forgery Detection */}
        <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700/50 hover:border-slate-500 transition-colors">
          <p className="text-sm text-slate-400 mb-1 uppercase tracking-wider text-xs">Forgery Detection</p>
          <div className="flex justify-between items-end mt-2">
            <span className="text-lg font-bold text-white">Photo Tampering</span>
            {isUnverified ? (
              <span className="text-sm text-amber-400 font-medium bg-amber-400/10 px-2 py-0.5 rounded">Unverified</span>
            ) : forgeryDetected ? (
               <span className="text-sm text-red-400 font-medium bg-red-400/10 px-2 py-0.5 rounded">Anomaly Detected</span>
            ) : (
               <span className="text-sm text-green-400 font-medium bg-green-400/10 px-2 py-0.5 rounded">Clear</span>
            )}
          </div>
        </div>

        {/* 4. Blacklist Check -- this backend does not perform a blacklist
            lookup at all, so saying "Not Found" implies a check that never
            ran. Say so honestly instead of implying a clean result. */}
        <div className="bg-[#0f172a] p-4 rounded-lg border border-slate-700/50 hover:border-slate-500 transition-colors">
          <p className="text-sm text-slate-400 mb-1 uppercase tracking-wider text-xs">Global Database</p>
          <div className="flex justify-between items-end mt-2">
            <span className="text-lg font-bold text-white">Blacklist Lookup</span>
            <span className="text-sm text-slate-400 font-medium bg-slate-600/30 px-2 py-0.5 rounded">Not Implemented</span>
          </div>
        </div>

      </div>

      {/* Analysis Notes Section - real reasons from the backend */}
      <div className="mt-6 p-4 rounded-lg bg-slate-800/50 border border-slate-700/50">
        <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-2">📋 Analysis Notes</h4>
        {reasons.length > 0 ? (
          <ul className="space-y-1">
            {reasons.map((reason, idx) => (
              <li key={idx} className="text-sm text-slate-300 leading-relaxed">
                {reason.includes('🚨') && <strong className="text-red-400">⚠️ AI Alert: </strong>}
                {reason.replace(/[✅🚨]/g, '').trim()}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed">
            Real-time deep scan completed. No anomalies detected.
          </p>
        )}
      </div>
    </div>
  );
}
