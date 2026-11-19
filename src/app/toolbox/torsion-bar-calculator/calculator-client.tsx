'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

const DEFAULTS = {
  torque: '1000',
  outerDia: '50',
  innerDia: '0',
  length: '1000',
  shearMod: '79',
};

export default function TorsionBarCalculatorClient() {
  const [torque, setTorque] = useState(DEFAULTS.torque);
  const [outerDia, setOuterDia] = useState(DEFAULTS.outerDia);
  const [innerDia, setInnerDia] = useState(DEFAULTS.innerDia);
  const [length, setLength] = useState(DEFAULTS.length);
  const [shearMod, setShearMod] = useState(DEFAULTS.shearMod);

  const result = useMemo(() => {
    const T = parseFloat(torque);
    const Dmm = parseFloat(outerDia);
    const dmm = parseFloat(innerDia);
    const Lmm = parseFloat(length);
    const Ggpa = parseFloat(shearMod);

    if ([T, Dmm, dmm, Lmm, Ggpa].some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', Jmm4: NaN, tauMPa: NaN, thetaRad: NaN, thetaDeg: NaN, springRate: NaN };
    }
    if (Dmm <= 0 || Lmm <= 0 || Ggpa <= 0 || T < 0) {
      return { valid: false, error: 'D, L, and G must be > 0 and Torque >= 0', Jmm4: NaN, tauMPa: NaN, thetaRad: NaN, thetaDeg: NaN, springRate: NaN };
    }
    if (dmm < 0 || dmm >= Dmm) {
      return { valid: false, error: 'Inner diameter d must be >= 0 and strictly < outer diameter D', Jmm4: NaN, tauMPa: NaN, thetaRad: NaN, thetaDeg: NaN, springRate: NaN };
    }

    const Dm = Dmm / 1000;
    const dm = dmm / 1000;
    const Lm = Lmm / 1000;
    const Gpa = Ggpa * 1e9;

    const Jm4 = (Math.PI * (Math.pow(Dm, 4) - Math.pow(dm, 4))) / 32;
    const Jmm4 = (Math.PI * (Math.pow(Dmm, 4) - Math.pow(dmm, 4))) / 32;
    const tauMPa = (T * (Dm / 2)) / Jm4 / 1e6;
    const thetaRad = (T * Lm) / (Gpa * Jm4);
    const thetaDeg = (thetaRad * 180) / Math.PI;
    const springRate = thetaDeg > 0 ? T / thetaDeg : NaN;

    return { valid: true, error: '', Jmm4, tauMPa, thetaRad, thetaDeg, springRate };
  }, [torque, outerDia, innerDia, length, shearMod]);

  const fmt = (n: number, dec = 4) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setTorque(DEFAULTS.torque);
    setOuterDia(DEFAULTS.outerDia);
    setInnerDia(DEFAULTS.innerDia);
    setLength(DEFAULTS.length);
    setShearMod(DEFAULTS.shearMod);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
          </div>

          {[
            { label: 'Applied Torque T (N·m)', val: torque, set: setTorque, placeholder: '1000' },
            { label: 'Outer Diameter D (mm)', val: outerDia, set: setOuterDia, placeholder: '50' },
            { label: 'Inner Diameter d (mm, 0 = Solid)', val: innerDia, set: setInnerDia, placeholder: '0' },
            { label: 'Active Length L (mm)', val: length, set: setLength, placeholder: '1000' },
            { label: 'Shear Modulus G (GPa)', val: shearMod, set: setShearMod, placeholder: '79' },
          ].map((item) => (
            <div key={item.label}>
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-1.5">{item.label}</label>
              <input
                type="text"
                inputMode="decimal"
                value={item.val}
                onChange={(e) => item.set(e.target.value)}
                placeholder={item.placeholder}
                className="w-full h-11 px-4 rounded-2xl bg-slate-50 border border-slate-200 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:bg-white transition-all"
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
                <span>{result.valid ? 'CIRCULAR SHAFT VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">Max Shear Stress (τ_max)</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.tauMPa, 4)}
                  <span className="text-base text-blue-500 ml-1">MPa</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Angle of Twist (θ)</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.thetaDeg, 4)}
                  <span className="text-base text-green-500 ml-1">deg</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Twist Angle (Radians)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.thetaRad, 6)}
                  <span className="text-sm text-slate-500 ml-1">rad</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Polar Moment of Inertia (J)</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.Jmm4, 1)}
                  <span className="text-sm text-slate-500 ml-1">mm⁴</span>
                </div>
              </div>
              <div className="bg-orange-50 rounded-2xl p-5 border border-orange-100 sm:col-span-2">
                <div className="text-xs font-black text-orange-600 uppercase tracking-wider mb-1">Torsional Stiffness / Spring Rate (k)</div>
                <div className="text-2xl font-black text-orange-800">
                  {fmt(result.springRate, 3)}
                  <span className="text-sm text-orange-500 ml-1">N·m/deg</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>J = π·(D⁴ − d⁴) / 32 • τ_max = T·(D/2) / J • θ = T·L / (G·J)</span>
              </div>
              <div>
                <a
                  href="https://www.engineeringtoolbox.com/torsion-shafts-d_947.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: Torsion of Circular Shafts (Engineering ToolBox)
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
