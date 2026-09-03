import React, { useState, useRef, useEffect } from 'react';
import { priceLabel } from './options';

/* ── shared class fragments (match search_page_v100.html #filter-popup) ───── */
const LABEL = 'text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 block';
const FIELD_BOX =
  'flex w-full border border-gray-300 dark:border-gray-700 rounded-[10px] overflow-hidden ' +
  'focus-within:border-primary transition-colors bg-gray-50 dark:bg-surface-dark h-[42px] items-center';
const PLAIN_SELECT =
  'w-full bg-gray-50 dark:bg-surface-dark border border-gray-300 dark:border-gray-700 text-gray-900 ' +
  'dark:text-white text-sm rounded-[10px] focus:ring-1 focus:ring-primary focus:border-primary block px-3 ' +
  'appearance-none h-[42px]';

export function Label({ children }) {
  return <label className={LABEL}>{children}</label>;
}

/* ── section scaffolding ─────────────────────────────────────────────────── */
export function SectionCol({ children }) {
  return <div className="space-y-3">{children}</div>;
}

export function SectionHeading({ icon, children }) {
  return (
    <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2 mb-3">
      <span className="material-symbols-outlined text-primary text-sm">{icon}</span>
      <h3 className="font-bold text-sm text-gray-900 dark:text-white uppercase tracking-wider">{children}</h3>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      {children}
    </div>
  );
}

/* ── combo input: free text + preset dropdown docked on the right ────────── */
export function ComboInput({ value, onChange, placeholder = 'Min', options = [], pricePreset = false }) {
  return (
    <div className={FIELD_BOX}>
      <input
        type="text"
        inputMode="decimal"
        placeholder={placeholder}
        value={value ?? ''}
        onChange={e => onChange(e.target.value.replace(/[^0-9.]/g, ''))}
        className="w-full min-w-0 bg-transparent border-none text-gray-900 dark:text-white text-sm text-center py-0 px-2 focus:ring-0 focus:outline-none"
      />
      <div className="relative flex items-center bg-gray-100 dark:bg-black/30 border-l border-gray-300 dark:border-gray-700 px-2 flex-shrink-0 self-stretch">
        <span className="material-symbols-outlined text-gray-400 text-sm pointer-events-none">expand_more</span>
        <select
          value=""
          onChange={e => { if (e.target.value) onChange(e.target.value); }}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        >
          <option value="">–</option>
          {options.map(o => {
            const val = typeof o === 'object' ? o.value : o;
            const lbl = typeof o === 'object' ? o.label : (pricePreset ? priceLabel(o) : o);
            return <option key={val} value={val}>{lbl}</option>;
          })}
        </select>
      </div>
    </div>
  );
}

/* ── min / max pair ─────────────────────────────────────────────────────── */
export function ComboRange({ label, minVal, maxVal, onMin, onMax, options, pricePreset, minPlaceholder = 'Min', maxPlaceholder = 'Max' }) {
  return (
    <Field label={label}>
      <div className="flex gap-2">
        <ComboInput value={minVal} onChange={onMin} placeholder={minPlaceholder} options={options} pricePreset={pricePreset} />
        <ComboInput value={maxVal} onChange={onMax} placeholder={maxPlaceholder} options={options} pricePreset={pricePreset} />
      </div>
    </Field>
  );
}

/* ── plain <select> with chevron ────────────────────────────────────────── */
export function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <div className="relative">
        <select value={value ?? ''} onChange={e => onChange(e.target.value)} className={PLAIN_SELECT}>
          {options.map(o => {
            const val = typeof o === 'object' ? o.value : o;
            const lbl = typeof o === 'object' ? o.label : o;
            return <option key={val} value={val}>{lbl}</option>;
          })}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
          <span className="material-symbols-outlined text-sm">expand_more</span>
        </div>
      </div>
    </Field>
  );
}

/* ── multi-select dropdown (button + checkbox panel) ────────────────────── */
export function MultiSelect({ label, values = [], onChange, options }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const set = new Set(values);
  const toggle = v => {
    const n = new Set(set);
    n.has(v) ? n.delete(v) : n.add(v);
    onChange([...n]);
  };
  const summary = set.size === 0 ? 'Any' : set.size === 1 ? [...set][0] : `${set.size} selected`;
  return (
    <Field label={label}>
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          className="w-full h-[42px] bg-gray-50 dark:bg-surface-dark border border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 text-sm rounded-[10px] px-3 flex items-center justify-between"
        >
          <span className="truncate text-left">{summary}</span>
          <span className="material-symbols-outlined text-sm text-gray-400">expand_more</span>
        </button>
        {open && (
          <div className="absolute z-[60] mt-1 w-full min-w-[220px] bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-[10px] shadow-2xl overflow-hidden max-h-64 overflow-y-auto">
            {options.map(o => (
              <label key={o} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-sm text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={set.has(o)}
                  onChange={() => toggle(o)}
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-700 text-primary focus:ring-0"
                />
                {o}
              </label>
            ))}
          </div>
        )}
      </div>
    </Field>
  );
}

