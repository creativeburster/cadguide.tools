'use client';

import { useState } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Info, Plus, Trash2, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

interface DimEntry {
  id: number;
  name: string;
  sign: 1 | -1;
  nominal: string;
  tol: string;
}

const DEFAULT_DIMS: DimEntry[] = [
  { id: 1, name: 'Housing Cavity (A)', sign: 1, nominal: '100', tol: '0.2' },
  { id: 2, name: 'Bearing Width (B)', sign: -1, nominal: '25', tol: '0.1' },
  { id: 3, name: 'Spacer Sleeve (C)', sign: -1, nominal: '15', tol: '0.1' },
];

function computeStackup(dims: DimEntry[], cfStr: string) {
  const cf = parseFloat(cfStr);
  if (isNaN(cf) || !isFinite(cf) || cf <= 0) {
    return { valid: false, error: 'Modified RSS factor Cf must be > 0', nominalSum: NaN, worstCase: NaN, rss: NaN, modRss: NaN, wcMin: NaN, wcMax: NaN, rssMin: NaN, rssMax: NaN };
  }

  let nominalSum = 0;
  let worstCase = 0;
  let sumSq = 0;

  for (const d of dims) {
    const nom = parseFloat(d.nominal);
    const tol = parseFloat(d.tol);
    if (isNaN(nom) || !isFinite(nom) || isNaN(tol) || !isFinite(tol) || tol < 0) {
      return { valid: false, error: 'Enter valid nominal values and non-negative tolerances', nominalSum: NaN, worstCase: NaN, rss: NaN, modRss: NaN, wcMin: NaN, wcMax: NaN, rssMin: NaN, rssMax: NaN };
    }
    nominalSum += d.sign * nom;
    worstCase += Math.abs(tol);
    sumSq += tol * tol;
  }

  const rss = Math.sqrt(sumSq);
  const modRss = Math.min(worstCase, cf * rss);

  return {
    valid: true,
    error: '',
    nominalSum,
    worstCase,
    rss,
    modRss,
    wcMin: nominalSum - worstCase,
    wcMax: nominalSum + worstCase,
    rssMin: nominalSum - rss,
    rssMax: nominalSum + rss,
  };
}

export default function ToleranceStackupClient() {
  const [dims, setDims] = useState<DimEntry[]>(DEFAULT_DIMS);
  const [cfStr, setCfStr] = useState('1.5');
  const [nextId, setNextId] = useState(4);

  const addDim = () => {
    setDims([...dims, { id: nextId, name: `Feature ${nextId}`, sign: 1, nominal: '10', tol: '0.1' }]);
    setNextId(nextId + 1);
  };

  const removeDim = (id: number) => {
    if (dims.length > 1) setDims(dims.filter((d) => d.id !== id));
  };

  const updateDim = (id: number, field: keyof DimEntry, val: string | number) => {
    setDims(dims.map((d) => (d.id === id ? { ...d, [field]: val } : d)));
  };

  const result = computeStackup(dims, cfStr);

  const fmt = (n: number, dec = 4) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setDims(DEFAULT_DIMS);
    setCfStr('1.5');
    setNextId(4);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                <Settings className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Dimension Loop</h2>
            </div>
            <button
              type="button"
              onClick={addDim}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-black hover:bg-purple-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          <div className="space-y-3">
            {dims.map((d) => (
              <div key={d.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) => updateDim(d.id, 'name', e.target.value)}
                    aria-label="Dimension name"
                    className="text-sm font-black text-slate-700 bg-transparent border-b border-transparent focus:border-purple-400 focus:outline-none w-full"
                  />
                  {dims.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeDim(d.id)}
                      aria-label={`Remove ${d.name}`}
                      className="text-slate-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={d.sign}
                    onChange={(e) => updateDim(d.id, 'sign', parseInt(e.target.value, 10) === -1 ? -1 : 1)}
                    aria-label={`Direction sign for ${d.name}`}
                    className="h-9 px-2 rounded-lg bg-white border border-slate-200 text-sm font-bold"
                  >
                    <option value={1}>+</option>
                    <option value={-1}>−</option>
                  </select>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={d.nominal}
                    onChange={(e) => updateDim(d.id, 'nominal', e.target.value)}
                    placeholder="Nominal"
                    aria-label={`Nominal for ${d.name}`}
                    className="h-9 px-2 rounded-lg bg-white border border-slate-200 text-sm font-bold"
                  />
                  <input
                    type="text"
                    inputMode="decimal"
                    value={d.tol}
                    onChange={(e) => updateDim(d.id, 'tol', e.target.value)}
                    placeholder="±Tol"
                    aria-label={`Bilateral tolerance for ${d.name}`}
                    className="h-9 px-2 rounded-lg bg-white border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">
              Modified RSS Factor Cf (User-Editable)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={cfStr}
              onChange={(e) => setCfStr(e.target.value)}
              placeholder="1.5"
              className="w-full h-10 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-800"
            />
          </div>

          <button
            type="button"
            onClick={reset}
            className="w-full py-2.5 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Stack-Up Results</h2>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase border ${
                  result.valid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>{result.valid ? 'STACK-UP COMPUTED' : result.error}</span>
              </div>
            </div>

            <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
              <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-1">Nominal Gap</div>
              <div className="text-4xl font-black text-purple-800">
                {fmt(result.nominalSum, 3)}
                <span className="text-lg text-purple-500 ml-1">mm</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-red-50 rounded-2xl p-5 border border-red-100">
                <div className="text-xs font-black text-red-600 uppercase tracking-wider mb-1">Worst-Case (±T_wc)</div>
                <div className="text-2xl font-black text-red-800">±{fmt(result.worstCase, 4)} mm</div>
                <div className="text-xs text-red-700 mt-1">
                  Range: {fmt(result.wcMin, 3)} – {fmt(result.wcMax, 3)} mm
                </div>
              </div>
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Statistical RSS (±T_rss)</div>
                <div className="text-2xl font-black text-blue-800">±{fmt(result.rss, 4)} mm</div>
                <div className="text-xs text-blue-700 mt-1">
                  Range: {fmt(result.rssMin, 3)} – {fmt(result.rssMax, 3)} mm
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-1">Modified RSS (min(WC, Cf·RSS))</div>
                <div className="text-2xl font-black text-slate-800">±{fmt(result.modRss, 4)} mm</div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>Nominal = Σ(sign_i · Nom_i) • T_wc = Σ|t_i| • T_rss = √(Σ t_i²) • T_mod = min(T_wc, Cf · T_rss)</span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Geometric_dimensioning_and_tolerancing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Geometric Dimensioning &amp; Tolerancing (ASME Y14.5 Overview, Wikipedia)
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
