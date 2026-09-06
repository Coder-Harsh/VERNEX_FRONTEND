import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function OfficerLogin() {
  const navigate = useNavigate();
  const [badgeId, setBadgeId] = useState('');
  const [pin, setPin] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // UI Prototype trick: Bina real backend ke seedha dashboard bhej do
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <div className="bg-[#1e293b] p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-700">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Officer Portal</h2>
          <p className="text-sm text-slate-400">Restricted Access. Enter credentials.</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Authority Badge ID</label>
            <input
              type="text"
              required
              placeholder="e.g. IND-8492"
              className="w-full bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
              value={badgeId}
              onChange={(e) => setBadgeId(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Secure PIN</label>
            <input
              type="password"
              required
              placeholder="••••••"
              className="w-full bg-[#0f172a] border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            Authenticate & Login
          </button>
        </form>
      </div>
    </div>
  );
}