/* ── tri-state Any / Yes / No ───────────────────────────────────────────── */
export function Tri3({ label, value = 'Any', onChange, options = ['Any', 'Yes', 'No'] }) {
  return (
    <Field label={label}>
      <div className="flex rounded-[10px] bg-gray-50 dark:bg-surface-dark border border-gray-300 dark:border-gray-700 h-[42px] items-center overflow-hidden p-0.5 gap-0.5">
        {options.map(opt => {
          const active = (value || 'Any') === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`flex-1 text-xs rounded-[8px] h-full flex items-center justify-center transition ${
                active ? 'bg-primary/10 text-primary font-semibold' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/* ── pill group (single-select toggle) ─────────────────────────────────── */
export function PillGroup({ label, value, onChange, options, grid }) {
  return (
    <Field label={label}>
      <div className={grid ? 'grid grid-cols-4 gap-2' : 'flex gap-1.5 flex-wrap'}>
        {options.map(o => {
          const val = typeof o === 'object' ? o.value : o;
          const lbl = typeof o === 'object' ? o.label : o;
          const active = value === val;
          return (
            <button
              key={val}
              type="button"
              onClick={() => onChange(active ? '' : val)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                grid ? 'h-[42px] justify-center flex items-center' : ''
              } ${
                active
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >
              {lbl}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/* ── energy class picker ───────────────────────────────────────────────── */
export function EnergyPicker({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <div className="grid grid-cols-5 gap-1.5">
        {options.map(o => {
          const active = value === o.value;
          return (
            <button
              key={o.value || 'any'}
              type="button"
              onClick={() => onChange(o.value)}
              className={`text-xs font-bold h-[42px] rounded-[10px] border-2 transition flex items-center justify-center ${
                active
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

/* ── plain checkbox row ────────────────────────────────────────────────── */
export function CheckRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group select-none">
      <input type="checkbox" className="sr-only" checked={!!checked} onChange={e => onChange(e.target.checked)} />
      <div
        className={`w-4 h-4 rounded-[4px] flex items-center justify-center border transition-all ${
          checked
            ? 'bg-primary border-primary text-white'
            : 'bg-gray-50 dark:bg-surface-dark border-gray-300 dark:border-gray-700 group-hover:border-primary text-transparent'
        }`}
      >
        <svg width="10" height="8" viewBox="0 0 12 10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1.5 5 4.5 8 10.5 1.5" />
        </svg>
      </div>
      <span className="text-sm font-normal text-gray-500 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white transition">
        {label}
      </span>
    </label>
  );
}

/* ── numeric stepper ──────────────────────────────────────────────────── */
export function Stepper({ title, subtitle, value = 0, onChange }) {
  const v = Number(value) || 0;
  return (
    <div className="flex-1 flex items-center justify-between bg-gray-50 dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-[10px] p-3">
      <div className="flex flex-col min-w-0 mr-2">
        <span className="text-xs font-bold text-gray-900 dark:text-white whitespace-nowrap">{title}</span>
        {subtitle && <span className="text-[10px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{subtitle}</span>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, v - 1))}
          className="w-6 h-6 rounded-full bg-white dark:bg-black border border-gray-200 dark:border-gray-700 text-primary flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-xs">remove</span>
        </button>
        <input
          type="text"
          value={v}
          onChange={e => onChange(Math.max(0, parseInt(e.target.value.replace(/\D/g, '')) || 0))}
          className="w-8 text-center text-sm font-bold text-primary bg-transparent border-none focus:ring-0 focus:outline-none p-0"
        />
        <button
          type="button"
          onClick={() => onChange(v + 1)}
          className="w-6 h-6 rounded-full bg-primary text-white border border-primary flex items-center justify-center shadow-sm"
        >
          <span className="material-symbols-outlined text-xs">add</span>
        </button>
      </div>
    </div>
  );
}

/* ── subtype pill (with optional icon) ────────────────────────────────── */
export function SubtypePill({ active, icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-[5px] px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
      }`}
    >
      {icon && <span className="material-symbols-outlined" style={{ fontSize: 14 }}>{icon}</span>}
      {label}
    </button>
  );
}
