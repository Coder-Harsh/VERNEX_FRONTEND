import React from 'react';
import { Link } from 'react-router-dom';

export default function Welcome() {
  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center text-white p-4">
      {/* Title & Description */}
      <div className="text-center space-y-6 max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white">
          AI Document <span className="text-blue-500">Screening</span>
        </h1>
        <p className="text-lg text-slate-400">
          Secure, automated, and intelligent verification system. Proceed to the dashboard to monitor live analytics and alerts.
        </p>

        {/* Enter Dashboard Button */}
        <div className="pt-8">
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white transition-all duration-200 bg-blue-600 border border-transparent rounded-lg hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
          >
            Enter Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}