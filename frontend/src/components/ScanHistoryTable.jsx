import { Link } from 'react-router-dom';
import { useMemo, useState } from 'react';
import StatusBadge from './StatusBadge';

export default function ScanHistoryTable({ scans = [] }) {
  const [statusFilter, setStatusFilter] = useState('all');

  const statusCounts = useMemo(() => {
    return scans.reduce(
      (accumulator, scan) => {
        accumulator[scan.status] = (accumulator[scan.status] || 0) + 1;
        return accumulator;
      },
      { all: scans.length }
    );
  }, [scans]);

  const filteredScans = statusFilter === 'all' ? scans : scans.filter((scan) => scan.status === statusFilter);

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7A9E7E]/20 px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold text-[#E8F1F2]">Scan History</h2>
          <p className="text-sm text-[#E8F1F2]/70">Filter by status and review the latest scan activity.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'queued', 'running', 'completed', 'failed'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'border-[#B3EFB2]/50 bg-[#B3EFB2]/15 text-[#E8F1F2]'
                  : 'border-[#7A9E7E]/20 bg-[#31493C]/45 text-[#E8F1F2]/75 hover:border-[#B3EFB2]/35 hover:bg-[#7A9E7E]/20'
              }`}
            >
              {status} ({statusCounts[status] || 0})
            </button>
          ))}
        </div>
      </div>

      <table className="w-full text-sm">
        <thead className="bg-[#001A23]/70 text-[#E8F1F2]/75">
          <tr>
            <th className="p-3 text-left">Target</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Risk Score</th>
            <th className="p-3 text-left">Created</th>
            <th className="p-3 text-left">Report</th>
          </tr>
        </thead>
        <tbody>
          {filteredScans.map((scan) => (
            <tr key={scan._id} className="border-t border-[#7A9E7E]/15 transition hover:bg-[#7A9E7E]/10">
              <td className="max-w-xs truncate p-3">{scan.target}</td>
              <td className="p-3"><StatusBadge status={scan.status} /></td>
              <td className="p-3">{scan.riskScore}</td>
              <td className="p-3">{new Date(scan.createdAt).toLocaleString()}</td>
              <td className="p-3">
                <Link className="text-accent hover:underline" to={`/scans/${scan._id}`}>
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredScans.length === 0 ? <p className="p-4 text-slate-400">No scans match this filter.</p> : null}
    </div>
  );
}
