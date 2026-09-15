import React from "react";
import { useScreening } from "@/src/context/ScreeningContext";
import {
  Scan,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  FileCode,
  ShieldAlert,
  Cpu,
  FileWarning,
  Info,
} from "lucide-react";

type DetectorStatus = "flagged" | "clear" | "unverified";

interface DetectorState {
  label: string;
  className: string;
  iconClassName: string;
}

export default function TamperingDetection() {
  const {
    document,
    status,
    riskScore,
    riskScoreAvailable,
  } = useScreening();

  // ---------------------------------------------------------
  // STANDBY STATE
  // ---------------------------------------------------------

  if (status === "idle" || !document) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-slate-500 dark:text-slate-400">
        <Scan className="mb-4 h-16 w-16 text-slate-300 dark:text-slate-600" />

        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-200">
          Forensic Engine Standby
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

  const reasons: string[] = Array.isArray(backendData.reasons)
    ? backendData.reasons
    : [];

  const mismatches: string[] = Array.isArray(backendData.mismatches)
    ? backendData.mismatches
    : [];

  const failureText = [...reasons, ...mismatches]
    .join(" ")
    .toLowerCase();

  // ---------------------------------------------------------
  // OLD MAIN.PY DETECTORS
  // ---------------------------------------------------------

  const isPhotoshopped =
    backendData.is_photoshopped === true ||
    reasons.some((r: string) => {
      const text = r.toLowerCase();

      return (
        text.includes("digital forgery") ||
        text.includes("photoshop") ||
        text.includes("edited in") ||
        text.includes("editing software") ||
        text.includes("gimp")
      );
    });

  const hasVarianceAnomaly =
    backendData.too_perfect === true ||
    reasons.some((r: string) => {
      const text = r.toLowerCase();

      return (
        text.includes("texture anomaly") ||
        text.includes("suspicious variance") ||
        text.includes("variance")
      );
    });

  const hasOverlay =
    backendData.has_icon === true ||
    reasons.some((r: string) => {
      const text = r.toLowerCase();

      return (
        text.includes("artificial ui icon") ||
        text.includes("watermark") ||
        text.includes("overlay")
      );
    });

  // ---------------------------------------------------------
  // CATCH-ALL ANOMALIES
  // ---------------------------------------------------------

  const unclassifiedAnomalies = reasons.filter(
    (r: string) => {
      const text = r.toLowerCase();

      return (
        (r.includes("🚨") ||
          text.includes("suspicious") ||
          text.includes("anomaly") ||
          text.includes("forgery")) &&
        !text.includes("digital forgery") &&
        !text.includes("texture anomaly") &&
        !text.includes("artificial ui icon") &&
        !text.includes("face") &&
        !text.includes("mrz")
      );
    }
  );

  const hasUnclassifiedAnomaly =
    unclassifiedAnomalies.length > 0;

  // ---------------------------------------------------------
  // GENERAL SECURITY FAILURE
  // ---------------------------------------------------------

  const hasSecurityFailure =
    (riskScoreAvailable && Number(riskScore) > 50) ||
    /(fake|forgery|forged|tamper|invalid|failed|anomal|suspicious|counterfeit|inconsistent)/i.test(
      failureText
    );

  const isBackendFailure =
    document.backendStatus === "error";

  const isUnverified =
    !riskScoreAvailable &&
    !hasSecurityFailure;

  const isTampered =
    isPhotoshopped ||
    hasVarianceAnomaly ||
    hasOverlay ||
    hasUnclassifiedAnomaly;

  const hasAuthenticityFailure =
    isTampered ||
    hasSecurityFailure ||
    isBackendFailure;

  // ---------------------------------------------------------
  // DETECTOR STATUS
  // ---------------------------------------------------------

  const detectorStatus = (
    detected: boolean
  ): DetectorState => {
    if (detected) {
      return {
        label: "FLAGGED",
        className:
          "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-400",
        iconClassName: "text-red-600 dark:text-red-400",
      };
    }

    if (isUnverified) {
      return {
        label: "UNVERIFIED",
        className:
          "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-400",
        iconClassName: "text-amber-600 dark:text-amber-400",
      };
    }

    return {
      label: "CLEAR",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-400",
      iconClassName: "text-emerald-600 dark:text-emerald-400",
    };
  };

  const exifStatus =
    detectorStatus(isPhotoshopped);

  const varianceStatus =
    detectorStatus(hasVarianceAnomaly);

  const overlayStatus =
    detectorStatus(hasOverlay);

  const heuristicStatus =
    detectorStatus(hasUnclassifiedAnomaly);

  // ---------------------------------------------------------
  // SUMMARY TEXT
  // ---------------------------------------------------------

  let mainStatusTitle = "";
  let mainStatusDescription = "";

  if (isBackendFailure) {
    mainStatusTitle = "Analysis Service Error";

    mainStatusDescription =
      document.backendMessage ||
      "The screening service could not complete the document analysis.";
  } else if (hasAuthenticityFailure) {
    mainStatusTitle =
      "Suspicious Document Indicators Detected";

    mainStatusDescription =
      "One or more automated checks reported anomalies. The document should be reviewed by an authorized officer.";
  } else if (isUnverified) {
    mainStatusTitle =
      "Analysis Incomplete";

    mainStatusDescription =
      "The system does not have sufficient evidence to classify this document as clear. Manual verification is recommended.";
  } else {
    mainStatusTitle =
      "No Significant Tampering Indicators";

    mainStatusDescription =
      "The available visual and metadata checks did not identify significant manipulation indicators.";
  }

  // ---------------------------------------------------------
  // VISUAL ANALYSIS BOX STATES
  // ---------------------------------------------------------

  const photoAreaFlagged =
    hasOverlay ||
    hasVarianceAnomaly ||
    hasUnclassifiedAnomaly;

  const textAreaFlagged =
    isPhotoshopped ||
    hasUnclassifiedAnomaly;

  return (
    <div className="max-w-6xl space-y-6">

      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div>
        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <Scan className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
              AI Tampering Detection
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Analyze visual characteristics, metadata, and
              document anomalies for potential manipulation.
            </p>
          </div>

        </div>
      </div>

      {/* ================================================= */}
      {/* MAIN GRID */}
      {/* ================================================= */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* ================================================= */}
        {/* LEFT - VISUAL ANALYSIS */}
        {/* ================================================= */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-5 flex items-center justify-between">

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Visual Analysis
              </h3>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Indicative regions identified by the screening engine
              </p>
            </div>

            <ImageIcon className="h-5 w-5 text-slate-400 dark:text-slate-500" />

          </div>

          {/* DOCUMENT ANALYSIS AREA */}

          <div className="flex h-[400px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950">

            {/* DOCUMENT MOCKUP */}

            <div className="relative h-48 w-80 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-md dark:border-slate-600 dark:bg-slate-800">

              {/* Document Header */}

              <div className="absolute left-0 right-0 top-0 h-7 border-b border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-700">

                <div className="absolute left-3 top-2 h-2 w-20 rounded bg-slate-300 dark:bg-slate-500" />

                <div className="absolute right-3 top-2 h-2 w-10 rounded bg-slate-300 dark:bg-slate-500" />

              </div>

              {/* PHOTO REGION */}

              <div
                className={`absolute left-4 top-12 flex h-24 w-20 items-center justify-center rounded-md border-2 ${
                  photoAreaFlagged
                    ? "border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-amber-950/40"
                    : "border-emerald-400 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/40"
                }`}
              >

                {photoAreaFlagged && (
                  <span className="absolute -top-3 rounded bg-amber-500 px-1.5 py-0.5 text-[8px] font-bold text-white">
                    REVIEW
                  </span>
                )}

                <ImageIcon
                  className={`h-7 w-7 ${
                    photoAreaFlagged
                      ? "text-amber-500 dark:text-amber-400"
                      : "text-emerald-400 dark:text-emerald-500"
                  }`}
                />

              </div>

              {/* TEXT REGION 1 */}

              <div
                className={`absolute left-28 right-4 top-12 h-3 rounded border ${
                  textAreaFlagged
                    ? "border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-amber-950/40"
                    : "border-emerald-300 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/40"
                }`}
              />

              {/* TEXT REGION 2 */}

              <div
                className={`absolute left-28 top-[4.5rem] h-3 w-28 rounded border ${
                  textAreaFlagged
                    ? "border-amber-500 bg-amber-50 dark:border-amber-400 dark:bg-amber-950/40"
                    : "border-emerald-300 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/40"
                }`}
              />

              {/* TEXT REGION 3 */}

              <div className="absolute left-28 top-24 h-3 w-36 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/40" />

              {/* TEXT REGION 4 */}

              <div className="absolute left-28 top-[6.8rem] h-3 w-24 rounded border border-emerald-300 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/40" />

              {/* BOTTOM LINE */}

              <div className="absolute bottom-4 left-4 right-4 h-2 rounded bg-slate-100 dark:bg-slate-700" />

              {/* SCANNING LINE */}

              <div className="absolute left-0 top-0 h-0.5 w-full bg-blue-500 opacity-60 shadow-[0_0_8px_rgba(37,99,235,0.5)] animate-[scan_3s_ease-in-out_infinite]" />

            </div>

          </div>

          {/* LEGEND */}

          <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              No indicator
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Review region
            </div>

          </div>

        </div>

        {/* ================================================= */}
        {/* RIGHT - FORENSIC RESULTS */}
        {/* ================================================= */}

        <div className="space-y-4">

          {/* STATUS BANNER */}

          <div
            className={`rounded-2xl border p-5 ${
              hasAuthenticityFailure
                ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40"
                : isUnverified
                ? "border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/40"
                : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40"
            }`}
          >

            <div className="flex items-start gap-4">

              {hasAuthenticityFailure ? (
                <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0 text-red-600 dark:text-red-400" />
              ) : isUnverified ? (
                <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}

              <div>

                <h3
                  className={`text-lg font-bold ${
                    hasAuthenticityFailure
                      ? "text-red-700 dark:text-red-400"
                      : isUnverified
                      ? "text-amber-700 dark:text-amber-400"
                      : "text-emerald-700 dark:text-emerald-400"
                  }`}
                >
                  {mainStatusTitle}
                </h3>

                <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-slate-300">
                  {mainStatusDescription}
                </p>

              </div>

            </div>

          </div>

          {/* ================================================= */}
          {/* RISK SCORE */}
          {/* ================================================= */}

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Risk Assessment
                </p>

                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Current document risk score
                </p>
              </div>

              <div
                className={`text-2xl font-bold ${
                  riskScore > 70
                    ? "text-red-600 dark:text-red-400"
                    : riskScore > 50
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {riskScoreAvailable
                  ? `${riskScore}/100`
                  : "N/A"}
              </div>

            </div>

            {riskScoreAvailable && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">

                <div
                  className={`h-full rounded-full ${
                    riskScore > 70
                      ? "bg-red-500"
                      : riskScore > 50
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      Math.max(Number(riskScore), 0),
                      100
                    )}%`,
                  }}
                />

              </div>
            )}

          </div>

          {/* ================================================= */}
          {/* DETECTOR 1 - EXIF */}
          {/* ================================================= */}

          <DetectorCard
            icon={
              <FileCode
                className={`h-6 w-6 ${exifStatus.iconClassName}`}
              />
            }
            title="EXIF Metadata Analysis"
            description={
              isPhotoshopped
                ? "Editing software or suspicious metadata indicators were detected."
                : "No suspicious editing-software metadata was reported."
            }
            status={exifStatus}
          />

          {/* ================================================= */}
          {/* DETECTOR 2 - TEXTURE */}
          {/* ================================================= */}

          <DetectorCard
            icon={
              <ImageIcon
                className={`h-6 w-6 ${varianceStatus.iconClassName}`}
              />
            }
            title="Texture & Image Consistency"
            description={
              hasVarianceAnomaly
                ? "The image contains an unusual texture or rendering pattern that requires review."
                : "No significant texture or rendering anomaly was reported."
            }
            status={varianceStatus}
          />

          {/* ================================================= */}
          {/* DETECTOR 3 - OVERLAY */}
          {/* ================================================= */}

          <DetectorCard
            icon={
              <ShieldAlert
                className={`h-6 w-6 ${overlayStatus.iconClassName}`}
              />
            }
            title="Artificial Overlay Detection"
            description={
              hasOverlay
                ? "A possible artificial icon, watermark, or overlay was detected."
                : "No artificial overlay indicator was reported."
            }
            status={overlayStatus}
          />

          {/* ================================================= */}
          {/* DETECTOR 4 - HEURISTICS */}
          {/* ================================================= */}

          <DetectorCard
            icon={
              <Cpu
                className={`h-6 w-6 ${heuristicStatus.iconClassName}`}
              />
            }
            title="Security Anomaly Analysis"
            description={
              hasUnclassifiedAnomaly
                ? cleanReason(unclassifiedAnomalies[0])
                : "No additional suspicious anomaly was reported by the available heuristic checks."
            }
            status={heuristicStatus}
          />

        </div>

      </div>

      {/* ================================================= */}
      {/* DETECTED EVIDENCE */}
      {/* ================================================= */}

      {(reasons.length > 0 || mismatches.length > 0) && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <FileWarning className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                Detected Evidence
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Signals returned by the document screening engine.
              </p>
            </div>

          </div>

          <div className="space-y-2">

            {[...reasons, ...mismatches].map(
              (reason: string, index: number) => {

                const text = reason.toLowerCase();

                const isError =
                  reason.includes("🚨") ||
                  text.includes("fake") ||
                  text.includes("forgery") ||
                  text.includes("tamper") ||
                  text.includes("invalid") ||
                  text.includes("failed") ||
                  text.includes("suspicious") ||
                  text.includes("anomaly");

                return (
                  <div
                    key={`${reason}-${index}`}
                    className={`flex items-start gap-3 rounded-lg border p-3 ${
                      isError
                        ? "border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30"
                        : "border-slate-100 bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
                    }`}
                  >

                    {isError ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-500 dark:text-red-400" />
                    ) : (
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                    )}

                    <p
                      className={`text-sm ${
                        isError
                          ? "text-red-700 dark:text-red-300"
                          : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {cleanReason(reason)}
                    </p>

                  </div>
                );
              }
            )}

          </div>

        </div>
      )}

      {/* ================================================= */}
      {/* OFFICER NOTICE */}
      {/* ================================================= */}

      <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900/60 dark:bg-blue-950/40">

        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />

        <div>

          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
            Officer Review Notice
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-700 dark:text-blue-300">
            Tampering detection provides automated indicators rather
            than absolute proof of document fraud. A flagged result
            should be reviewed using the available document,
            identity, and official verification evidence before a
            final decision is made.
          </p>

        </div>

      </div>

      {/* ================================================= */}
      {/* SCAN ANIMATION */}
      {/* ================================================= */}

      <style>{`
        @keyframes scan {
          0% {
            top: 0%;
            opacity: 0;
          }

          10% {
            opacity: 1;
          }

          50% {
            opacity: 1;
          }

          90% {
            opacity: 1;
          }

          100% {
            top: 100%;
            opacity: 0;
          }
        }
      `}</style>

    </div>
  );
}


/* ============================================================
   DETECTOR CARD
   ============================================================ */

function DetectorCard({
  icon,
  title,
  description,
  status,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  status: DetectorState;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-black/20">

      <div className="flex items-start gap-4">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800">
          {icon}
        </div>

        <div className="min-w-0 flex-1">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <h4 className="font-semibold text-slate-800 dark:text-slate-100">
              {title}
            </h4>

            <span
              className={`rounded-md border px-2.5 py-1 text-[10px] font-bold ${status.className}`}
            >
              {status.label}
            </span>

          </div>

          <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
            {description}
          </p>

        </div>

      </div>

    </div>
  );
}


/* ============================================================
   HELPER
   ============================================================ */

function cleanReason(reason: string): string {
  return String(reason)
    .replace("🚨 ", "")
    .replace("⚠️ ", "")
    .replace("✅ ", "")
    .trim();
}