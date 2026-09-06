import React from 'react';
import { Card, CardContent } from '@/src/components/ui/card';
import { ShieldCheck, BookOpen, AlertTriangle } from 'lucide-react';

export default function About() {
  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 border-b border-slate-800 pb-6">
        <ShieldCheck className="w-12 h-12 text-cyan-500" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">About the System</h1>
          <p className="text-slate-400">AI-Based Fake Identity & Document Screening Prototype</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              The Problem
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm">
              Traditional document verification can be time-consuming and heavily dependent on manual inspection. Border checkpoints and security desks often experience bottlenecks while trying to maintain high security standards, leading to fatigue and potential oversights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              Our Solution
            </h2>
            <p className="text-slate-400 leading-relaxed text-sm">
              An AI-assisted screening platform combining machine-readable zone extraction, heuristic validation, visual anomaly detection, face verification workflow, and an explainable risk assessment engine.
            </p>
          </section>
        </div>

        <div>
          <Card className="bg-slate-900 border-slate-800 h-full">
            <CardContent className="p-6">
              <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                Core Modules
              </h3>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 font-bold">1.</span>
                  <span><strong>OCR Extraction:</strong> High-accuracy parsing of visual and machine-readable zones.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 font-bold">2.</span>
                  <span><strong>Document Validation:</strong> Logical consistency checks across dates, formats, and checksums.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 font-bold">3.</span>
                  <span><strong>Tampering Detection:</strong> Visual analysis of photos, text regions, and security features.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 font-bold">4.</span>
                  <span><strong>Face Verification:</strong> Document photo to live-capture biometric comparison.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-500 font-bold">5.</span>
                  <span><strong>Risk Assessment:</strong> Aggregated, explainable scoring algorithm.</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-cyan-950/20 border border-cyan-900/50 p-6 rounded-lg text-center mt-8">
        <h4 className="font-semibold text-cyan-300 mb-2 uppercase tracking-wider text-sm">Important Disclaimer</h4>
        <p className="text-sm text-cyan-200/70 max-w-2xl mx-auto">
          This is an academic/hackathon prototype and does not replace official immigration, border-security, identity verification, or law-enforcement systems. All data used in this demonstration is simulated.
        </p>
      </div>
    </div>
  );
}
