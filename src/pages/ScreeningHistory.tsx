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
    <div className="space-y-6 bg-slate-50 min-h-full p-1">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Screening History
          </h1>

          <p className="text-slate-500 mt-1">
            View past document analysis records.
          </p>
        </div>

        <div className="flex items-center gap-2">

          {/* Search */}
          <div className="relative">

            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search ID or Country..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="
                pl-9
                pr-4
                py-2.5
                bg-white
                border
                border-slate-200
                rounded-lg
                text-sm
                text-slate-700
                placeholder:text-slate-400
                outline-none
                focus:border-cyan-500
                focus:ring-2
                focus:ring-cyan-100
                transition-all
                w-64
                shadow-sm
              "
            />

          </div>

          {/* Filter */}
          <Button
            variant="outline"
            className="
              bg-white
              border-slate-200
              text-slate-600
              hover:bg-slate-50
              hover:text-cyan-600
              hover:border-cyan-200
              shadow-sm
            "
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>

        </div>
      </div>


      {/* History Card */}
      <Card className="border border-slate-200 bg-white shadow-sm overflow-hidden">

        <CardContent className="p-0">

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              {/* Table Header */}
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">

                <tr>

                  <th className="px-6 py-4 font-semibold">
                    Screening ID
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Date & Time
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Document Type
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Nationality
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Risk Score
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Analyst
                  </th>

                  <th className="px-6 py-4 font-semibold text-right">
                    Action
                  </th>

                </tr>

              </thead>


              {/* Table Body */}
              <tbody className="divide-y divide-slate-100">

                {filteredHistory.map((item, i) => (

                  <tr
                    key={i}
                    className="
                      bg-white
                      hover:bg-cyan-50/40
                      transition-colors
                      duration-200
                    "
                  >

                    {/* Screening ID */}
                    <td
                      className="
                        px-6
                        py-4
                        font-semibold
                        text-cyan-600
                        cursor-pointer
                        hover:text-cyan-700
                        hover:underline
                      "
                      onClick={() => navigate('/result')}
                    >
                      {item.id}
                    </td>


                    {/* Date */}
                    <td className="px-6 py-4 text-slate-500">
                      {item.date}
                    </td>


                    {/* Document Type */}
                    <td className="px-6 py-4 text-slate-700 font-medium">
                      {item.type}
                    </td>


                    {/* Country */}
                    <td className="px-6 py-4 text-slate-500">
                      {item.country}
                    </td>


                    {/* Risk Score */}
                    <td className="px-6 py-4">

                      <span
                        className={
                          item.score > 70
                            ? 'text-red-600 font-semibold'
                            : item.score > 30
                            ? 'text-amber-600 font-semibold'
                            : 'text-emerald-600 font-semibold'
                        }
                      >
                        {item.score}/100
                      </span>

                    </td>


                    {/* Status */}
                    <td className="px-6 py-4">

                      <Badge
                        variant={
                          item.status === 'Verified'
                            ? 'success'
                            : item.status === 'Review'
                            ? 'warning'
                            : 'destructive'
                        }
                      >
                        {item.status}
                      </Badge>

                    </td>


                    {/* Analyst */}
                    <td className="px-6 py-4 text-slate-500">
                      {item.analyst}
                    </td>


                    {/* Action */}
                    <td className="px-6 py-4 text-right">

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate('/result')}
                        className="
                          text-slate-600
                          hover:text-cyan-600
                          hover:bg-cyan-50
                        "
                      >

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