'use client';

import { useState, useMemo } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { HelpCircle, Layers, Copy, Check, FileText, ExternalLink, AlertTriangle } from 'lucide-react';

interface ScalePreset {
  label: string;
  ratio: number;
}

const METRIC_PRESETS: ScalePreset[] = [
  { label: '1:1 (Full Size)', ratio: 1 },
  { label: '1:2 (Half Size)', ratio: 2 },
  { label: '1:5', ratio: 5 },
  { label: '1:10', ratio: 10 },
  { label: '1:20', ratio: 20 },
  { label: '1:50 (Standard Detail)', ratio: 50 },
  { label: '1:100 (Standard Layout)', ratio: 100 },
  { label: '1:200', ratio: 200 },
  { label: '1:500 (Site Layout)', ratio: 500 },
  { label: '1:1000 (Civil Map)', ratio: 1000 },
];

const IMPERIAL_PRESETS: ScalePreset[] = [
  { label: '1:1 (Full Size)', ratio: 1 },
  { label: '3" = 1\'-0" (1:4)', ratio: 4 },
  { label: '1-1/2" = 1\'-0" (1:8)', ratio: 8 },
  { label: '1" = 1\'-0" (1:12)', ratio: 12 },
  { label: '3/4" = 1\'-0" (1:16)', ratio: 16 },
  { label: '1/2" = 1\'-0" (1:24)', ratio: 24 },
  { label: '3/8" = 1\'-0" (1:32)', ratio: 32 },
  { label: '1/4" = 1\'-0" (1:48)', ratio: 48 },
  { label: '1/8" = 1\'-0" (1:96)', ratio: 96 },
  { label: '3/32" = 1\'-0" (1:128)', ratio: 128 },
  { label: '1/16" = 1\'-0" (1:192)', ratio: 192 },
];

const AUTODESK_ZOOM_DOC_URL =
  'https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Core/files/GUID-66E7DB72-B2A7-4166-9970-9E19CC06F739.htm';

