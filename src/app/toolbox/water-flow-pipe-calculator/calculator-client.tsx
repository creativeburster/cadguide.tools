'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, AlertTriangle } from 'lucide-react';

const G = 9.80665;
const RHO_WATER = 1000; // kg/m³
const MU_WATER = 0.001; // Pa·s (20 °C nominal)

function solveColebrookFriction(re: number, relRoughness: number): number {
  if (re <= 0) return 0.02;
  if (re < 2300) return 64 / re;
  // Swamee-Jain initial estimate
  let f = 0.25 / Math.pow(Math.log10(relRoughness / 3.7 + 5.74 / Math.pow(re, 0.9)), 2);
  // Fixed-point Colebrook-White iteration
  for (let i = 0; i < 40; i++) {
    const invSqrtF = -2 * Math.log10(relRoughness / 3.7 + 2.51 / (re * Math.sqrt(f)));
    const nextF = 1 / (invSqrtF * invSqrtF);
    if (Math.abs(nextF - f) < 1e-10) {
      f = nextF;
      break;
    }
    f = nextF;
  }
  return f;
}

export default function WaterFlowPipeCalculatorClient() {
  const [mode, setMode] = useState<'headLoss' | 'flowFromHead'>('headLoss');
  // [0]=Flow Q (L/s) or Available Head H (m), [1]=Pipe ID D (mm), [2]=Length L (m), [3]=Roughness eps (mm), [4]=Minor Loss Sum K
  const [inputs, setInputs] = useState(['10', '100', '100', '0.045', '1.0']);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result = useMemo(() => {
    const primary = Number.parseFloat(inputs[0]);
    const Dmm = Number.parseFloat(inputs[1]);
    const L = Number.parseFloat(inputs[2]);
    const epsMm = Number.parseFloat(inputs[3]);
    const sumK = Number.parseFloat(inputs[4]);

    if (!Number.isFinite(primary) || !Number.isFinite(Dmm) || !Number.isFinite(L) || !Number.isFinite(epsMm) || !Number.isFinite(sumK)) {
      return { valid: false as const, error: 'Enter valid numeric pipe and hydraulic parameters.' };
    }
    if (primary <= 0 || Dmm <= 0 || L <= 0) {
      return { valid: false as const, error: 'Flow/Head, pipe diameter D, and pipe length L must be > 0.' };
    }
    if (epsMm < 0 || sumK < 0) {
      return { valid: false as const, error: 'Roughness and minor loss coefficient K must be >= 0.' };
    }

    const D = Dmm / 1000;
    const A = (Math.PI * D * D) / 4;
    const relRough = epsMm / Dmm;

    if (mode === 'headLoss') {
      const Qm3s = primary / 1000;
      const v = Qm3s / A;
      const Re = (RHO_WATER * v * D) / MU_WATER;
      const f = solveColebrookFriction(Re, relRough);
      const hTotal = (f * (L / D) + sumK) * ((v * v) / (2 * G));
      const dPkPa = (RHO_WATER * G * hTotal) / 1000;
      return { valid: true as const, Qls: primary, v, Re, f, hTotal, dPkPa };
    } else {
      const H = primary;
      // Iterative solution for v using Darcy-Weisbach + Colebrook-White
      let f = 0.02;
      let v = Math.sqrt((2 * G * H) / (f * (L / D) + sumK));
      let Re = (RHO_WATER * v * D) / MU_WATER;
      for (let i = 0; i < 40; i++) {
        f = solveColebrookFriction(Re, relRough);
        const nextV = Math.sqrt((2 * G * H) / (f * (L / D) + sumK));
        Re = (RHO_WATER * nextV * D) / MU_WATER;
        if (Math.abs(nextV - v) < 1e-8) {
          v = nextV;
          break;
        }
        v = nextV;
      }
      const Qls = v * A * 1000;
      const dPkPa = (RHO_WATER * G * H) / 1000;
      return { valid: true as const, Qls, v, Re, f, hTotal: H, dPkPa };
    }
  }, [inputs, mode]);

  const formatNum = (n: number, decimals = 4) => {
    if (!Number.isFinite(n)) return '—';
    return n.toFixed(decimals);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              data-testid="btn-mode-head"
              onClick={() => {
                setMode('headLoss');
                setInputs(['10', '100', '100', '0.045', '1.0']);
              }}
              className={`py-2.5 px-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                mode === 'headLoss'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Head Loss from Flow
            </button>
            <button
              type="button"
              data-testid="btn-mode-flow"
              onClick={() => {
                setMode('flowFromHead');
                setInputs(['5', '100', '100', '0.045', '1.0']);
              }}
              className={`py-2.5 px-2.5 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                mode === 'flowFromHead'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Flow from Head
            </button>
          </div>

          {[
            mode === 'headLoss' ? 'Flow Rate Q (L/s)' : 'Available Head H (m)',
            'Pipe Inside Diameter D (mm)',
            'Pipe Length L (m)',
            'Absolute Roughness ε (mm)',
            'Minor Loss Sum ΣK',
          ].map((lbl, idx) => (
            <div key={idx}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{lbl}</label>
              <input
                type="text"
                inputMode="decimal"
                data-testid={`input-pipe-${idx}`}
                value={inputs[idx]}
                onChange={(e) => updateInput(idx, e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-base font-bold focus:outline-none focus:ring-4 focus:ring-teal-600/10 focus:bg-white transition-all"
              />
            </div>
          ))}

          <button
            type="button"
            data-testid="btn-reset"
            onClick={() => {
              setMode('headLoss');
              setInputs(['10', '100', '100', '0.045', '1.0']);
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
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Darcy–Weisbach &amp; Colebrook–White Results</h2>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mode === 'flowFromHead' && (
                <div className="bg-teal-50 rounded-2xl p-6 border border-teal-100 sm:col-span-2">
                  <div className="text-xs font-black text-teal-600 uppercase tracking-wider mb-2">Solved Flow Rate (Q)</div>
                  <div className="text-3xl font-black text-teal-900">
                    <span data-testid="result-flow-rate">{result.valid ? formatNum(result.Qls, 3) : '—'}</span>
                    <span className="text-lg text-teal-600"> L/s</span>
                  </div>
                </div>
              )}

              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-2">Flow Velocity (v)</div>
                <div className="text-3xl font-black text-blue-800">
                  <span data-testid="result-velocity">{result.valid ? formatNum(result.v, 4) : '—'}</span>
                  <span className="text-lg text-blue-500"> m/s</span>
                </div>
              </div>

              <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
                <div className="text-xs font-black text-purple-600 uppercase tracking-wider mb-2">Darcy Friction Factor (f)</div>
                <div className="text-3xl font-black text-purple-800">
                  <span data-testid="result-friction-f">{result.valid ? formatNum(result.f, 6) : '—'}</span>
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-2">Total Head Loss (h_total)</div>
                <div className="text-3xl font-black text-green-800">
                  <span data-testid="result-head-loss">{result.valid ? formatNum(result.hTotal, 4) : '—'}</span>
                  <span className="text-lg text-green-600"> m</span>
                </div>
              </div>

              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-2">Total Pressure Drop (ΔP)</div>
                <div className="text-3xl font-black text-orange-800">
                  <span data-testid="result-pressure-drop">{result.valid ? formatNum(result.dPkPa, 4) : '—'}</span>
                  <span className="text-lg text-orange-500"> kPa</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-1 text-sm text-slate-600 font-medium">
              <div className="flex items-center gap-2 font-bold text-slate-700">
                <Info className="w-4 h-4 text-slate-500 shrink-0" />
                <span>h_total = (f·L/D + ΣK)·(v² / 2g) • 1/√f = −2·log₁₀(ε/(3.7D) + 2.51/(Re·√f))</span>
              </div>
              <p className="text-xs text-slate-500">
                Assumes incompressible water at nominal 20 °C (ρ = 1000 kg/m³, μ = 0.001 Pa·s, g = 9.80665 m/s²). Re = {result.valid ? Math.round(result.Re).toLocaleString() : '—'}.
              </p>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
