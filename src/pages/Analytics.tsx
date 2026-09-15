import { useCallback, useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import {
  Activity,
  Clock3,
  FileCheck2,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

// =====================================================
// BACKEND URL
// =====================================================

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

// =====================================================
// TYPES
// =====================================================

interface AnalyticsData {
  status: string;

  average_screening_time: number;

  documents_today: number;

  review_rate: number;

  volume: {
    time: string;
    docs: number;
  }[];

  outcomes: {
    day: string;
    verified: number;
    review: number;
    rejected: number;
  }[];
}

// =====================================================
// COMPONENT
// =====================================================

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  // ===================================================
  // FETCH ANALYTICS
  // ===================================================

  const fetchAnalytics = useCallback(async () => {
    try {
      setError("");

      const token = localStorage.getItem("access_token");

      // -----------------------------------------------
      // Check authentication
      // -----------------------------------------------

      if (!token) {
        setError("Please login first to access system analytics.");
        setData(null);
        return;
      }

      // -----------------------------------------------
      // Request backend analytics
      // -----------------------------------------------

      const response = await fetch(
        `${API_BASE_URL}/api/analytics`,
        {
          method: "GET",

          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      // -----------------------------------------------
      // Handle authentication failure
      // -----------------------------------------------

      if (response.status === 401) {
        localStorage.removeItem("access_token");

        throw new Error(
          "Your session has expired. Please login again."
        );
      }

      // -----------------------------------------------
      // Handle permission error
      // -----------------------------------------------

      if (response.status === 403) {
        throw new Error(
          "You do not have permission to view analytics."
        );
      }

      // -----------------------------------------------
      // Handle endpoint/server errors
      // -----------------------------------------------

      if (!response.ok) {
        let message = `Analytics request failed: ${response.status}`;

        try {
          const errorData = await response.json();

          if (errorData?.detail) {
            message = errorData.detail;
          }
        } catch {
          // Keep default message
        }

        throw new Error(message);
      }

      // -----------------------------------------------
      // Read response
      // -----------------------------------------------

      const result: AnalyticsData = await response.json();

      setData(result);

      setError("");

      setLastUpdated(new Date());
    } catch (err) {
      console.error("Analytics fetch error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the AI SHIELD backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ===================================================
  // INITIAL LOAD + AUTO REFRESH
  // ===================================================

  useEffect(() => {
    fetchAnalytics();

    const interval = setInterval(() => {
      fetchAnalytics();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [fetchAnalytics]);

  // ===================================================
  // LOADING
  // ===================================================

  if (loading && !data) {
    return (
      <div className="min-h-full bg-slate-50 p-6 transition-colors duration-200 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl">

          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">

            <RefreshCw className="mx-auto mb-4 h-8 w-8 animate-spin text-cyan-600 dark:text-cyan-400" />

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Loading Analytics
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Connecting to the AI SHIELD analytics service...
            </p>

          </div>

        </div>
      </div>
    );
  }

  // ===================================================
  // MAIN PAGE
  // ===================================================

  return (
    <div className="min-h-full bg-slate-50 p-6 transition-colors duration-200 dark:bg-slate-950">

      <div className="mx-auto max-w-7xl space-y-6">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 dark:bg-cyan-950/50">

                <Activity className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />

              </div>

              <div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  System Analytics
                </h1>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  AI SHIELD screening performance and processing metrics.
                </p>

              </div>

            </div>

          </div>

          {/* HEADER ACTIONS */}

          <div className="flex items-center gap-3">

            {/* BACKEND STATUS */}

            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-2 ${
                error
                  ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40"
                  : "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/40"
              }`}
            >

              <span
                className={`h-2 w-2 rounded-full ${
                  error
                    ? "bg-red-500 dark:bg-red-400"
                    : "bg-emerald-500 dark:bg-emerald-400"
                }`}
              />

              <span
                className={`text-xs font-medium ${
                  error
                    ? "text-red-700 dark:text-red-300"
                    : "text-emerald-700 dark:text-emerald-300"
                }`}
              >
                {error
                  ? "Backend Connection Error"
                  : "Backend Connected"}
              </span>

            </div>

            {/* REFRESH BUTTON */}

            <button
              onClick={() => {
                setLoading(true);
                fetchAnalytics();
              }}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >

              <RefreshCw
                className={`h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />

              Refresh

            </button>

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/30">

            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />

            <div>

              <p className="font-medium text-red-800 dark:text-red-300">
                Backend Connection Error
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            KPI CARDS
        ================================================= */}

        {data && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            {/* AVERAGE SCREENING TIME */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Average Screening Time
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">

                    {Number(
                      data.average_screening_time || 0
                    ).toFixed(2)}

                    <span className="ml-1 text-base font-medium text-slate-500 dark:text-slate-400">
                      sec
                    </span>

                  </h2>

                </div>

                <div className="rounded-xl bg-cyan-50 p-3 dark:bg-cyan-950/50">

                  <Clock3 className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Average processing time per screening
              </p>

            </div>

            {/* DOCUMENTS TODAY */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Documents Today
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">

                    {Number(
                      data.documents_today || 0
                    ).toLocaleString()}

                  </h2>

                </div>

                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/50">

                  <FileCheck2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Documents processed by the screening system
              </p>

            </div>

            {/* REVIEW RATE */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Review Rate
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">

                    {Number(
                      data.review_rate || 0
                    ).toFixed(1)}

                    <span className="ml-1 text-base font-medium text-slate-500 dark:text-slate-400">
                      %
                    </span>

                  </h2>

                </div>

                <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/50">

                  <TrendingUp className="h-6 w-6 text-amber-600 dark:text-amber-400" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Screenings requiring officer review
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            PROCESSING VOLUME
        ================================================= */}

        {data && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">

            <div className="mb-6">

              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Processing Volume
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Number of documents processed over time.
              </p>

            </div>

            <div className="h-80 w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <LineChart
                  data={data.volume || []}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-700"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{
                      fontSize: 12,
                    }}
                    className="text-slate-500 dark:text-slate-400"
                    axisLine={{
                      stroke: "#cbd5e1",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fontSize: 12,
                    }}
                    className="text-slate-500 dark:text-slate-400"
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor:
                        "var(--analytics-tooltip-bg)",
                      border:
                        "1px solid var(--analytics-tooltip-border)",
                      borderRadius: "10px",
                      color:
                        "var(--analytics-tooltip-text)",
                      boxShadow:
                        "0 4px 12px rgba(15,23,42,0.12)",
                    }}
                    labelStyle={{
                      color:
                        "var(--analytics-tooltip-text)",
                      fontWeight: 600,
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="docs"
                    name="Documents"
                    stroke="#06b6d4"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                    }}
                    activeDot={{
                      r: 6,
                    }}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          </div>
        )}

        {/* =================================================
            SCREENING OUTCOMES
        ================================================= */}

        {data && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">

            <div className="mb-6">

              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Screening Outcomes
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Daily breakdown of verified, review-required, and high-risk screenings.
              </p>

            </div>

            <div className="h-80 w-full">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <BarChart
                  data={data.outcomes || []}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 0,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-700"
                  />

                  <XAxis
                    dataKey="day"
                    tick={{
                      fontSize: 12,
                    }}
                    className="text-slate-500 dark:text-slate-400"
                    axisLine={{
                      stroke: "#cbd5e1",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fontSize: 12,
                    }}
                    className="text-slate-500 dark:text-slate-400"
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor:
                        "var(--analytics-tooltip-bg)",
                      border:
                        "1px solid var(--analytics-tooltip-border)",
                      borderRadius: "10px",
                      color:
                        "var(--analytics-tooltip-text)",
                      boxShadow:
                        "0 4px 12px rgba(15,23,42,0.12)",
                    }}
                    labelStyle={{
                      color:
                        "var(--analytics-tooltip-text)",
                      fontWeight: 600,
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      color: "var(--analytics-tooltip-text)",
                    }}
                  />

                  <Bar
                    dataKey="verified"
                    name="Verified"
                    stackId="a"
                    fill="#10b981"
                  />

                  <Bar
                    dataKey="review"
                    name="Review Required"
                    stackId="a"
                    fill="#f59e0b"
                  />

                  <Bar
                    dataKey="rejected"
                    name="High Risk"
                    stackId="a"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>
        )}

        {/* =================================================
            NO DATA
        ================================================= */}

        {!data && !loading && !error && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <Activity className="mx-auto mb-4 h-10 w-10 text-slate-400" />

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              No Analytics Data
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              The backend did not return any analytics data.
            </p>

            <button
              onClick={() => {
                setLoading(true);
                fetchAnalytics();
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>

          </div>
        )}

        {/* =================================================
            FOOTER
        ================================================= */}

        <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-slate-500 dark:text-slate-400">
            AI SHIELD Analytics • Live system metrics
          </p>

          {lastUpdated && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Last updated:{" "}
              {lastUpdated.toLocaleTimeString()}
            </p>
          )}

        </div>

      </div>

      {/* =================================================
          RECHARTS TOOLTIP THEME
      ================================================= */}

      <style>{`
        :root {
          --analytics-tooltip-bg: #ffffff;
          --analytics-tooltip-border: #e2e8f0;
          --analytics-tooltip-text: #0f172a;
        }

        .dark {
          --analytics-tooltip-bg: #0f172a;
          --analytics-tooltip-border: #334155;
          --analytics-tooltip-text: #f8fafc;
        }
      `}</style>

    </div>
  );
}