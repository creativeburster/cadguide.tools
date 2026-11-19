'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Settings, Zap, Info, CheckCircle2, AlertTriangle, Download, RotateCcw, ArrowLeftRight, ExternalLink } from 'lucide-react';

type TempUnit = 'C' | 'F' | 'K' | 'R';

const DEFAULT_VALUE = '100';

export default function TemperatureUnitConverterClient() {
  const [valStr, setValStr] = useState<string>(DEFAULT_VALUE);
  const [fromUnit, setFromUnit] = useState<TempUnit>('C');
  const [toUnit, setToUnit] = useState<TempUnit>('F');

  const result = useMemo(() => {
    const trimmed = valStr.trim();
    if (!trimmed) {
      return { valid: false, errorMsg: 'Enter a temperature value.' };
    }
    const val = Number(trimmed);
    if (!Number.isFinite(val)) {
      return { valid: false, errorMsg: 'Temperature must be a valid finite number.' };
    }
    let celsius: number;
    if (fromUnit === 'C') celsius = val;
    else if (fromUnit === 'F') celsius = ((val - 32) * 5) / 9;
    else if (fromUnit === 'K') celsius = val - 273.15;
    else celsius = ((val - 491.67) * 5) / 9;

    const kelvin = celsius + 273.15;
    if (kelvin < -1e-9) {
      return { valid: false, errorMsg: 'Temperature cannot be below absolute zero (0 K / -273.15 °C).' };
    }

    const fahrenheit = (celsius * 9) / 5 + 32;
    const rankine = (kelvin * 9) / 5;

    const map: Record<TempUnit, number> = {
      C: celsius,
      F: fahrenheit,
      K: kelvin < 0 ? 0 : kelvin,
      R: rankine < 0 ? 0 : rankine,
    };

    return { valid: true, converted: map[toUnit], all: map };
  }, [valStr, fromUnit, toUnit]);

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleExportCsv = () => {
    if (!result.valid || !result.all) return;
    const rows = [
      ['Scale', 'Value', 'Unit'],
      ['Celsius', result.all.C.toFixed(4), 'C'],
      ['Fahrenheit', result.all.F.toFixed(4), 'F'],
      ['Kelvin', result.all.K.toFixed(4), 'K'],
      ['Rankine', result.all.R.toFixed(4), 'R'],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'temperature-conversion.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
              <Settings className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">Inputs</h2>
          </div>

          <div>
            <label htmlFor="temp-val" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">Value</label>
            <input
              id="temp-val"
              data-testid="temp-val"
              type="text"
              inputMode="decimal"
              value={valStr}
              onChange={(e) => setValStr(e.target.value)}
              className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-bold focus:outline-none focus:ring-4 focus:ring-purple-600/5 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="temp-from" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">From Scale</label>
              <select
                id="temp-from"
                data-testid="temp-from"
                value={fromUnit}
                onChange={(e) => setFromUnit(e.target.value as TempUnit)}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-base font-bold"
              >
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
                <option value="K">Kelvin (K)</option>
                <option value="R">Rankine (°R)</option>
              </select>
            </div>

            <button
              type="button"
              data-testid="temp-swap-btn"
              onClick={handleSwap}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-wider transition cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Swap From / To
            </button>

            <div>
              <label htmlFor="temp-to" className="text-sm font-black text-slate-500 uppercase tracking-wider block mb-2">To Scale</label>
              <select
                id="temp-to"
                data-testid="temp-to"
                value={toUnit}
                onChange={(e) => setToUnit(e.target.value as TempUnit)}
                className="w-full h-12 px-4 rounded-2xl bg-slate-50 border border-slate-100 text-base font-bold"
              >
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
                <option value="K">Kelvin (K)</option>
                <option value="R">Rankine (°R)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              data-testid="temp-reset-btn"
              onClick={() => {
                setValStr(DEFAULT_VALUE);
                setFromUnit('C');
                setToUnit('F');
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-black bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              type="button"
              data-testid="temp-export-csv-btn"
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
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
                  <Zap className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">Converted Temperature</h2>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black tracking-wide uppercase border ${
                result.valid
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {result.valid ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                <span>{result.valid ? 'ABOVE ABSOLUTE ZERO' : result.errorMsg}</span>
              </div>
            </div>

            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 mb-6">
              <div className="text-xs font-black text-blue-500 uppercase tracking-wider mb-1">Primary Output ({toUnit})</div>
              <div data-testid="temp-primary" className="text-4xl font-black text-blue-800">
                {result.valid ? `${result.converted!.toFixed(2)} ${toUnit === 'K' ? 'K' : `°${toUnit}`}` : '—'}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(['C', 'F', 'K', 'R'] as const).map((u) => (
                <div key={u} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">{u}</div>
                  <div data-testid={`temp-out-${u}`} className="text-xl font-black text-slate-900">
                    {result.valid ? result.all![u].toFixed(2) : '—'}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 font-mono">
                <Info className="w-4 h-4 text-slate-400 shrink-0" />
                °F = °C·9/5 + 32 • K = °C + 273.15 • °R = K·9/5 (Absolute zero: 0 K / -273.15 °C / -459.67 °F)
              </div>
              <a
                href="https://www.engineeringtoolbox.com/temperature-d_291.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                Temperature Scales Reference (Engineering ToolBox) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <RelatedTools />
        </div>
      </div>
    </div>
  );
}
