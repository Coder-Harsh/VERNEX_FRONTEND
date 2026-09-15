import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Search,
  Filter,
  Eye,
  History,
  Database,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useScreening } from "@/src/context/ScreeningContext";

interface HistoryRecord {
  id: string;
  date: string;
  type: string;
  country: string;
  score: number;
  status: string;
  analyst: string;
}

const STORAGE_KEY = "aiShieldScreeningHistory";

export default function ScreeningHistory() {
  const navigate = useNavigate();

  const { document, status } = useScreening();

  const [searchTerm, setSearchTerm] = useState("");
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [showFilter, setShowFilter] = useState(false);

  /*
   * ============================================================
   * LOAD HISTORY FROM LOCAL STORAGE
   * ============================================================
   */

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem(STORAGE_KEY);

      if (storedHistory) {
        const parsedHistory = JSON.parse(storedHistory);

        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory);
        }
      }
    } catch (error) {
      console.error("Unable to load screening history:", error);
    }
  }, []);

  /*
   * ============================================================
   * SAVE CURRENT COMPLETED SCREENING
   * ============================================================
   */

  useEffect(() => {
    if (status !== "complete" || !document) {
      return;
    }

    try {
      const storedHistory = localStorage.getItem(STORAGE_KEY);

      const existingHistory: HistoryRecord[] = storedHistory
        ? JSON.parse(storedHistory)
        : [];

      /*
       * Backend data
       */
      const backendData = document.fullBackendData || {};

      const rawRiskScore = Number(
        backendData.risk_score ?? 0
      );

      const riskScore = Math.min(
        100,
        Math.max(0, Math.round(rawRiskScore))
      );

      /*
       * Determine risk/status
       */
      const backendRiskLevel = String(
        backendData.risk_level ?? ""
      ).toLowerCase();

      let statusText = "Verified";

      if (
        backendRiskLevel === "high" ||
        riskScore >= 70
      ) {
        statusText = "High Risk";
      } else if (
        backendRiskLevel === "medium" ||
        riskScore >= 35
      ) {
        statusText = "Review";
      }

      /*
       * Document type
       */
      const documentType =
        backendData.document_type ||
        backendData.documentType ||
        "Document";

      /*
       * Country / nationality
       */
      const country =
        backendData.country ||
        backendData.nationality ||
        backendData.nationality_code ||
        "Unknown";

      /*
       * Create ID
       */
      const generatedId =
        document.id ||
        `DOC-${Date.now().toString().slice(-5)}`;

      /*
       * Prevent duplicate entry.
       *
       * This is important because React can run effects
       * more than once during development.
       */
      const alreadyExists = existingHistory.some(
        (item) => item.id === generatedId
      );

      if (alreadyExists) {
        setHistory(existingHistory);
        return;
      }

      /*
       * Create new history record
       */
      const newRecord: HistoryRecord = {
        id: generatedId,
        date: new Date().toLocaleString(),
        type: String(documentType),
        country: String(country),
        score: riskScore,
        status: statusText,
        analyst: "Auto",
      };

      /*
       * Put newest record first
       */
      const updatedHistory = [
        newRecord,
        ...existingHistory,
      ];

      /*
       * Save locally
       */
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedHistory)
      );

      /*
       * Update UI immediately
       */
      setHistory(updatedHistory);

    } catch (error) {
      console.error(
        "Unable to save screening history:",
        error
      );
    }
  }, [status, document]);

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  const filteredHistory = history.filter((item) => {
    const search = searchTerm.toLowerCase();

    return (
      item.id.toLowerCase().includes(search) ||
      item.country.toLowerCase().includes(search) ||
      item.type.toLowerCase().includes(search) ||
      item.status.toLowerCase().includes(search)
    );
  });

  /*
   * ============================================================
   * STATUS BADGE
   * ============================================================
   */

  const getStatusVariant = (status: string) => {
    if (status === "Verified") {
      return "success";
    }

    if (status === "Review") {
      return "warning";
    }

    return "destructive";
  };

  /*
   * ============================================================
   * RISK SCORE COLOR
   * ============================================================
   */

  const getRiskColor = (score: number) => {
    if (score > 70) {
      return "text-red-600 dark:text-red-400";
    }

    if (score > 30) {
      return "text-amber-600 dark:text-amber-400";
    }

    return "text-emerald-600 dark:text-emerald-400";
  };

  /*
   * ============================================================
   * VIEW REPORT
   * ============================================================
   */

  const viewReport = (item: HistoryRecord) => {
    /*
     * Store the selected history record so the result page
     * can access it if needed.
     */
    localStorage.setItem(
      "aiShieldSelectedHistory",
      JSON.stringify(item)
    );

    navigate("/result");
  };

  /*
   * ============================================================
   * EMPTY STATE
   * ============================================================
   */

  if (history.length === 0) {
    return (
      <div className="min-h-full bg-slate-50 dark:bg-slate-950 p-1 transition-colors">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Screening History
            </h1>

            <p className="text-slate-500 dark:text-slate-400 mt-1">
              View past document analysis records.
            </p>
          </div>

          {/* Empty Card */}
          <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <CardContent className="py-20">

              <div className="text-center">

                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/60 flex items-center justify-center">
                  <History className="w-10 h-10 text-cyan-600 dark:text-cyan-400" />
                </div>

                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  No Screening Records
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
                  Completed document screenings will automatically
                  appear here.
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

        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * MAIN PAGE
   * ============================================================
   */

  return (
    <div className="space-y-6 bg-slate-50 dark:bg-slate-950 min-h-full p-1 transition-colors">

      <div className="max-w-6xl mx-auto space-y-6">

        {/* =====================================================
            HEADER
            ===================================================== */}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

          <div>

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-100 dark:border-cyan-900/60 flex items-center justify-center">

                <History className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />

              </div>

              <div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Screening History
                </h1>

                <p className="text-slate-500 dark:text-slate-400 mt-1">
                  View past document analysis records.
                </p>

              </div>

            </div>

          </div>

          {/* RECORD COUNT */}

          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

            <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />

            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {history.length} Records
            </span>

          </div>

        </div>


        {/* =====================================================
            SEARCH + FILTER
            ===================================================== */}

        <div className="flex flex-col sm:flex-row gap-3">

          {/* Search */}

          <div className="relative flex-1">

            <Search
              className="
                w-4 h-4
                absolute
                left-3
                top-1/2
                -translate-y-1/2
                text-slate-400
                dark:text-slate-500
              "
            />

            <input
              type="text"
              placeholder="Search ID, country, type or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="
                w-full
                pl-9
                pr-4
                py-2.5
                bg-white
                dark:bg-slate-900
                border
                border-slate-200
                dark:border-slate-800
                rounded-lg
                text-sm
                text-slate-700
                dark:text-slate-200
                placeholder:text-slate-400
                dark:placeholder:text-slate-500
                outline-none
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-100
                dark:focus:ring-cyan-900/40
                transition-all
                shadow-sm
              "
            />

          </div>


          {/* Filter */}

          <Button
            variant="outline"
            onClick={() => setShowFilter(!showFilter)}
            className="
              bg-white
              dark:bg-slate-900
              border-slate-200
              dark:border-slate-800
              text-slate-600
              dark:text-slate-300
              hover:bg-slate-50
              dark:hover:bg-slate-800
              hover:text-cyan-600
              dark:hover:text-cyan-400
              hover:border-cyan-200
              dark:hover:border-cyan-800
              shadow-sm
            "
          >

            <Filter className="w-4 h-4 mr-2" />

            Filter

          </Button>

        </div>


        {/* =====================================================
            OPTIONAL FILTER INFORMATION
            ===================================================== */}

        {showFilter && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">

            <div className="flex items-center gap-2">

              <Filter className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />

              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Available records
              </span>

            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Use the search box above to filter records by ID,
              country, document type, or status.
            </p>

          </div>
        )}


        {/* =====================================================
            HISTORY CARD
            ===================================================== */}

        <Card className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm dark:shadow-black/20 overflow-hidden">

          <CardContent className="p-0">

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                {/* =================================================
                    TABLE HEADER
                    ================================================= */}

                <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800">

                  <tr>

                    <th className="px-6 py-4 font-semibold">
                      Screening ID
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Date & Time
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Document Type
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Nationality
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Risk Score
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Analyst
                    </th>

                    <th className="px-6 py-4 font-semibold text-right">
                      Action
                    </th>

                  </tr>

                </thead>


                {/* =================================================
                    TABLE BODY
                    ================================================= */}

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                  {filteredHistory.length === 0 ? (

                    <tr>

                      <td
                        colSpan={8}
                        className="px-6 py-16 text-center"
                      >

                        <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 mb-3" />

                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                          No matching records found
                        </p>

                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                          Try a different search term.
                        </p>

                      </td>

                    </tr>

                  ) : (

                    filteredHistory.map((item) => (

                      <tr
                        key={item.id}
                        className="
                          bg-white
                          dark:bg-slate-900
                          hover:bg-cyan-50/40
                          dark:hover:bg-slate-800/70
                          transition-colors
                          duration-200
                        "
                      >

                        {/* Screening ID */}

                        <td
                          className="
                            px-6
                            py-4
                            font-semibold
                            text-cyan-600
                            dark:text-cyan-400
                            cursor-pointer
                            hover:text-cyan-700
                            dark:hover:text-cyan-300
                            hover:underline
                          "
                          onClick={() => viewReport(item)}
                        >
                          {item.id}
                        </td>


                        {/* Date */}

                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {item.date}
                        </td>


                        {/* Document Type */}

                        <td className="px-6 py-4 text-slate-700 dark:text-slate-200 font-medium">
                          {item.type}
                        </td>


                        {/* Country */}

                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                          {item.country}
                        </td>


                        {/* Risk Score */}

                        <td className="px-6 py-4">

                          <span
                            className={`${getRiskColor(
                              item.score
                            )} font-semibold`}
                          >
                            {item.score}/100
                          </span>

                        </td>


                        {/* Status */}

                        <td className="px-6 py-4">

                          <Badge
                            variant={
                              getStatusVariant(item.status) as
                                | "success"
                                | "warning"
                                | "destructive"
                            }
                          >
                            {item.status}
                          </Badge>

                        </td>


                        {/* Analyst */}

                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                          {item.analyst}
                        </td>


                        {/* Action */}

                        <td className="px-6 py-4 text-right">

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewReport(item)}
                            className="
                              text-slate-600
                              dark:text-slate-300
                              hover:text-cyan-600
                              dark:hover:text-cyan-400
                              hover:bg-cyan-50
                              dark:hover:bg-cyan-950/40
                            "
                          >

                            <Eye className="w-4 h-4 mr-2" />

                            View Report

                          </Button>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

          </CardContent>

        </Card>


        {/* =====================================================
            INFORMATION
            ===================================================== */}

        <div className="flex items-center justify-center gap-2 py-2">

          <Database className="w-4 h-4 text-slate-400 dark:text-slate-500" />

          <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
            Screening records are stored locally for the current
            prototype session.
          </p>

        </div>

      </div>
    </div>
  );
}