import React, { useState, useMemo } from 'react';
import Layout from '@/components/layout/Layout';

// ── helpers ──────────────────────────────────────────────────────────────────
function eur(n) { return '€' + Math.round(n).toLocaleString('ro-RO'); }
function pct(n, d = 1) { return n.toFixed(d) + '%'; }

function SliderRow({ label, value, min, max, step, onChange, display }) {
  return (
    <div>
      <div className="flex justify-between mb-1"><label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</label><span className="text-sm font-bold text-primary">{display ?? value}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="w-full" />
    </div>
  );
}

function EurInput({ label, value, onChange, note }) {
  return (
    <div>
      <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">€</span>
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full h-[42px] pl-7 pr-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-elevated-dark rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-gray-500"
        />
      </div>
      {note && <p className="text-[10px] text-gray-400 mt-1">{note}</p>}
    </div>
  );
}

function ResultBox({ label, value, sub, color = 'text-primary', size = 'text-[32px]' }) {
  return (
    <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center">
      <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">{label}</p>
      <p className={`${size} font-extrabold leading-none ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-2">{sub}</p>}
    </div>
  );
}

function BreakdownRows({ rows }) {
  return (
    <div className="space-y-2.5">
      {rows.filter(r => r.val > 0).map(r => (
        <div key={r.label} className="flex justify-between items-center text-sm">
          <span className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: r.color }} />
            {r.label}
          </span>
          <span className="font-bold text-gray-900 dark:text-white">{r.display ?? eur(r.val)}</span>
        </div>
      ))}
    </div>
  );
}

// ── 1. Mortgage ───────────────────────────────────────────────────────────────
function MortgageCalc() {
  const [price, setPrice] = useState(200000);
  const [down, setDown]   = useState(20);
  const [rate, setRate]   = useState(7);
  const [years, setYears] = useState(25);

  const principal = price * (1 - down / 100);
  const r = rate / 100 / 12;
  const n = years * 12;
  const monthly = r === 0 ? principal / n : principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">Mortgage inputs</h2>
        <SliderRow label="Property Price" value={price} min={50000} max={2000000} step={5000} onChange={setPrice} display={eur(price)} />
        <SliderRow label="Down Payment" value={down} min={5} max={50} step={5} onChange={setDown} display={`${down}% (${eur(price * down / 100)})`} />
        <SliderRow label="Interest Rate" value={rate} min={3} max={12} step={0.5} onChange={setRate} display={`${rate}%`} />
        <SliderRow label="Loan Term" value={years} min={5} max={30} step={5} onChange={setYears} display={`${years} years`} />
      </div>
      <div className="space-y-4">
        <ResultBox label="Monthly Payment" value={`${eur(monthly)}/mo`} size="text-3xl" />
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 space-y-2.5 text-sm">
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Loan amount</span><span className="font-bold text-gray-900 dark:text-white">{eur(principal)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Total repaid</span><span className="font-bold text-gray-900 dark:text-white">{eur(monthly * n)}</span></div>
          <div className="flex justify-between border-t border-gray-100 dark:border-gray-800 pt-2.5"><span className="text-gray-500 dark:text-gray-400">Total interest</span><span className="font-bold text-red-500">{eur(monthly * n - principal)}</span></div>
        </div>
      </div>
    </div>
  );
}

// ── 2. Rental Yield ───────────────────────────────────────────────────────────
function RentalYieldCalc() {
  const [priceStr, setPriceStr]  = useState('120000');
  const [rentStr, setRentStr]    = useState('650');
  const [buyCost, setBuyCost]    = useState(3);
  const [vacancy, setVacancy]    = useState(8);
  const [mgmt, setMgmt]          = useState(0);
  const [maintStr, setMaintStr]  = useState('600');

  const price   = parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
  const rent    = parseFloat(rentStr.replace(/[^0-9.]/g, '')) || 0;
  const maint   = parseFloat(maintStr.replace(/[^0-9.]/g, '')) || 0;

  const annual   = rent * 12;
  const vacLoss  = annual * vacancy / 100;
  const effRent  = annual - vacLoss;
  const mgmtLoss = effRent * mgmt / 100;
  const net      = effRent - mgmtLoss - maint;
  const invested = price * (1 + buyCost / 100);
  const gross    = price > 0 ? annual / price * 100 : 0;
  const netY     = invested > 0 ? net / invested * 100 : 0;
  const payback  = net > 0 ? (invested / net).toFixed(1) : '∞';

  const netColor = netY >= 5 ? 'text-emerald-600' : netY >= 3 ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">Buy-to-let inputs</h2>
        <EurInput label="Purchase price" value={priceStr} onChange={setPriceStr} />
        <EurInput label="Expected monthly rent" value={rentStr} onChange={setRentStr} />
        <SliderRow label="Purchase costs (notary, commission…)" value={buyCost} min={0} max={10} step={0.5} onChange={setBuyCost} display={`${buyCost}%`} />
        <p className="text-[10px] text-gray-400 -mt-3">Added to your invested capital. Use the Total Purchase Cost tab for a precise figure.</p>
        <div className="border-t border-gray-200 dark:border-gray-800 pt-5 space-y-4">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">Annual running costs</h3>
          <div className="grid grid-cols-2 gap-4">
            <SliderRow label="Vacancy" value={vacancy} min={0} max={30} step={1} onChange={setVacancy} display={`${vacancy}%`} />
            <SliderRow label="Mgmt fee" value={mgmt} min={0} max={15} step={1} onChange={setMgmt} display={`${mgmt}%`} />
          </div>
          <EurInput label="Maintenance, insurance & property tax / year" value={maintStr} onChange={setMaintStr} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <ResultBox label="Gross Yield" value={pct(gross)} />
          <ResultBox label="Net Yield" value={pct(netY)} color={netColor} />
        </div>
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Gross annual rent</span><span className="font-bold text-gray-900 dark:text-white">{eur(annual)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Vacancy loss</span><span className="font-bold text-red-500">−{eur(vacLoss)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Management</span><span className="font-bold text-red-500">−{eur(mgmtLoss)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Maintenance & taxes</span><span className="font-bold text-red-500">−{eur(maint)}</span></div>
          <div className="flex justify-between border-t border-gray-100 dark:border-gray-800 pt-3"><span className="font-semibold text-gray-900 dark:text-white">Net annual income</span><span className="font-extrabold text-emerald-600">{eur(net)}</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Total invested capital</span><span className="font-bold text-gray-900 dark:text-white">{eur(invested)}</span></div>
        </div>
        <ResultBox label="Payback period (rent only)" value={`${payback} yrs`} color="text-gray-900 dark:text-white" size="text-2xl" />
        <p className="text-[11px] text-gray-400 text-center">Net yield = net annual income ÷ total invested capital. Does not include mortgage interest, capital appreciation, or income tax.</p>
      </div>
    </div>
  );
}

// ── 3. Total Purchase Cost ────────────────────────────────────────────────────
function PurchaseCostCalc() {
  const [priceStr, setPriceStr] = useState('120000');
  const [notary, setNotary]     = useState(1.0);
  const [comm, setComm]         = useState(2.0);
  const [reg, setReg]           = useState(0.15);
  const [legalStr, setLegalStr] = useState('0');
  const [renoStr, setRenoStr]   = useState('0');

  const price   = parseFloat(priceStr.replace(/[^0-9.]/g, '')) || 0;
  const legal   = parseFloat(legalStr.replace(/[^0-9.]/g, '')) || 0;
  const reno    = parseFloat(renoStr.replace(/[^0-9.]/g, '')) || 0;

  const notaryF = price * notary / 100;
  const commF   = price * comm   / 100;
  const regF    = price * reg    / 100;
  const extras  = notaryF + commF + regF + legal + reno;
  const total   = price + extras;
  const extraPct = price > 0 ? (extras / price * 100).toFixed(1) : '0';

  const rows = [
    { label: 'Property price',       val: price,   color: '#2563EB' },
    { label: 'Notary fees',          val: notaryF, color: '#60a5fa' },
    { label: 'Agency commission',    val: commF,   color: '#93c5fd' },
    { label: 'Land registry',        val: regF,    color: '#059669' },
    { label: 'Legal / due diligence',val: legal,   color: '#d97706' },
    { label: 'Renovation budget',    val: reno,    color: '#dc2626' },
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">What you'll actually pay</h2>
        <EurInput label="Property price" value={priceStr} onChange={setPriceStr} />
        <SliderRow label="Notary fees (onorariu notarial)" value={notary} min={0} max={2.5} step={0.1} onChange={setNotary} display={`${notary.toFixed(1)}%`} />
        <SliderRow label="Agency commission (buyer side)" value={comm} min={0} max={5} step={0.5} onChange={setComm} display={`${comm.toFixed(1)}%`} />
        <SliderRow label="Land registry (intabulare)" value={reg} min={0} max={1} step={0.05} onChange={setReg} display={`${reg.toFixed(2)}%`} />
        <div className="grid grid-cols-2 gap-4">
          <EurInput label="Legal / due diligence" value={legalStr} onChange={setLegalStr} />
          <EurInput label="Renovation budget" value={renoStr} onChange={setRenoStr} />
        </div>
      </div>
      <div className="space-y-4">
        <ResultBox label="All-in cost to acquire" value={eur(total)} sub={`${extraPct}% on top of the asking price`} size="text-[36px]" />
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6 space-y-4">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Cost breakdown</p>
          <BreakdownRows rows={rows} />
          {total > 0 && (
            <div className="flex rounded-full overflow-hidden h-3 mt-2">
              {rows.filter(r => r.val > 0).map(r => (
                <div key={r.label} style={{ width: `${r.val / total * 100}%`, background: r.color }} />
              ))}
            </div>
          )}
        </div>
        <p className="text-[11px] text-gray-400 text-center">Romanian notary fees are set on a sliding scale by property value; commission is negotiable. Verify exact figures with your notary and agent.</p>
      </div>
    </div>
  );
}

// ── 4. Monthly Rental Cost ────────────────────────────────────────────────────
function MonthlyRentalCalc() {
  const [rentStr,  setRentStr]  = useState('550');
  const [hoaStr,   setHoaStr]   = useState('80');
  const [elecStr,  setElecStr]  = useState('45');
  const [gasStr,   setGasStr]   = useState('50');
  const [waterStr, setWaterStr] = useState('20');
  const [netStr,   setNetStr]   = useState('10');
  const [months,   setMonths]   = useState(12);

  const p = s => parseFloat((s || '').replace(/[^0-9.]/g, '')) || 0;
  const rent  = p(rentStr);
  const hoa   = p(hoaStr);
  const elec  = p(elecStr);
  const gas   = p(gasStr);
  const water = p(waterStr);
  const net   = p(netStr);
  const deposit = rent / Math.max(1, months);
  const total   = rent + hoa + elec + gas + water + net + deposit;

  const rows = [
    { label: 'Rent',                  val: rent,    color: '#2563EB',  display: `${eur(rent)}/mo` },
    { label: 'Întreținere (HOA)',      val: hoa,     color: '#60a5fa',  display: `${eur(hoa)}/mo` },
    { label: 'Electricity',           val: elec,    color: '#93c5fd',  display: `${eur(elec)}/mo` },
    { label: 'Gas / heating',         val: gas,     color: '#d97706',  display: `${eur(gas)}/mo` },
    { label: 'Water',                 val: water,   color: '#059669',  display: `${eur(water)}/mo` },
    { label: 'Internet / TV',         val: net,     color: '#9ca3af',  display: `${eur(net)}/mo` },
    { label: 'Deposit (amortised)',   val: deposit, color: '#dc2626',  display: `${eur(deposit)}/mo` },
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">True monthly cost of renting</h2>
        <EurInput label="Monthly rent" value={rentStr} onChange={setRentStr} />
        <EurInput label="Întreținere (HOA) / month" value={hoaStr} onChange={setHoaStr} />
        <div className="grid grid-cols-2 gap-4">
          <EurInput label="Electricity" value={elecStr} onChange={setElecStr} />
          <EurInput label="Gas / heating" value={gasStr} onChange={setGasStr} />
          <EurInput label="Water" value={waterStr} onChange={setWaterStr} />
          <EurInput label="Internet / TV" value={netStr} onChange={setNetStr} />
        </div>
        <div>
          <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Months left on contract (to amortise deposit)</label>
          <input
            type="number"
            value={months}
            min={1}
            onChange={e => setMonths(Math.max(1, +e.target.value))}
            className="w-full h-[42px] px-3 border border-gray-300 dark:border-gray-700 bg-white dark:bg-elevated-dark rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:outline-none"
          />
          <p className="text-[10px] text-gray-400 mt-1">Assumes one month's rent as deposit, spread over the contract.</p>
        </div>
      </div>
      <div className="space-y-4">
        <ResultBox label="True monthly cost" value={eur(total)} sub={`vs. ${eur(rent)} sticker rent`} size="text-[36px]" />
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Where it goes</p>
          <BreakdownRows rows={rows} />
        </div>
        <ResultBox label="Cost over 12 months" value={eur(total * 12)} color="text-gray-900 dark:text-white" size="text-2xl" />
      </div>
    </div>
  );
}

// ── 5. Renovation Estimate ────────────────────────────────────────────────────
const RENO_TIERS = { basic: 150, medium: 350, premium: 650 };
const RENO_EXTRAS = [
  { k: 'kitchen',    label: 'New kitchen',                     cost: 4500 },
  { k: 'bath',       label: 'Bathroom refit',                  cost: 3500 },
  { k: 'windows',    label: 'Replace windows (tâmplărie PVC)', cost: 3000 },
  { k: 'electrical', label: 'Rewire electrical',               cost: 2500 },
  { k: 'plumbing',   label: 'Replumb',                         cost: 2200 },
  { k: 'heating',    label: 'New centrală / heating',          cost: 2800 },
];

function RenovationCalc() {
  const [area,    setArea]    = useState(65);
  const [tier,    setTier]    = useState('medium');
  const [perSqm,  setPerSqm]  = useState(350);
  const [checked, setChecked] = useState({});
  const [buffer,  setBuffer]  = useState(10);

  const handleTier = (t) => { setTier(t); setPerSqm(RENO_TIERS[t]); };
  const handleSlider = (v) => {
    setPerSqm(v);
    const matched = Object.entries(RENO_TIERS).find(([, val]) => val === v)?.[0];
    setTier(matched || 'custom');
  };
  const toggleExtra = (k) => setChecked(c => ({ ...c, [k]: !c[k] }));

  const base       = area * perSqm;
  const extraRows  = RENO_EXTRAS.filter(x => checked[x.k]).map(x => ({ label: x.label, val: x.cost }));
  const extrasSum  = extraRows.reduce((s, r) => s + r.val, 0);
  const sub        = base + extrasSum;
  const buf        = sub * buffer / 100;
  const total      = sub + buf;
  const effective  = area > 0 ? Math.round(total / area) : 0;
  const weeks      = Math.max(2, Math.round(area / 10) + extraRows.length * 1.5 + (tier === 'premium' ? 4 : tier === 'basic' ? 0 : 2));
  const brkRows    = [
    { label: `Works (${area} m² × €${perSqm}/m²)`, val: base },
    ...extraRows,
    { label: `Contingency (${buffer}%)`,            val: buf  },
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">Renovation estimate</h2>
        <div>
          <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Surface to renovate</label>
          <div className="relative">
            <input type="number" value={area} min={10} onChange={e => setArea(+e.target.value)} className="w-full h-[42px] pl-3 pr-12 border border-gray-300 dark:border-gray-700 bg-white dark:bg-elevated-dark rounded-lg text-sm font-semibold text-gray-900 dark:text-white focus:outline-none" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">m²</span>
          </div>
        </div>
        <div>
          <label className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">Standard of finish</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'basic',   label: 'Basic',   sub: 'cosmetic' },
              { id: 'medium',  label: 'Medium',  sub: 'full refresh' },
              { id: 'premium', label: 'Premium', sub: 'high-end' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => handleTier(t.id)}
                className={`h-12 rounded-lg border text-sm font-semibold flex flex-col items-center justify-center transition ${
                  tier === t.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white hover:border-primary'
                }`}
              >
                <span>{t.label}</span>
                <span className="text-[10px] font-normal text-gray-400">{t.sub}</span>
              </button>
            ))}
          </div>
        </div>
        <SliderRow label="Cost per m²" value={perSqm} min={80} max={1000} step={10} onChange={handleSlider} display={`€${perSqm}/m²`} />
        <p className="text-[10px] text-gray-400 -mt-3">Adjust if you have a contractor quote. Defaults are Bucharest 2026 averages.</p>
        <div className="border-t border-gray-200 dark:border-gray-800 pt-5">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Add bigger-ticket items</p>
          <div className="space-y-2">
            {RENO_EXTRAS.map(x => (
              <label key={x.k} className="flex items-center justify-between gap-3 cursor-pointer text-sm">
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!checked[x.k]}
                    onChange={() => toggleExtra(x.k)}
                    style={{ accentColor: '#2563EB' }}
                    className="rounded border-gray-300 dark:border-gray-700"
                  />
                  {x.label}
                </span>
                <span className="text-gray-500 dark:text-gray-400">{eur(x.cost)}</span>
              </label>
            ))}
          </div>
        </div>
        <SliderRow label="Contingency buffer" value={buffer} min={0} max={30} step={5} onChange={setBuffer} display={`${buffer}%`} />
      </div>
      <div className="space-y-4">
        <ResultBox label="Estimated total" value={eur(total)} sub={`≈ €${effective}/m² all-in`} size="text-[36px]" />
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-6">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">Breakdown</p>
          <div className="space-y-2.5">
            {brkRows.filter(r => r.val > 0).map(r => (
              <div key={r.label} className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">{r.label}</span>
                <span className="font-bold text-gray-900 dark:text-white">{eur(r.val)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5">
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Typical timeline</p>
          <p className="text-sm text-gray-700 dark:text-gray-300">≈ {weeks}–{weeks + 4} weeks for this scope.</p>
        </div>
      </div>
    </div>
  );
}

// ── 6. Affordability ──────────────────────────────────────────────────────────
function AffordabilityCalc() {
  const [income,   setIncome]   = useState(3000);
  const [existing, setExisting] = useState(0);
  const [rate,     setRate]     = useState(7);
  const [years,    setYears]    = useState(25);

  const maxPayment = income * 0.33 - existing;
  const r = rate / 100 / 12;
  const n = years * 12;
  const maxLoan = maxPayment > 0
    ? maxPayment / (r * Math.pow(1 + r, n)) * (Math.pow(1 + r, n) - 1)
    : 0;

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <h2 className="font-bold text-gray-900 dark:text-white">Affordability inputs</h2>
        <SliderRow label="Monthly Net Income" value={income} min={1000} max={20000} step={100} onChange={setIncome} display={eur(income)} />
        <SliderRow label="Existing monthly obligations" value={existing} min={0} max={2000} step={50} onChange={setExisting} display={eur(existing)} />
        <SliderRow label="Interest Rate" value={rate} min={3} max={12} step={0.5} onChange={setRate} display={`${rate}%`} />
        <SliderRow label="Loan Term" value={years} min={5} max={30} step={5} onChange={setYears} display={`${years} years`} />
      </div>
      <div className="space-y-4">
        <ResultBox label="Maximum loan amount (33% DTI)" value={eur(Math.max(0, maxLoan))} size="text-3xl" />
        <div className="bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-sm space-y-2.5">
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Max monthly payment</span><span className="font-bold text-gray-900 dark:text-white">{eur(Math.max(0, maxPayment))}/mo</span></div>
          <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Debt-to-income ratio used</span><span className="font-bold text-gray-900 dark:text-white">33%</span></div>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const CALCS = [
  { key: 'yield',       label: 'Rental Yield',        icon: 'trending_up',    Component: RentalYieldCalc },
  { key: 'purchase',    label: 'Purchase Cost',        icon: 'receipt_long',   Component: PurchaseCostCalc },
  { key: 'monthly',     label: 'Monthly Rental',       icon: 'calendar_month', Component: MonthlyRentalCalc },
  { key: 'renovation',  label: 'Renovation',           icon: 'construction',   Component: RenovationCalc },
  { key: 'mortgage',    label: 'Mortgage',             icon: 'account_balance',Component: MortgageCalc },
  { key: 'affordability',label: 'Affordability',       icon: 'calculate',      Component: AffordabilityCalc },
];

export default function Calculators() {
  const [active, setActive] = useState('yield');
  const ActiveCalc = CALCS.find(c => c.key === active)?.Component;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center mb-8">
          <h1 className="text-[28px] font-extrabold text-gray-900 dark:text-white mb-2">Property Calculators</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
            Run the numbers before you buy, rent out, or renovate. Tuned for the Romanian market — figures are estimates only.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {CALCS.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setActive(key)}
              className={`flex items-center gap-2 px-4 h-10 rounded-lg text-sm font-semibold border transition ${
                active === key
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-primary hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-lg">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {ActiveCalc && <ActiveCalc />}

        <p className="text-[11px] text-gray-400 text-center mt-8">
          Estimates are indicative only. Consult a financial advisor for accurate figures.
        </p>
      </div>
    </Layout>
  );
}
