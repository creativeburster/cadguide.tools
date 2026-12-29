'use client';

import { useState, useMemo } from 'react';
import { Info, Check, AlertTriangle, Layers, Percent } from 'lucide-react';
import { RelatedTools } from '@/components/related-tools';

const STRENGTH_PRESETS = [
  { label: '124 MPa (Nominal E60-class fillet shear)', val: '124' },
  { label: '145 MPa (Nominal E70-class fillet shear)', val: '145' },
  { label: '160 MPa (Nominal structural mild steel)', val: '160' },
  { label: '200 MPa (Nominal low-alloy high-strength)', val: '200' },
];

export default function WeldStrengthClient() {
  const [legSizeInput, setLegSizeInput] = useState('8');
  const [lengthInput, setLengthInput] = useState('150');
  const [allowableStressInput, setAllowableStressInput] = useState('145');
  const [appliedLoadInput, setAppliedLoadInput] = useState('50');
  const [excludeCraters, setExcludeCraters] = useState(true);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const physics = useMemo(() => {
    const hf = Number.parseFloat(legSizeInput);
    const L = Number.parseFloat(lengthInput);
    const fw = Number.parseFloat(allowableStressInput);
    const P = Number.parseFloat(appliedLoadInput);

    if (!Number.isFinite(hf) || !Number.isFinite(L) || !Number.isFinite(fw) || !Number.isFinite(P)) {
      return { valid: false as const, error: 'Enter valid numeric values for leg size, length, allowable stress, and load.' };
    }
    if (hf <= 0 || L <= 0 || fw <= 0) {
      return { valid: false as const, error: 'Leg size hf, weld length L, and allowable shear stress fw must be > 0.' };
    }
    if (P < 0) {
      return { valid: false as const, error: 'Applied load P must be >= 0.' };
    }

    const effectiveLen = excludeCraters ? L - 2 * hf : L;
    if (effectiveLen <= 0) {
      return {
        valid: false as const,
        error: `Effective length L - 2×hf = ${effectiveLen.toFixed(2)} mm must be > 0 (increase weld length L or uncheck crater deduction).`,
      };
    }

    // Equal-leg 45° fillet weld theoretical throat a = hf / sqrt(2)
    const throat = hf * Math.SQRT1_2;
    const throatArea = throat * effectiveLen; // mm²
    const maxCapacityKn = (throatArea * fw) / 1000; // kN
    const currentStress = (P * 1000) / throatArea; // MPa (N/mm²)
    const stressRatio = (P / maxCapacityKn) * 100;

    return {
      valid: true as const,
      hf,
      L,
      fw,
      P,
      throat,
      effectiveLen,
      throatArea,
      maxCapacityKn,
      currentStress,
      stressRatio,
    };
  }, [legSizeInput, lengthInput, allowableStressInput, appliedLoadInput, excludeCraters]);

  const copyToClipboard = async () => {
    if (!physics.valid) return;
    const text = [
      '--- Equal-Leg Fillet Weld Throat Shear Report ---',
      `Leg Size (hf): ${physics.hf} mm`,
      `Theoretical Throat (a = hf / sqrt(2)): ${physics.throat.toFixed(3)} mm`,
      `Weld Length (L): ${physics.L} mm (Deduct 2*hf craters: ${excludeCraters ? 'Yes' : 'No'})`,
      `Effective Length (Le): ${physics.effectiveLen.toFixed(2)} mm`,
      `Allowable Throat Shear Stress (fw): ${physics.fw} MPa`,
      `Allowable Load Capacity (P_allow): ${physics.maxCapacityKn.toFixed(2)} kN`,
      `Applied Load (P): ${physics.P} kN`,
      `Throat Shear Stress: ${physics.currentStress.toFixed(2)} MPa (${physics.stressRatio.toFixed(1)}% utilization)`,
    ].join('\n');

    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopyStatus('failed');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('failed');
    }
  };

  const isSafetyDanger = physics.valid && physics.stressRatio >= 100;
  const isSafetyWarning = physics.valid && physics.stressRatio >= 85 && physics.stressRatio < 100;
  const visLeg = physics.valid ? Math.min(20, Math.max(3, physics.hf)) : 8;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-slate-900">
      <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border border-slate-800 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-400" />
            <span>Fillet Weld Geometry &amp; Load</span>
          </h2>
        </div>

        <div className="space-y-2">
          <label htmlFor="weld-fw" className="text-xs font-black text-slate-400 uppercase tracking-wider block">
            Allowable Throat Shear Stress fw (MPa)
          </label>
          <input
            id="weld-fw"
            data-testid="input-weld-fw"
            type="text"
            inputMode="decimal"
            value={allowableStressInput}
            onChange={(e) => setAllowableStressInput(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-mono text-white focus:outline-none focus:border-blue-500"
          />
          <div className="flex flex-wrap gap-1.5 pt-1">
            {STRENGTH_PRESETS.map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setAllowableStressInput(p.val)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-slate-300 cursor-pointer"
              >
                {p.val} MPa
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <label htmlFor="weld-hf" className="text-xs font-black text-slate-400 uppercase tracking-wider block">
            Equal Leg Size hf (mm)
          </label>
          <input
            id="weld-hf"
            data-testid="input-weld-hf"
            type="text"
            inputMode="decimal"
            value={legSizeInput}
            onChange={(e) => setLegSizeInput(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-mono text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <label htmlFor="weld-len" className="text-xs font-black text-slate-400 uppercase tracking-wider block">
            Total Weld Length L (mm)
          </label>
          <input
            id="weld-len"
            data-testid="input-weld-length"
            type="text"
            inputMode="decimal"
            value={lengthInput}
            onChange={(e) => setLengthInput(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-mono text-white focus:outline-none focus:border-blue-500"
          />
          <label className="flex items-center gap-2.5 pt-1 text-sm font-bold text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              data-testid="checkbox-craters"
              checked={excludeCraters}
              onChange={(e) => setExcludeCraters(e.target.checked)}
              className="rounded w-4 h-4 accent-blue-500 cursor-pointer"
            />
            <span>Deduct start/stop craters (Le = L − 2×hf)</span>
          </label>
        </div>

        <div className="space-y-2 border-t border-slate-800/80 pt-4">
          <label htmlFor="weld-load" className="text-xs font-black text-slate-400 uppercase tracking-wider block">
            Applied Load P (kN)
          </label>
          <input
            id="weld-load"
            data-testid="input-weld-load"
            type="text"
            inputMode="decimal"
            value={appliedLoadInput}
            onChange={(e) => setAppliedLoadInput(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-mono text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          type="button"
          data-testid="btn-reset"
          onClick={() => {
            setLegSizeInput('8');
            setLengthInput('150');
            setAllowableStressInput('145');
            setAppliedLoadInput('50');
            setExcludeCraters(true);
          }}
          className="w-full py-2.5 rounded-xl text-sm font-black bg-slate-800 text-slate-200 hover:bg-slate-700 transition-all cursor-pointer"
        >
          Reset Defaults
        </button>
      </div>

      <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <h3 className="text-md font-black text-slate-900 flex items-center gap-2">
              <Percent className="w-5 h-5 text-blue-500" />
              <span>Fillet Weld Throat Shear Capacity</span>
            </h3>
            <button
              type="button"
              disabled={!physics.valid}
              onClick={copyToClipboard}
              className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-blue-600 hover:text-white transition-all text-xs font-black flex items-center gap-1.5 border border-slate-200 cursor-pointer disabled:opacity-40"
            >
              {copyStatus === 'copied' ? <Check className="w-3.5 h-3.5" /> : null}
              <span>{copyStatus === 'copied' ? 'Copied' : 'Copy Report'}</span>
            </button>
          </div>

          {!physics.valid && (
            <div
              data-testid="validation-error"
              className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-2.5 text-sm font-bold text-amber-900"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{physics.error}</span>
            </div>
          )}

          {copyStatus === 'failed' && (
            <div className="text-xs font-bold text-amber-700">
              Clipboard write unavailable in this browser context.
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Allowable Load (P_allow)</span>
              <div className="text-2xl font-black font-mono text-blue-600">
                <span data-testid="result-allowable-load">{physics.valid ? physics.maxCapacityKn.toFixed(2) : '—'}</span>{' '}
                <span className="text-base text-slate-500 font-sans">kN</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Effective Throat (a)</span>
              <div className="text-2xl font-black font-mono text-slate-800">
                <span data-testid="result-throat">{physics.valid ? physics.throat.toFixed(3) : '—'}</span>{' '}
                <span className="text-base text-slate-500 font-sans">mm</span>
              </div>
            </div>

            <div className="space-y-1 col-span-2 md:col-span-1">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Stress Utilization</span>
              <div
                className={`text-2xl font-black font-mono ${
                  isSafetyDanger ? 'text-red-500' : isSafetyWarning ? 'text-amber-500' : 'text-emerald-600'
                }`}
              >
                <span data-testid="result-utilization">{physics.valid ? physics.stressRatio.toFixed(1) : '—'}</span>{' '}
                <span className="text-base text-slate-500 font-sans">%</span>
              </div>
            </div>
          </div>

          {isSafetyDanger && (
            <div className="flex gap-3 bg-red-50 border border-red-200 p-4 rounded-2xl text-red-800 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <div>
                <strong className="font-black">Weld capacity exceeded: </strong>
                Applied load ({physics.P} kN) exceeds allowable throat capacity ({physics.maxCapacityKn.toFixed(2)} kN). Increase leg size hf or effective weld length.
              </div>
            </div>
          )}

          {isSafetyWarning && !isSafetyDanger && (
            <div className="flex gap-3 bg-amber-50 border border-amber-200 p-4 rounded-2xl text-amber-800 text-sm">
              <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <strong className="font-black">High utilization ({physics.stressRatio.toFixed(1)}%): </strong>
                Verify base-metal shear capacity and governing structural welding code resistance factors.
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-xl flex-grow flex flex-col justify-between">
          <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
            45° Equal-Leg Fillet Weld Throat Cross-Section
          </div>
          <div className="relative w-full h-[180px] bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center">
            <svg width="100%" height="100%" viewBox="0 0 400 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="50" y="20" width="30" height="160" fill="#334155" stroke="#475569" strokeWidth="1.5" />
              <rect x="80" y="120" width="270" height="30" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
              <path
                d={`M 80 ${120 - visLeg * 4} L 80 120 L ${80 + visLeg * 4} 120 Z`}
                fill="#64748b"
                stroke="#94a3b8"
                strokeWidth="1.5"
              />
              <line
                x1="80"
                y1="120"
                x2={80 + (visLeg * 4) / 2}
                y2={120 - (visLeg * 4) / 2}
                stroke={isSafetyDanger ? '#ef4444' : '#10b981'}
                strokeWidth="2.5"
                strokeDasharray="2.5 1.5"
              />
              <text x={85 + (visLeg * 4) / 2} y={118 - (visLeg * 4) / 2} fill={isSafetyDanger ? '#f87171' : '#10b981'} fontSize="10" fontWeight="bold">
                a = {physics.valid ? `${physics.throat.toFixed(2)} mm` : '—'}
              </text>
            </svg>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mt-3">
            Formula: a = hf / √2, Le = L − 2·hf (when craters deducted), P_allow = a · Le · fw / 1000 (kN). Enter the allowable design shear stress fw from your governing welding specification.
          </p>
        </div>
      </div>

      <div className="lg:col-span-12 mt-4">
        <RelatedTools />
      </div>
    </div>
  );
}
