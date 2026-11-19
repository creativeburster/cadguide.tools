'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle } from 'lucide-react';

const DEFAULTS = {
  area: '20',
  width: '60',
  length: '60',
  grout: '0',
  waste: '10',
};

export default function TileQuantityCalculatorClient() {
  const [area, setArea] = useState(DEFAULTS.area);
  const [width, setWidth] = useState(DEFAULTS.width);
  const [length, setLength] = useState(DEFAULTS.length);
  const [grout, setGrout] = useState(DEFAULTS.grout);
  const [waste, setWaste] = useState(DEFAULTS.waste);

  const result = useMemo(() => {
    const a = parseFloat(area);
    const w = parseFloat(width);
    const l = parseFloat(length);
    const g = parseFloat(grout);
    const wf = parseFloat(waste);

    if ([a, w, l, g, wf].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', tiles: NaN, exactCount: NaN, tileArea: NaN, effArea: NaN, totalCov: NaN };
    }
    if (a <= 0 || w <= 0 || l <= 0 || g < 0 || wf < 0) {
      return { valid: false, error: 'Area and tile dimensions must be > 0; grout and waste >= 0', tiles: NaN, exactCount: NaN, tileArea: NaN, effArea: NaN, totalCov: NaN };
    }

    const wM = w / 100;
    const lM = l / 100;
    const gM = g / 1000;
    const tileArea = wM * lM;
    const effArea = (wM + gM) * (lM + gM);
    const exactCount = (a * (1 + wf / 100)) / effArea;
    const tiles = Math.ceil(exactCount);
    const totalCov = tiles * effArea;

    return { valid: true, error: '', tiles, exactCount, tileArea, effArea, totalCov };
  }, [area, width, length, grout, waste]);

  const fmt = (n: number, dec = 3) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setArea(DEFAULTS.area);
    setWidth(DEFAULTS.width);
    setLength(DEFAULTS.length);
    setGrout(DEFAULTS.grout);
    setWaste(DEFAULTS.waste);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Surface Area (m²)', val: area, set: setArea, placeholder: '20' },
            { label: 'Tile Width (cm)', val: width, set: setWidth, placeholder: '60' },
            { label: 'Tile Length (cm)', val: length, set: setLength, placeholder: '60' },
            { label: 'Grout Joint Width (mm)', val: grout, set: setGrout, placeholder: '0' },
            { label: 'Waste Factor (%)', val: waste, set: setWaste, placeholder: '10' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-amber-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={reset}
            className="w-full py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Calculated Outputs</h2>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black uppercase border ${
                  result.valid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                <span>{result.valid ? 'GEOMETRY VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Tiles Needed (Rounded Up)</div>
                <div className="text-3xl font-black text-blue-800">
                  {isNaN(result.tiles) ? '—' : result.tiles}
                  <span className="text-base text-blue-500 ml-1">tiles</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Exact Tile Count</div>
                <div className="text-3xl font-black text-green-800">{fmt(result.exactCount, 3)}</div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Effective Module Area (incl. Grout)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.effArea, 4)}
                  <span className="text-sm text-slate-500 ml-1">m²</span>
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Total Module Coverage</div>
                <div className="text-2xl font-black text-orange-800">
                  {fmt(result.totalCov, 3)}
                  <span className="text-sm text-orange-500 ml-1">m²</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-start gap-2 text-sm text-slate-600 font-mono">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>A_eff = (W/100 + g/1000)·(L/100 + g/1000) • N = ceil(Area·(1 + waste/100) / A_eff)</span>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
