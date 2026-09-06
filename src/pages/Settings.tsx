import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { ShieldCheck, Database, BellRing, Settings2, Sliders } from 'lucide-react';

export default function Settings() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">System Settings</h1>
        <p className="text-slate-400">Configure AI screening parameters and application preferences.</p>
      </div>

      <Card className="border-cyan-500/50 bg-cyan-950/10">
        <CardContent className="p-6 flex items-start gap-4">
          <ShieldCheck className="w-8 h-8 text-cyan-500 shrink-0 mt-1" />
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-cyan-100">DEMO MODE</h3>
              <Badge variant="success">Enabled</Badge>
            </div>
            <p className="text-sm text-cyan-200/70 leading-relaxed">
              Demo mode uses simulated data and does not connect to real government or law-enforcement databases. 
              All analysis results, risk scores, and biometric comparisons are generated locally for demonstration purposes.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sliders className="w-5 h-5 text-slate-400" /> AI Analysis Settings</CardTitle>
            <CardDescription>Adjust sensitivity thresholds for simulated engines.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-300">OCR Confidence Threshold</label>
                <span className="text-sm text-slate-500">85%</span>
              </div>
              <input type="range" min="50" max="99" defaultValue="85" className="w-full accent-cyan-500" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-300">Face Match Strictness</label>
                <span className="text-sm text-slate-500">High</span>
              </div>
              <input type="range" min="1" max="3" defaultValue="3" className="w-full accent-cyan-500" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-300">Anomaly Detection Sensitivity</label>
                <span className="text-sm text-slate-500">Medium</span>
              </div>
              <input type="range" min="1" max="3" defaultValue="2" className="w-full accent-cyan-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Database className="w-5 h-5 text-slate-400" /> Data Management (Simulated)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-slate-800 rounded-md bg-slate-900/50">
              <div>
                <div className="text-sm font-medium text-slate-200">Data Retention</div>
                <div className="text-xs text-slate-500">Auto-delete records after demo session</div>
              </div>
              <div className="w-10 h-6 bg-cyan-600 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 border border-slate-800 rounded-md bg-slate-900/50">
              <div>
                <div className="text-sm font-medium text-slate-200">Log Activity</div>
                <div className="text-xs text-slate-500">Maintain detailed audit trail</div>
              </div>
              <div className="w-10 h-6 bg-cyan-600 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
              </div>
            </div>
            <Button variant="destructive" className="w-full mt-4">Clear All Demo Data</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
