'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface SsdResult {
  valid: boolean;
  errorMsg?: string;
  vMs?: number;
  dReact?: number;
  dBrake?: number;
  totalSsd?: number;
  effDecel?: number;
}

const DEFAULT_INPUTS = ['80', '2.5', '3.4', '0'];

export default function CalculatorClient() {
  const [inputs, setInputs] = useState<string[]>(DEFAULT_INPUTS);

  const updateInput = (idx: number, val: string) => {
    const next = [...inputs];
    next[idx] = val;
    setInputs(next);
  };

  const result: SsdResult = useMemo(() => {
    const vStr = inputs[0].trim();
    const tStr = inputs[1].trim();
    const aStr = inputs[2].trim();
    const gStr = inputs[3].trim();
    if (!vStr || !tStr || !aStr || !gStr) {
      return { valid: false, errorMsg: 'Enter all required parameters.' };
    }
    const v = Number(vStr);
    const t = Number(tStr);
    const a = Number(aStr);
    const g = Number(gStr);
    if (!Number.isFinite(v) || !Number.isFinite(t) || !Number.isFinite(a) || !Number.isFinite(g)) {
      return { valid: false, errorMsg: 'Inputs must be valid finite numbers.' };
    }
    if (v <= 0 || t < 0 || a <= 0) {
      return { valid: false, errorMsg: 'Speed V and deceleration a must be > 0; reaction time t >= 0.' };
    }
    const effDecel = a + 9.80665 * (g / 100);
    if (effDecel <= 0) {
      return { valid: false, errorMsg: 'Effective deceleration (a + g*G/100) must stay > 0.' };
    }
    const vMs = v / 3.6;
    const dReact = vMs * t;
    const dBrake = (vMs * vMs) / (2 * effDecel);
    const totalSsd = dReact + dBrake;
    return { valid: true, vMs, dReact, dBrake, totalSsd, effDecel };
  }, [inputs]);

  const handleExportCsv = () => {
    if (!result.valid || result.totalSsd === undefined) return;
    const rows = [
      ['Parameter', 'Value', 'Unit'],
      ['Design Speed V', inputs[0], 'km/h'],
      ['Speed (m/s)', result.vMs!.toFixed(4), 'm/s'],
      ['Reaction Time t', inputs[1], 's'],
      ['Deceleration Rate a', inputs[2], 'm/s2'],
      ['Longitudinal Grade G', inputs[3], '%'],
      ['Effective Deceleration', result.effDecel!.toFixed(4), 'm/s2'],
      ['Reaction Distance', result.dReact!.toFixed(4), 'm'],
      ['Braking Distance', result.dBrake!.toFixed(4), 'm'],
      ['Total Stopping Sight Distance (SSD)', result.totalSsd.toFixed(4), 'm'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stopping-sight-distance.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const fields = [
    { idx: 0, id: 'ssd-speed', label: 'Vehicle Design Speed V (km/h)' },
    { idx: 1, id: 'ssd-reaction', label: 'Perception-Reaction Time t (s)' },
    { idx: 2, id: 'ssd-decel', label: 'Deceleration Rate a (m/s²)' },
    { idx: 3, id: 'ssd-grade', label: 'Longitudinal Grade G (%)' },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs &amp; Parameters</h2>
              <p className="text-xs text-slate-500 font-medium">Positive grade = uphill (+%)</p>
            </div>
          </div>

          <div className="space-y-4">
            {fields.map((f) => (
              <div key={f.idx}>
                <label htmlFor={f.id} className="text-xs font-black text-slate-500 uppercase tracking-wider block mb-2">
                  {f.label}
                </label>
                <input
                  id={f.id}
                  data-testid={f.id}
                  type="text"
                  inputMode="decimal"
                  value={inputs[f.idx]}
                  onChange={(e) => updateInput(f.idx, e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-base font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="ssd-reset-btn"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="ssd-export-csv-btn"
              onClick={handleExportCsv}
              disabled={!result.valid}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Calculated Outputs</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'KINEMATIC SOLUTION VALID' : result.errorMsg}</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 rounded-2xl p-6 border border-blue-100">
              <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-2">
                Total Stopping Sight Distance (SSD)
              </div>
              <div className="flex items-baseline gap-2">
                <span data-testid="ssd-total" className="text-4xl sm:text-5xl font-black text-blue-900 tracking-tight">
                  {result.valid ? result.totalSsd!.toFixed(2) : '—'}
                </span>
                <span className="text-lg font-bold text-blue-600">m</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Reaction Distance</div>
                <div data-testid="ssd-react" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.dReact!.toFixed(2)} m` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Braking Distance</div>
                <div data-testid="ssd-brake" className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.dBrake!.toFixed(2)} m` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Speed (m/s)</div>
                <div className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.vMs!.toFixed(2)} m/s` : '—'}
                </div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Effective Decel</div>
                <div className="text-xl font-black text-slate-900">
                  {result.valid ? `${result.effDecel!.toFixed(2)} m/s²` : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-600">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 tracking-tight">Governing Kinematics Formula</h3>
                <p className="text-xs text-slate-500 font-medium">SI velocity v = V / 3.6, g = 9.80665 m/s²</p>
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <p className="text-xs sm:text-sm text-slate-700 font-mono font-medium leading-relaxed break-words">
                SSD = v·t + v² / [2·(a + g·G/100)]
              </p>
              <a
                href="https://en.wikipedia.org/wiki/Stopping_sight_distance"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Stopping Sight Distance Reference (2.5 s &amp; 3.4 m/s² assumption context) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
