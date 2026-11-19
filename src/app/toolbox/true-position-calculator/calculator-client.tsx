'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Info, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';

type FeatureKind = 'internal' | 'external';
type ModifierKind = 'MMC' | 'LMC';

export default function TruePositionClient() {
  const [featureKind, setFeatureKind] = useState<FeatureKind>('internal');
  const [toleranceDia, setToleranceDia] = useState('0.5');
  const [xOffset, setXOffset] = useState('0.15');
  const [yOffset, setYOffset] = useState('0.1');
  const [useBonus, setUseBonus] = useState(false);
  const [modifier, setModifier] = useState<ModifierKind>('MMC');
  const [limitSize, setLimitSize] = useState('10.0');
  const [actualSize, setActualSize] = useState('10.2');

  const result = useMemo(() => {
    const tol = parseFloat(toleranceDia);
    const dx = parseFloat(xOffset);
    const dy = parseFloat(yOffset);
    const lim = parseFloat(limitSize);
    const act = parseFloat(actualSize);

    if ([tol, dx, dy].some((n) => isNaN(n) || !isFinite(n)) || tol <= 0) {
      return { valid: false, error: 'Enter positive position tolerance and numeric X/Y offsets', tp: NaN, bonus: 0, totalTolerance: NaN, isPass: false, sizeViolation: false, utilization: NaN };
    }

    const tp = 2 * Math.sqrt(dx * dx + dy * dy);
    let bonus = 0;
    let sizeViolation = false;

    if (useBonus) {
      if (isNaN(lim) || !isFinite(lim) || isNaN(act) || !isFinite(act) || lim <= 0 || act <= 0) {
        return { valid: false, error: 'Enter positive feature limit size and actual size', tp, bonus: 0, totalTolerance: NaN, isPass: false, sizeViolation: false, utilization: NaN };
      }
      if (featureKind === 'internal') {
        if (modifier === 'MMC') {
          if (act < lim) sizeViolation = true;
          bonus = Math.max(0, act - lim);
        } else {
          if (act > lim) sizeViolation = true;
          bonus = Math.max(0, lim - act);
        }
      } else {
        if (modifier === 'MMC') {
          if (act > lim) sizeViolation = true;
          bonus = Math.max(0, lim - act);
        } else {
          if (act < lim) sizeViolation = true;
          bonus = Math.max(0, act - lim);
        }
      }
    }

    const totalTolerance = tol + bonus;
    const isPass = !sizeViolation && tp <= totalTolerance;
    const utilization = (tp / totalTolerance) * 100;

    return { valid: true, error: '', tp, bonus, totalTolerance, isPass, sizeViolation, utilization, tol };
  }, [featureKind, toleranceDia, xOffset, yOffset, useBonus, modifier, limitSize, actualSize]);

  const fmt = (n: number, dec = 4) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Parameters</h2>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Feature Geometry</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFeatureKind('internal')}
                className={`py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  featureKind === 'internal' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                Internal (Hole)
              </button>
              <button
                type="button"
                onClick={() => setFeatureKind('external')}
                className={`py-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  featureKind === 'external' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                External (Pin)
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Position Tolerance Ø (mm)</label>
            <input
              type="text"
              inputMode="decimal"
              value={toleranceDia}
              onChange={(e) => setToleranceDia(e.target.value)}
              placeholder="0.5"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">X Deviation Δx (mm)</label>
            <input
              type="text"
              inputMode="decimal"
              value={xOffset}
              onChange={(e) => setXOffset(e.target.value)}
              placeholder="0.15"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Y Deviation Δy (mm)</label>
            <input
              type="text"
              inputMode="decimal"
              value={yOffset}
              onChange={(e) => setYOffset(e.target.value)}
              placeholder="0.1"
              className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useBonus}
                onChange={(e) => setUseBonus(e.target.checked)}
                className="w-5 h-5 rounded accent-indigo-600"
              />
              <span className="text-xs font-black text-slate-600 uppercase tracking-wider">Apply Bonus Tolerance</span>
            </label>
          </div>

          {useBonus && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Material Condition</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['MMC', 'LMC'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModifier(m)}
                      className={`px-3 py-2 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                        modifier === m ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{modifier} Limit Size (mm)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={limitSize}
                  onChange={(e) => setLimitSize(e.target.value)}
                  placeholder="10.0"
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
                />
              </div>
              <div>
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">Actual Feature Size (mm)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={actualSize}
                  onChange={(e) => setActualSize(e.target.value)}
                  placeholder="10.2"
                  className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800"
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${result.isPass ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {result.isPass ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Results</h2>
            </div>

            <div className={`rounded-2xl p-6 border mb-4 ${result.valid && result.isPass ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'}`}>
              <div className={`text-xs font-black uppercase tracking-wider mb-1 ${result.valid && result.isPass ? 'text-green-600' : 'text-red-600'}`}>
                True Position Deviation
              </div>
              <div className={`text-4xl font-black ${result.valid && result.isPass ? 'text-green-800' : 'text-red-800'}`}>
                {fmt(result.tp, 4)}
                <span className="text-xl ml-1">mm Ø</span>
              </div>
              <div className={`text-sm font-medium mt-1 ${result.valid && result.isPass ? 'text-green-700' : 'text-red-700'}`}>
                {!result.valid
                  ? result.error
                  : result.sizeViolation
                    ? `FAIL — Feature size violates ${modifier} material limit`
                    : result.isPass
                      ? 'PASS — Within position tolerance zone'
                      : 'FAIL — Exceeds position tolerance zone'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="text-xs font-black text-slate-400 uppercase mb-1">Specified Tol.</div>
                <div className="text-lg font-black text-slate-700">Ø{result.valid ? fmt(result.tol || 0, 3) : '—'} mm</div>
              </div>
              {useBonus && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <div className="text-xs font-black text-slate-400 uppercase mb-1">Bonus Tol. ({modifier})</div>
                  <div className="text-lg font-black text-slate-700">+{fmt(result.bonus, 3)} mm</div>
                </div>
              )}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="text-xs font-black text-slate-400 uppercase mb-1">Total Allowance</div>
                <div className="text-lg font-black text-slate-700">Ø{fmt(result.totalTolerance, 3)} mm</div>
              </div>
            </div>

            <div className="mt-4 bg-slate-50 rounded-xl p-4 border border-slate-100">
              <div className="text-xs font-black text-slate-400 uppercase mb-1">Tolerance Utilization</div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${!result.valid || result.utilization > 100 ? 'bg-red-500' : result.utilization > 80 ? 'bg-orange-500' : 'bg-green-500'}`}
                    style={{ width: `${result.valid ? Math.min(100, result.utilization) : 0}%` }}
                  />
                </div>
                <span className="text-lg font-black text-slate-700">{result.valid ? `${result.utilization.toFixed(1)}%` : '—'}</span>
              </div>
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  True Position = 2·√(Δx² + Δy²) • Hole: Bonus_MMC = max(0, Actual − MMC) • Pin: Bonus_MMC = max(0, MMC − Actual)
                </span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/Geometric_dimensioning_and_tolerancing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: ASME Y14.5 Dimensioning &amp; Tolerancing (Wikipedia)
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
