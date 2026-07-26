import React, { useState } from 'react';
import { clsx } from '@/utils/format';

function getStrength(val) {
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  return score; // 0–4
}

const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthColor = ['', 'bg-red-500', 'bg-yellow-400', 'bg-blue-400', 'bg-green-500'];

export default function Input({
  label,
  icon,
  error,
  className = '',
  containerClassName = '',
  strengthBar = false,
  ...props
}) {
  const [showPw, setShowPw] = useState(false);
  const isPassword = props.type === 'password';
  const inputType = isPassword && showPw ? 'text' : props.type;
  const strength = strengthBar && isPassword ? getStrength(props.value ?? '') : 0;

  return (
    <div className={clsx('flex flex-col gap-1', containerClassName)}>
      {label && (
        <label className="text-xs font-600 uppercase tracking-wide text-gray-600 dark:text-gray-400">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-gray-400" style={{ fontSize: 18 }}>{icon}</span>
          </div>
        )}
        <input
          {...props}
          type={inputType}
          className={clsx(
            'h-[42px] w-full border border-gray-300 dark:border-[#3a3a3a] bg-white dark:bg-[#1a1a1a] text-gray-900 dark:text-white placeholder-gray-400 rounded-[6px] text-sm transition',
            'focus:outline-none focus:border-gray-500 dark:focus:border-[#737373]',
            icon ? 'pl-10' : 'pl-4',
            isPassword ? 'pr-10' : 'pr-4',
            error && 'border-red-500',
            className
          )}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPw(v => !v)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
              {showPw ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>
      {strengthBar && isPassword && props.value && (
        <div className="flex items-center gap-2 mt-0.5">
          <div className="flex gap-1 flex-1">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className={clsx('h-1 flex-1 rounded-full transition-colors', i <= strength ? strengthColor[strength] : 'bg-gray-200 dark:bg-gray-700')}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400 w-10">{strengthLabel[strength]}</span>
        </div>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
