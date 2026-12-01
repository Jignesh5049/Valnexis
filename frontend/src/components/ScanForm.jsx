import { useState } from 'react';

export default function ScanForm({ onSubmit, loading }) {
  const [targetType, setTargetType] = useState('url');
  const [target, setTarget] = useState('https://');
  const [project, setProject] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ targetType, target, project });
  };

  return (
    <form onSubmit={handleSubmit} className="panel p-5 space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          className={`px-3 py-2 rounded-lg text-sm ${targetType === 'url' ? 'bg-[#B3EFB2] text-[#001A23] font-semibold' : 'bg-[#31493C]/70 text-[#E8F1F2]'}`}
          onClick={() => setTargetType('url')}
        >
          Scan URL
        </button>
        <button
          type="button"
          className={`px-3 py-2 rounded-lg text-sm ${targetType === 'upload' ? 'bg-[#B3EFB2] text-[#001A23] font-semibold' : 'bg-[#31493C]/70 text-[#E8F1F2]'}`}
          onClick={() => setTargetType('upload')}
        >
          Upload Project
        </button>
      </div>

      {targetType === 'url' ? (
        <input
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full rounded-xl border border-[#7A9E7E]/30 bg-[#001A23]/55 px-4 py-3 text-[#E8F1F2] outline-none focus:border-[#B3EFB2]"
          placeholder="https://target.example"
          required
          maxLength={2048}
        />
      ) : (
        <input
          type="file"
          onChange={(e) => setProject(e.target.files?.[0] || null)}
          className="w-full rounded-xl border border-[#7A9E7E]/30 bg-[#001A23]/55 px-4 py-3 text-[#E8F1F2]"
          required
        />
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#B3EFB2] py-3 font-semibold text-[#001A23] disabled:opacity-60"
      >
        {loading ? 'Queueing scan...' : 'Start Security Scan'}
      </button>
    </form>
  );
}
