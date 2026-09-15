import React from "react";
import { useScreening } from "@/src/context/ScreeningContext";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  FileCheck2,
  CalendarCheck2,
  ScanText,
  Fingerprint,
  QrCode,
  FileSearch,
  UserCheck,
  ShieldAlert,
  Info,
} from "lucide-react";

type ValidationStatus = "passed" | "warning" | "failed";

interface ValidationResult {
  title: string;
  description: string;
  status: ValidationStatus;
  category: string;
  icon: React.ReactNode;
}

export default function DocumentValidation() {
  const { document, status, riskScore } = useScreening();

  if (status === "idle" || !document) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-slate-500 dark:text-slate-400">
        <ShieldCheck className="mb-4 h-16 w-16 text-slate-300 dark:text-slate-600" />

        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">
          Validation Engine Standby
        </h2>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Please process a document first.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------
  // BACKEND DATA
  // ---------------------------------------------------------

  const backendData = document.fullBackendData || {};
  const extracted = backendData.extracted || document.extractedData || {};

  const matches: string[] = Array.isArray(backendData.matches)
    ? backendData.matches
    : [];

  const mismatches: string[] = Array.isArray(backendData.mismatches)
    ? backendData.mismatches
    : [];

  const reasons: string[] = Array.isArray(backendData.reasons)
    ? backendData.reasons
    : [];

  const documentType =
    backendData.document_type_guess ||
    backendData.document_type ||
    document.type ||
    "Unknown";

  const normalizedType = String(documentType).toLowerCase();

  const isPassport = normalizedType.includes("passport");
  const isVisa = normalizedType.includes("visa");

  const mrz = extracted.mrz || {};

  const ocrConfidence =
    backendData.ocr_confidence ??
    extracted.ocr_confidence ??
    null;

  const qrSignatureVerified = extracted.qr_signature_verified;

  const tamperingDetected =
    backendData.tampering_detected ??
    extracted.tampering_detected ??
    false;

  const faceMatch =
    backendData.face_match ??
    extracted.face_match ??
    null;

  // ---------------------------------------------------------
  // VALIDATION RESULTS
  // ---------------------------------------------------------

  const validationResults: ValidationResult[] = [];

  // ---------------------------------------------------------
  // 1. OCR QUALITY
  // ---------------------------------------------------------

  if (ocrConfidence !== null && ocrConfidence !== undefined) {
    const confidence = Number(ocrConfidence);

    if (confidence >= 80) {
      validationResults.push({
        title: "OCR Extraction Quality",
        description: `OCR confidence is ${confidence.toFixed(
          1
        )}%. Text extraction quality is sufficient for validation.`,
        status: "passed",
        category: "OCR",
        icon: <ScanText className="h-5 w-5" />,
      });
    } else if (confidence >= 55) {
      validationResults.push({
        title: "OCR Extraction Quality",
        description: `OCR confidence is ${confidence.toFixed(
          1
        )}%. Some extracted fields may require manual verification.`,
        status: "warning",
        category: "OCR",
        icon: <ScanText className="h-5 w-5" />,
      });
    } else {
      validationResults.push({
        title: "OCR Extraction Quality",
        description: `OCR confidence is only ${confidence.toFixed(
          1
        )}%. Extracted information may be unreliable.`,
        status: "failed",
        category: "OCR",
        icon: <ScanText className="h-5 w-5" />,
      });
    }
  }

  // ---------------------------------------------------------
  // 2. CROSS DOCUMENT MATCHES
  // ---------------------------------------------------------

  matches.forEach((match) => {
    validationResults.push({
      title: "Cross-Reference Match",
      description: cleanReason(match),
      status: "passed",
      category: "Consistency",
      icon: <FileCheck2 className="h-5 w-5" />,
    });
  });

  // ---------------------------------------------------------
  // 3. CROSS DOCUMENT MISMATCHES
  // ---------------------------------------------------------

  mismatches.forEach((mismatch) => {
    validationResults.push({
      title: "Data Conflict Detected",
      description: cleanReason(mismatch),
      status: "failed",
      category: "Consistency",
      icon: <XCircle className="h-5 w-5" />,
    });
  });

  // ---------------------------------------------------------
  // 4. MRZ VALIDATION
  // ---------------------------------------------------------

  if (isPassport || isVisa) {
    if (mrz && Object.keys(mrz).length > 0) {
      const mrzValid =
        mrz.valid === true ||
        mrz.checksum_valid === true ||
        mrz.check_digits_valid === true;

      const mrzInvalid =
        mrz.valid === false ||
        mrz.checksum_valid === false ||
        mrz.check_digits_valid === false;

      if (mrzInvalid) {
        validationResults.push({
          title: "MRZ Checksum Validation",
          description:
            "The machine-readable zone contains one or more invalid check digits. Manual verification is recommended.",
          status: "failed",
          category: "MRZ",
          icon: <FileSearch className="h-5 w-5" />,
        });
      } else if (mrzValid) {
        validationResults.push({
          title: "MRZ Checksum Validation",
          description:
            "Machine-readable zone structure and available check digits passed validation.",
          status: "passed",
          category: "MRZ",
          icon: <FileSearch className="h-5 w-5" />,
        });
      } else {
        validationResults.push({
          title: "MRZ Validation",
          description:
            "MRZ information was detected, but complete checksum verification was not available.",
          status: "warning",
          category: "MRZ",
          icon: <FileSearch className="h-5 w-5" />,
        });
      }
    } else {
      validationResults.push({
        title: "MRZ Detection",
        description:
          "No machine-readable zone was reliably detected. Verify the document manually if an MRZ should be present.",
        status: "warning",
        category: "MRZ",
        icon: <FileSearch className="h-5 w-5" />,
      });
    }
  }

  // ---------------------------------------------------------
  // 5. DATE / EXPIRY VALIDATION
  // ---------------------------------------------------------

  const expiry =
    mrz.expiry ||
    extracted.expiry ||
    extracted.expiry_date ||
    null;

  if (expiry) {
    const expiryDate = parseDocumentDate(expiry);

    if (expiryDate) {
      const today = new Date();

      if (expiryDate < today) {
        validationResults.push({
          title: "Document Expiry Check",
          description: `The document appears to have expired on ${formatDate(
            expiryDate
          )}.`,
          status: "failed",
          category: "Validity",
          icon: <CalendarCheck2 className="h-5 w-5" />,
        });
      } else {
        validationResults.push({
          title: "Document Expiry Check",
          description: `The document expiry date is ${formatDate(
            expiryDate
          )} and is not currently expired.`,
          status: "passed",
          category: "Validity",
          icon: <CalendarCheck2 className="h-5 w-5" />,
        });
      }
    }
  }

  // ---------------------------------------------------------
  // 6. QR / DIGITAL SIGNATURE
  // ---------------------------------------------------------

  if (qrSignatureVerified !== undefined) {
    if (qrSignatureVerified === true) {
      validationResults.push({
        title: "Digital Signature Verification",
        description:
          "The available digital signature verification passed.",
        status: "passed",
        category: "Cryptographic",
        icon: <QrCode className="h-5 w-5" />,
      });
    } else {
      validationResults.push({
        title: "Digital Signature Verification",
        description:
          "The digital signature could not be authenticated or verification failed.",
        status: "failed",
        category: "Cryptographic",
        icon: <QrCode className="h-5 w-5" />,
      });
    }
  }

  // ---------------------------------------------------------
  // 7. TAMPERING CHECK
  // ---------------------------------------------------------

  if (tamperingDetected === true) {
    validationResults.push({
      title: "Document Tampering Check",
      description:
        "The document analysis engine reported suspicious alteration indicators.",
      status: "failed",
      category: "Security",
      icon: <ShieldAlert className="h-5 w-5" />,
    });
  } else if (backendData.tampering_detected !== undefined) {
    validationResults.push({
      title: "Document Tampering Check",
      description:
        "No significant tampering indicators were reported by the available analysis.",
      status: "passed",
      category: "Security",
      icon: <ShieldCheck className="h-5 w-5" />,
    });
  }

  // ---------------------------------------------------------
  // 8. FACE VERIFICATION
  // ---------------------------------------------------------

  if (faceMatch !== null && faceMatch !== undefined) {
    if (faceMatch === true) {
      validationResults.push({
        title: "Face Verification",
        description:
          "The available face verification check passed.",
        status: "passed",
        category: "Biometric",
        icon: <UserCheck className="h-5 w-5" />,
      });
    } else if (faceMatch === false) {
      validationResults.push({
        title: "Face Verification",
        description:
          "The available face verification check did not produce a match.",
        status: "failed",
        category: "Biometric",
        icon: <Fingerprint className="h-5 w-5" />,
      });
    }
  }

  // ---------------------------------------------------------
  // 9. BACKEND REASONS
  // ---------------------------------------------------------

  reasons.forEach((reason) => {
    const lower = reason.toLowerCase();

    const isError =
      lower.includes("invalid") ||
      lower.includes("failed") ||
      lower.includes("fake") ||
      lower.includes("tamper") ||
      lower.includes("mismatch") ||
      lower.includes("suspicious") ||
      reason.includes("🚨");

    const isWarning =
      lower.includes("warning") ||
      lower.includes("manual") ||
      lower.includes("unverifiable") ||
      lower.includes("unable");

    let resultStatus: ValidationStatus = "passed";

    if (isError) {
      resultStatus = "failed";
    } else if (isWarning) {
      resultStatus = "warning";
    }

    validationResults.push({
      title: isError
        ? "Security Alert"
        : isWarning
        ? "Validation Warning"
        : "Algorithmic Check",
      description: cleanReason(reason),
      status: resultStatus,
      category: "Analysis",
      icon: isError ? (
        <ShieldAlert className="h-5 w-5" />
      ) : isWarning ? (
        <AlertTriangle className="h-5 w-5" />
      ) : (
        <CheckCircle2 className="h-5 w-5" />
      ),
    });
  });

  // ---------------------------------------------------------
  // 10. NO EVIDENCE FALLBACK
  // ---------------------------------------------------------

  if (validationResults.length === 0) {
    validationResults.push({
      title: "Validation Evidence Unavailable",
      description:
        "The verification service did not return sufficient validation evidence. Do not treat the document as automatically verified.",
      status: riskScore > 50 ? "failed" : "warning",
      category: "System",
      icon:
        riskScore > 50 ? (
          <ShieldAlert className="h-5 w-5" />
        ) : (
          <Info className="h-5 w-5" />
        ),
    });
  }

  // ---------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------

  const passedCount = validationResults.filter(
    (item) => item.status === "passed"
  ).length;

  const warningCount = validationResults.filter(
    (item) => item.status === "warning"
  ).length;

  const failedCount = validationResults.filter(
    (item) => item.status === "failed"
  ).length;

  const overallStatus =
    failedCount > 0
      ? "Review Required"
      : warningCount > 0
      ? "Needs Verification"
      : "Validation Passed";

  return (
    <div className="max-w-5xl space-y-6">

      {/* HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Document Validation
        </h1>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Validate extracted information, document consistency,
          security indicators, and available verification checks.
        </p>
      </div>

      {/* SUMMARY CARD */}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

          <div className="flex items-center gap-4">

            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                failedCount > 0
                  ? "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                  : warningCount > 0
                  ? "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400"
                  : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
              }`}
            >
              {failedCount > 0 ? (
                <ShieldAlert className="h-6 w-6" />
              ) : warningCount > 0 ? (
                <AlertTriangle className="h-6 w-6" />
              ) : (
                <ShieldCheck className="h-6 w-6" />
              )}
            </div>

            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Overall Validation Status
              </p>

              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {overallStatus}
              </h2>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Document: {documentType}
              </p>
            </div>

          </div>

          <div className="flex gap-3">

            <SummaryBadge
              label="Passed"
              count={passedCount}
              type="passed"
            />

            <SummaryBadge
              label="Warnings"
              count={warningCount}
              type="warning"
            />

            <SummaryBadge
              label="Failed"
              count={failedCount}
              type="failed"
            />

          </div>

        </div>
      </div>

      {/* RISK INFORMATION */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

        <InfoCard
          title="Risk Score"
          value={`${riskScore}/100`}
          description="Current document risk assessment"
        />

        <InfoCard
          title="Validation Checks"
          value={String(validationResults.length)}
          description="Checks returned by the system"
        />

        <InfoCard
          title="Document Type"
          value={documentType}
          description="Detected document category"
        />

      </div>

      {/* VALIDATION CHECKS */}

      <div>

        <div className="mb-4 flex items-center justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              Validation Checks
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400">
              Individual verification results from the screening engine.
            </p>
          </div>

        </div>

        <div className="space-y-3">

          {validationResults.map((item, index) => (
            <ValidationCard
              key={`${item.title}-${index}`}
              item={item}
            />
          ))}

        </div>

      </div>

      {/* PASSPORT / VISA INFORMATION */}

      {(isPassport || isVisa) &&
        mrz &&
        Object.keys(mrz).length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">

            <div className="mb-5 flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <FileSearch className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                  {isPassport
                    ? "Passport MRZ Validation"
                    : "Visa Document Validation"}
                </h2>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Machine-readable information detected during OCR.
                </p>
              </div>

            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

              <Detail
                label="Document Number"
                value={
                  mrz.passport_number ||
                  mrz.document_number ||
                  "Not detected"
                }
              />

              <Detail
                label="Name"
                value={mrz.name || "Not detected"}
              />

              <Detail
                label="Date of Birth"
                value={mrz.birth_date || "Not detected"}
              />

              <Detail
                label="Expiry Date"
                value={mrz.expiry || "Not detected"}
              />

              <Detail
                label="Nationality"
                value={mrz.nationality || "Not detected"}
              />

              <Detail
                label="Sex"
                value={mrz.sex || "Not detected"}
              />

            </div>

          </div>
        )}

      {/* VALIDATION DISCLAIMER */}

      <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/50 dark:bg-blue-950/30">

        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />

        <div>
          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            Officer Verification Notice
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-300/90">
            Automated validation identifies consistency and security
            indicators. A passed check does not by itself prove that
            a document is genuine. Suspicious or conflicting results
            should be reviewed by an authorized officer.
          </p>
        </div>

      </div>

    </div>
  );
}


/* ============================================================
   VALIDATION CARD
   ============================================================ */

function ValidationCard({
  item,
}: {
  item: ValidationResult;
}) {
  const styles = {
    passed: {
      border:
        "border-emerald-200 dark:border-emerald-900/60",
      background:
        "bg-emerald-50/40 dark:bg-emerald-950/20",
      icon:
        "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
      title:
        "text-slate-800 dark:text-slate-100",
      description:
        "text-slate-600 dark:text-slate-300",
      badge:
        "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
      label: "PASSED",
    },

    warning: {
      border:
        "border-amber-200 dark:border-amber-900/60",
      background:
        "bg-amber-50/40 dark:bg-amber-950/20",
      icon:
        "bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      title:
        "text-slate-800 dark:text-slate-100",
      description:
        "text-slate-600 dark:text-slate-300",
      badge:
        "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
      label: "WARNING",
    },

    failed: {
      border:
        "border-red-200 dark:border-red-900/60",
      background:
        "bg-red-50/40 dark:bg-red-950/20",
      icon:
        "bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400",
      title:
        "text-slate-800 dark:text-slate-100",
      description:
        "text-slate-600 dark:text-slate-300",
      badge:
        "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
      label: "FAILED",
    },
  };

  const style = styles[item.status];

  return (
    <div
      className={`rounded-xl border ${style.border} ${style.background} p-4 transition-all hover:shadow-sm dark:hover:shadow-black/20`}
    >
      <div className="flex items-start gap-4">

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${style.icon}`}
        >
          {item.icon}
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center gap-2">

            <h3 className={`font-semibold ${style.title}`}>
              {item.title}
            </h3>

            <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              {item.category}
            </span>

          </div>

          <p className={`mt-1 text-sm leading-5 ${style.description}`}>
            {item.description}
          </p>

        </div>

        <span
          className={`shrink-0 rounded-md border px-2.5 py-1 text-[10px] font-bold ${style.badge}`}
        >
          {style.label}
        </span>

      </div>
    </div>
  );
}


