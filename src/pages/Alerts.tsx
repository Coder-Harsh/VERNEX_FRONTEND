import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  AlertCircle,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Bell,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useScreening } from "@/src/context/ScreeningContext";

interface AlertItem {
  id: string;
  type: "Critical" | "High" | "Medium" | "Low";
  title: string;
  desc: string;
  time: string;
  docId: string;
  reviewed: boolean;
}

const ALERT_STORAGE_KEY = "aiShieldAlerts";

export default function Alerts() {
  const navigate = useNavigate();

  const { document, status } = useScreening();

  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  /*
   * ============================================================
   * LOAD STORED ALERTS
   * ============================================================
   */

  useEffect(() => {
    try {
      const storedAlerts = localStorage.getItem(
        ALERT_STORAGE_KEY
      );

      if (storedAlerts) {
        const parsedAlerts = JSON.parse(storedAlerts);

        if (Array.isArray(parsedAlerts)) {
          setAlerts(parsedAlerts);
        }
      }
    } catch (error) {
      console.error("Unable to load alerts:", error);
    }
  }, []);

  /*
   * ============================================================
   * GENERATE ALERTS FROM COMPLETED SCREENING
   * ============================================================
   */

  useEffect(() => {
    if (status !== "complete" || !document) {
      return;
    }

    try {
      const backendData = document.fullBackendData || {};

      const rawRiskScore = Number(
        backendData.risk_score ?? 0
      );

      const riskScore = Math.min(
        100,
        Math.max(0, Math.round(rawRiskScore))
      );

      const riskLevel = String(
        backendData.risk_level ?? ""
      ).toLowerCase();

      const reasons: string[] = Array.isArray(
        backendData.reasons
      )
        ? backendData.reasons
        : [];

      const mismatches: string[] = Array.isArray(
        backendData.mismatches
      )
        ? backendData.mismatches
        : [];

      const allReasons = [
        ...reasons,
        ...mismatches,
      ];

      const reasonText = allReasons
        .join(" ")
        .toLowerCase();

      const documentId =
        document.id ||
        `DOC-${Date.now().toString().slice(-5)}`;

      /*
       * ========================================================
       * LOAD EXISTING ALERTS
       * ========================================================
       */

      const storedAlerts = localStorage.getItem(
        ALERT_STORAGE_KEY
      );

      const existingAlerts: AlertItem[] = storedAlerts
        ? JSON.parse(storedAlerts)
        : [];

      /*
       * ========================================================
       * CHECK IF THIS DOCUMENT ALREADY GENERATED ALERTS
       * ========================================================
       */

      const existingDocumentAlert = existingAlerts.some(
        (alert) => alert.docId === documentId
      );

      if (existingDocumentAlert) {
        setAlerts(existingAlerts);
        return;
      }

      /*
       * ========================================================
       * DETECTION FLAGS
       * ========================================================
       */

      const faceFailure =
        reasonText.includes("face") &&
        (
          reasonText.includes("fail") ||
          reasonText.includes("mismatch") ||
          reasonText.includes("not match")
        );

      const tamperingDetected =
        reasonText.includes("tamper") ||
        reasonText.includes("photoshop") ||
        reasonText.includes("digital forgery") ||
        reasonText.includes("forgery") ||
        reasonText.includes("edited") ||
        reasonText.includes("overlay") ||
        backendData.is_photoshopped === true;

      const validationFailure =
        reasonText.includes("invalid") ||
        reasonText.includes("mismatch") ||
        reasonText.includes("inconsistent") ||
        reasonText.includes("validation failed");

      const highRisk =
        riskLevel === "high" ||
        riskScore >= 70;

      const mediumRisk =
        riskLevel === "medium" ||
        (riskScore >= 35 && riskScore < 70);

      /*
       * ========================================================
       * GENERATE NEW ALERTS
       * ========================================================
       */

      const newAlerts: AlertItem[] = [];

      /*
       * CRITICAL:
       * High risk + serious indicators
       */

      if (
        highRisk &&
        (faceFailure || tamperingDetected || validationFailure)
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-CRITICAL`,
          type: "Critical",
          title: "HIGH RISK REVIEW",
          desc:
            "High-risk document detected. " +
            "One or more security verification checks require immediate officer review.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * HIGH:
       * Tampering
       */

      if (
        tamperingDetected &&
        !newAlerts.some(
          (alert) => alert.type === "Critical"
        )
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-TAMPERING`,
          type: "High",
          title: "TAMPERING INDICATOR",
          desc:
            "Potential document tampering or image manipulation was detected during screening.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * HIGH:
       * Face verification failure
       */

      if (
        faceFailure &&
        !newAlerts.some(
          (alert) => alert.type === "Critical"
        )
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-FACE`,
          type: "High",
          title: "FACE VERIFICATION WARNING",
          desc:
            "Face verification produced a mismatch or failed verification result. Officer review is recommended.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * MEDIUM:
       * Validation issues
       */

      if (
        validationFailure &&
        !newAlerts.some(
          (alert) => alert.title === "HIGH RISK REVIEW"
        )
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-VALIDATION`,
          type: "Medium",
          title: "VALIDATION WARNING",
          desc:
            "Document validation identified a mismatch or consistency issue that requires review.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * MEDIUM:
       * Medium risk
       */

      if (
        mediumRisk &&
        newAlerts.length === 0
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-RISK`,
          type: "Medium",
          title: "MEDIUM RISK REVIEW",
          desc:
            "The screening produced a medium-risk assessment. Manual officer verification is recommended.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * LOW:
       * Successful screening
       */

      if (
        newAlerts.length === 0 &&
        riskScore < 35
      ) {
        newAlerts.push({
          id: `ALERT-${documentId}-CLEAR`,
          type: "Low",
          title: "SCREENING COMPLETED",
          desc:
            "Document screening completed successfully with no significant risk indicators detected.",
          time: new Date().toLocaleString(),
          docId: documentId,
          reviewed: false,
        });
      }

      /*
       * ========================================================
       * SAVE ALERTS
       * ========================================================
       */

      if (newAlerts.length > 0) {
        const updatedAlerts = [
          ...newAlerts,
          ...existingAlerts,
        ];

        localStorage.setItem(
          ALERT_STORAGE_KEY,
          JSON.stringify(updatedAlerts)
        );

        setAlerts(updatedAlerts);
      }

    } catch (error) {
      console.error(
        "Unable to generate screening alerts:",
        error
      );
    }
  }, [status, document]);

  /*
   * ============================================================
   * MARK ALERT AS REVIEWED
   * ============================================================
   */

  const markReviewed = (alertId: string) => {
    const updatedAlerts = alerts.map((alert) =>
      alert.id === alertId
        ? {
            ...alert,
            reviewed: true,
          }
        : alert
    );

    setAlerts(updatedAlerts);

    localStorage.setItem(
      ALERT_STORAGE_KEY,
      JSON.stringify(updatedAlerts)
    );
  };

  /*
   * ============================================================
   * VIEW DETAILS
   * ============================================================
   */

  const viewDetails = (alert: AlertItem) => {
    localStorage.setItem(
      "aiShieldSelectedAlert",
      JSON.stringify(alert)
    );

    /*
     * Open result page
     */
    navigate("/result");
  };

  /*
   * ============================================================
   * ALERT COLORS
   * ============================================================
   */

  const getAlertStyles = (
    type: AlertItem["type"]
  ) => {
    if (type === "Critical") {
      return {
        border: "border-l-red-500",
        icon:
          "bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400",
      };
    }

    if (type === "High") {
      return {
        border: "border-l-orange-500",
        icon:
          "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400",
      };
    }

    if (type === "Medium") {
      return {
        border: "border-l-amber-500",
        icon:
          "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
      };
    }

    return {
      border: "border-l-cyan-500",
      icon:
        "bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400",
    };
  };

  /*
   * ============================================================
   * BADGE
   * ============================================================
   */

  const getBadgeVariant = (
    type: AlertItem["type"]
  ) => {
    if (type === "Critical" || type === "High") {
      return "destructive";
    }

    if (type === "Medium") {
      return "warning";
    }

    return "default";
  };

  /*
   * ============================================================
   * MAIN UI
   * ============================================================
   */

  return (
    <div className="space-y-6 max-w-4xl mx-auto bg-slate-50 dark:bg-slate-950 min-h-screen p-6 -m-6 transition-colors">

      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/60 flex items-center justify-center">

              <Bell className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />

            </div>

            <div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Alert Center
              </h1>

              <p className="text-slate-500 dark:text-slate-400">
                System notifications and high-priority review requests.
              </p>

            </div>

          </div>

        </div>


        {/* ALERT COUNT */}

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

          <AlertCircle className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />

          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {alerts.filter((a) => !a.reviewed).length} Active
          </span>

        </div>

      </div>


      {/* ======================================================
          NO ALERTS
          ====================================================== */}

      {alerts.length === 0 ? (

        <Card className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

          <CardContent className="py-16">

            <div className="text-center">

              <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/60 flex items-center justify-center">

                <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />

              </div>

              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                No Alerts
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Alerts will appear here automatically after document
                screening.
              </p>

              <Button
                onClick={() => navigate("/screening")}
                className="mt-5 bg-cyan-600 hover:bg-cyan-700 text-white"
              >
                Start Document Screening
              </Button>

            </div>

          </CardContent>

        </Card>

      ) : (

        /* ====================================================
           ALERT LIST
           ==================================================== */

        <div className="space-y-4">

          {alerts.map((alert) => {

            const styles = getAlertStyles(alert.type);

            return (

              <Card
                key={alert.id}
                className={`
                  border-l-4
                  ${styles.border}
                  overflow-hidden
                  bg-white
                  dark:bg-slate-900
                  border-t-slate-200
                  dark:border-t-slate-800
                  border-r-slate-200
                  dark:border-r-slate-800
                  border-b-slate-200
                  dark:border-b-slate-800
                  shadow-sm
                  dark:shadow-black/20
                  transition-all
                  ${alert.reviewed ? "opacity-60" : ""}
                `}
              >

                <CardContent className="p-4 sm:p-6">

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                    {/* =================================================
                        ALERT CONTENT
                        ================================================= */}

                    <div className="flex items-start gap-4">

                      {/* ICON */}

                      <div
                        className={`p-2 rounded-full mt-1 ${styles.icon}`}
                      >

                        {alert.type === "Critical" ||
                        alert.type === "High" ? (
                          <ShieldAlert className="w-5 h-5" />
                        ) : alert.type === "Medium" ? (
                          <AlertTriangle className="w-5 h-5" />
                        ) : (
                          <AlertCircle className="w-5 h-5" />
                        )}

                      </div>


                      {/* TEXT */}

                      <div>

                        <div className="flex flex-wrap items-center gap-2 mb-1">

                          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                            {alert.title}
                          </h3>

                          <Badge
                            variant={
                              getBadgeVariant(alert.type) as
                                | "default"
                                | "warning"
                                | "destructive"
                            }
                            className="text-[10px] px-1.5 py-0"
                          >
                            {alert.type}
                          </Badge>

                          {alert.reviewed && (
                            <Badge
                              variant="default"
                              className="text-[10px] px-1.5 py-0"
                            >
                              Reviewed
                            </Badge>
                          )}

                        </div>


                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                          {alert.desc}
                        </p>


                        {/* TIME + DOCUMENT */}

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 dark:text-slate-500">

                          <span className="flex items-center gap-1">

                            <Clock className="w-3 h-3" />

                            {alert.time}

                          </span>

                          <span>

                            Ref:{" "}

                            <span className="text-slate-600 dark:text-slate-300 font-mono">
                              {alert.docId}
                            </span>

                          </span>

                        </div>

                      </div>

                    </div>


                    {/* =================================================
                        ACTIONS
                        ================================================= */}

                    <div className="flex sm:flex-col gap-2 shrink-0">

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => viewDetails(alert)}
                        className="
                          w-full
                          justify-start
                          bg-white
                          dark:bg-slate-900
                          border-slate-200
                          dark:border-slate-700
                          text-slate-600
                          dark:text-slate-300
                          hover:bg-slate-50
                          dark:hover:bg-slate-800
                          hover:text-cyan-600
                          dark:hover:text-cyan-400
                        "
                      >

                        <Eye className="w-4 h-4 mr-2" />

                        View Details

                      </Button>


                      {!alert.reviewed && (

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => markReviewed(alert.id)}
                          className="
                            w-full
                            justify-start
                            text-slate-500
                            dark:text-slate-400
                            hover:text-emerald-600
                            dark:hover:text-emerald-400
                            hover:bg-emerald-50
                            dark:hover:bg-emerald-950/40
                          "
                        >

                          <CheckCircle2 className="w-4 h-4 mr-2" />

                          Mark Reviewed

                        </Button>

                      )}

                    </div>

                  </div>

                </CardContent>

              </Card>

            );
          })}

        </div>

      )}


      {/* ======================================================
          INFORMATION
          ====================================================== */}

      <div className="flex items-center justify-center gap-2 py-2">

        <AlertCircle className="w-4 h-4 text-slate-400 dark:text-slate-500" />

        <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
          Alerts are generated automatically from completed screening
          results and stored locally for this prototype.
        </p>

      </div>

    </div>
  );
}