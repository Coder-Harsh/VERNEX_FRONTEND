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
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-slate-500 dark:text-slate-400">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-100 bg-cyan-50 dark:border-cyan-900/60 dark:bg-cyan-950/40">
          <ScanLine className="h-10 w-10 text-cyan-500 dark:text-cyan-400" />
        </div>

        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
          No Document Scanned
        </h2>

        <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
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
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-200 bg-cyan-50 dark:border-cyan-900/60 dark:bg-cyan-950/40">
          <Activity className="h-10 w-10 animate-pulse text-cyan-500 dark:text-cyan-400" />
        </div>

        <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
          Running OCR Engine...
        </h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Extracting document text and structured identity fields.
        </p>

        <div className="mt-5 h-2 w-64 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-cyan-500 dark:bg-cyan-400" />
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
    if (!value || value.length !== 6) {
      return value || 'Not detected';
    }

    return `${value.slice(0, 2)}/${value.slice(
      2,
      4
    )}/${value.slice(4, 6)}`;
  };

  const getRiskColor = () => {
    if (!riskScoreAvailable) {
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60';
    }

    if (riskScore >= 70) {
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/60';
    }

    if (riskScore >= 35) {
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60';
    }

    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60';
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
      cyan:
        'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/50 dark:text-cyan-400',

      green:
        'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',

      amber:
        'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',

      purple:
        'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
    };

    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${colorClasses[color]}`}
          >
            {icon}
          </div>

          {copyable &&
            value &&
            value !== 'Not detected' && (
              <button
                onClick={() => copyText(value)}
                className="text-slate-400 transition-colors hover:text-cyan-600 dark:text-slate-500 dark:hover:text-cyan-400"
                title="Copy"
              >
                <Copy className="h-4 w-4" />
              </button>
            )}
        </div>

        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
          {value || 'Not detected'}
        </p>
      </div>
    );
  };

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">

      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 dark:border-cyan-900/60 dark:bg-cyan-950/40">
              <FileText className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                OCR Extraction Engine
              </h1>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Structured identity data extracted from the uploaded document.
              </p>
            </div>

          </div>
        </div>

        <div className="flex items-center gap-3">

          {/* DOCUMENT */}

          <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Document
            </p>

            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {documentType}
            </p>
          </div>

          {/* RISK SCORE */}

          <div
            className={`rounded-lg border px-4 py-2 shadow-sm ${getRiskColor()}`}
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

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-5 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Extracted Entities
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Information detected by the OCR and document analysis engine.
            </p>
          </div>

          <ShieldCheck className="h-6 w-6 text-emerald-500 dark:text-emerald-400" />

        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <InfoCard
            icon={<FileText className="h-5 w-5" />}
            label="Document Class"
            value={documentType}
          />

          <InfoCard
            icon={<CreditCard className="h-5 w-5" />}
            label="PAN Number"
            value={extracted.pan || 'Not detected'}
            color="green"
            copyable
          />

          <InfoCard
            icon={<Fingerprint className="h-5 w-5" />}
            label="Aadhaar"
            value={
              extracted.aadhaar
                ? maskAadhaar(extracted.aadhaar)
                : 'Not detected'
            }
            color="purple"
          />

          <InfoCard
            icon={<CreditCard className="h-5 w-5" />}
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/50">
              <ScanLine className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Passport MRZ Analysis
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Machine Readable Zone information extracted from the passport.
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

            <InfoCard
              icon={<CreditCard className="h-5 w-5" />}
              label="Passport Number"
              value={
                mrz.passport_number ||
                'Not detected'
              }
              copyable
            />

            <InfoCard
              icon={<User className="h-5 w-5" />}
              label="MRZ Name"
              value={mrzName || 'Not detected'}
              color="green"
            />

            <InfoCard
              icon={<Calendar className="h-5 w-5" />}
              label="Date of Birth"
              value={formatMRZDate(mrz.birth_date)}
              color="purple"
            />

            <InfoCard
              icon={<Calendar className="h-5 w-5" />}
              label="Expiry Date"
              value={formatMRZDate(mrz.expiry)}
              color="amber"
            />

          </div>

          {/* MRZ VALIDATION */}

          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  MRZ Checksum Validation
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Passport number, date fields and composite MRZ checks.
                </p>
              </div>

              {mrz.valid_checks ? (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />

                  <span className="text-xs font-bold">
                    VALID
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4" />

                  <span className="text-xs font-bold">
                    INVALID
                  </span>
                </div>
              )}

            </div>

            {mrz.check_details && (
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">

                {Object.entries(mrz.check_details).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <p className="text-[10px] uppercase text-slate-400 dark:text-slate-500">
                        {key}
                      </p>

                      <div className="mt-1 flex items-center gap-1">

                        {value ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-red-500 dark:text-red-400" />
                        )}

                        <span
                          className={`text-xs font-semibold ${
                            value
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-red-600 dark:text-red-400'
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
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/50">
              <QrCode className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                QR / Embedded Data
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Structured information detected from the document QR code.
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            <InfoCard
              icon={<Fingerprint className="h-5 w-5" />}
              label="QR Aadhaar"
              value={
                qr.aadhaar
                  ? maskAadhaar(qr.aadhaar)
                  : 'Not detected'
              }
              color="purple"
            />

            <InfoCard
              icon={<CreditCard className="h-5 w-5" />}
              label="QR PAN"
              value={
                qr.pan || 'Not detected'
              }
              color="green"
            />

            <InfoCard
              icon={<ShieldCheck className="h-5 w-5" />}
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

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">

          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Raw OCR Output
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Complete text returned by the backend OCR pipeline.
            </p>
          </div>

          <button
            onClick={() => copyText(rawText)}
            className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Copy className="h-4 w-4" />
            Copy
          </button>

        </div>

        <div className="p-6">

          <div className="max-h-[450px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-950">

            <div className="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              <Activity className="h-4 w-4" />
              Backend OCR Stream
            </div>

            <pre className="whitespace-pre-wrap font-mono text-sm leading-6 text-slate-700 dark:text-slate-300">
              {rawText}
            </pre>

          </div>

        </div>

      </div>

      {/* ========================================================
          PROCESSING SUMMARY
      ======================================================== */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        {/* OCR STATUS */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <p className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
            OCR Status
          </p>

          <div className="mt-2 flex items-center gap-2">

            <CheckCircle2 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />

            <span className="font-semibold text-slate-800 dark:text-slate-100">
              Extraction Complete
            </span>

          </div>

        </div>

        {/* MRZ DETECTION */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <p className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
            MRZ Detection
          </p>

          <div className="mt-2 flex items-center gap-2">

            {mrz ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />

                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  MRZ Detected
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />

                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  MRZ Not Detected
                </span>
              </>
            )}

          </div>

        </div>

        {/* ANALYSIS STATUS */}

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <p className="text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Analysis Status
          </p>

          <div className="mt-2 flex items-center gap-2">

            {riskScoreAvailable ? (
              <>
                <ShieldCheck className="h-5 w-5 text-cyan-500 dark:text-cyan-400" />

                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  Risk Engine Complete
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-amber-500 dark:text-amber-400" />

                <span className="font-semibold text-slate-800 dark:text-slate-100">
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