/* ============================================================
   SUMMARY BADGE
   ============================================================ */

function SummaryBadge({
  label,
  count,
  type,
}: {
  label: string;
  count: number;
  type: ValidationStatus;
}) {
  const styles = {
    passed:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",

    warning:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",

    failed:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800",
  };

  return (
    <div
      className={`rounded-xl border px-4 py-2 text-center ${styles[type]}`}
    >
      <p className="text-lg font-bold">{count}</p>

      <p className="text-[10px] font-semibold uppercase">
        {label}
      </p>
    </div>
  );
}


/* ============================================================
   INFO CARD
   ============================================================ */

function InfoCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">

      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
        {title}
      </p>

      <p className="mt-2 truncate text-xl font-bold text-slate-800 dark:text-slate-100">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>

    </div>
  );
}


/* ============================================================
   DETAIL
   ============================================================ */

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">

      <p className="text-xs text-slate-400 dark:text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium text-slate-700 dark:text-slate-200">
        {value}
      </p>

    </div>
  );
}


/* ============================================================
   HELPERS
   ============================================================ */

function cleanReason(reason: string): string {
  return String(reason)
    .replace("🚨 ", "")
    .replace("⚠️ ", "")
    .replace("✅ ", "")
    .trim();
}


function parseDocumentDate(value: string): Date | null {
  const text = String(value).trim();

  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const date = new Date(`${text}T00:00:00`);
    return isNaN(date.getTime()) ? null : date;
  }

  // DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {
    const [day, month, year] = text.split("/").map(Number);

    const date = new Date(year, month - 1, day);

    return isNaN(date.getTime()) ? null : date;
  }

  // MRZ YYMMDD
  if (/^\d{6}$/.test(text)) {
    const yy = Number(text.substring(0, 2));
    const mm = Number(text.substring(2, 4));
    const dd = Number(text.substring(4, 6));

    const currentYear = new Date().getFullYear();
    const currentYY = currentYear % 100;

    const year =
      yy <= currentYY
        ? 2000 + yy
        : 1900 + yy;

    const date = new Date(year, mm - 1, dd);

    return isNaN(date.getTime()) ? null : date;
  }

  return null;
}


function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}