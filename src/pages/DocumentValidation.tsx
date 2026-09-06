import React from 'react';
import { useScreening } from '@/src/context/ScreeningContext';
import { CheckCircle2, AlertTriangle, XCircle, ShieldCheck } from 'lucide-react';

type ValidationStatus = 'passed' | 'warning' | 'failed';

interface ValidationResult {
  title: string;
  description: string;
  status: ValidationStatus;
}

export default function DocumentValidation() {
  const { document, status, riskScore } = useScreening();

  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
        <ShieldCheck className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold">Validation Engine Standby</h2>
        <p className="text-sm">Please process a document first.</p>
      </div>
    );
  }

  // Backend se aaya hua data nikal rahe hain
  const backendData = document.fullBackendData || {};
  const extracted = document.extractedData || {};
  
  const matches = backendData.matches || [];
  const mismatches = backendData.mismatches || [];
  const reasons = backendData.reasons || [];

  // Hum saare rules ko ek array me combine kar rahe hain taaki tere UI design me map kar sakein
  const validationResults: ValidationResult[] = [];

  // 1. Matches (Passed)
  matches.forEach((match: string) => {
    validationResults.push({
      title: "Cross-Reference Match",
      description: match,
      status: "passed"
    });
  });

  // 2. Mismatches (Failed/Warning)
  mismatches.forEach((mismatch: string) => {
    validationResults.push({
      title: "Data Conflict Detected",
      description: mismatch,
      status: "failed"
    });
  });

  // 3. AI Reasons / Algorithmic Checks
  reasons.forEach((reason: string) => {
    const isError = reason.includes("🚨") || reason.toLowerCase().includes("invalid") || reason.toLowerCase().includes("failed") || reason.toLowerCase().includes("fake");
    validationResults.push({
      title: isError ? "Security Alert" : "Algorithmic Check",
      description: reason.replace("🚨 ", "").replace("✅ ", ""),
      status: isError ? "failed" : "passed"
    });
  });

  // 4. Digital Signature (If present)
  if (extracted.qr_signature_verified !== undefined) {
    validationResults.push({
      title: "Digital Signature Verification",
      description: extracted.qr_signature_verified ? "UIDAI XML Signature authenticated successfully." : "Signature verification failed or unverifiable.",
      status: extracted.qr_signature_verified ? "passed" : "failed"
    });
  }

  if (riskScore > 50 && !validationResults.some((result) => result.status === "failed")) {
    validationResults.push({
      title: "Security Risk Detected",
      description: `Risk assessment flagged this document with a score of ${riskScore}/100. Manual review is required.`,
      status: "failed"
    });
  }

  // Missing rule data is not proof of a valid document. Use the shared risk threshold.
  if (validationResults.length === 0) {
    const isHighRisk = riskScore > 50;
    validationResults.push({
      title: isHighRisk ? "Security Risk Detected" : "Validation Evidence Unavailable",
      description: isHighRisk
        ? `Risk assessment flagged this document with a score of ${riskScore}/100. Manual review is required.`
        : "The verification service returned no validation rules. Do not treat this document as verified.",
      status: isHighRisk ? "failed" : "warning"
    });
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header section similar to your screenshot */}
      <div className="mb-6">
        <p className="text-slate-400 text-sm">
          Simulated rule-based validation of extracted OCR data and Cryptographic checks.
        </p>
      </div>

      <div className="space-y-4">
        {/* Tere screenshot wale cards ka map */}
        {validationResults.map((item, index) => (
          <div 
            key={index} 
            className="flex items-start justify-between p-4 bg-[#0f172a] border border-slate-700/50 rounded-xl hover:border-slate-500 transition-colors"
          >
            <div className="flex items-start gap-4">
              {/* Dynamic Icon based on status */}
              {item.status === 'passed' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : item.status === 'warning' ? (
                <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
              )}
              
              <div>
                <h3 className="text-white font-semibold">{item.title}</h3>
                <p className="text-slate-400 text-sm mt-1">{item.description}</p>
              </div>
            </div>

            {/* Dynamic Status Badge */}
            <div className="shrink-0 ml-4">
              {item.status === 'passed' && (
                <span className="px-3 py-1 text-xs font-bold text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 rounded">
                  PASSED
                </span>
              )}
              {item.status === 'warning' && (
                <span className="px-3 py-1 text-xs font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded">
                  WARNING
                </span>
              )}
              {item.status === 'failed' && (
                <span className="px-3 py-1 text-xs font-bold text-red-500 bg-red-500/10 border border-red-500/20 rounded">
                  FAILED
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}