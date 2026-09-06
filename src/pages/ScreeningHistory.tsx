import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/src/components/ui/card';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Search, Filter, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ScreeningHistory() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const mockHistory = [
    { id: 'DOC-10482', date: '2023-10-27 09:42', type: 'Passport', country: 'UTOPIA', score: 12, status: 'Verified', analyst: 'Auto' },
    { id: 'DOC-10481', date: '2023-10-27 09:39', type: 'Visa', country: 'DEMO-LAND', score: 54, status: 'Review', analyst: 'S. Officer' },
    { id: 'DOC-10480', date: '2023-10-27 09:35', type: 'Passport', country: 'ATLANTIS', score: 87, status: 'High Risk', analyst: 'Auto' },
    { id: 'DOC-10479', date: '2023-10-27 09:31', type: 'National ID', country: 'UTOPIA', score: 8, status: 'Verified', analyst: 'Auto' },
    { id: 'DOC-10478', date: '2023-10-27 09:15', type: 'Passport', country: 'UTOPIA', score: 18, status: 'Verified', analyst: 'Auto' },
    { id: 'DOC-10477', date: '2023-10-27 09:05', type: 'Travel Auth', country: 'DEMO-LAND', score: 72, status: 'High Risk', analyst: 'M. Reviewer' },
    { id: 'DOC-10476', date: '2023-10-27 08:42', type: 'Passport', country: 'ATLANTIS', score: 15, status: 'Verified', analyst: 'Auto' },
    { id: 'DOC-10475', date: '2023-10-27 08:30', type: 'Visa', country: 'UTOPIA', score: 45, status: 'Review', analyst: 'Auto' },
  ];

  const filteredHistory = mockHistory.filter(h => 
    h.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    h.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Screening History</h1>
          <p className="text-slate-400">View past document analysis records.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search ID or Country..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-md text-sm text-slate-200 outline-none focus:border-cyan-500 w-64"
            />
          </div>
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase bg-slate-900/80 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Screening ID</th>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Document Type</th>
                  <th className="px-6 py-4 font-medium">Nationality</th>
                  <th className="px-6 py-4 font-medium">Risk Score</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Analyst</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredHistory.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-cyan-400 cursor-pointer hover:underline" onClick={() => navigate('/result')}>{item.id}</td>
                    <td className="px-6 py-4 text-slate-400">{item.date}</td>
                    <td className="px-6 py-4 text-slate-300">{item.type}</td>
                    <td className="px-6 py-4 text-slate-400">{item.country}</td>
                    <td className="px-6 py-4">
                      <span className={item.score > 70 ? 'text-red-400' : item.score > 30 ? 'text-amber-400' : 'text-emerald-400'}>
                        {item.score}/100
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge 
                        variant={item.status === 'Verified' ? 'success' : item.status === 'Review' ? 'warning' : 'destructive'}
                      >
                        {item.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{item.analyst}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => navigate('/result')}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Report
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
