import { useEffect, useState } from "react";
import { useScreening } from "@/src/context/ScreeningContext";
import {
  ShieldCheck,
  ShieldAlert,
  AlertOctagon,
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Fingerprint,
  Clock3,
  Save,
  MessageSquareText,
} from "lucide-react";

type Decision = "APPROVED" | "MANUAL REVIEW" | "REJECTED" | null;

export default function RiskAssessment() {
  const { document, status } = useScreening();

  const [animatedScore, setAnimatedScore] = useState(0);
  const [decision, setDecision] = useState<Decision>(null);
  const [remarks, setRemarks] = useState("");
  const [saved, setSaved] = useState(false);

  /*
   * BACKEND DATA
   */
  const backendData = document?.fullBackendData || {};

  const rawRiskScore = Number(backendData.risk_score ?? 0);

  const riskScore = Math.min(
    100,
    Math.max(0, Math.round(rawRiskScore))
  );

  const backendRiskLevel = String(
    backendData.risk_level ?? ""
  ).toLowerCase();

  let riskLevel: "Low" | "Medium" | "High";

  if (backendRiskLevel === "high") {
    riskLevel = "High";
  } else if (backendRiskLevel === "medium") {
    riskLevel = "Medium";
  } else if (backendRiskLevel === "low") {
    riskLevel = "Low";
  } else if (riskScore >= 70) {
    riskLevel = "High";
  } else if (riskScore >= 35) {
    riskLevel = "Medium";
  } else {
    riskLevel = "Low";
  }

  const reasons: string[] = Array.isArray(backendData.reasons)
    ? backendData.reasons
    : [];

  /*
   * SCORE ANIMATION
   */
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    if (status === "complete" && document) {
      setAnimatedScore(0);

      timer = setTimeout(() => {
        setAnimatedScore(riskScore);
      }, 200);
    } else {
      setAnimatedScore(0);
      setDecision(null);
      setRemarks("");
      setSaved(false);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [status, document, riskScore]);

  /*
   * STANDBY
   */
  if (status === "idle" || !document) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/60 flex items-center justify-center">
            <Activity className="w-10 h-10 text-cyan-600 dark:text-cyan-400" />
          </div>

          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Risk Engine Standby
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
            Process a document from Document Screening to generate
            an AI threat assessment.
          </p>
        </div>
      </div>
    );
  }

  /*
   * SCANNING
   */
  if (status === "scanning") {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-black/20 p-10 text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 flex items-center justify-center">
            <Activity className="w-8 h-8 text-cyan-600 dark:text-cyan-400 animate-pulse" />
          </div>

          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Risk Engine Processing
          </h2>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            AI SHIELD is analyzing the submitted documents and
            calculating the final risk score.
          </p>

          <div className="mt-6 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-cyan-500 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  /*
   * RISK COLORS
   */
  let themeColor = "text-emerald-600 dark:text-emerald-400";
  let bgColor = "bg-emerald-50 dark:bg-emerald-950/40";
  let borderColor = "border-emerald-200 dark:border-emerald-900/60";
  let ringColor = "#10b981";
  let StatusIcon = ShieldCheck;

  if (riskLevel === "Medium") {
    themeColor = "text-amber-600 dark:text-amber-400";
    bgColor = "bg-amber-50 dark:bg-amber-950/40";
    borderColor = "border-amber-200 dark:border-amber-900/60";
    ringColor = "#f59e0b";
    StatusIcon = AlertTriangle;
  }

  if (riskLevel === "High") {
    themeColor = "text-red-600 dark:text-red-400";
    bgColor = "bg-red-50 dark:bg-red-950/40";
    borderColor = "border-red-200 dark:border-red-900/60";
    ringColor = "#ef4444";
    StatusIcon = AlertOctagon;
  }

  /*
   * SVG GAUGE
   */
  const radius = 72;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset =
    circumference -
    (circumference * animatedScore) / 100;

  /*
   * SELECT DECISION
   */
  const selectDecision = (newDecision: Decision) => {
    setDecision(newDecision);
    setSaved(false);
  };

  /*
   * SAVE DECISION + REMARKS
   */
  const saveDecision = () => {
    if (!decision) {
      alert("Please select Approve, Manual Review, or Reject.");
      return;
    }

    if (!remarks.trim()) {
      alert("Please enter officer remarks before saving the decision.");
      return;
    }

    const decisionData = {
      decision,
      remarks: remarks.trim(),
      riskScore,
      riskLevel,
      documentId: document.id,
      timestamp: new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        "aiShieldScreeningDecision",
        JSON.stringify(decisionData)
      );

      setSaved(true);
    } catch (error) {
      console.error("Unable to save officer decision:", error);
      alert("Unable to save the decision.");
    }
  };

  /*
   * REASON STYLING
   */
  const getReasonStyle = (reason: string) => {
    const positive =
      reason.includes("✅") ||
      reason.toLowerCase().includes("match") ||
      reason.toLowerCase().includes("valid") ||
      reason.toLowerCase().includes("passed");

    const negative =
      reason.includes("🚨") ||
      reason.includes("⚠️") ||
      reason.toLowerCase().includes("mismatch") ||
      reason.toLowerCase().includes("tamper") ||
      reason.toLowerCase().includes("fake") ||
      reason.toLowerCase().includes("invalid") ||
      reason.toLowerCase().includes("risk");

    if (positive) {
      return {
        container:
          "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60",
        text:
          "text-emerald-700 dark:text-emerald-300",
        icon: (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        ),
      };
    }

    if (negative) {
      return {
        container:
          "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/60",
        text:
          "text-red-700 dark:text-red-300",
        icon: (
          <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
        ),
      };
    }

    return {
      container:
        "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700",
      text:
        "text-slate-700 dark:text-slate-300",
      icon: (
        <Fingerprint className="w-5 h-5 text-slate-500 dark:text-slate-400" />
      ),
    };
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 px-4 py-6 transition-colors">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          <div>
            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/60 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  AI Risk Assessment
                </h1>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Multi-layered AI analysis and threat assessment
                </p>
              </div>

            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border ${bgColor} ${borderColor} ${themeColor}`}
          >
            <StatusIcon className="w-5 h-5" />

            <span className="text-sm font-bold uppercase tracking-wide">
              {riskLevel} Risk
            </span>
          </div>

        </div>

        {/* MAIN GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* SCORE */}
          <div className="lg:col-span-5">

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-black/20 p-8 h-full min-h-[440px] flex flex-col items-center justify-center">

              <div className="text-center mb-7">

                <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Overall Risk Score
                </p>

                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  AI-generated assessment
                </p>

              </div>

              <div className="relative flex items-center justify-center">

                <svg
                  width="220"
                  height="220"
                  viewBox="0 0 192 192"
                  className="-rotate-90"
                >

                  <circle
                    cx="96"
                    cy="96"
                    r={radius}
                    stroke="#e2e8f0"
                    strokeWidth="12"
                    fill="transparent"
                    className="dark:opacity-20"
                  />

                  <circle
                    cx="96"
                    cy="96"
                    r={radius}
                    stroke={ringColor}
                    strokeWidth="12"
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />

                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">

                  <span
                    className={`text-5xl font-black ${themeColor}`}
                  >
                    {animatedScore}
                  </span>

                  <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                    / 100
                  </span>

                </div>

              </div>

              <div
                className={`mt-7 px-6 py-3 rounded-full border ${bgColor} ${borderColor} ${themeColor} flex items-center gap-2`}
              >
                <StatusIcon className="w-5 h-5" />

                <span className="font-bold uppercase tracking-wide">
                  {riskLevel} Risk
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 text-center max-w-xs mt-5">

                {riskLevel === "Low" &&
                  "Low-risk assessment. The document passed the available security checks."}

                {riskLevel === "Medium" &&
                  "Medium-risk assessment. Manual officer verification is recommended."}

                {riskLevel === "High" &&
                  "High-risk assessment. The document requires immediate officer attention."}

              </p>

            </div>
          </div>

          {/* ASSESSMENT LOG */}
          <div className="lg:col-span-7">

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-black/20 p-6 h-full">

              <div className="flex items-center justify-between mb-5">

                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    Assessment Log
                  </h2>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Evidence and signals used by the risk engine
                  </p>
                </div>

                <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                </div>

              </div>

              <div className="space-y-3 max-h-[330px] overflow-y-auto pr-1">

                {reasons.length === 0 ? (

                  <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center">

                    <Fingerprint className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-3" />

                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                      No assessment details available
                    </p>

                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      The backend did not return specific risk reasons.
                    </p>

                  </div>

                ) : (

                  reasons.map((reason, idx) => {

                    const style = getReasonStyle(reason);

                    const cleanReason = reason
                      .replace(/[✅🚨⚠️]/g, "")
                      .trim();

                    return (
                      <div
                        key={`${reason}-${idx}`}
                        className={`p-3.5 rounded-xl border flex items-start gap-3 ${style.container}`}
                      >

                        <div className="shrink-0 mt-0.5">
                          {style.icon}
                        </div>

                        <p
                          className={`text-sm font-medium leading-relaxed ${style.text}`}
                        >
                          {cleanReason}
                        </p>

                      </div>
                    );
                  })
                )}

              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">

                <div className="w-2 h-2 rounded-full bg-emerald-500" />

                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Risk assessment generated from current screening session
                </span>

              </div>

            </div>
          </div>

        </div>

        {/* =====================================================
            OFFICER DECISION
            ===================================================== */}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-black/20 p-6">

          <div className="flex items-center gap-3 mb-2">

            <div className="w-9 h-9 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 flex items-center justify-center">
              <MessageSquareText className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Officer Decision & Remarks
              </h2>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Record the final decision and the reason for taking that action
              </p>
            </div>

          </div>

          {/* DECISION BUTTONS */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

            <button
              onClick={() => selectDecision("APPROVED")}
              className={`py-3.5 px-4 rounded-xl border font-semibold transition-all flex items-center justify-center gap-2 ${
                decision === "APPROVED"
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                  : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              {decision === "APPROVED" ? "APPROVED" : "APPROVE"}
            </button>

            <button
              onClick={() => selectDecision("MANUAL REVIEW")}
              className={`py-3.5 px-4 rounded-xl border font-semibold transition-all flex items-center justify-center gap-2 ${
                decision === "MANUAL REVIEW"
                  ? "bg-amber-500 text-white border-amber-500 shadow-md"
                  : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60 hover:bg-amber-100 dark:hover:bg-amber-900/50"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
              {decision === "MANUAL REVIEW"
                ? "MANUAL REVIEW SELECTED"
                : "MANUAL REVIEW"}
            </button>

            <button
              onClick={() => selectDecision("REJECTED")}
              className={`py-3.5 px-4 rounded-xl border font-semibold transition-all flex items-center justify-center gap-2 ${
                decision === "REJECTED"
                  ? "bg-red-600 text-white border-red-600 shadow-md"
                  : "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/60 hover:bg-red-100 dark:hover:bg-red-900/50"
              }`}
            >
              <AlertOctagon className="w-5 h-5" />
              {decision === "REJECTED" ? "REJECTED" : "REJECT"}
            </button>

          </div>

          {/* =================================================
              REMARKS BOX
              ================================================= */}

          <div className="mt-6">

            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              Officer Remarks
              <span className="text-red-500 ml-1">*</span>
            </label>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Explain why this document was approved, rejected, or
              sent for manual review.
            </p>

            <textarea
              value={remarks}
              onChange={(e) => {
                setRemarks(e.target.value);
                setSaved(false);
              }}
              placeholder={
                decision === "APPROVED"
                  ? "Example: All document fields matched, no tampering detected, and verification checks passed."
                  : decision === "MANUAL REVIEW"
                  ? "Example: Minor mismatch detected. Additional verification is required before making a final decision."
                  : decision === "REJECTED"
                  ? "Example: Significant document mismatch and tampering indicators detected."
                  : "Select a decision above, then enter the reason for your decision..."
              }
              rows={5}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
            />

            <div className="flex justify-between items-center mt-2">

              <span className="text-xs text-slate-400 dark:text-slate-500">
                {remarks.length} characters
              </span>

              <span className="text-xs text-slate-400 dark:text-slate-500">
                Required for final decision
              </span>

            </div>

          </div>

          {/* SAVE BUTTON */}

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-4">

            <button
              onClick={saveDecision}
              disabled={!decision || !remarks.trim()}
              className={`px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                decision && remarks.trim()
                  ? "bg-cyan-600 text-white hover:bg-cyan-700 shadow-sm"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
              }`}
            >
              <Save className="w-4 h-4" />
              Save Decision & Remarks
            </button>

            {saved && (
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                Decision and remarks saved successfully
              </div>
            )}

          </div>

          {/* SAVED INFORMATION */}

          {saved && decision && (
            <div className="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">

              <div className="flex items-start gap-3">

                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />

                <div>

                  <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                    {decision}
                  </p>

                  <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
                    {remarks}
                  </p>

                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2">
                    Risk Score: {riskScore}/100 • Risk Level: {riskLevel}
                  </p>

                </div>

              </div>

            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-2">

            <Clock3 className="w-4 h-4 text-slate-400 dark:text-slate-500" />

            <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
              Officer remarks are associated with the current screening
              session.
            </p>

          </div>

        </div>

      </div>
    </div>
  );
}