import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import VulnerabilityCard from '../components/VulnerabilityCard';
import StatusBadge from '../components/StatusBadge';

const severityOrder = ['Critical', 'High', 'Medium', 'Low'];

export default function ScanDetailPage() {
  const { id } = useParams();
  const [scan, setScan] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/scans/${id}`)
      .then((response) => setScan(response.data.scan))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to fetch scan'));
  }, [id]);

  const downloadPdf = async () => {
    const response = await api.get(`/reports/${id}/pdf`, { responseType: 'blob' });
    const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `valnexis-report-${id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (error) return <p className="mx-auto max-w-4xl px-4 py-8 text-red-300">{error}</p>;
  if (!scan) return <p className="mx-auto max-w-4xl px-4 py-8 text-slate-300">Loading...</p>;

  const vulnerabilitiesBySeverity = severityOrder.map((severity) => ({
    severity,
    items: (scan.vulnerabilities || []).filter((vulnerability) => vulnerability.severity === severity)
  })).filter((group) => group.items.length > 0);

  const remediationStats = (scan.vulnerabilities || []).reduce(
    (accumulator, vulnerability) => {
      if (vulnerability.remediation) accumulator.withRemediation += 1;
      if (vulnerability.references?.length) accumulator.references += vulnerability.references.length;
      return accumulator;
    },
    { withRemediation: 0, references: 0 }
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="panel p-6 space-y-2">
        <p className="text-slate-300 text-sm">Target</p>
        <h1 className="text-2xl font-semibold text-[#E8F1F2] break-all">{scan.target}</h1>
        <div className="flex flex-wrap items-center gap-3 text-[#E8F1F2]/70">
          <span>Status:</span>
          <StatusBadge status={scan.status} />
          <span>Risk Score:</span>
          <span className="text-[#B3EFB2]">{scan.riskScore}</span>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={downloadPdf} className="rounded-lg bg-[#B3EFB2] px-4 py-2 font-semibold text-[#001A23]">
            Download PDF
          </button>
          <Link to="/dashboard" className="rounded-lg border border-[#7A9E7E]/30 px-4 py-2 text-[#E8F1F2]">
            Back
          </Link>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="panel p-4">
          <p className="text-sm text-[#E8F1F2]/60">Vulnerabilities</p>
          <p className="mt-2 text-3xl font-semibold text-[#E8F1F2]">{scan.vulnerabilities?.length || 0}</p>
        </article>
        <article className="panel p-4">
          <p className="text-sm text-[#E8F1F2]/60">Remediations</p>
          <p className="mt-2 text-3xl font-semibold text-[#E8F1F2]">{remediationStats.withRemediation}</p>
        </article>
        <article className="panel p-4">
          <p className="text-sm text-[#E8F1F2]/60">References</p>
          <p className="mt-2 text-3xl font-semibold text-[#E8F1F2]">{remediationStats.references}</p>
        </article>
      </section>

      {vulnerabilitiesBySeverity.length ? (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-[#E8F1F2]">Severity breakdown</h2>
            <p className="text-sm text-[#E8F1F2]/60">Grouped findings sorted by risk level.</p>
          </div>
          {vulnerabilitiesBySeverity.map((group) => (
            <div key={group.severity} className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-[#E8F1F2]">{group.severity}</h3>
                <span className="rounded-full border border-[#7A9E7E]/20 bg-[#001A23]/45 px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#E8F1F2]/60">
                  {group.items.length} finding{group.items.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {group.items.map((vulnerability, index) => (
                  <VulnerabilityCard key={`${group.severity}-${vulnerability.type}-${index}`} vulnerability={vulnerability} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {!scan.vulnerabilities?.length ? <p className="text-sm text-slate-400">This scan did not return any findings.</p> : null}
    </main>
  );
}
