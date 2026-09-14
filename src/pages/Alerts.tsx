import React from 'react';
import { Card, CardContent } from '@/src/components/ui/card';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { AlertCircle, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function Alerts() {
  const alerts = [
    { 
      id: 1, 
      type: 'Critical', 
      title: 'HIGH RISK REVIEW', 
      desc: 'Potential document anomaly detected. Face verification failed and tampering suspected.', 
      time: '2 minutes ago',
      docId: 'DOC-10480'
    },
    { 
      id: 2, 
      type: 'Medium', 
      title: 'VALIDATION WARNING', 
      desc: 'Date consistency requires review. Issue date and MRZ format mismatch.', 
      time: '12 minutes ago',
      docId: 'DOC-10481'
    },
    { 
      id: 3, 
      type: 'High', 
      title: 'TAMPERING INDICATOR', 
      desc: 'Potential photo-region inconsistency detected during scan.', 
      time: '21 minutes ago',
      docId: 'DOC-10477'
    },
    { 
      id: 4, 
      type: 'Low', 
      title: 'SYSTEM UPDATE', 
      desc: 'AI Engine updated to version 2.4. New simulated rules applied.', 
      time: '2 hours ago',
      docId: 'SYSTEM'
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto bg-slate-50 min-h-screen p-6 -m-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Alert Center</h1>
        <p className="text-slate-500">System notifications and high-priority review requests.</p>
      </div>

      <div className="space-y-4">
        {alerts.map(alert => (
          <Card key={alert.id} className="border-l-4 overflow-hidden bg-white border-t-slate-200 border-r-slate-200 border-b-slate-200 shadow-sm" style={{
            borderLeftColor: alert.type === 'Critical' ? '#ef4444' : 
                             alert.type === 'High' ? '#f97316' : 
                             alert.type === 'Medium' ? '#f59e0b' : '#3b82f6'
          }}>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full mt-1 ${
                    alert.type === 'Critical' ? 'bg-red-50 text-red-600' :
                    alert.type === 'High' ? 'bg-orange-50 text-orange-600' :
                    alert.type === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-cyan-50 text-cyan-600'
                  }`}>
                    {alert.type === 'Critical' || alert.type === 'High' ? <ShieldAlert className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-slate-800">{alert.title}</h3>
                      <Badge variant={
                        alert.type === 'Critical' ? 'destructive' : 
                        alert.type === 'High' ? 'destructive' : 
                        alert.type === 'Medium' ? 'warning' : 'default'
                      } className="text-[10px] px-1.5 py-0">
                        {alert.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{alert.desc}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {alert.time}</span>
                      <span>Ref: <span className="text-slate-600 font-mono">{alert.docId}</span></span>
                    </div>
                  </div>
                </div>
                
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button size="sm" variant="outline" className="w-full justify-start">View Details</Button>
                  <Button size="sm" variant="ghost" className="w-full justify-start text-slate-500 hover:text-emerald-600">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Mark Reviewed
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}