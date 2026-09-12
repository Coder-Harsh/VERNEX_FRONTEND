import React from 'react';
import {
  FileText,
  ScanLine,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Copy,
  CreditCard,
  User,
  Calendar,
  Fingerprint,
  QrCode,
} from 'lucide-react';

import { useScreening } from '@/src/context/ScreeningContext';

export default function OcrExtraction() {
  const {
    document,
    status,
    riskScore,
    riskScoreAvailable,
  } = useScreening();

  // ============================================================
  // EMPTY STATE
  // ============================================================

  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <div className="w-20 h-20 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center mb-5">
          <ScanLine className="w-10 h-10 text-cyan-500" />
        </div>

        <h2 className="text-xl font-semibold text-slate-800">
          No Document Scanned
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Upload a passport, visa, Aadhaar, PAN or driving licence
          from the Document Screening tab.
        </p>
      </div>
    );
  }

  // ============================================================
  // SCANNING STATE
  // ============================================================

  if (status === 'scanning') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-20 h-20 rounded-2xl bg-cyan-50 border border-cyan-200 flex items-center justify-center mb-5">
          <Activity className="w-10 h-10 text-cyan-500 animate-pulse" />
        </div>

        <h2 className="text-xl font-semibold text-slate-800">
          Running OCR Engine...
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          Extracting document text and structured identity fields.
        </p>

        <div className="mt-5 w-64 h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-cyan-500 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  // ============================================================
  // BACKEND DATA
  // ============================================================

  const extracted = document.extractedData || {};

  const mrz = extracted.mrz || null;
  const qr = extracted.qr || {};

  const mrzName = mrz
    ? [mrz.surname, mrz.given_names]
        .filter(Boolean)
        .join(' ')
    : '';

  const rawText =
    document.rawText ||
    extracted.raw_text ||
    'No raw text extracted from document.';

  const documentType =
    document.type ||
    document.document_type_guess ||
    'Unknown Document';

  // ============================================================
  // HELPERS
  // ============================================================

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable in browser restrictions.
    }
  };

  const maskAadhaar = (value: string) => {
    if (!value) return '';

    const clean = value.replace(/\s/g, '');

    if (clean.length !== 12) return value;

    return `XXXX XXXX ${clean.slice(-4)}`;
  };

  const formatMRZDate = (value?: string) => {
    if (!value || value.length !== 6) return value || 'Not detected';

    return `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4, 6)}`;
  };

  const getRiskColor = () => {
    if (!riskScoreAvailable) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }

    if (riskScore >= 70) {
      return 'bg-red-50 text-red-700 border-red-200';
    }

    if (riskScore >= 35) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }

    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  // ============================================================
  // COMPONENTS
  // ============================================================

  const InfoCard = ({
    icon,
    label,
    value,
    color = 'cyan',
    copyable = false,
  }: {
    icon: React.ReactNode;
    label: string;
    value: string;
    color?: 'cyan' | 'green' | 'amber' | 'purple';
    copyable?: boolean;
  }) => {
    const colorClasses = {
      cyan: 'bg-cyan-50 text-cyan-600',
      green: 'bg-emerald-50 text-emerald-600',
      amber: 'bg-amber-50 text-amber-600',
      purple: 'bg-violet-50 text-violet-600',
    };

    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorClasses[color]}`}
          >
            {icon}
          </div>

          {copyable && value && value !== 'Not detected' && (
            <button
              onClick={() => copyText(value)}
              className="text-slate-400 hover:text-cyan-600 transition-colors"
              title="Copy"
            >
              <Copy className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold text-slate-800 break-words">
          {value || 'Not detected'}
        </p>
      </div>
    );
  };

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">

      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center">
              <FileText className="w-6 h-6 text-cyan-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                OCR Extraction Engine
              </h1>

              <p className="text-sm text-slate-500 mt-1">
                Structured identity data extracted from the uploaded document.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">

          <div className="px-4 py-2 rounded-lg bg-white border border-slate-200 shadow-sm">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">
              Document
            </p>

            <p className="text-sm font-semibold text-slate-700">
              {documentType}
            </p>
          </div>

          <div
            className={`px-4 py-2 rounded-lg border shadow-sm ${getRiskColor()}`}
          >
            <p className="text-[10px] uppercase tracking-wider opacity-70">
              Risk Score
            </p>

            <p className="text-sm font-bold">
              {riskScoreAvailable
                ? `${riskScore}/100`
                : 'Unverified'}
            </p>
          </div>

        </div>
      </div>

      {/* ========================================================
          STRUCTURED INFORMATION
      ======================================================== */}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">

        <div className="flex items-center justify-between mb-5">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Extracted Entities
            </h2>

            <p className="text-sm text-slate-500">
              Information detected by the OCR and document analysis engine.
            </p>
          </div>

          <ShieldCheck className="w-6 h-6 text-emerald-500" />

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* DOCUMENT */}

          <InfoCard
            icon={<FileText className="w-5 h-5" />}
            label="Document Class"
            value={documentType}
          />

          {/* PAN */}

          <InfoCard
            icon={<CreditCard className="w-5 h-5" />}
            label="PAN Number"
            value={extracted.pan || 'Not detected'}
            color="green"
            copyable
          />

          {/* AADHAAR */}

          <InfoCard
            icon={<Fingerprint className="w-5 h-5" />}
            label="Aadhaar"
            value={
              extracted.aadhaar
                ? maskAadhaar(extracted.aadhaar)
                : 'Not detected'
            }
            color="purple"
          />

          {/* DL */}

          <InfoCard
            icon={<CreditCard className="w-5 h-5" />}
            label="Driving Licence"
            value={
              extracted.driving_license ||
              'Not detected'
            }
            color="amber"
            copyable
          />

        </div>
      </div>

      {/* ========================================================
          PASSPORT / MRZ INFORMATION
      ======================================================== */}

      {mrz && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center">
              <ScanLine className="w-5 h-5 text-indigo-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Passport MRZ Analysis
              </h2>

              <p className="text-sm text-slate-500">
                Machine Readable Zone information extracted from the passport.
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

            <InfoCard
              icon={<CreditCard className="w-5 h-5" />}
              label="Passport Number"
              value={
                mrz.passport_number ||
                'Not detected'
              }
              copyable
            />

            <InfoCard
              icon={<User className="w-5 h-5" />}
              label="MRZ Name"
              value={mrzName || 'Not detected'}
              color="green"
            />

            <InfoCard
              icon={<Calendar className="w-5 h-5" />}
              label="Date of Birth"
              value={formatMRZDate(mrz.birth_date)}
              color="purple"
            />

            <InfoCard
              icon={<Calendar className="w-5 h-5" />}
              label="Expiry Date"
              value={formatMRZDate(mrz.expiry)}
              color="amber"
            />

          </div>

          {/* MRZ VALIDATION */}

          <div className="mt-5 p-4 rounded-xl border border-slate-200 bg-slate-50">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  MRZ Checksum Validation
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  Passport number, date fields and composite MRZ checks.
                </p>
              </div>

              {mrz.valid_checks ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs font-bold">
                    VALID
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-xs font-bold">
                    INVALID
                  </span>
                </div>
              )}

            </div>

            {mrz.check_details && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">

                {Object.entries(mrz.check_details).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="bg-white border border-slate-200 rounded-lg p-3"
                    >
                      <p className="text-[10px] uppercase text-slate-400">
                        {key}
                      </p>

                      <div className="flex items-center gap-1 mt-1">

                        {value ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        )}

                        <span
                          className={`text-xs font-semibold ${
                            value
                              ? 'text-emerald-600'
                              : 'text-red-600'
                          }`}
                        >
                          {value ? 'PASS' : 'FAIL'}
                        </span>

                      </div>
                    </div>
                  )
                )}

              </div>
            )}

          </div>

        </div>
      )}

      {/* ========================================================
          QR INFORMATION
      ======================================================== */}

      {Object.keys(qr).length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="w-10 h-10 rounded-lg bg-cyan-50 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-cyan-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                QR / Embedded Data
              </h2>

              <p className="text-sm text-slate-500">
                Structured information detected from the document QR code.
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <InfoCard
              icon={<Fingerprint className="w-5 h-5" />}
              label="QR Aadhaar"
              value={
                qr.aadhaar
                  ? maskAadhaar(qr.aadhaar)
                  : 'Not detected'
                }
              color="purple"
            />

            <InfoCard
              icon={<CreditCard className="w-5 h-5" />}
              label="QR PAN"
              value={
                qr.pan ||
                'Not detected'
              }
              color="green"
            />

            <InfoCard
              icon={<ShieldCheck className="w-5 h-5" />}
              label="QR Signature"
              value={
                extracted.qr_signature_verified === true
                  ? 'Verified'
                  : extracted.qr_signature_verified === false
                  ? 'Failed / Unverified'
                  : 'Not checked'
              }
              color="cyan"
            />

          </div>

        </div>
      )}

      {/* ========================================================
          RAW OCR TEXT
      ======================================================== */}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Raw OCR Output
            </h2>

            <p className="text-sm text-slate-500">
              Complete text returned by the backend OCR pipeline.
            </p>
          </div>

          <button
            onClick={() => copyText(rawText)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy
          </button>

        </div>

        <div className="p-6">

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-h-[450px] overflow-y-auto">

            <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-400 uppercase tracking-wider">
              <Activity className="w-4 h-4" />
              Backend OCR Stream
            </div>

            <pre className="font-mono text-sm text-slate-700 whitespace-pre-wrap leading-6">
              {rawText}
            </pre>

          </div>

        </div>

      </div>

      {/* ========================================================
          PROCESSING SUMMARY
      ======================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <p className="text-xs uppercase tracking-wider text-slate-400">
            OCR Status
          </p>

          <div className="flex items-center gap-2 mt-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />

            <span className="font-semibold text-slate-800">
              Extraction Complete
            </span>
          </div>

        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <p className="text-xs uppercase tracking-wider text-slate-400">
            MRZ Detection
          </p>

          <div className="flex items-center gap-2 mt-2">

            {mrz ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />

                <span className="font-semibold text-slate-800">
                  MRZ Detected
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-amber-500" />

                <span className="font-semibold text-slate-800">
                  MRZ Not Detected
                </span>
              </>
            )}

          </div>

        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <p className="text-xs uppercase tracking-wider text-slate-400">
            Analysis Status
          </p>

          <div className="flex items-center gap-2 mt-2">

            {riskScoreAvailable ? (
              <>
                <ShieldCheck className="w-5 h-5 text-cyan-500" />

                <span className="font-semibold text-slate-800">
                  Risk Engine Complete
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-5 h-5 text-amber-500" />

                <span className="font-semibold text-slate-800">
                  Awaiting Risk Score
                </span>
              </>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}