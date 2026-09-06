import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { RefreshCw, FileText, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { useScreening } from '@/src/context/ScreeningContext';

// Substrings this build of the backend actually emits in `reasons`. Kept in
// one place so a wording change on the backend only has to be fixed here
// once, instead of silently breaking a keyword filter somewhere in the UI
// (that's exactly how the Tampering page's "Digital Render Variance" card
// used to go dead: it searched for text the backend never sent).
const FORGERY_KEYWORDS = [
  'DIGITAL FORGERY', 'texture anomaly', 'Artificial UI Icon',
  'checksum invalid', 'signature failed', 'FAKE TEMPLATE', 'DUMMY',
];

export default function ScreeningResult() {
  const navigate = useNavigate();
  const { document, riskScore, riskScoreAvailable, resetScreening } = useScreening();

  const doc = document || {
    id: 'SESSION-EXPIRED',
    type: 'Unknown',
    name: 'Unknown (No Data)',
    documentNumber: '------',
  };

  const backendData = document?.fullBackendData || {};
  const extracted = document?.extractedData || {};
  const reasons = backendData.reasons || [];
  const matches = backendData.matches || [];
  const mismatches = backendData.mismatches || [];

  const score = riskScore || 0;

  // Trust the backend's own risk_level where it's present -- it already
  // knows its own thresholds (see main.py). Recomputing a *different*
  // High/Medium/Low split on the frontend just invites the two disagreeing,
  // which is its own bug. Score-based buckets are only a fallback for when
  // risk_level is missing entirely.
  const backendLevel = backendData.risk_level;
  const isHighRisk = riskScoreAvailable && (backendLevel ? backendLevel === 'High' : score >= 70);
  const isReview = riskScoreAvailable && !isHighRisk && (backendLevel ? backendLevel === 'Medium' : score >= 35);

  // --- OCR: judged by whether text actually came back, not by risk score ---
  const rawText = document?.rawText || '';
  const hasOcrText = rawText.trim().length > 0 && rawText !== 'No raw text extracted';

  // --- Validation: judged by real matches/mismatches ---
  const hasMismatches = mismatches.length > 0;
  const hasMatches = matches.length > 0;

  // --- Tampering: prefer the explicit booleans the backend now sends;
  // fall back to scanning `reasons` text for an older backend that hasn't
  // redeployed the new fields yet ---
  const explicitTamperSignal = [backendData.is_photoshopped, backendData.too_perfect, backendData.has_icon]
    .some((v) => v === true);
  const reasonTamperSignal = reasons.some((r) =>
    FORGERY_KEYWORDS.some((kw) => r.toLowerCase().includes(kw.toLowerCase())));
  const hasTamperSignal = explicitTamperSignal || reasonTamperSignal;

  // --- Face verification: prefer explicit fields, fall back to parsing ---
  const faceDetected = backendData.face_detected ?? false;
  let faceMatchPass: boolean | null = backendData.face_match_pass ?? null;
  if (faceMatchPass === null) {
    const faceLine = reasons.find((r) => r.includes('Face similarity metric:'));
    if (faceLine) faceMatchPass = faceLine.includes('pass=True');
  }

  // --- Name: only show what OCR actually found (MRZ is the only field this
  // backend extracts a name from) ---
  const mrzName = extracted.mrz
    ? [extracted.mrz.surname, extracted.mrz.given_names].filter(Boolean).join(' ')
    : '';

  const timestamp = document?.screenedAt
    ? new Date(document.screenedAt).toLocaleString()
    : '—';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. TOP HEADER */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 rounded-lg">
            <ShieldCheck className="w-8 h-8 text-cyan-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white uppercase">Screening Complete</h1>
            <p className="text-slate-400">Document ID: {doc.id}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-sm text-slate-500 mb-1">Overall Status:</span>
          {!riskScoreAvailable ? (
            <Badge variant="warning" className="text-sm px-3 py-1">UNVERIFIED</Badge>
          ) : isHighRisk ? (
            <Badge variant="destructive" className="text-sm px-3 py-1 animate-pulse">HIGH RISK ({score}/100)</Badge>
          ) : isReview ? (
            <Badge variant="warning" className="text-sm px-3 py-1">REVIEW REQUIRED ({score}/100)</Badge>
          ) : (
            <Badge variant="success" className="text-sm px-3 py-1">LOW RISK ({score}/100)</Badge>
          )}
        </div>
      </div>

      {/* 2. FOUR METRIC CARDS -- each now reflects its OWN real signal,
          not a single risk-score toggle copy-pasted four times */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2 h-full">
            <span className="text-xs font-semibold text-slate-500 uppercase">OCR Extraction</span>
            <span className={hasOcrText ? "text-xl font-bold text-emerald-400" : "text-xl font-bold text-red-500"}>
              {!riskScoreAvailable ? "UNVERIFIED" : hasOcrText ? "Text Extracted" : "No Text Extracted"}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2 h-full">
            <span className="text-xs font-semibold text-slate-500 uppercase">Validation</span>
            <span className={hasMismatches ? "text-xl font-bold text-amber-500" : "text-xl font-bold text-emerald-400"}>
              {!riskScoreAvailable ? "UNVERIFIED" : hasMismatches ? "WARNINGS" : hasMatches ? "PASSED" : "NO CROSS-CHECKS"}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2 h-full">
            <span className="text-xs font-semibold text-slate-500 uppercase">Tampering</span>
            <span className={hasTamperSignal ? "text-xl font-bold text-red-500" : "text-xl font-bold text-emerald-400"}>
              {!riskScoreAvailable ? "UNVERIFIED" : hasTamperSignal ? "ANOMALY DETECTED" : "NO MAJOR ANOMALY"}
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-2 h-full">
            <span className="text-xs font-semibold text-slate-500 uppercase">Face Verification</span>
            <span className={!faceDetected || faceMatchPass === false ? "text-xl font-bold text-red-500" : "text-xl font-bold text-emerald-400"}>
              {!riskScoreAvailable ? "UNVERIFIED"
                : !faceDetected ? "NO FACE DETECTED"
                : faceMatchPass === true ? "MATCH"
                : faceMatchPass === false ? "MISMATCH"
                : "FACE DETECTED"}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* 3. AI SCREENING SUMMARY */}
      <Card>
        <CardHeader>
          <CardTitle>AI Screening Summary</CardTitle>
          <CardDescription>Generated report overview based on real-time analysis.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-900/30 rounded-lg border border-slate-800">
            <div>
              <div className="text-xs text-slate-500 uppercase mb-1">Name</div>
              <div className="font-medium text-slate-200">
                {mrzName || 'Not Extracted by OCR'}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase mb-1">Document Type</div>
              <div className="font-medium text-slate-200">
                {document?.type || 'Unknown'}
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase mb-1">Document Number</div>
              <div className="font-medium text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded inline-block">
                🔒 REDACTED
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 uppercase mb-1">Timestamp</div>
              <div className="font-medium text-slate-200">{timestamp}</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-300 border-b border-slate-800 pb-2">Analysis Notes</h4>
            {!riskScoreAvailable ? (
              <p className="text-sm text-amber-400 font-medium leading-relaxed">
                The screening service returned no risk score. This document cannot be approved.
              </p>
            ) : reasons.length > 0 ? (
              // BUG FIX: this used to be a single canned sentence that never
              // changed. The backend actually returns a specific, itemised
              // reason for every check it ran -- that list is the whole
              // point of the analysis, so it's shown here in full instead of
              // being discarded.
              <div className="space-y-2">
                {reasons.map((reason, idx) => {
                  const isPositive = reason.includes('✅');
                  const isNegative = reason.includes('🚨');
                  return (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      {isPositive ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : isNegative ? (
                        <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      ) : (
                        <span className="w-4 h-4 shrink-0" />
                      )}
                      <span className={isPositive ? 'text-emerald-300' : isNegative ? 'text-red-300' : 'text-slate-400'}>
                        {reason.replace(/[✅🚨]/g, '').trim()}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : document?.backendMessage ? (
              <p className={`text-sm font-medium leading-relaxed ${isHighRisk ? 'text-red-400' : 'text-emerald-400'}`}>
                {document.backendMessage}
              </p>
            ) : (
              <p className="text-sm text-slate-400 leading-relaxed">
                No specific findings were returned for this document.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 4. BUTTONS */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
        <Button onClick={() => { resetScreening(); navigate('/screening'); }} variant="outline" className="min-w-[200px]">
          <RefreshCw className="w-4 h-4 mr-2" />
          New Screening
        </Button>
        <Button onClick={() => navigate('/tampering')} variant="secondary" className="min-w-[200px]">
          <FileText className="w-4 h-4 mr-2" />
          View Detailed Analysis
        </Button>
      </div>

      <div className="text-center pt-8 border-t border-slate-800">
        <span className="text-xs font-semibold tracking-widest text-slate-600 uppercase">
          OFFICIAL SECURITY DOCUMENT ANALYSIS
        </span>
      </div>
    </div>
  );
}
