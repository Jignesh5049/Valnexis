import { useEffect, useState } from 'react';
import { api } from '../api/client';
import ScanForm from '../components/ScanForm';
import ScanHistoryTable from '../components/ScanHistoryTable';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const [scans, setScans] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadScans = () => {
    api
      .get('/scans')
      .then((response) => setScans(response.data.scans))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load scans'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadScans();
  }, []);

  const stats = scans.reduce(
    (accumulator, scan) => {
      accumulator.total += 1;
      accumulator.byStatus[scan.status] = (accumulator.byStatus[scan.status] || 0) + 1;
      if (typeof scan.riskScore === 'number') {
        accumulator.riskTotal += scan.riskScore;
      }
      if (scan.status === 'failed') accumulator.failed += 1;
      if (scan.vulnerabilities?.length) {
        accumulator.findings += scan.vulnerabilities.length;
      }
      return accumulator;
    },
    { total: 0, failed: 0, findings: 0, riskTotal: 0, byStatus: {} }
  );

  const averageRisk = stats.total ? Math.round(stats.riskTotal / stats.total) : 0;
  const recentScan = scans[0];
  const recentTrends = scans.slice(0, 5);
  const statusCards = [
    { label: 'Total scans', value: stats.total },
    { label: 'Queued', value: stats.byStatus.queued || 0 },
    { label: 'Running', value: stats.byStatus.running || 0 },
    { label: 'Failed', value: stats.failed }
  ];

  const statusMix = [
    { status: 'queued', value: stats.byStatus.queued || 0 },
    { status: 'running', value: stats.byStatus.running || 0 },
    { status: 'completed', value: stats.byStatus.completed || 0 },
    { status: 'failed', value: stats.byStatus.failed || 0 }
  ];

  const handleScanSubmit = async ({ targetType, target, project }) => {
    setBusy(true);
    setError('');
    try {
      if (targetType === 'upload') {
        const formData = new FormData();
        formData.append('targetType', 'upload');
        formData.append('target', project?.name || 'uploaded-project');
        formData.append('project', project);
        await api.post('/scans', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/scans', { targetType, target });
      }
      loadScans();
    } catch (err) {
      setError(err?.response?.data?.message || 'Scan request failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <section className="panel overflow-hidden p-6">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div className="space-y-3">
            <p className="text-sm uppercase tracking-[0.3em] text-[#B3EFB2]/90">Operations console</p>
            <h1 className="text-3xl font-semibold text-[#E8F1F2] md:text-4xl">Threat Surface Dashboard</h1>
            <p className="max-w-2xl text-[#E8F1F2]/72">Queue scans, track risk, and review remediation guidance without losing the operational picture.</p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {statusCards.map((card) => (
                <article key={card.label} className="rounded-2xl border border-[#7A9E7E]/18 bg-[#31493C]/35 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/60">{card.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-[#E8F1F2]">{card.value}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-[#7A9E7E]/18 bg-[#001A23]/55 p-5">
            <p className="text-sm text-[#E8F1F2]/72">Activity snapshot</p>
            <p className="mt-2 text-4xl font-semibold text-[#E8F1F2]">{averageRisk}</p>
            <p className="text-sm text-[#E8F1F2]/60">Average risk score across {stats.total || 0} scan{stats.total === 1 ? '' : 's'}</p>
            <div className="mt-4 space-y-3 text-sm text-[#E8F1F2]/78">
              <div className="flex items-center justify-between"><span>Findings</span><span className="text-[#B3EFB2]">{stats.findings}</span></div>
              <div className="flex items-center justify-between"><span>Completed</span><span className="text-[#B3EFB2]">{stats.byStatus.completed || 0}</span></div>
              <div className="flex items-center justify-between"><span>Latest scan</span><span className="max-w-[12rem] truncate text-[#B3EFB2]">{recentScan?.target || 'No scans yet'}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <ScanForm onSubmit={handleScanSubmit} loading={busy} />
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-[#E8F1F2]">Recent activity</h2>
            <p className="mt-1 text-sm text-[#E8F1F2]/62">Most recent scan and security posture at a glance.</p>
            <div className="mt-4 rounded-2xl border border-[#7A9E7E]/18 bg-[#001A23]/50 p-4">
              {recentScan ? (
                <>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/55">Last target</p>
                  <p className="mt-2 break-all text-[#E8F1F2]">{recentScan.target}</p>
                  <p className="mt-3 text-sm text-[#E8F1F2]/62">Status: <span className="text-[#B3EFB2]">{recentScan.status}</span> · Risk: <span className="text-[#B3EFB2]">{recentScan.riskScore}</span></p>
                </>
              ) : (
                <p className="text-sm text-[#E8F1F2]/62">No scans yet. Start one to populate activity and risk summaries.</p>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-cyan-100">Trend snapshot</h2>
            <p className="mt-1 text-sm text-slate-400">Latest scan activity and risk movement.</p>
            <div className="mt-4 space-y-3">
              {recentTrends.length ? recentTrends.map((scan, index) => (
                <div key={scan._id} className="rounded-2xl border border-cyan-200/10 bg-slate-950/35 p-3">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-slate-100">{scan.target}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-400">
                        <StatusBadge status={scan.status} />
                        <span className="text-xs uppercase tracking-[0.2em]">#{recentTrends.length - index}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-white">{scan.riskScore}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">risk</p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-900/80">
                    <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400" style={{ width: `${Math.max(12, scan.riskScore || 0)}%` }} />
                  </div>
                </div>
              )) : (
                <p className="text-sm text-slate-400">No recent scans yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {loading ? <div className="panel p-5 text-[#E8F1F2]/65">Loading scans...</div> : <ScanHistoryTable scans={scans} />}
          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-[#E8F1F2]">Operational cues</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#7A9E7E]/18 bg-[#31493C]/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/55">Total findings</p>
                <p className="mt-2 text-2xl font-semibold text-[#E8F1F2]">{stats.findings}</p>
              </div>
              <div className="rounded-2xl border border-[#7A9E7E]/18 bg-[#31493C]/30 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/55">Average risk</p>
                <p className="mt-2 text-2xl font-semibold text-[#E8F1F2]">{averageRisk}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {statusMix.map((item) => (
                <div key={item.status} className="flex items-center gap-3 text-sm text-[#E8F1F2]/75">
                  <div className="w-20 capitalize">{item.status}</div>
                  <div className="h-2 flex-1 rounded-full bg-[#001A23]/85">
                    <div
                      className="h-2 rounded-full bg-[#B3EFB2]/85"
                      style={{ width: `${stats.total ? Math.max(4, (item.value / stats.total) * 100) : 4}%` }}
                    />
                  </div>
                  <div className="w-8 text-right text-[#E8F1F2]">{item.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
