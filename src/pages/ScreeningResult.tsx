import React from "react";
import { useNavigate } from "react-router-dom";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/src/components/ui/card";

import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";

import {
  RefreshCw,
  FileText,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ScanText,
  ShieldAlert,
  UserCheck,
  FileCheck2,
} from "lucide-react";

import { useScreening } from "@/src/context/ScreeningContext";

/* =========================================================
   FORGERY KEYWORDS
========================================================= */

const FORGERY_KEYWORDS = [
  "DIGITAL FORGERY",
  "texture anomaly",
  "Artificial UI Icon",
  "checksum invalid",
  "signature failed",
  "FAKE TEMPLATE",
  "DUMMY",
];

/* =========================================================
   SCREENING RESULT
========================================================= */

export default function ScreeningResult() {
  const navigate = useNavigate();

  const {
    document,
    riskScore,
    riskScoreAvailable,
    resetScreening,
  } = useScreening();

  /* =======================================================
     DOCUMENT FALLBACK
  ======================================================= */

  const doc = document || {
    id: "SESSION-EXPIRED",
    type: "Unknown",
    name: "Unknown (No Data)",
    documentNumber: "------",
  };

  /* =======================================================
     BACKEND DATA
  ======================================================= */

  const backendData =
    document?.fullBackendData || {};

  const extracted =
    document?.extractedData || {};

  const reasons =
    backendData.reasons || [];

  const matches =
    backendData.matches || [];

  const mismatches =
    backendData.mismatches || [];

  const score =
    riskScore || 0;

  /* =======================================================
     RISK LEVEL
  ======================================================= */

  const backendLevel =
    backendData.risk_level
      ? String(backendData.risk_level).toLowerCase()
      : "";

  const isHighRisk =
    riskScoreAvailable &&
    (
      backendLevel
        ? backendLevel === "high"
        : score >= 70
    );

  const isReview =
    riskScoreAvailable &&
    !isHighRisk &&
    (
      backendLevel
        ? backendLevel === "medium"
        : score >= 35
    );

  /* =======================================================
     OCR
  ======================================================= */

  const rawText =
    document?.rawText || "";

  const hasOcrText =
    rawText.trim().length > 0 &&
    rawText !== "No raw text extracted";

  /* =======================================================
     VALIDATION
  ======================================================= */

  const hasMismatches =
    mismatches.length > 0;

  const hasMatches =
    matches.length > 0;

  /* =======================================================
     TAMPERING
  ======================================================= */

  const explicitTamperSignal = [
    backendData.is_photoshopped,
    backendData.too_perfect,
    backendData.has_icon,
  ].some(
    (value) => value === true
  );

  const reasonTamperSignal =
    reasons.some((reason) =>
      FORGERY_KEYWORDS.some((keyword) =>
        reason
          .toLowerCase()
          .includes(keyword.toLowerCase())
      )
    );

  const hasTamperSignal =
    explicitTamperSignal ||
    reasonTamperSignal;

  /* =======================================================
     FACE VERIFICATION
  ======================================================= */

  const faceDetected =
    backendData.face_detected ?? false;

  let faceMatchPass:
    | boolean
    | null =
    backendData.face_match_pass ?? null;

  if (faceMatchPass === null) {
    const faceLine = reasons.find(
      (reason) =>
        reason.includes(
          "Face similarity metric:"
        )
    );

    if (faceLine) {
      faceMatchPass =
        faceLine.includes("pass=True");
    }
  }

  /* =======================================================
     MRZ NAME
  ======================================================= */

  const mrzName =
    extracted.mrz
      ? [
          extracted.mrz.surname,
          extracted.mrz.given_names,
        ]
          .filter(Boolean)
          .join(" ")
      : "";

  /* =======================================================
     TIMESTAMP
  ======================================================= */

  const timestamp =
    document?.screenedAt
      ? new Date(
          document.screenedAt
        ).toLocaleString()
      : "—";

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">

      {/* ===================================================
          TOP HEADER
      =================================================== */}

      <div className="flex flex-col items-start justify-between gap-5 border-b border-slate-200 pb-5 md:flex-row md:items-center dark:border-slate-800">

        <div className="flex items-center gap-4">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-950">
            <ShieldCheck
              className="h-7 w-7 text-cyan-600 dark:text-cyan-400"
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Screening Complete
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Document ID:{" "}
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {doc.id}
              </span>
            </p>
          </div>

        </div>

        {/* STATUS */}

        <div className="flex flex-col items-start md:items-end">

          <span className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
            Overall Status
          </span>

          {!riskScoreAvailable ? (
            <Badge
              variant="warning"
              className="px-3 py-1 text-sm"
            >
              UNVERIFIED
            </Badge>
          ) : isHighRisk ? (
            <Badge
              variant="destructive"
              className="px-3 py-1 text-sm"
            >
              HIGH RISK ({score}/100)
            </Badge>
          ) : isReview ? (
            <Badge
              variant="warning"
              className="px-3 py-1 text-sm"
            >
              REVIEW REQUIRED ({score}/100)
            </Badge>
          ) : (
            <Badge
              variant="success"
              className="px-3 py-1 text-sm"
            >
              LOW RISK ({score}/100)
            </Badge>
          )}

        </div>
      </div>

      {/* ===================================================
          FOUR METRIC CARDS
      =================================================== */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

        {/* OCR */}

        <MetricCard
          icon={ScanText}
          title="OCR Extraction"
          value={
            !riskScoreAvailable
              ? "UNVERIFIED"
              : hasOcrText
              ? "Text Extracted"
              : "No Text Extracted"
          }
          status={
            !riskScoreAvailable
              ? "neutral"
              : hasOcrText
              ? "success"
              : "danger"
          }
        />

        {/* VALIDATION */}

        <MetricCard
          icon={FileCheck2}
          title="Validation"
          value={
            !riskScoreAvailable
              ? "UNVERIFIED"
              : hasMismatches
              ? "WARNINGS"
              : hasMatches
              ? "PASSED"
              : "NO CROSS-CHECKS"
          }
          status={
            !riskScoreAvailable
              ? "neutral"
              : hasMismatches
              ? "warning"
              : "success"
          }
        />

        {/* TAMPERING */}

        <MetricCard
          icon={ShieldAlert}
          title="Tampering"
          value={
            !riskScoreAvailable
              ? "UNVERIFIED"
              : hasTamperSignal
              ? "ANOMALY DETECTED"
              : "NO MAJOR ANOMALY"
          }
          status={
            !riskScoreAvailable
              ? "neutral"
              : hasTamperSignal
              ? "danger"
              : "success"
          }
        />

        {/* FACE */}

        <MetricCard
          icon={UserCheck}
          title="Face Verification"
          value={
            !riskScoreAvailable
              ? "UNVERIFIED"
              : !faceDetected
              ? "NO FACE DETECTED"
              : faceMatchPass === true
              ? "MATCH"
              : faceMatchPass === false
              ? "MISMATCH"
              : "FACE DETECTED"
          }
          status={
            !riskScoreAvailable
              ? "neutral"
              : !faceDetected ||
                faceMatchPass === false
              ? "danger"
              : faceMatchPass === true
              ? "success"
              : "warning"
          }
        />

      </div>

      {/* ===================================================
          AI SCREENING SUMMARY
      =================================================== */}

      <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

        <CardHeader className="border-b border-slate-100 dark:border-slate-800">

          <CardTitle className="text-lg text-slate-900 dark:text-white">
            AI Screening Summary
          </CardTitle>

          <CardDescription className="text-slate-500 dark:text-slate-400">
            Generated report overview based on real-time analysis.
          </CardDescription>

        </CardHeader>

        <CardContent className="space-y-6 pt-6">

          {/* =================================================
              DOCUMENT INFORMATION
          ================================================= */}

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-700 dark:bg-slate-800/50">

            {/* NAME */}

            <InfoItem
              label="Name"
              value={
                mrzName ||
                "Not Extracted by OCR"
              }
            />

            {/* TYPE */}

            <InfoItem
              label="Document Type"
              value={
                document?.type ||
                "Unknown"
              }
            />

            {/* DOCUMENT NUMBER */}

            <div>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Document Number
              </div>

              <div className="inline-flex items-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400">
                🔒 REDACTED
              </div>
            </div>

            {/* TIMESTAMP */}

            <InfoItem
              label="Timestamp"
              value={timestamp}
            />

          </div>

          {/* =================================================
              ANALYSIS NOTES
          ================================================= */}

          <div>

            <div className="mb-4 flex items-center gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">

              <AlertTriangle
                size={17}
                className="text-cyan-600 dark:text-cyan-400"
              />

              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Analysis Notes
              </h4>

            </div>

            {!riskScoreAvailable ? (

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/30">

                <p className="text-sm font-medium leading-relaxed text-amber-700 dark:text-amber-400">
                  The screening service returned no risk score.
                  This document cannot be approved.
                </p>

              </div>

            ) : reasons.length > 0 ? (

              <div className="space-y-2">

                {reasons.map(
                  (reason, index) => {

                    const isPositive =
                      reason.includes("✅");

                    const isNegative =
                      reason.includes("🚨");

                    return (
                      <div
                        key={index}
                        className={`flex items-start gap-3 rounded-lg border p-3 ${
                          isPositive
                            ? "border-emerald-100 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/20"
                            : isNegative
                            ? "border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20"
                            : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40"
                        }`}
                      >

                        {isPositive ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          />
                        ) : isNegative ? (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                          />
                        ) : (
                          <span className="h-4 w-4 shrink-0" />
                        )}

                        <span
                          className={
                            isPositive
                              ? "text-sm text-emerald-700 dark:text-emerald-400"
                              : isNegative
                              ? "text-sm text-red-700 dark:text-red-400"
                              : "text-sm text-slate-600 dark:text-slate-400"
                          }
                        >
                          {reason
                            .replace(
                              /[✅🚨]/g,
                              ""
                            )
                            .trim()}
                        </span>

                      </div>
                    );
                  }
                )}

              </div>

            ) : document?.backendMessage ? (

              <div
                className={`rounded-xl border p-4 ${
                  isHighRisk
                    ? "border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30"
                    : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/30"
                }`}
              >

                <p
                  className={`text-sm font-medium leading-relaxed ${
                    isHighRisk
                      ? "text-red-700 dark:text-red-400"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {document.backendMessage}
                </p>

              </div>

            ) : (

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">

                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  No specific findings were returned for this document.
                </p>

              </div>

            )}

          </div>

        </CardContent>
      </Card>

      {/* ===================================================
          ACTION BUTTONS
      =================================================== */}

      <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">

        <Button
          onClick={() => {
            resetScreening();
            navigate("/screening");
          }}
          variant="outline"
          className="min-w-[200px] border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className="mr-2 h-4 w-4" />

          New Screening
        </Button>

        <Button
          onClick={() =>
            navigate("/tampering")
          }
          variant="secondary"
          className="min-w-[200px] bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <FileText className="mr-2 h-4 w-4" />

          View Detailed Analysis
        </Button>

      </div>

      {/* ===================================================
          FOOTER LABEL
      =================================================== */}

      <div className="border-t border-slate-200 pt-6 text-center dark:border-slate-800">

        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
          Official Security Document Analysis
        </span>

      </div>

    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  icon: Icon,
  title,
  value,
  status,
}: {
  icon: React.ElementType;
  title: string;
  value: string;
  status:
    | "success"
    | "warning"
    | "danger"
    | "neutral";
}) {
  const statusClasses = {
    success:
      "text-emerald-600 dark:text-emerald-400",

    warning:
      "text-amber-600 dark:text-amber-400",

    danger:
      "text-red-600 dark:text-red-400",

    neutral:
      "text-slate-500 dark:text-slate-400",
  };

  const iconClasses = {
    success:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400",

    warning:
      "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400",

    danger:
      "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400",

    neutral:
      "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
  };

  return (
    <Card className="border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

      <CardContent className="flex min-h-[150px] flex-col items-center justify-center space-y-3 p-5 text-center">

        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconClasses[status]}`}
        >
          <Icon size={19} />
        </div>

        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {title}
        </span>

        <span
          className={`text-sm font-bold ${statusClasses[status]}`}
        >
          {value}
        </span>

      </CardContent>
    </Card>
  );
}

/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </div>

      <div className="break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
        {value}
      </div>
    </div>
  );
}