import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Badge } from '@/src/components/ui/badge';
import { FileText, CheckCircle2, AlertTriangle, XOctagon, ArrowUpRight, ArrowDownRight, Eye } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react'
const recentActivity = [

  { time: '09:42', id: 'DOC-10482', type: 'Passport', status: 'Verified', score: 12 },
  { time: '09:39', id: 'DOC-10481', type: 'Visa', status: 'Review', score: 54 },
  { time: '09:35', id: 'DOC-10480', type: 'Passport', status: 'High Risk', score: 87 },
  { time: '09:31', id: 'DOC-10479', type: 'National ID', status: 'Verified', score: 8 },
];

const riskData = [
  { name: 'Low Risk', value: 1067, color: '#10b981' },
  { name: 'Medium Risk (Review)', value: 142, color: '#f59e0b' },
  { name: 'High Risk', value: 75, color: '#ef4444' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
const [pinVerify, setPinVerify] = useState('');
  const handleLogout = () => {
    navigate('/login');
  };
  return (
    <div className="flex-1 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white uppercase">Screening Overview</h1>
          <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Global AI Monitoring System</p>
        </div>
        <button 
          onClick={() => navigate('/screening')}
          className="bg-cyan-500 hover:bg-cyan-400 text-[#020617] px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
        >
          NEW SCREENING
        </button>
       <button 
        onClick={() => setShowLogoutModal(true)}
        className="px-4 py-2 text-sm font-semibold text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg hover:bg-red-400/20 transition-colors"
      >
       LOGOUT
       </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Screened</h3>
            <div className="text-3xl font-bold text-white">1,284</div>
          </div>
          <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20">
            <FileText className="w-6 h-6 text-cyan-400" />
          </div>
        </div>
        
        <div className="bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Verified Pass</h3>
            <div className="text-3xl font-bold text-emerald-400">1,067</div>
          </div>
          <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          </div>
        </div>

        <div className="bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Manual Review</h3>
            <div className="text-3xl font-bold text-amber-400">142</div>
          </div>
          <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
          </div>
        </div>

        <div className="bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">High Risk</h3>
            <div className="text-3xl font-bold text-red-400">75</div>
          </div>
          <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center border border-red-500/20">
            <XOctagon className="w-6 h-6 text-red-400" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        <div className="lg:col-span-2 bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Live Screening Queue</h2>
            <button onClick={() => navigate('/history')} className="text-xs text-cyan-500 font-bold uppercase hover:underline">VIEW ALL</button>
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/50">
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800">Time</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800">ID</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800">Type</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800">Risk Score</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((activity, i) => (
                  <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4 text-xs text-slate-500 font-medium">{activity.time}</td>
                    <td className="px-5 py-4 text-xs font-bold text-slate-300">{activity.id}</td>
                    <td className="px-5 py-4 text-xs text-slate-400">{activity.type}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${activity.score > 70 ? 'bg-red-500' : activity.score > 30 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${activity.score}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs font-bold ${activity.score > 70 ? 'text-red-400' : activity.score > 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {activity.score}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => navigate('/history')} className="text-xs font-bold text-cyan-500 uppercase hover:underline">
                        Investigate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#0a0f1d]/60 border border-slate-800 rounded-2xl flex flex-col p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">System Analytics</h2>
          
          <div className="flex-1 flex flex-col justify-center items-center mb-8">
            <div className="relative w-48 h-48 rounded-full border-[8px] border-slate-800 flex items-center justify-center mb-4" style={{ background: 'conic-gradient(#10b981 0% 83%, #f59e0b 83% 94%, #ef4444 94% 100%)' }}>
              <div className="absolute inset-2 bg-[#020617] rounded-full flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-white">83%</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Clearance</span>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold">Pass</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold">Review</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-[10px] text-slate-400 uppercase font-bold">Risk</span></div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800/50">
              <span className="text-xs text-slate-400 font-semibold uppercase">OCR Accuracy</span>
              <span className="text-xs text-cyan-400 font-bold">98.4%</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800/50">
              <span className="text-xs text-slate-400 font-semibold uppercase">Tampering Detection</span>
              <span className="text-xs text-cyan-400 font-bold">94.6%</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-slate-800/50">
              <span className="text-xs text-slate-400 font-semibold uppercase">Face Match</span>
              <span className="text-xs text-cyan-400 font-bold">96.2%</span>
            </div>
          </div>
        </div>
      </div>
    {/* Logout Verification Modal */}
{showLogoutModal && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
    <div className="bg-[#1e293b] p-6 rounded-xl border border-slate-700 w-full max-w-sm">
      <h3 className="text-xl font-bold text-white mb-2">Verify Identity</h3>
      <p className="text-sm text-slate-400 mb-4">Enter your secure PIN to authorize logout.</p>
      
      <input
        type="password"
        placeholder="••••••"
        className="w-full bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 mb-6"
        onChange={(e) => setPinVerify(e.target.value)}
      />
      
      <div className="flex gap-4">
        <button 
          onClick={() => setShowLogoutModal(false)} 
          className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-semibold py-2.5 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={() => pinVerify ? navigate('/login') : alert('Please enter your PIN first')} 
          className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-lg transition-colors"
        >
          Confirm Logout
        </button>
      </div>
    </div>
  </div>  
)}

    </div>
  );
}