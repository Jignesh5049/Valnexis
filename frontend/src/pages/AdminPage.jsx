import { useEffect, useState } from 'react';
import { api } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState([]);

  useEffect(() => {
    api
      .get('/admin/summary')
      .then((response) => setData(response.data))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load admin stats'))
      .finally(() => setLoading(false));
  }, []);

  if (error) return <p className="mx-auto max-w-5xl px-4 py-8 text-red-300">{error}</p>;
  if (!data || loading) return <p className="mx-auto max-w-5xl px-4 py-8 text-slate-300">Loading...</p>;

  const summaryCards = [
    { label: 'Users', value: data.summary.totalUsers },
    { label: 'Scans', value: data.summary.totalScans },
    { label: 'Failed', value: data.summary.failedScans },
    { label: 'Critical Findings', value: data.summary.criticalFindings }
  ];

  const toggleUser = async (userId) => {
    const response = await api.patch(`/admin/users/${userId}/toggle-active`);
    setData((current) => ({
      ...current,
      users: current.users.map((user) => (user._id === userId ? response.data.user : user))
    }));
  };

  const toggleSelectedUsers = async (active) => {
    const selectedRecords = data.users.filter((user) => selectedUsers.includes(user._id));
    const targets = selectedRecords.filter((user) => user.isActive !== active);

    await Promise.all(targets.map((user) => api.patch(`/admin/users/${user._id}/toggle-active`)));

    const refreshed = await api.get('/admin/summary');
    setData(refreshed.data);
    setSelectedUsers([]);
  };

  const clearAlerts = async () => {
    await api.patch('/notifications/read-all');
    const refreshed = await api.get('/admin/summary');
    setData(refreshed.data);
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <section className="panel overflow-hidden p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-[#B3EFB2]/90">Security operations</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-[#E8F1F2]">Admin Operations</h1>
            <p className="mt-2 max-w-2xl text-[#E8F1F2]/70">Monitor scans, identify risk patterns, and keep the console focused on active security work.</p>
          </div>
          <div className="rounded-2xl border border-[#7A9E7E]/18 bg-[#31493C]/30 px-4 py-3 text-sm text-[#E8F1F2]/75">
            Recent scans: <span className="text-[#B3EFB2]">{data.recentScans.length}</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <article key={card.label} className="panel p-4 transition hover:-translate-y-0.5 hover:border-[#B3EFB2]/35">
            <p className="text-sm text-[#E8F1F2]/60">{card.label}</p>
            <p className="mt-2 text-3xl font-semibold text-[#E8F1F2]">{card.value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel overflow-auto p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#E8F1F2]">Recent Scans</h2>
              <p className="text-sm text-[#E8F1F2]/60">Recent operational activity across the platform.</p>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#7A9E7E]/20 text-[#E8F1F2]/55">
                <th className="p-2 text-left">Target</th>
                <th className="p-2 text-left">User</th>
                <th className="p-2 text-left">Status</th>
                <th className="p-2 text-left">Risk</th>
              </tr>
            </thead>
            <tbody>
              {data.recentScans.map((scan) => (
                <tr key={scan._id} className="border-b border-[#7A9E7E]/15 transition hover:bg-[#7A9E7E]/10">
                  <td className="max-w-[18rem] truncate p-2 text-[#E8F1F2]">{scan.target}</td>
                  <td className="p-2 text-[#E8F1F2]/78">{scan.userId?.email || 'Unknown'}</td>
                  <td className="p-2 text-[#E8F1F2]/78">{scan.status}</td>
                  <td className="p-2 text-[#B3EFB2]">{scan.riskScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="space-y-6">
          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-[#E8F1F2]">Operational focus</h2>
            <div className="mt-4 space-y-3 text-sm text-[#E8F1F2]/75">
              <div className="flex items-center justify-between rounded-xl border border-[#7A9E7E]/18 bg-[#001A23]/45 px-4 py-3"><span>Completed scans</span><span className="text-[#B3EFB2]">{data.recentScans.filter((scan) => scan.status === 'completed').length}</span></div>
              <div className="flex items-center justify-between rounded-xl border border-[#7A9E7E]/18 bg-[#001A23]/45 px-4 py-3"><span>High-risk targets</span><span className="text-[#B3EFB2]">{data.recentScans.filter((scan) => scan.riskScore >= 70).length}</span></div>
              <div className="flex items-center justify-between rounded-xl border border-[#7A9E7E]/18 bg-[#001A23]/45 px-4 py-3"><span>Uploads</span><span className="text-[#B3EFB2]">{data.recentScans.filter((scan) => scan.targetType === 'upload').length}</span></div>
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-[#E8F1F2]">What to add next</h2>
            <p className="mt-2 text-sm text-[#E8F1F2]/62">This UI is now set up for richer admin actions like user controls, alert triage, and bulk scan management.</p>
          </div>

          <div className="panel p-5">
            <h2 className="text-lg font-semibold text-[#E8F1F2]">User management</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleSelectedUsers(false)}
                disabled={!selectedUsers.length}
                className="rounded-lg border border-[#7A9E7E]/25 px-3 py-1.5 text-xs font-semibold text-[#E8F1F2] transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[#31493C]/55"
              >
                Disable selected
              </button>
              <button
                type="button"
                onClick={() => toggleSelectedUsers(true)}
                disabled={!selectedUsers.length}
                className="rounded-lg border border-[#7A9E7E]/25 px-3 py-1.5 text-xs font-semibold text-[#E8F1F2] transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[#31493C]/55"
              >
                Enable selected
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {data.users?.length ? (
                data.users.map((user) => (
                  <div key={user._id} className="rounded-2xl border border-[#7A9E7E]/18 bg-[#001A23]/45 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user._id)}
                          onChange={(event) =>
                            setSelectedUsers((current) =>
                              event.target.checked
                                ? [...current, user._id]
                                : current.filter((selectedUserId) => selectedUserId !== user._id)
                            )
                          }
                          className="mt-1 h-4 w-4 rounded border-[#7A9E7E]/35 bg-[#001A23]/70 text-[#B3EFB2] focus:ring-[#B3EFB2]"
                        />
                        <div>
                          <p className="font-medium text-[#E8F1F2]">{user.name}</p>
                          <p className="text-sm text-[#E8F1F2]/60">{user.email}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <StatusBadge status={user.isActive ? 'completed' : 'failed'} />
                            <span className="text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/45">{user.role}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleUser(user._id)}
                        className="rounded-lg border border-[#7A9E7E]/25 px-3 py-1.5 text-xs font-semibold text-[#E8F1F2] transition hover:bg-[#31493C]/55"
                      >
                        {user.isActive ? 'Disable' : 'Enable'}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400">No recent users to manage.</p>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#E8F1F2]">Alert triage</h2>
              <button
                type="button"
                onClick={clearAlerts}
                className="rounded-lg border border-[#7A9E7E]/25 px-3 py-1.5 text-xs font-semibold text-[#E8F1F2] transition hover:bg-[#31493C]/55"
              >
                Mark alerts read
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {data.recentAlerts?.length ? (
                data.recentAlerts.map((alert) => (
                  <div key={alert._id} className="rounded-2xl border border-[#7A9E7E]/18 bg-[#001A23]/45 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-medium text-[#E8F1F2]">{alert.title}</p>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#E8F1F2]/45">{alert.type}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#E8F1F2]/62">{alert.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#E8F1F2]/62">No recent alerts to triage.</p>
              )}
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
