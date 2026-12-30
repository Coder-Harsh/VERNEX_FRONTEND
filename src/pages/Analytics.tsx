import { useEffect, useState } from "react";
// BUG FIX: this file defined its own local API_BASE_URL with a fallback
// to "http://127.0.0.1:8000" that applied even in production -- the exact
// same bug already fixed in ScreeningContext.tsx, just duplicated here
// independently. Importing the already-fixed constant instead of keeping
// a second, unfixed copy in sync by hand.
import { API_BASE_URL } from "../context/ScreeningContext";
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
  const [data, setData] =
    useState<AnalyticsData | null>(null);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  // ===================================================
  // FETCH ANALYTICS
  // ===================================================

  const fetchAnalytics = async () => {
    if (!API_BASE_URL) {
      setError(
        "Backend URL is not configured. Set VITE_API_BASE_URL and redeploy."
      );
      setLoading(false);
      return;
    }

    const analyticsUrl = `${API_BASE_URL}/api/analytics`;

    try {
      const response = await fetch(analyticsUrl);

      if (!response.ok) {
        throw new Error(
          `Analytics request failed: ${response.status}`
        );
      }

      const result: AnalyticsData =
        await response.json();

      setData(result);
      setError("");
      setLastUpdated(new Date());
    } catch (err) {
      console.error(
        "Analytics fetch error:",
        analyticsUrl,
        err
      );

      setError(
        `Unable to connect to ${analyticsUrl}.`
      );
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // INITIAL LOAD + AUTO REFRESH
  // ===================================================

  useEffect(() => {
    fetchAnalytics();

    const interval = setInterval(
      fetchAnalytics,
      5000
    );

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ===================================================
  // LOADING
  // ===================================================

  if (loading && !data) {
    return (
      <div className="min-h-full bg-slate-50 p-6">

        <div className="mx-auto max-w-7xl">

          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

            <RefreshCw className="mx-auto mb-4 h-8 w-8 animate-spin text-cyan-600" />

            <h2 className="text-lg font-semibold text-slate-900">
              Loading Analytics
            </h2>

            <p className="mt-1 text-sm text-slate-500">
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
    <div className="min-h-full bg-slate-50 p-6">

      <div className="mx-auto max-w-7xl space-y-6">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50">

                <Activity className="h-6 w-6 text-cyan-600" />

              </div>

              <div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  System Analytics
                </h1>

                <p className="text-sm text-slate-500">
                  AI SHIELD screening performance and processing metrics.
                </p>

              </div>

            </div>

          </div>

          <div className="flex items-center gap-3">

            {/* BACKEND STATUS */}

            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-2 ${
                error
                  ? "border-red-200 bg-red-50"
                  : data
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-amber-200 bg-amber-50"
              }`}
            >

              <span
                className={`h-2 w-2 rounded-full ${
                  error
                    ? "bg-red-500"
                    : data
                    ? "bg-emerald-500"
                    : "bg-amber-500"
                }`}
              />

              <span
                className={`text-xs font-medium ${
                  error
                    ? "text-red-700"
                    : data
                    ? "text-emerald-700"
                    : "text-amber-700"
                }`}
              >
                {error
                  ? "Backend Disconnected"
                  : data
                  ? "Backend Connected"
                  : "Connecting..."}
              </span>

            </div>

            {/* REFRESH BUTTON */}

            <button
              onClick={fetchAnalytics}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >

              <RefreshCw className="h-4 w-4" />

              Refresh

            </button>

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

            <AlertTriangle className="h-5 w-5 text-red-600" />

            <div>

              <p className="font-medium text-red-800">
                Backend Connection Error
              </p>

              <p className="text-sm text-red-600">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500">
                    Average Screening Time
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {Number(
                      data.average_screening_time || 0
                    ).toFixed(2)}
                    <span className="ml-1 text-base font-medium text-slate-500">
                      sec
                    </span>
                  </h2>

                </div>

                <div className="rounded-xl bg-cyan-50 p-3">

                  <Clock3 className="h-6 w-6 text-cyan-600" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500">
                Average processing time per screening
              </p>

            </div>

            {/* DOCUMENTS TODAY */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500">
                    Documents Today
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {Number(
                      data.documents_today || 0
                    ).toLocaleString()}
                  </h2>

                </div>

                <div className="rounded-xl bg-emerald-50 p-3">

                  <FileCheck2 className="h-6 w-6 text-emerald-600" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500">
                Documents processed by the screening system
              </p>

            </div>

            {/* REVIEW RATE */}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

              <div className="flex items-start justify-between">

                <div>

                  <p className="text-sm font-medium text-slate-500">
                    Review Rate
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-slate-900">
                    {Number(
                      data.review_rate || 0
                    ).toFixed(1)}
                    <span className="ml-1 text-base font-medium text-slate-500">
                      %
                    </span>
                  </h2>

                </div>

                <div className="rounded-xl bg-amber-50 p-3">

                  <TrendingUp className="h-6 w-6 text-amber-600" />

                </div>

              </div>

              <p className="mt-3 text-xs text-slate-500">
                Screenings requiring officer review
              </p>

            </div>

          </div>
        )}

        {/* =================================================
            PROCESSING VOLUME
        ================================================= */}

        {data && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6">

              <h2 className="text-lg font-semibold text-slate-900">
                Processing Volume
              </h2>

              <p className="mt-1 text-sm text-slate-500">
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
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                    axisLine={{
                      stroke: "#cbd5e1",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      boxShadow:
                        "0 4px 12px rgba(15,23,42,0.08)",
                    }}
                    labelStyle={{
                      color: "#0f172a",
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
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6">

              <h2 className="text-lg font-semibold text-slate-900">
                Screening Outcomes
              </h2>

              <p className="mt-1 text-sm text-slate-500">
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
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="day"
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                    axisLine={{
                      stroke: "#cbd5e1",
                    }}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{
                      fill: "#64748b",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      boxShadow:
                        "0 4px 12px rgba(15,23,42,0.08)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="verified"
                    name="Verified"
                    stackId="a"
                    fill="#10b981"
                    radius={[0, 0, 0, 0]}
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
            FOOTER / LAST UPDATED
        ================================================= */}

        <div className="flex items-center justify-between border-t border-slate-200 pt-4">

          <p className="text-xs text-slate-500">
            AI SHIELD Analytics • Live system metrics
          </p>

          {lastUpdated && (
            <p className="text-xs text-slate-500">
              Last updated:{" "}
              {lastUpdated.toLocaleTimeString()}
            </p>
          )}

        </div>

      </div>

    </div>
  );
}