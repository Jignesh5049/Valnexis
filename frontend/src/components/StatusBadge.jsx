import clsx from 'clsx';

const tone = {
  queued: 'bg-[#31493C]/60 text-[#E8F1F2] border-[#7A9E7E]/30',
  running: 'bg-[#7A9E7E]/25 text-[#E8F1F2] border-[#B3EFB2]/35',
  completed: 'bg-[#B3EFB2]/20 text-[#E8F1F2] border-[#B3EFB2]/40',
  failed: 'bg-[#001A23]/70 text-[#E8F1F2] border-[#7A9E7E]/25'
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
        tone[status] || 'bg-[#31493C]/60 text-[#E8F1F2] border-[#7A9E7E]/30'
      )}
    >
      {status}
    </span>
  );
}