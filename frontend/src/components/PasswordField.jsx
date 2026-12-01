import { useState } from 'react';

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3l18 18" />
      <path d="M10.58 10.58a2 2 0 102.83 2.83" />
      <path d="M9.88 5.09A10.94 10.94 0 0112 4.75c5.5 0 9.5 5.25 9.5 7.25a11.73 11.73 0 01-2.86 3.85" />
      <path d="M6.62 6.62A11.87 11.87 0 002.5 12c0 2 4 7.25 9.5 7.25a11.06 11.06 0 003.24-.49" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12S6.5 4.75 12 4.75 21.5 12 21.5 12 17.5 19.25 12 19.25 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function PasswordField({
  value,
  onChange,
  placeholder,
  autoComplete,
  helperText,
  minLength,
  required = true,
  name
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          className="w-full rounded-xl border border-[#7A9E7E]/30 bg-[#001A23]/55 px-4 py-3 pr-12 text-[#E8F1F2] outline-none transition-all duration-200 focus:border-[#B3EFB2] focus:ring-2 focus:ring-[#B3EFB2]/20"
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          name={name}
          value={value}
          onChange={onChange}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg border border-[#7A9E7E]/20 bg-[#31493C]/55 p-2 text-[#E8F1F2] transition hover:border-[#B3EFB2]/40 hover:bg-[#31493C] focus:outline-none focus:ring-2 focus:ring-[#B3EFB2]/30"
        >
          <span className="sr-only">{visible ? 'Hide password' : 'Show password'}</span>
          <span className="h-5 w-5">
            <EyeIcon hidden={!visible} />
          </span>
        </button>
      </div>
      {helperText ? <p className="text-xs text-slate-400">{helperText}</p> : null}
    </div>
  );
}