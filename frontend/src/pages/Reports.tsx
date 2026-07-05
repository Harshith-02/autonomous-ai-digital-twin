import React, { useEffect, useState } from 'react';
import { FileText, Download, Play, CheckCircle2 } from 'lucide-react';
import { Report } from '../types';

export const Reports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [reportType, setReportType] = useState('Daily');
  const [loading, setLoading] = useState(false);

  const fetchReports = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/reports');
      const data = await res.json();
      setReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: reportType })
      });
      await res.json();
      await fetchReports();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-mono">
      {/* Trigger options */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-cyan-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs uppercase text-slate-300 font-bold tracking-wider">Report Generator</h3>
            <span className="text-[10px] text-slate-500 mt-1 block">
              Autonomous compilation of plant logs, telemetry stats, and AI recommendations.
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs focus:outline-none focus:border-cyan-500 text-slate-200"
          >
            <option value="Daily">Daily Report</option>
            <option value="Weekly">Weekly Report</option>
            <option value="Monthly">Monthly Report</option>
            <option value="Maintenance">Maintenance Report</option>
            <option value="Energy">Energy Report</option>
            <option value="Inventory">Inventory Report</option>
            <option value="Production">Production Report</option>
          </select>
          
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center space-x-1.5 transition-all shadow-glow-cyan/20"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            <span>GENERATE PDF</span>
          </button>
        </div>
      </div>

      {/* Generated lists */}
      <div className="glass-panel p-6 rounded-xl border border-slate-800">
        <h3 className="text-xs uppercase text-slate-300 font-bold mb-6 pb-3 border-b border-slate-800">
          Generated Document Index
        </h3>

        <div className="space-y-4">
          {reports.length > 0 ? (
            reports.map((rep) => (
              <div 
                key={rep.id} 
                className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between text-xs gap-4"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <div>
                    <span className="font-bold text-slate-200">{rep.name}</span>
                    <div className="flex space-x-4 text-[9px] text-slate-500 mt-1">
                      <span>Ref ID: #{rep.id}</span>
                      <span>Compiled: {new Date(rep.timestamp).toLocaleString()}</span>
                      <span>Risk: {rep.risk_score}/100</span>
                    </div>
                  </div>
                </div>

                <a
                  href={`http://localhost:8000/api/reports/${rep.id}/download`}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 px-3 py-1.5 rounded text-[10px] flex items-center space-x-1 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="font-bold">DOWNLOAD</span>
                </a>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-48 space-y-2 text-slate-500">
              <FileText className="w-8 h-8 text-slate-800" />
              <span className="text-[10px] uppercase">No reports compiled yet</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
