import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Analytics() {
  const volumeData = [
    { time: '08:00', docs: 120 },
    { time: '09:00', docs: 250 },
    { time: '10:00', docs: 380 },
    { time: '11:00', docs: 210 },
    { time: '12:00', docs: 180 },
    { time: '13:00', docs: 290 },
    { time: '14:00', docs: 340 },
  ];

  const outcomesData = [
    { day: 'Mon', verified: 850, review: 120, rejected: 30 },
    { day: 'Tue', verified: 920, review: 140, rejected: 45 },
    { day: 'Wed', verified: 1050, review: 110, rejected: 25 },
    { day: 'Thu', verified: 880, review: 130, rejected: 55 },
    { day: 'Fri', verified: 940, review: 90, rejected: 20 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">System Analytics</h1>
        <p className="text-slate-400">Simulated performance and processing metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Average Screening Time</span>
            <span className="text-3xl font-bold text-cyan-400">3.8s</span>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Documents Today</span>
            <span className="text-3xl font-bold text-white">1,284</span>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
            <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Review Rate</span>
            <span className="text-3xl font-bold text-amber-400">11.2%</span>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Processing Volume (Today)</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Line type="monotone" dataKey="docs" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Screening Outcomes (Weekly)</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={outcomesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="verified" name="Verified" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="review" name="Review Required" stackId="a" fill="#f59e0b" />
                <Bar dataKey="rejected" name="High Risk" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
