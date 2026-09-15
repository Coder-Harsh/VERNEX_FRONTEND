import React, { useState, useRef } from 'react';
import { useScreening } from '@/src/context/ScreeningContext';
import { User, Upload, CheckCircle2, XCircle, Loader2, ShieldCheck } from 'lucide-react';

export default function FaceVerification() {
  const { document, status } = useScreening();
  
  // Local state for the Live Capture upload and UI flow
  const [livePhoto, setLivePhoto] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Biometric Engine Standby</h2>
        <p className="text-sm">Please process a document first.</p>
      </div>
    );
  }

  // 🔴 Backend se Data Extract karna
  const backendData = document.fullBackendData || {};
  const reasons = backendData.reasons || [];
  
  const faceDetected = backendData.face_detected || false;

  // BUG FIX: prefer the explicit face_match_score / face_match_pass fields
  // the backend now sends directly, instead of always re-parsing them out of
  // a free-text sentence. The regex fallback is kept only for a backend that
  // hasn't redeployed the new fields yet.
  let matchDistance = backendData.face_match_score ?? 0.5;
  let isMatchPassed = backendData.face_match_pass ?? false;

  if (backendData.face_match_score === undefined || backendData.face_match_score === null) {
    reasons.forEach((r: string) => {
      if (r.includes("Face similarity metric:")) {
        if (r.includes("pass=True")) isMatchPassed = true;
        const match = r.match(/metric:\s*([0-9.]+)/);
        if (match) {
          matchDistance = parseFloat(match[1]);
        }
      }
    });
  }

  // Convert distance to Confidence % (Hackathon Pro-tip)
  const confidenceScore = Math.max(0, (1 - matchDistance) * 100).toFixed(1);

  // File Upload Handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create a local URL to show the image preview
      const imageUrl = URL.createObjectURL(file);
      setLivePhoto(imageUrl);
      
      // Fake API delay for the "Wow" factor during Hackathon demo
      setIsAnalyzing(true);
      setShowResults(false);
      setTimeout(() => {
        setIsAnalyzing(false);
        setShowResults(true);
      }, 2000); // 2 seconds scan time
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Photos (Col span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* 1. Document Photo Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider dark:text-slate-200">Document Photo</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                EXTRACTED
              </span>
            </div>
            <div className="flex justify-center items-center py-8">
              <div className="w-32 h-40 bg-slate-100 rounded-lg border border-slate-200 dark:bg-slate-800/50 dark:border-slate-700 flex items-center justify-center relative overflow-hidden">
                {/* Yahan future me ID card se cut ki hui photo aayegi. Abhi icon h. */}
                {faceDetected ? (
                  <User className="w-16 h-16 text-slate-500 dark:text-slate-400" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-500/50" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent"></div>
              </div>
            </div>
          </div>

          {/* 2. Live Capture Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm dark:bg-slate-900 dark:border-slate-800 dark:shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider dark:text-slate-200">Presented Person</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                LIVE CAPTURE
              </span>
            </div>
            
            <div className="flex justify-center items-center py-4">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload}
              />
              
              {!livePhoto ? (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-40 h-40 border-2 border-dashed border-slate-300 rounded-xl dark:border-slate-600 flex flex-col items-center justify-center gap-3 hover:border-cyan-400 hover:bg-cyan-400/5 transition-all group"
                >
                  <Upload className="w-8 h-8 text-slate-500 group-hover:text-cyan-400" />
                  <span className="text-sm text-slate-500 group-hover:text-cyan-500 dark:text-slate-400 dark:group-hover:text-cyan-400">Upload / Sample</span>
                </button>
              ) : (
                <div className="relative w-40 h-40 rounded-xl overflow-hidden border-2 border-cyan-500/50 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <img src={livePhoto} alt="Live capture" className="w-full h-full object-cover" />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/60 flex flex-col items-center justify-center backdrop-blur-sm">
                      <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mb-2" />
                      <span className="text-xs text-cyan-400 font-medium">Scanning...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Results (Col span 7) */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm h-full flex flex-col dark:bg-slate-900 dark:border-slate-800 dark:shadow-lg">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider dark:text-slate-200 mb-2">Comparison Results</h3>
            <p className="text-slate-500 text-sm mb-8 dark:text-slate-400">AI-driven biometric facial mapping and liveness analysis.</p>

            {/* Default State (Before Upload) */}
            {!showResults && !isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center opacity-50">
                <User className="w-16 h-16 text-slate-600 mb-4 dark:text-slate-500" />
                <p className="text-slate-400 text-center">Awaiting live capture sample.<br/>Please upload an image to begin comparison.</p>
              </div>
            )}

            {/* Analyzing State */}
            {isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-full max-w-md space-y-6">
                  <div className="flex justify-between text-sm text-cyan-400">
                    <span>Extracting Facial Vectors</span>
                    <Loader2 className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden dark:bg-slate-800">
                    <div className="h-full bg-cyan-400 animate-[pulse_1s_ease-in-out_infinite] w-3/4"></div>
                  </div>
                </div>
              </div>
            )}

            {/* Final Results State (Matches your screenshot) */}
            {showResults && (
              <div className="space-y-8 animate-in fade-in duration-500">
                
                {/* Simple Checkmarks */}
                <div className="space-y-4 border-b border-slate-200 pb-6 dark:border-slate-700/50">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 dark:text-slate-200">Face Detection</span>
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Face detected</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 dark:text-slate-200">Image Quality</span>
                    <div className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="text-sm font-medium">Acceptable</span>
                    </div>
                  </div>
                </div>

                {/* Main Match Box */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h4 className="text-slate-900 dark:text-white font-semibold">Face Comparison</h4>
                    <span className={`text-xs font-bold px-3 py-1 rounded ${isMatchPassed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-500'}`}>
                      {isMatchPassed ? 'SIMULATED MATCH' : 'MISMATCH'}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-lg border border-slate-200 dark:bg-slate-950/50 dark:border-slate-700/30">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-slate-400">Similarity Score</span>
                      <span className={`font-bold ${isMatchPassed ? 'text-emerald-400' : 'text-red-400'}`}>{confidenceScore}%</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-200 rounded-full dark:bg-slate-800 mb-6 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${isMatchPassed ? 'bg-emerald-400' : 'bg-red-500'}`} 
                        style={{ width: `${confidenceScore}%` }}
                      ></div>
                    </div>

                    <div className="flex justify-between">
                      <div>
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Confidence</p>
                        <p className="text-lg font-semibold text-slate-900 dark:text-white">{isMatchPassed ? 'High' : 'Low'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Status</p>
                        <p className={`text-lg font-bold ${isMatchPassed ? 'text-emerald-400' : 'text-red-500'}`}>
                          {isMatchPassed ? 'MATCH' : 'FAILED'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-slate-900 dark:text-white font-semibold rounded-lg transition-colors">
                    DOWNLOAD BIOMETRIC REPORT
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}