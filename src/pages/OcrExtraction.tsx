import React from 'react';
import { useScreening } from '@/src/context/ScreeningContext';
import { Terminal, FileText, ScanLine, Activity } from 'lucide-react';

export default function OcrExtraction() {
  const { document, status, riskScore, riskScoreAvailable } = useScreening();

  if (status === 'idle' || !document) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
        <ScanLine className="w-16 h-16 mb-4 opacity-50" />
        <h2 className="text-xl font-semibold">No Document Scanned</h2>
        <p className="text-sm">Please upload a document in the Screening tab first.</p>
      </div>
    );
  }

  if (status === 'scanning') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-cyan-500">
        <Activity className="w-16 h-16 mb-4 animate-pulse" />
        <h2 className="text-xl font-semibold animate-pulse">Running OCR Engine...</h2>
      </div>
    );
  }

  const extracted = document.extractedData || {};
  const mrzName = extracted.mrz
    ? [extracted.mrz.surname, extracted.mrz.given_names].filter(Boolean).join(' ')
    : '';
  
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-cyan-400" />
          OCR Extraction Engine
        </h1>
        <p className="text-slate-400">Raw text parsing and AI metadata extraction results.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Structured JSON Data */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4 border-b border-slate-700 pb-2">
              Extracted Entities
            </h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase">Document Class</p>
                <p className="text-sm font-mono text-cyan-400">{document.type}</p>
              </div>
              
              {/* Dynamic Fields based on what backend found */}
              {extracted.pan && (
                <div>
                  <p className="text-xs text-slate-500 uppercase">Detected PAN</p>
                  <p className="text-sm font-mono text-emerald-400">{extracted.pan}</p>
                </div>
              )}
              
              {extracted.aadhaar && (
                <div>
                  <p className="text-xs text-slate-500 uppercase">Aadhaar Format</p>
                  <p className="text-sm font-mono text-emerald-400 flex items-center gap-1">
                    🔒 [Aadhaar Redacted] Validated
                  </p>
                </div>
              )}
              
              {mrzName && (
                <div>
                  <p className="text-xs text-slate-500 uppercase">MRZ Name Match</p>
                  <p className="text-sm font-mono text-emerald-400">
                    {mrzName}
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs text-slate-500 uppercase">AI Confidence</p>
                <p className={`text-sm font-mono font-bold ${!riskScoreAvailable ? 'text-amber-400' : riskScore > 50 ? 'text-red-400' : 'text-green-400'}`}>
                  {!riskScoreAvailable ? 'UNVERIFIED' : riskScore > 50 ? 'MANUAL REVIEW REQ.' : 'HIGH CONFIDENCE'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Real Backend Raw Text */}
        <div className="lg:col-span-2">
          <div className="bg-black border border-slate-800 rounded-xl p-0 shadow-lg overflow-hidden flex flex-col h-full min-h-[400px]">
            
            <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-400 font-mono">live_backend_ocr.log</span>
            </div>
            
            <div className="p-5 font-mono text-sm text-green-400/90 overflow-y-auto bg-black flex-1 relative whitespace-pre-wrap">
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_4px,3px_100%] opacity-20"></div>
              
              <div className="relative z-20">
                <p className="opacity-50 mb-4">{`> SECURE CONNECTION ESTABLISHED\n> RECEIVING TESSERACT RAW OUTPUT...`}</p>
                
                <p className="text-cyan-300">
                  {document.rawText || 'No raw text extracted'}
                </p>
                
                <p className="mt-6 opacity-50 animate-pulse">{`> EOF _`}</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}