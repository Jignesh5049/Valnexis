import clsx from 'clsx';

const tone = {
  Low: 'bg-[#31493C]/60 text-[#E8F1F2] border-[#7A9E7E]/25',
  Medium: 'bg-[#7A9E7E]/25 text-[#E8F1F2] border-[#B3EFB2]/30',
  High: 'bg-[#B3EFB2]/18 text-[#E8F1F2] border-[#B3EFB2]/40',
  Critical: 'bg-[#001A23]/80 text-[#E8F1F2] border-[#7A9E7E]/35'
};

export default function SeverityBadge({ severity }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        tone[severity] || 'bg-[#31493C]/60 text-[#E8F1F2] border-[#7A9E7E]/25'
      )}
    >
      {severity}
    </span>
  );
}
