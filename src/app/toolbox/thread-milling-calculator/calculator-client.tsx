'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';

type ThreadMode = 'internal' | 'external';

const DEFAULTS = {
  mode: 'internal' as ThreadMode,
  D: '16',
  P: '2',
  dc: '10',
  Vc: '100',
  z: '3',
  fz: '0.05',
};

export default function ThreadMillingCalculatorClient() {
  const [mode, setMode] = useState<ThreadMode>(DEFAULTS.mode);
  const [D, setD] = useState(DEFAULTS.D);
  const [P, setP] = useState(DEFAULTS.P);
  const [dc, setDc] = useState(DEFAULTS.dc);
  const [Vc, setVc] = useState(DEFAULTS.Vc);
  const [z, setZ] = useState(DEFAULTS.z);
  const [fz, setFz] = useState(DEFAULTS.fz);

  const result = useMemo(() => {
    const dNom = parseFloat(D);
    const pitch = parseFloat(P);
    const cutter = parseFloat(dc);
    const speed = parseFloat(Vc);
    const flutes = parseFloat(z);
    const chip = parseFloat(fz);

    const nums = [dNom, pitch, cutter, speed, flutes, chip];
    if (nums.some((n) => isNaN(n) || !isFinite(n))) {
      return { valid: false, error: 'Enter valid numeric parameters', rpm: NaN, fPeriphery: NaN, fCenter: NaN, helicalLen: NaN, passTime: NaN, vfPitch: NaN };
    }
    if (dNom <= 0 || pitch <= 0 || cutter <= 0 || speed <= 0 || flutes < 1 || chip <= 0) {
      return { valid: false, error: 'Diameter, pitch, speed, flutes (>= 1), and chip load must be > 0', rpm: NaN, fPeriphery: NaN, fCenter: NaN, helicalLen: NaN, passTime: NaN, vfPitch: NaN };
    }
    if (mode === 'internal' && cutter >= dNom) {
      return { valid: false, error: 'For internal thread milling, cutter diameter dc must be smaller than thread major diameter D', rpm: NaN, fPeriphery: NaN, fCenter: NaN, helicalLen: NaN, passTime: NaN, vfPitch: NaN };
    }

    const rpm = (1000 * speed) / (Math.PI * cutter);
    const fPeriphery = rpm * flutes * chip;
    const fCenter = mode === 'internal'
      ? (fPeriphery * (dNom - cutter)) / dNom
      : (fPeriphery * (dNom + cutter)) / dNom;
    const helicalLen = mode === 'internal'
      ? Math.PI * (dNom - cutter)
      : Math.PI * (dNom + cutter);
    const passTime = (helicalLen / fCenter) * 60;
    const vfPitch = fCenter / pitch;

    return { valid: true, error: '', rpm, fPeriphery, fCenter, helicalLen, passTime, vfPitch };
  }, [mode, D, P, dc, Vc, z, fz]);

  const fmt = (n: number, dec = 2) => (isNaN(n) || !isFinite(n) ? '—' : n.toFixed(dec));

  const reset = () => {
    setMode(DEFAULTS.mode);
    setD(DEFAULTS.D);
    setP(DEFAULTS.P);
    setDc(DEFAULTS.dc);
    setVc(DEFAULTS.Vc);
    setZ(DEFAULTS.z);
    setFz(DEFAULTS.fz);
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

          <div>
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">Thread Geometry</label>
            <div className="grid grid-cols-2 gap-2">
              {(['internal', 'external'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`py-2.5 rounded-xl text-sm font-black border transition-all cursor-pointer ${
                    mode === m ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {m === 'internal' ? 'Internal (Hole)' : 'External (Boss)'}
                </button>
              ))}
            </div>
          </div>

          {[
            { label: 'Nominal Thread Dia D (mm)', val: D, set: setD, placeholder: '16' },
            { label: 'Thread Pitch P (mm)', val: P, set: setP, placeholder: '2' },
            { label: 'Cutter Diameter dc (mm)', val: dc, set: setDc, placeholder: '10' },
            { label: 'Cutting Speed Vc (m/min)', val: Vc, set: setVc, placeholder: '100' },
            { label: 'Number of Flutes z', val: z, set: setZ, placeholder: '3' },
            { label: 'Chip Load fz (mm/tooth)', val: fz, set: setFz, placeholder: '0.05' },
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
                <span>{result.valid ? 'HELICAL PATH VALID' : result.error}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                <div className="text-xs font-black text-blue-600 uppercase tracking-wider mb-1">CNC Centerline Feed Rate</div>
                <div className="text-3xl font-black text-blue-800">
                  {fmt(result.fCenter, 2)}
                  <span className="text-base text-blue-500 ml-1">mm/min</span>
                </div>
              </div>
              <div className="bg-green-50 rounded-2xl p-5 border border-green-100">
                <div className="text-xs font-black text-green-600 uppercase tracking-wider mb-1">Cycle Time (1 Pitch Pass)</div>
                <div className="text-3xl font-black text-green-800">
                  {fmt(result.passTime, 3)}
                  <span className="text-base text-green-500 ml-1">s</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Spindle Speed</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.rpm, 1)}
                  <span className="text-sm text-slate-500 ml-1">RPM</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Periphery Feed Rate</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.fPeriphery, 2)}
                  <span className="text-sm text-slate-500 ml-1">mm/min</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Helical Path Length</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.helicalLen, 3)}
                  <span className="text-sm text-slate-500 ml-1">mm</span>
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                <div className="text-xs font-black text-slate-500 uppercase tracking-wider mb-1">Helical Revolutions / Min</div>
                <div className="text-2xl font-black text-slate-800">
                  {fmt(result.vfPitch, 2)}
                  <span className="text-sm text-slate-500 ml-1">rev/min</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-sm text-slate-600">
              <div className="flex items-start gap-2 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  RPM = 1000·Vc / (π·dc) • f_periphery = RPM·z·fz • f_center = f_periphery·(D ∓ dc)/D • t_pass = π·|D ∓ dc| / f_center × 60
                </span>
              </div>
              <div>
                <a
                  href="https://en.wikipedia.org/wiki/ISO_metric_screw_thread"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  Reference: ISO Metric Screw Thread Geometry (Wikipedia)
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
