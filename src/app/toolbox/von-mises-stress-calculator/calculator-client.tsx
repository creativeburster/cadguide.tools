'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

export default function VonMisesStressCalculatorClient() {
  const [mode, setMode] = useState<'principal' | 'plane'>('principal');
  const [principalInputs, setPrincipalInputs] = useState(['100', '50', '0', '250']);
  const [planeInputs, setPlaneInputs] = useState(['100', '50', '30', '250']);

  const activeInputs = mode === 'principal' ? principalInputs : planeInputs;

  const updateInput = (idx: number, val: string) => {
    if (mode === 'principal') {
      const next = [...principalInputs];
      next[idx] = val;
      setPrincipalInputs(next);
    } else {
      const next = [...planeInputs];
      next[idx] = val;
      setPlaneInputs(next);
    }
  };

  const result = useMemo(() => {
    const a = Number.parseFloat(activeInputs[0]);
    const b = Number.parseFloat(activeInputs[1]);
    const c = Number.parseFloat(activeInputs[2]);
    const sy = Number.parseFloat(activeInputs[3]);

    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || !Number.isFinite(sy)) {
      return { valid: false as const, error: 'Enter valid numeric stress and yield strength values.' };
    }
    if (sy <= 0) {
      return { valid: false as const, error: 'Material yield strength Sy must be > 0.' };
    }

    let svm: number;
    if (mode === 'principal') {
      svm = Math.sqrt(0.5 * ((a - b) * (a - b) + (b - c) * (b - c) + (c - a) * (c - a)));
    } else {
      // Plane stress: sqrt(sx^2 - sx*sy + sy^2 + 3*txy^2)
      svm = Math.sqrt(Math.max(0, a * a - a * b + b * b + 3 * c * c));
    }

    const zeroDeviatoric = svm < 1e-12;
    const sf = zeroDeviatoric ? null : sy / svm;
    const utilization = zeroDeviatoric ? 0 : (svm / sy) * 100;

    return { valid: true as const, svm, sf, utilization, zeroDeviatoric };
  }, [activeInputs, mode]);

  const formatNum = (n: number, decimals = 3) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  const labels =
    mode === 'principal'
      ? ['Principal Stress σ₁ (MPa)', 'Principal Stress σ₂ (MPa)', 'Principal Stress σ₃ (MPa)', 'Yield Strength Sy (MPa)']
      : ['Normal Stress σₓ (MPa)', 'Normal Stress σᵧ (MPa)', 'Shear Stress τₓᵧ (MPa)', 'Yield Strength Sy (MPa)'];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="btn-mode-principal"
              onClick={() => setMode('principal')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                mode === 'principal'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Principal Stresses
            </button>
            <button
              type="button"
              data-testid="btn-mode-plane"
              onClick={() => setMode('plane')}
              className={`py-2.5 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                mode === 'plane'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Plane Stress (2D)
            </button>
          </div>

          {labels.map((lbl, idx) => (
            <div key={`${mode}-${idx}`}>
              <label className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">{lbl}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-vm-${idx}`}
                value={activeInputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setPrincipalInputs(['100', '50', '0', '250']);
              setPlaneInputs(['100', '50', '30', '250']);
              setMode('principal');
            }}
            className="w-full py-3 rounded-xl text-base font-black bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                <Zap className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Distortion-Energy Yield Results</h2>
            </div>

            {!result.valid && (
              <div
                data-testid="validation-error"
                className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-2.5 text-sm font-bold text-amber-900"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{result.error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">
                  Von Mises Equivalent Stress
                </div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-von-mises">{result.valid ? formatNum(result.svm, 3) : '—'}</span>
                  <span className="text-lg text-blue-500"> MPa</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">
                  Safety Factor (Sy / σ_vm)
                </div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-safety-factor">
                    {!result.valid ? '—' : result.sf === null ? 'No Yield (σ_vm = 0)' : formatNum(result.sf, 3)}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                <div className="text-xs font-black text-slate-600 uppercase tracking-wider mb-2">
                  Yield Utilization
                </div>
                <div className="text-3xl font-black text-slate-800">
                  <span data-testid="result-utilization">{result.valid ? formatNum(result.utilization, 1) : '—'}</span>
                  <span className="text-lg text-slate-500"> %</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  {mode === 'principal'
                    ? 'σ_vm = √(0.5 × [(σ₁ − σ₂)² + (σ₂ − σ₃)² + (σ₃ − σ₁)²])'
                    : 'σ_vm = √(σₓ² − σₓσᵧ + σᵧ² + 3τₓᵧ²)'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Maximum distortion energy (Hencky–von Mises) criterion for isotropic ductile materials under static loading. Pure hydrostatic stress (σ₁ = σ₂ = σ₃) yields zero deviatoric stress.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