export default function ViewportScaleCalculatorClient() {
  const [modelUnit, setModelUnit] = useState<'mm' | 'cm' | 'm' | 'in' | 'ft'>('m');
  const [paperUnit, setPaperUnit] = useState<'mm' | 'in'>('mm');
  const [scaleSystem, setScaleSystem] = useState<'metric' | 'imperial'>('metric');
  const [presetRatio, setPresetRatio] = useState<number>(100);
  const [customRatioInput, setCustomRatioInput] = useState<string>('100');
  const [useCustomRatio, setUseCustomRatio] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const parsedCustomRatio = useMemo(() => {
    const v = Number.parseFloat(customRatioInput);
    return Number.isFinite(v) && v > 0 ? v : null;
  }, [customRatioInput]);

  const activeRatio = useCustomRatio ? parsedCustomRatio : presetRatio;

  const unitConversionFactor = useMemo(() => {
    let modelToMm = 1;
    if (modelUnit === 'cm') modelToMm = 10;
    if (modelUnit === 'm') modelToMm = 1000;
    if (modelUnit === 'in') modelToMm = 25.4;
    if (modelUnit === 'ft') modelToMm = 304.8;
    const paperToMm = paperUnit === 'in' ? 25.4 : 1;
    return modelToMm / paperToMm;
  }, [modelUnit, paperUnit]);

  const results = useMemo(() => {
    if (activeRatio === null || !Number.isFinite(activeRatio) || activeRatio <= 0) {
      return null;
    }

    const ratio = activeRatio;
    const xpValue = unitConversionFactor / ratio;

    let xpCommandString = '';
    if (Math.abs(xpValue - Math.round(xpValue)) < 1e-9) {
      xpCommandString = `${Math.round(xpValue)}XP`;
    } else if (modelUnit === 'm' && paperUnit === 'mm') {
      xpCommandString = `1000/${ratio}XP`;
    } else if (modelUnit === 'cm' && paperUnit === 'mm') {
      xpCommandString = `10/${ratio}XP`;
    } else if (modelUnit === 'mm' && paperUnit === 'mm') {
      xpCommandString = `1/${ratio}XP`;
    } else if (modelUnit === 'ft' && paperUnit === 'in') {
      xpCommandString = `12/${ratio}XP`;
    } else if (modelUnit === 'in' && paperUnit === 'in') {
      xpCommandString = `1/${ratio}XP`;
    } else {
      xpCommandString = `${xpValue.toFixed(4)}XP`;
    }

    const paperRepresentation = ratio / unitConversionFactor;

    return {
      ratio,
      xpValue,
      xpCommandString,
      paperRepresentation,
    };
  }, [activeRatio, unitConversionFactor, modelUnit, paperUnit]);

  const handleCopyCommand = async () => {
    if (!results) return;
    const cmd = `Z\nS\n${results.xpCommandString}\n`;
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setCopyStatus('failed');
      return;
    }
    try {
      await navigator.clipboard.writeText(cmd);
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('failed');
    }
  };

  const svgPreview = useMemo(() => {
    if (!results) return null;

    const pageWidth = 360;
    const pageHeight = 240;
    const vpWidth = 240;
    const vpHeight = 160;
    const vpX = (pageWidth - vpWidth) / 2;
    const vpY = (pageHeight - vpHeight) / 2;
    const vpcX = vpX + vpWidth / 2;
    const vpcY = vpY + vpHeight / 2;

    const baseModelSize = 12;
    const rawVisualSize = baseModelSize * results.xpValue * 8;
    const visualSize = Math.max(2, Math.min(300, rawVisualSize));

    const x0 = vpcX - visualSize / 2;
    const y0 = vpcY + visualSize / 3;
    const w = visualSize;
    const h = visualSize / 2;

    const rx1 = x0;
    const ry1 = y0;
    const rx2 = vpcX;
    const ry2 = vpcY - visualSize / 3;
    const rx3 = x0 + w;
    const ry3 = y0;

    const dx = vpcX - w / 8;
    const dy = y0 + h - h / 2;
    const dw = w / 4;
    const dh = h / 2;

    return {
      pageWidth,
      pageHeight,
      vpWidth,
      vpHeight,
      vpX,
      vpY,
      vpcX,
      vpcY,
      housePath: `M ${x0} ${y0} L ${x0} ${y0 + h} L ${x0 + w} ${y0 + h} L ${x0 + w} ${y0} Z`,
      roofPath: `M ${rx1} ${ry1} L ${rx2} ${ry2} L ${rx3} ${ry3} Z`,
      doorPath: `M ${dx} ${dy} L ${dx} ${dy + dh} L ${dx + dw} ${dy + dh} L ${dx + dw} ${dy} Z`,
      visualSize,
      isOverflow: rawVisualSize > vpWidth || rawVisualSize > vpHeight,
    };
  }, [results]);

  const downloadReport = () => {
    if (!results) return;
    const csvContent = [
      ['CAD Viewport Scale Factor Report', ''],
      ['Model Space Unit', modelUnit],
      ['Paper Space Unit', paperUnit],
      ['Print Scale (1:X)', String(results.ratio)],
      ['Computed XP Zoom Factor', results.xpValue.toFixed(6)],
      ['AutoCAD ZOOM Command Input', results.xpCommandString],
      ['Scale Equivalent', `1 ${paperUnit} on paper = ${results.paperRepresentation.toFixed(4)} ${modelUnit} in model`],
      ['Reference', AUTODESK_ZOOM_DOC_URL],
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cad-viewport-scale-factor-report-1to${results.ratio}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-12">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-8">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900">Scale Configuration</h2>
            <p className="text-base text-slate-500 font-semibold">
              Select drafting units and target printing scale to compute the exact ZOOM XP scale factor.
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-base font-black text-slate-500 uppercase tracking-wider block">
                Model Space Unit (Drafting unit)
              </label>
              <div className="flex flex-wrap gap-2">
                {(['mm', 'cm', 'm', 'in', 'ft'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setModelUnit(unit)}
                    className={`py-2 px-3 rounded-xl text-base font-black border transition-all cursor-pointer ${
                      modelUnit === unit
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                        : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {unit === 'mm' && 'Millimeters (mm)'}
                    {unit === 'cm' && 'Centimeters (cm)'}
                    {unit === 'm' && 'Meters (m)'}
                    {unit === 'in' && 'Inches (in)'}
                    {unit === 'ft' && 'Feet (ft)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-base font-black text-slate-500 uppercase tracking-wider block">
                Layout Sheet Unit (Paper unit)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaperUnit('mm')}
                  className={`py-2 px-3 rounded-xl text-base font-black border transition-all cursor-pointer ${
                    paperUnit === 'mm'
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                      : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Metric Layout (mm)
                </button>
                <button
                  type="button"
                  onClick={() => setPaperUnit('in')}
                  className={`py-2 px-3 rounded-xl text-base font-black border transition-all cursor-pointer ${
                    paperUnit === 'in'
                      ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                      : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Imperial Layout (in)
                </button>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-base font-black text-slate-500 uppercase tracking-wider">
                  Target Print Scale (1:X)
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setScaleSystem('metric');
                      setUseCustomRatio(false);
                      setPresetRatio(100);
                    }}
                    className={`px-2.5 py-1 rounded text-sm font-black border transition-all cursor-pointer ${
                      scaleSystem === 'metric' && !useCustomRatio ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-500'
                    }`}
                  >
                    Metric Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScaleSystem('imperial');
                      setUseCustomRatio(false);
                      setPresetRatio(96);
                    }}
                    className={`px-2.5 py-1 rounded text-sm font-black border transition-all cursor-pointer ${
                      scaleSystem === 'imperial' && !useCustomRatio ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-500'
                    }`}
                  >
                    Imperial Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseCustomRatio(true)}
                    className={`px-2.5 py-1 rounded text-sm font-black border transition-all cursor-pointer ${
                      useCustomRatio ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-500'
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              {useCustomRatio ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-slate-500">1 :</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Custom print scale denominator"
                      data-testid="input-custom-scale"
                      value={customRatioInput}
                      onChange={(e) => setCustomRatioInput(e.target.value)}
                      placeholder="100"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 font-bold focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:bg-white text-lg"
                    />
                  </div>
                  {parsedCustomRatio === null && (
                    <p className="text-xs font-bold text-amber-700 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Scale denominator must be &gt; 0.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="text-sm font-bold text-slate-500">Select Scale Preset</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(scaleSystem === 'metric' ? METRIC_PRESETS : IMPERIAL_PRESETS).map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setPresetRatio(p.ratio)}
                        className={`py-2 px-3 rounded-xl text-base font-black border text-left transition-all cursor-pointer ${
                          presetRatio === p.ratio
                            ? 'bg-blue-50 border-blue-200 text-blue-700 font-extrabold shadow-sm'
                            : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {svgPreview && results ? (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center relative overflow-hidden">
              <div className="w-full flex items-center justify-between border-b border-slate-50 pb-4 mb-4">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600" /> Print Sheet Layout Mockup (Paper viewport preview)
                </h3>
                {svgPreview.isOverflow && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-sm font-black bg-rose-50 text-rose-600 border border-rose-100">
                    Viewport Overflow
                  </span>
                )}
              </div>

              <div className="w-full flex items-center justify-center bg-slate-900/2 rounded-2xl border border-slate-50 p-2 relative min-h-[280px]">
                <svg
                  viewBox={`0 0 ${svgPreview.pageWidth} ${svgPreview.pageHeight}`}
                  className="w-full max-w-[360px] h-auto drop-shadow-sm font-sans"
                >
                  <rect width="100%" height="100%" fill="#f8fafc" rx="12" />
                  <rect
                    x="20"
                    y="20"
                    width={svgPreview.pageWidth - 40}
                    height={svgPreview.pageHeight - 40}
                    fill="white"
                    stroke="#cbd5e1"
                    strokeWidth="1.5"
                    rx="4"
                  />
                  <text x="30" y="32" fill="#94a3b8" className="text-[8px] font-black uppercase tracking-wider">
                    Printable Sheet Boundary ({paperUnit === 'mm' ? 'Metric Sheet' : 'Imperial Sheet'})
                  </text>
                  <rect
                    x={svgPreview.vpX}
                    y={svgPreview.vpY}
                    width={svgPreview.vpWidth}
                    height={svgPreview.vpHeight}
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2"
                  />
                  <text x={svgPreview.vpX + 6} y={svgPreview.vpY + 12} fill="#2563eb" className="text-[8px] font-black uppercase tracking-wider">
                    Viewport Window
                  </text>
                  <g clipPath="url(#viewport-clip)">
                    <defs>
                      <clipPath id="viewport-clip">
                        <rect x={svgPreview.vpX} y={svgPreview.vpY} width={svgPreview.vpWidth} height={svgPreview.vpHeight} />
                      </clipPath>
                    </defs>
                    <path d={svgPreview.housePath} fill="none" stroke="#475569" strokeWidth="1.5" />
                    <path d={svgPreview.roofPath} fill="none" stroke="#475569" strokeWidth="1.5" />
                    <path d={svgPreview.doorPath} fill="none" stroke="#475569" strokeWidth="1" />
                    <circle
                      cx={svgPreview.vpcX}
                      cy={svgPreview.vpcY - svgPreview.visualSize / 15}
                      r={svgPreview.visualSize / 8}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeDasharray="2,2"
                    />
                  </g>
                  {svgPreview.visualSize > 10 && (
                    <>
                      <line
                        x1={svgPreview.vpcX - svgPreview.visualSize / 2}
                        y1={svgPreview.vpcY + svgPreview.visualSize / 3 + svgPreview.visualSize / 2 + 10}
                        x2={svgPreview.vpcX + svgPreview.visualSize / 2}
                        y2={svgPreview.vpcY + svgPreview.visualSize / 3 + svgPreview.visualSize / 2 + 10}
                        stroke="#ef4444"
                        strokeWidth="0.8"
                      />
                      <circle cx={svgPreview.vpcX - svgPreview.visualSize / 2} cy={svgPreview.vpcY + svgPreview.visualSize / 3 + svgPreview.visualSize / 2 + 10} r="1.5" fill="#ef4444" />
                      <circle cx={svgPreview.vpcX + svgPreview.visualSize / 2} cy={svgPreview.vpcY + svgPreview.visualSize / 3 + svgPreview.visualSize / 2 + 10} r="1.5" fill="#ef4444" />
                      <text
                        x={svgPreview.vpcX}
                        y={svgPreview.vpcY + svgPreview.visualSize / 3 + svgPreview.visualSize / 2 + 20}
                        fill="#ef4444"
                        textAnchor="middle"
                        className="text-[8px] font-black font-mono"
                      >
                        Print size: {(12 * results.xpValue).toFixed(1)} {paperUnit}
                      </text>
                    </>
                  )}
                </svg>
              </div>
            </div>
          ) : null}

          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-black uppercase tracking-widest text-slate-400">Viewport Scale Factor</h3>
              <button
                type="button"
                disabled={!results}
                onClick={downloadReport}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-base font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all disabled:opacity-40 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" /> CSV Report
              </button>
            </div>

            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                  AutoCAD ZOOM Scale Factor (nXP)
                </div>
                <div data-testid="result-xp-command" className="text-3xl font-black tracking-tight text-blue-400 font-mono">
                  {results ? results.xpCommandString : '—'}
                </div>
                {copyStatus === 'failed' && (
                  <p className="text-xs font-bold text-amber-300 pt-1">
                    Clipboard write unavailable — copy the value above manually.
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={!results}
                onClick={handleCopyCommand}
                className="flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-blue-600 hover:bg-blue-500 font-black text-base uppercase tracking-wider text-white shadow-lg shadow-blue-600/10 active:scale-95 transition-all shrink-0 disabled:opacity-40 cursor-pointer"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-4 h-4" /> Copied Command!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copy Zoom macro
                  </>
                )}
              </button>
            </div>

            <div className="bg-slate-800/40 p-5 rounded-2xl border border-slate-800/40 space-y-4">
              <h4 className="text-base font-black text-slate-400 uppercase tracking-wider border-b border-slate-800/50 pb-2">
                Equivalent Ratios
              </h4>
              <div className="grid md:grid-cols-2 gap-4 text-base font-semibold leading-relaxed">
                <div className="space-y-1 bg-slate-800/30 p-4 rounded-xl border border-slate-800/30 text-center">
                  <span className="text-slate-400 block text-[10px] uppercase">Paper space representation</span>
                  <span data-testid="result-paper-rep" className="text-xl font-black text-white">
                    {results ? `1 ${paperUnit} = ${results.paperRepresentation.toFixed(4)} ${modelUnit}` : '—'}
                  </span>
                </div>
                <div className="space-y-1 bg-slate-800/30 p-4 rounded-xl border border-slate-800/30 text-center">
                  <span className="text-slate-400 block text-[10px] uppercase">Plotting scale factor</span>
                  <span className="text-xl font-black text-white">
                    {results ? `1 : ${results.ratio}` : '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" /> Viewport Scaling Reference
          </h3>
          <a
            href={AUTODESK_ZOOM_DOC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            <span>Autodesk AutoCAD 2026 ZOOM (Command) Official Docs</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid md:grid-cols-2 gap-8 text-lg">
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wide">1. Setting Viewport Scale via ZOOM</h4>
            <div className="space-y-3 text-base text-slate-600 font-semibold leading-relaxed">
              <p>
                <strong>Step 1</strong>: Double-click inside the layout viewport to activate model space.
              </p>
              <p>
                <strong>Step 2</strong>: Run <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">ZOOM</code> (alias <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">Z</code>) and select <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">Scale</code> (<code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">S</code>).
              </p>
              <p>
                <strong>Step 3</strong>: Enter the scale factor followed by <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">xp</code> (e.g. <code className="bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-blue-600 font-mono text-sm">{results?.xpCommandString || '10XP'}</code>) to scale relative to paper space units.
              </p>
              <p>
                <strong>Step 4</strong>: Double-click outside the viewport and lock viewport display in Properties.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 uppercase tracking-wide">2. Formula &amp; Unit Conversion</h4>
            <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-3 text-base font-semibold text-slate-600 leading-relaxed font-mono">
              <div>XP = (Model_Unit_in_Paper_Units) / Print_Scale_Denominator</div>
              <div className="text-blue-700 font-bold text-xs">
                Example (m to mm at 1:100): XP = (1000 mm / 1 m) / 100 = 10XP
              </div>
              <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-700">
                Command macro: _zoom _scale {results?.xpCommandString || '10XP'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <RelatedTools />
    </div>
  );
}
