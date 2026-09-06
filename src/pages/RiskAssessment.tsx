import React, { useEffect, useState } from 'react';
import { useScreening } from '@/src/context/ScreeningContext';
import { ShieldCheck, ShieldAlert, AlertOctagon, Activity, CheckCircle2, XCircle, AlertTriangle, Fingerprint } from 'lucide-react';

export default function RiskAssessment() {
  const { document, status } = useScreening();
  const [animatedScore, setAnimatedScore] = useState(0);

  // Backend se data nikalna
  const backendData = document?.fullBackendData || {};
  const riskScore = backendData.risk_score ?? 0;
  const riskLevel = backendData.risk_level ?? 'Low';
  const reasons = backendData.reasons ?? [];

  // Smooth animation for the score gauge
  useEffect(() => {
    if (status === 'complete' && document) {
      setTimeout(() => setAnimatedScore(riskScore), 300);
    } else {
      setAnimatedScore(0);
    }
  }, [status, document, riskScore]);

  // Standby State
  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
        <Activity className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold">Risk Engine Standby</h2>
        <p className="text-sm">Process a document to generate a threat assessment.</p>
      </div>
    );
  }

  // Dynamic Colors based on Risk Level
  let themeColor = 'text-emerald-400';
  let bgColor = 'bg-emerald-500/10';
  let borderColor = 'border-emerald-500/30';
  let strokeColor = '#34d399'; // emerald-400
  let StatusIcon = ShieldCheck;

  if (riskLevel === 'Medium') {
    themeColor = 'text-amber-500';
    bgColor = 'bg-amber-500/10';
    borderColor = 'border-amber-500/30';
    strokeColor = '#f59e0b'; // amber-500
    StatusIcon = AlertTriangle;
  } else if (riskLevel === 'High') {
    themeColor = 'text-red-500';
    bgColor = 'bg-red-500/10';
    borderColor = 'border-red-500/30';
    strokeColor = '#ef4444'; // red-500
    StatusIcon = AlertOctagon;
  }

  // Circular Math
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * animatedScore) / 100;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">AI Risk Assessment</h1>
        <p className="text-slate-400 text-sm mt-1">Final confidence score and threat level calculation based on multi-layered analysis.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: The Big Gauge (Col span 5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-8 shadow-lg flex flex-col items-center justify-center h-[400px] relative overflow-hidden">
            
            {/* Background Radar Effect */}
            <div className={`absolute inset-0 opacity-20 ${bgColor} animate-[pulse_4s_ease-in-out_infinite]`}></div>
            
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-8 z-10">Overall Risk Score</h3>
            
            {/* Custom SVG Circular Progress */}
            <div className="relative flex items-center justify-center z-10">
              <svg className="transform -rotate-90 w-48 h-48">
                {/* Background Track */}
                <circle cx="96" cy="96" r={radius} stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
                {/* Animated Score Bar */}
                <circle 
                  cx="96" cy="96" r={radius} 
                  stroke={strokeColor} 
                  strokeWidth="12" 
                  fill="transparent" 
                  strokeDasharray={circumference} 
                  strokeDashoffset={strokeDashoffset} 
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(0,0,0,0.5)]" 
                />
              </svg>
              
              {/* Center Text */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className={`text-5xl font-black ${themeColor}`}>{animatedScore}</span>
                <span className="text-slate-400 text-xs mt-1 uppercase tracking-widest">Out of 100</span>
              </div>
            </div>

            <div className={`mt-8 px-6 py-2 rounded-full border ${bgColor} ${borderColor} ${themeColor} flex items-center gap-2 z-10`}>
              <StatusIcon className="w-5 h-5" />
              <span className="font-bold tracking-wide uppercase">{riskLevel} RISK</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Actionable Insights & Decision (Col span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Analysis Log */}
          <div className="bg-[#0f172a] border border-slate-700/50 rounded-xl p-6 shadow-lg flex-1">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> Assessment Log
            </h3>
            
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
              {reasons.length === 0 ? (
                <p className="text-slate-500 text-sm">No specific anomalies or highlights logged.</p>
              ) : (
                reasons.map((reason: string, idx: number) => {
                  // Determine icon and color based on our backend emojis
                  let isPositive = reason.includes('✅');
                  let isNegative = reason.includes('🚨') || reason.includes('⚠️');
                  
                  return (
                    <div key={idx} className={`p-3 rounded-lg border flex items-start gap-3 transition-colors ${
                      isPositive ? 'bg-emerald-500/5 border-emerald-500/20' : 
                      isNegative ? 'bg-red-500/5 border-red-500/20' : 
                      'bg-slate-800/50 border-slate-700/50'
                    }`}>
                      {isPositive ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : isNegative ? (
                        <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      ) : (
                        <Fingerprint className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <p className={`text-sm font-medium ${isPositive ? 'text-emerald-300' : isNegative ? 'text-red-300' : 'text-slate-300'}`}>
                        {reason.replace(/[✅🚨⚠️]/g, '').trim()} {/* Remove emojis for clean text */}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Buttons (Zero Data Retention Style) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="py-3 px-4 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/50 text-emerald-400 font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              APPROVE
            </button>
            <button className="py-3 px-4 bg-amber-600/20 hover:bg-amber-600/40 border border-amber-500/50 text-amber-400 font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              MANUAL REVIEW
            </button>
            <button className="py-3 px-4 bg-red-600/20 hover:bg-red-600/40 border border-red-500/50 text-red-400 font-semibold rounded-lg transition-all flex items-center justify-center gap-2">
              <AlertOctagon className="w-4 h-4" />
              REJECT
            </button>
          </div>
          <p className="text-xs text-center text-slate-500">Actions are immediately logged and session data will be permanently purged (ZDR Policy).</p>

        </div>
      </div>
    </div>
  );
}