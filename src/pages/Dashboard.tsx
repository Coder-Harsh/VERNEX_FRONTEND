import React, { useState } from "react";
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XOctagon,
  Eye,
  ShieldCheck,
  Clock3,
  ScanLine,
  Cpu,
  Activity,
  LockKeyhole,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const recentActivity = [
  {
    time: "09:42",
    id: "DOC-10482",
    type: "Passport",
    status: "Verified",
    score: 12,
  },
  {
    time: "09:39",
    id: "DOC-10481",
    type: "Visa",
    status: "Review",
    score: 54,
  },
  {
    time: "09:35",
    id: "DOC-10480",
    type: "Passport",
    status: "High Risk",
    score: 87,
  },
  {
    time: "09:31",
    id: "DOC-10479",
    type: "National ID",
    status: "Verified",
    score: 8,
  },
];

export default function Dashboard() {
  const navigate = useNavigate();

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [pinVerify, setPinVerify] = useState("");

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <>
      {/* =====================================================
          DASHBOARD ANIMATIONS
      ====================================================== */}

      <style>
        {`
          @keyframes dashboardFadeIn {
            from {
              opacity: 0;
              transform: translateY(14px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes dashboardSlideIn {
            from {
              opacity: 0;
              transform: translateX(-18px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes dashboardScaleIn {
            from {
              opacity: 0;
              transform: scale(0.94);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }

          @keyframes iconFloat {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-5px);
            }
          }

          @keyframes softPulse {
            0%, 100% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.08);
              opacity: 0.78;
            }
          }

          @keyframes securityPulse {
            0%, 100% {
              box-shadow: 0 0 0 rgba(6, 182, 212, 0);
            }
            50% {
              box-shadow: 0 0 24px rgba(6, 182, 212, 0.18);
            }
          }

          @keyframes shimmer {
            0% {
              transform: translateX(-120%);
            }
            100% {
              transform: translateX(120%);
            }
          }

          @keyframes riskBar {
            from {
              width: 0;
            }
          }

          @keyframes queueRow {
            from {
              opacity: 0;
              transform: translateX(-10px);
            }
            to {
              opacity: 1;
              transform: translateX(0);
            }
          }

          @keyframes donutAppear {
            from {
              opacity: 0;
              transform: scale(0.75) rotate(-25deg);
            }
            to {
              opacity: 1;
              transform: scale(1) rotate(0deg);
            }
          }

          @keyframes orbit {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }

          @keyframes modalAppear {
            from {
              opacity: 0;
              transform: scale(0.92) translateY(10px);
            }
            to {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }

          @keyframes floatOne {
            0%, 100% {
              transform: translate(0, 0);
            }
            50% {
              transform: translate(12px, -14px);
            }
          }

          @keyframes floatTwo {
            0%, 100% {
              transform: translate(0, 0);
            }
            50% {
              transform: translate(-10px, 12px);
            }
          }

          .dashboard-fade {
            animation: dashboardFadeIn 0.65s ease-out both;
          }

          .dashboard-slide {
            animation: dashboardSlideIn 0.6s ease-out both;
          }

          .dashboard-scale {
            animation: dashboardScaleIn 0.55s ease-out both;
          }

          .icon-float {
            animation: iconFloat 2.8s ease-in-out infinite;
          }

          .soft-pulse {
            animation: softPulse 2s ease-in-out infinite;
          }

          .security-pulse {
            animation: securityPulse 2.8s ease-in-out infinite;
          }

          .dashboard-shimmer {
            position: relative;
            overflow: hidden;
          }

          .dashboard-shimmer::after {
            content: "";
            position: absolute;
            inset: 0;
            width: 40%;
            background: linear-gradient(
              90deg,
              transparent,
              rgba(255,255,255,0.22),
              transparent
            );
            transform: translateX(-120%);
            animation: shimmer 3.5s ease-in-out infinite;
          }

          .risk-bar {
            animation: riskBar 1.25s ease-out both;
          }

          .queue-row {
            animation: queueRow 0.55s ease-out both;
          }

          .analytics-donut {
            animation:
              donutAppear 0.8s ease-out both,
              securityPulse 3s ease-in-out 0.8s infinite;
          }

          .orbit-ring {
            animation: orbit 16s linear infinite;
          }

          .modal-appear {
            animation: modalAppear 0.25s ease-out both;
          }

          .float-one {
            animation: floatOne 5s ease-in-out infinite;
          }

          .float-two {
            animation: floatTwo 6s ease-in-out infinite;
          }

          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
            }
          }
        `}
      </style>

      <div className="relative flex flex-1 flex-col gap-6 overflow-hidden dashboard-fade">

        {/* =====================================================
            DECORATIVE BACKGROUND ANIMATION
        ====================================================== */}

        <div className="pointer-events-none absolute right-8 top-10 -z-0 hidden lg:block">
          <div className="float-one relative h-28 w-28 rounded-full border border-cyan-100/70 dark:border-cyan-900/50">
            <div className="absolute inset-3 rounded-full border border-cyan-100/50 dark:border-cyan-900/40" />
            <div className="absolute inset-8 rounded-full bg-cyan-50 dark:bg-cyan-950/30/60 dark:bg-cyan-950/30" />

            <div className="absolute -right-2 top-5 flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-100 bg-white/80 text-cyan-500 shadow-sm dark:border-cyan-900/50 dark:bg-slate-900/80 dark:text-cyan-400">
              <Cpu size={15} />
            </div>

            <div className="absolute -bottom-2 left-4 flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-100 bg-white/80 text-emerald-500 shadow-sm dark:border-emerald-900/50 dark:bg-slate-900/80 dark:text-emerald-400">
              <LockKeyhole size={13} />
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute left-[42%] top-[18%] -z-0 hidden xl:block">
          <div className="float-two h-10 w-10 rounded-full border border-cyan-100 bg-cyan-50 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:bg-cyan-950/30/30 dark:border-cyan-900/50 dark:bg-cyan-950/20" />
        </div>

        {/* =====================================================
            DASHBOARD HEADER
        ====================================================== */}

        <div className="relative z-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center dashboard-slide">

          <div>
            <div className="flex items-center gap-2">

              {/* Animated Shield */}
              <div className="security-pulse flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-100 bg-cyan-50 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:bg-cyan-950/30 text-cyan-600 dark:border-cyan-900/50 dark:bg-cyan-950/40 dark:text-cyan-400">
                <ShieldCheck
                  size={21}
                  className="icon-float"
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Welcome Back, Officer
                </h1>

                <div className="mt-1 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 soft-pulse" />

                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    AI-Powered Document Verification & Risk Assessment
                  </p>
                </div>
              </div>

            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {/* LIVE MONITORING */}

            <div className="security-pulse flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400">

              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
              </span>

              Live Monitoring
            </div>

            {/* NEW SCREENING */}

            <button
              onClick={() => navigate("/screening")}
              className="dashboard-shimmer relative rounded-lg bg-cyan-50 dark:bg-cyan-950/300 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-600 hover:shadow-lg"
            >
              <span className="relative z-10">
                + New Screening
              </span>
            </button>

            {/* LOGOUT */}

            <button
              onClick={() => setShowLogoutModal(true)}
              className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/30 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-red-500 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-red-100 hover:shadow-sm dark:hover:bg-red-950/50"
            >
              Logout
            </button>

          </div>
        </div>


        {/* =====================================================
            STATISTICS CARDS
        ====================================================== */}

        <div className="relative z-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">

          {/* TOTAL SCREENED */}

          <div
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dashboard-scale"
            style={{ animationDelay: "100ms" }}
          >
            <div className="absolute left-0 top-0 h-full w-1 bg-sky-400" />

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-sky-50 opacity-0 dark:bg-sky-950/30 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />

            <div className="relative flex items-start justify-between">

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Total Screened
                </h3>

                <div className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                  1,284
                </div>

                <p className="mt-2 text-xs font-medium text-emerald-600">
                  ↑ 12.4% vs. yesterday
                </p>
              </div>

              <div className="icon-float flex h-12 w-12 items-center justify-center rounded-xl border border-sky-100 bg-sky-50 transition-transform dark:border-sky-900/50 dark:bg-sky-950/30 duration-300 group-hover:scale-110">
                <FileText className="h-6 w-6 text-sky-500" />
              </div>

            </div>
          </div>


          {/* VERIFIED */}

          <div
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dashboard-scale"
            style={{ animationDelay: "200ms" }}
          >
            <div className="absolute left-0 top-0 h-full w-1 bg-emerald-400" />

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-50 opacity-0 dark:bg-emerald-950/30 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />

            <div className="relative flex items-start justify-between">

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Verified & Cleared
                </h3>

                <div className="mt-2 text-3xl font-bold text-emerald-500">
                  1,067
                </div>

                <p className="mt-2 text-xs font-medium text-emerald-600">
                  ↑ 15.8% vs. yesterday
                </p>
              </div>

              <div className="icon-float flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 transition-transform dark:border-emerald-900/50 dark:bg-emerald-950/30 duration-300 group-hover:scale-110">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>

            </div>
          </div>


          {/* MANUAL REVIEW */}

          <div
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dashboard-scale"
            style={{ animationDelay: "300ms" }}
          >
            <div className="absolute left-0 top-0 h-full w-1 bg-amber-400" />

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-amber-50 opacity-0 dark:bg-amber-950/30 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />

            <div className="relative flex items-start justify-between">

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Manual Review
                </h3>

                <div className="mt-2 text-3xl font-bold text-amber-500">
                  142
                </div>

                <p className="mt-2 text-xs font-medium text-emerald-600">
                  ↑ 8.2% vs. yesterday
                </p>
              </div>

              <div className="icon-float flex h-12 w-12 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 transition-transform dark:border-amber-900/50 dark:bg-amber-950/30 duration-300 group-hover:scale-110">
                <Clock3 className="h-6 w-6 text-amber-500" />
              </div>

            </div>
          </div>


          {/* HIGH RISK */}

          <div
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl dashboard-scale"
            style={{ animationDelay: "400ms" }}
          >
            <div className="absolute left-0 top-0 h-full w-1 bg-red-400" />

            <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-red-50 dark:bg-red-950/30 opacity-0 dark:bg-red-950/30 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />

            <div className="relative flex items-start justify-between">

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  High Risk
                </h3>

                <div className="mt-2 text-3xl font-bold text-red-500">
                  75
                </div>

                <p className="mt-2 text-xs font-medium text-emerald-600">
                  ↓ 3.9% vs. yesterday
                </p>
              </div>

              <div className="soft-pulse flex h-12 w-12 items-center justify-center rounded-xl border border-red-100 bg-red-50 dark:bg-red-950/30 dark:border-red-900/50 dark:bg-red-950/30">
                <XOctagon className="h-6 w-6 text-red-500" />
              </div>

            </div>
          </div>

        </div>


        {/* =====================================================
            MAIN CONTENT
        ====================================================== */}

        <div className="relative z-10 grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-3">

          {/* =================================================
              LIVE SCREENING QUEUE
          ================================================== */}

          <div className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-all duration-300 hover:shadow-lg xl:col-span-2">

            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">

              <div className="flex items-center gap-3">

                <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:bg-cyan-950/30">
                  <ScanLine
                    size={19}
                    className="text-cyan-500"
                  />

                  <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Live Screening Queue
                  </h2>

                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 dark:text-slate-400">
                    Real-time document processing and analysis
                  </p>
                </div>

              </div>

              <button
                onClick={() => navigate("/history")}
                className="text-xs font-bold uppercase tracking-wide text-cyan-600 transition-all duration-300 hover:translate-x-1 hover:text-cyan-700"
              >
                View All →
              </button>

            </div>


            {/* TABLE */}

            <div className="flex-1 overflow-auto">

              <table className="w-full border-collapse text-left">

                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Time
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Document ID
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Type
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Risk Score
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Status
                    </th>

                    <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Action
                    </th>

                  </tr>
                </thead>


                <tbody>

                  {recentActivity.map((activity, i) => {

                    const isHighRisk = activity.score > 70;

                    const isReview =
                      activity.score > 30 &&
                      activity.score <= 70;

                    return (

                      <tr
                        key={i}
                        className="queue-row border-b border-slate-100 bg-white transition-all duration-300 hover:translate-x-1 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800"
                        style={{
                          animationDelay: `${500 + i * 120}ms`,
                        }}
                      >

                        {/* TIME */}

                        <td className="px-5 py-4 text-xs font-medium text-slate-500">
                          {activity.time}
                        </td>


                        {/* ID */}

                        <td className="px-5 py-4 text-xs font-bold text-slate-700 dark:text-slate-200">
                          {activity.id}
                        </td>


                        {/* TYPE */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-2">

                            <div className="icon-float flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:bg-cyan-950/30">
                              <FileText
                                size={15}
                                className="text-cyan-500"
                              />
                            </div>

                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                              {activity.type}
                            </span>

                          </div>

                        </td>


                        {/* RISK SCORE */}

                        <td className="px-5 py-4">

                          <div className="flex items-center gap-3">

                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">

                              <div
                                className={`risk-bar h-full rounded-full ${
                                  isHighRisk
                                    ? "bg-red-50 dark:bg-red-950/300"
                                    : isReview
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                                style={{
                                  width: `${activity.score}%`,
                                  animationDelay: `${700 + i * 120}ms`,
                                }}
                              />

                            </div>

                            <span
                              className={`text-xs font-bold ${
                                isHighRisk
                                  ? "text-red-500"
                                  : isReview
                                  ? "text-amber-500"
                                  : "text-emerald-500"
                              }`}
                            >
                              {activity.score}
                            </span>

                          </div>

                        </td>


                        {/* STATUS */}

                        <td className="px-5 py-4">

                          {activity.status === "Verified" && (

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-600 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400">

                              <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                                <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
                              </span>

                              CLEARED

                            </span>

                          )}


                          {activity.status === "Review" && (

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-600 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-400">

                              <Clock3
                                size={12}
                                className="soft-pulse"
                              />

                              REVIEW

                            </span>

                          )}


                          {activity.status === "High Risk" && (

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 dark:bg-red-950/30 px-3 py-1 text-[10px] font-bold text-red-600 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-400">

                              <AlertTriangle
                                size={12}
                                className="soft-pulse"
                              />

                              HIGH RISK

                            </span>

                          )}

                        </td>


                        {/* ACTION */}

                        <td className="px-5 py-4 text-right">

                          <button
                            onClick={() => navigate("/history")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-200 bg-cyan-50 dark:bg-cyan-950/30 px-3 py-2 text-[10px] font-bold uppercase text-cyan-600 dark:border-cyan-900/60 dark:bg-cyan-950/30 dark:text-cyan-400 transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-100 hover:shadow-sm"
                          >

                            <Eye size={13} />

                            View

                          </button>

                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

          </div>


          {/* =================================================
              SYSTEM ANALYTICS
          ================================================== */}

          <div className="flex min-h-[420px] flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-lg">

            {/* HEADER */}

            <div className="flex items-start justify-between">

              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  System Analytics
                </h2>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 dark:text-slate-400">
                  Overall performance and accuracy
                </p>
              </div>

              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/30 text-cyan-500">
                <Activity
                  size={16}
                  className="soft-pulse"
                />
              </div>

            </div>


            {/* DONUT */}

            <div className="flex flex-1 flex-col items-center justify-center">

              <div className="relative">

                {/* Decorative orbit */}

                <div className="orbit-ring absolute -inset-3 rounded-full border border-dashed border-cyan-100" />

                <div className="orbit-ring absolute -inset-6 rounded-full border border-dotted border-slate-100 dark:border-slate-700" />

                <div
                  className="analytics-donut relative flex h-48 w-48 items-center justify-center rounded-full"
                  style={{
                    background:
                      "conic-gradient(#10b981 0% 83%, #f59e0b 83% 94%, #ef4444 94% 100%)",
                  }}
                >

                  {/* OUTER WHITE RING */}

                  <div className="absolute inset-[8px] rounded-full bg-white dark:bg-slate-900" />

                  {/* CENTER */}

                  <div className="relative z-10 flex flex-col items-center justify-center">

                    <span className="text-3xl font-bold text-slate-900 dark:text-white">
                      83%
                    </span>

                    <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Clearance Rate
                    </span>

                  </div>

                </div>

              </div>


              {/* LEGEND */}

              <div className="mt-7 flex items-center gap-4">

                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />

                  <span className="text-[10px] font-semibold text-slate-500">
                    Pass 83%
                  </span>
                </div>


                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />

                  <span className="text-[10px] font-semibold text-slate-500">
                    Review 11%
                  </span>
                </div>


                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-50 dark:bg-red-950/300" />

                  <span className="text-[10px] font-semibold text-slate-500">
                    Risk 6%
                  </span>
                </div>

              </div>

            </div>


            {/* PERFORMANCE */}

            <div className="divide-y divide-slate-100 dark:divide-slate-800">

              <div className="group flex items-center justify-between py-3 transition-all duration-300 hover:px-2">

                <span className="text-xs font-semibold uppercase text-slate-500">
                  OCR Accuracy
                </span>

                <span className="text-sm font-bold text-cyan-600 transition-transform duration-300 group-hover:scale-110">
                  98.4%
                </span>

              </div>


              <div className="group flex items-center justify-between py-3 transition-all duration-300 hover:px-2">

                <span className="text-xs font-semibold uppercase text-slate-500">
                  Tampering Detection
                </span>

                <span className="text-sm font-bold text-cyan-600 transition-transform duration-300 group-hover:scale-110">
                  94.6%
                </span>

              </div>


              <div className="group flex items-center justify-between py-3 transition-all duration-300 hover:px-2">

                <span className="text-xs font-semibold uppercase text-slate-500">
                  Face Match
                </span>

                <span className="text-sm font-bold text-cyan-600 transition-transform duration-300 group-hover:scale-110">
                  96.2%
                </span>

              </div>


              <div className="group flex items-center justify-between py-3 transition-all duration-300 hover:px-2">

                <span className="text-xs font-semibold uppercase text-slate-500">
                  Documents Processed
                </span>

                <span className="text-sm font-bold text-slate-900 transition-transform dark:text-slate-100 duration-300 group-hover:scale-110">
                  1,284
                </span>

              </div>

            </div>

          </div>

        </div>


        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div className="relative z-10 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">

          <div className="flex items-center gap-3">

            <div className="security-pulse flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/30">

              <ShieldCheck
                size={19}
                className="text-cyan-600"
              />

            </div>

            <div>

              <div className="text-sm font-bold text-slate-800 dark:text-white">
                AI SHIELD
              </div>

              <div className="text-[10px] text-slate-400">
                Secure • Accurate • Trusted
              </div>

            </div>

          </div>

          <div className="hidden text-[10px] text-slate-400 sm:block">
            Safer Borders&nbsp;&nbsp; | &nbsp;&nbsp;Smarter Verification&nbsp;&nbsp; | &nbsp;&nbsp;A Secure Tomorrow
          </div>

        </div>


        {/* =====================================================
            LOGOUT MODAL
        ====================================================== */}

        {showLogoutModal && (

          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm">

            <div className="modal-appear w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">

              <div className="mb-5 flex items-center gap-3">

                <div className="soft-pulse flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/30">

                  <ShieldAlertIcon />

                </div>

                <div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Verify Identity
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Confirm logout from AI SHIELD
                  </p>

                </div>

              </div>


              <p className="mb-4 text-sm text-slate-500 dark:text-slate-400 dark:text-slate-400">
                Enter your secure PIN to authorize logout.
              </p>


              <input
                type="password"
                placeholder="Enter PIN"
                value={pinVerify}
                onChange={(e) => setPinVerify(e.target.value)}
                className="mb-6 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-2 focus:ring-cyan-100 dark:focus:bg-slate-900 dark:focus:ring-cyan-900/50"
              />


              <div className="flex gap-3">

                <button
                  onClick={() => {
                    setShowLogoutModal(false);
                    setPinVerify("");
                  }}
                  className="flex-1 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition-all duration-300 hover:bg-slate-50 hover:shadow-sm dark:hover:bg-slate-700"
                >
                  Cancel
                </button>


                <button
                  onClick={() =>
                    pinVerify
                      ? handleLogout()
                      : alert("Please enter your PIN first")
                  }
                  className="flex-1 rounded-lg bg-red-50 dark:bg-red-950/300 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-red-600 hover:shadow-md"
                >
                  Confirm Logout
                </button>

              </div>

            </div>

          </div>

        )}

      </div>
    </>
  );
}


/* =====================================================
   SMALL ICON COMPONENT FOR LOGOUT MODAL
===================================================== */

function ShieldAlertIcon() {
  return (
    <AlertTriangle
      size={21}
      className="text-red-500"
    />
  );
}