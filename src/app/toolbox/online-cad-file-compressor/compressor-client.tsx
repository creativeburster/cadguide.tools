'use client';

import React, { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  compressCadFile,
  formatByteSize,
  generateSampleAsciiDxf,
  generateSampleAsciiStl,
  generateSampleIfc,
  inspectCadFile,
  type CompressionOptions,
  type CompressionResult,
  type FileInspection,
  type OutputMode,
} from '@/lib/cad-compression-engine';

const DEFAULT_OPTIONS: CompressionOptions = {
  outputMode: 'stl-binary',
  decimalPrecision: 4,
  quantizeStl: false,
  stripDxfThumbnail: true,
  stripObjNormals: false,
  stripObjUvs: false,
};

const FORMAT_CAPABILITY_MATRIX = [
  {
    format: 'STL (.stl)',
    mode: 'Real Browser Rewrite + ZIP',
    capability: 'ASCII STL → Binary STL (84 + 50×N bytes), optional vertex quantization & degenerate face removal, or .stl.zip',
    typicalSaving: '70% – 85%',
    badge: 'Native Rewrite',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    format: 'IFC (.ifc)',
    mode: 'Real Browser Rewrite + IFCZIP',
    capability: 'String-safe ISO 10303-21 minifier (.ifc) or official buildingSMART .ifczip container opened natively by Revit, Navisworks & Solibri',
    typicalSaving: '75% – 90%',
    badge: 'Official IFCZIP',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    format: 'STEP / IGES (.stp, .step, .igs)',
    mode: 'Real Browser Rewrite + STPZ',
    capability: 'ISO 10303-21 comment/whitespace cleanup (.stp) or lossless .stpz (GZIP) / 80-column safe .igs.zip',
    typicalSaving: '75% – 85%',
    badge: 'Lossless STPZ',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    format: 'DXF (.dxf)',
    mode: 'Real Browser Rewrite + ZIP',
    capability: 'Strips THUMBNAILIMAGE preview bitmap, 999 comments, whitespace, and trailing float zeros (.dxf or .dxf.zip)',
    typicalSaving: '30% – 90%',
    badge: 'Native Rewrite',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    format: 'OBJ / SVG (.obj, .svg)',
    mode: 'Real Browser Rewrite + ZIP/SVGZ',
    capability: 'Coordinate decimal trimming, comment/metadata removal, optional normal/UV strip, native .obj/.svg or .obj.zip/.svgz',
    typicalSaving: '30% – 85%',
    badge: 'Native Rewrite',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    format: 'DWG / RVT / SLDPRT (Proprietary)',
    mode: 'Lossless ZIP + Native Script',
    capability: 'Zero-risk lossless .zip transfer archive + custom AutoCAD/BricsCAD/GstarCAD -PURGE / AUDIT .scr script (never mutates raw proprietary binary)',
    typicalSaving: '40% – 85% (via .scr)',
    badge: 'Safe Hybrid',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
];

export default function OnlineCadCompressorClient() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [inspection, setInspection] = useState<FileInspection | null>(null);
  const [options, setOptions] = useState<CompressionOptions>(DEFAULT_OPTIONS);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const runCompression = useCallback(
    async (
      fileName: string,
      bytes: Uint8Array,
      insp: FileInspection,
      opts: CompressionOptions
    ) => {
      setIsProcessing(true);
      setErrorMsg(null);
      try {
        const res = await compressCadFile(fileName, bytes, insp, opts);
        setResult(res);
      } catch (err) {
        setResult(null);
        setErrorMsg(err instanceof Error ? err.message : 'Failed to compress this file.');
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const loadFileBytes = useCallback(
    async (fileName: string, bytes: Uint8Array) => {
      const insp = inspectCadFile(fileName, bytes);
      const nextOpts: CompressionOptions = {
        ...DEFAULT_OPTIONS,
        outputMode: insp.defaultMode,
      };
      setRawBytes(bytes);
      setInspection(insp);
      setOptions(nextOpts);
      await runCompression(fileName, bytes, insp, nextOpts);
    },
    [runCompression]
  );

  const handleFileInput = async (file: File | null | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    try {
      const buf = await file.arrayBuffer();
      await loadFileBytes(file.name, new Uint8Array(buf));
    } catch {
      setErrorMsg('Could not read the selected file in your browser.');
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    await handleFileInput(file);
  };

  const handleOptionChange = async (patch: Partial<CompressionOptions>) => {
    const next = { ...options, ...patch };
    setOptions(next);
    if (rawBytes && inspection) {
      await runCompression(inspection.fileName, rawBytes, inspection, next);
    }
  };

  const handleDownloadOutput = () => {
    if (!result) return;
    const copy = new Uint8Array(result.outputBytes.byteLength);
    copy.set(result.outputBytes);
    const blob = new Blob([copy.buffer], { type: result.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.outputFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadScript = () => {
    if (!result?.cleanupScript) return;
    const blob = new Blob([result.cleanupScript.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.cleanupScript.fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyScript = async () => {
    if (!result?.cleanupScript) return;
    try {
      await navigator.clipboard.writeText(result.cleanupScript.content);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      setCopiedScript(false);
    }
  };

  const handleLoadSample = async (kind: 'stl' | 'dxf' | 'ifc') => {
    const sample =
      kind === 'stl'
        ? generateSampleAsciiStl(240)
        : kind === 'dxf'
        ? generateSampleAsciiDxf()
        : generateSampleIfc();
    await loadFileBytes(sample.fileName, sample.bytes);
  };

  const handleReset = () => {
    setRawBytes(null);
    setInspection(null);
    setResult(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const showPrecisionSlider =
    inspection &&
    (inspection.family === 'dxf' ||
      inspection.family === 'obj' ||
      inspection.family === 'svg' ||
      (inspection.family === 'stl' && options.quantizeStl));

  return (
    <div className="space-y-10">
      {/* Privacy & Local Processing Trust Strip */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <Lock className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
          <div className="text-xs sm:text-sm text-emerald-950 font-medium leading-relaxed">
            <span className="font-black">100% Local Browser Compression:</span> Your CAD files are processed exclusively inside your browser memory using deterministic encoders and native Web Streams—nothing is ever uploaded to any external server.
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-white border border-emerald-200 px-3 py-1 rounded-full shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          Zero Server Upload
        </span>
      </div>

      {/* Main Interactive Compression Workbench */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-all ${
            dragActive
              ? 'border-blue-500 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            data-testid="compressor-file-input"
            type="file"
            accept=".stl,.ifc,.stp,.step,.igs,.iges,.dxf,.obj,.svg,.dwg,.rvt,.rfa,.nwd,.sldprt,.sldasm,.catpart,.ipt,.3dm"
            onChange={(e) => handleFileInput(e.target.files?.[0])}
            className="hidden"
          />

          <div className="max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
              <FileArchive className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Drop a CAD or BIM File to Compress Locally
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                Native in-browser compression for <span className="font-bold text-slate-800">STL, IFC, STEP, IGES, DXF, OBJ, SVG</span> — plus zero-risk ZIP archival &amp; AutoCAD <code className="text-xs font-mono bg-slate-200/70 px-1.5 py-0.5 rounded">-PURGE</code> scripts for <span className="font-bold text-slate-800">DWG / RVT</span>.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                data-testid="btn-select-file"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Select CAD File</span>
              </button>
              {inspection && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 text-sm font-bold transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Instant Real Sample Triggers */}
            <div className="pt-3 border-t border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>No file handy? Test real compression with a sample:</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  data-testid="btn-sample-stl"
                  onClick={() => handleLoadSample('stl')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  ASCII STL Flange (240 faces)
                </button>
                <button
                  type="button"
                  data-testid="btn-sample-dxf"
                  onClick={() => handleLoadSample('dxf')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  Bloated ASCII DXF (w/ Thumbnail)
                </button>
                <button
                  type="button"
                  data-testid="btn-sample-ifc"
                  onClick={() => handleLoadSample('ifc')}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                >
                  IFC4 Structural Frame
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Box */}
        {errorMsg && (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-sm text-red-800 font-semibold">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Active File Controls + Real Compression Results */}
        {inspection && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Detected Format & Real Options */}
            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="space-y-1 min-w-0">
                  <div className="text-[11px] font-black uppercase tracking-wider text-blue-600">
                    Detected Format
                  </div>
                  <div data-testid="detected-format-label" className="text-base font-black text-slate-900 break-all">
                    {inspection.detectedLabel}
                  </div>
                  <div className="text-xs text-slate-500 font-mono truncate">
                    {inspection.fileName} ({formatByteSize(inspection.sizeBytes)})
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-black border shrink-0 ${
                    inspection.canRewriteNatively
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {inspection.canRewriteNatively ? 'Native Browser Compression' : 'Proprietary Binary Guard'}
                </span>
              </div>

              <p
                data-testid="inspection-summary"
                className={`text-xs leading-relaxed font-medium rounded-xl p-3.5 border ${
                  inspection.canRewriteNatively
                    ? 'bg-white border-slate-200 text-slate-700'
                    : 'bg-amber-50/70 border-amber-200 text-amber-950'
                }`}
              >
                {inspection.summary}
              </p>

              {/* Output Mode Selector */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-700 uppercase tracking-wider">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" />
                  <span>Compression Output Mode</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {inspection.availableModes.map((m) => {
                    const active = options.outputMode === m.mode;
                    return (
                      <button
                        key={m.mode}
                        type="button"
                        data-testid={`mode-${m.mode}`}
                        onClick={() => handleOptionChange({ outputMode: m.mode as OutputMode })}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-black">{m.label}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              active ? 'bg-blue-500/30 text-blue-200' : 'bg-blue-50 text-blue-700'
                            }`}
                          >
                            {m.badge}
                          </span>
                        </div>
                        <p className={`text-[11px] mt-1.5 leading-snug ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                          {m.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Format-Specific Controls */}
              {inspection.family === 'stl' && (
                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-xl p-3">
                  <input
                    type="checkbox"
                    data-testid="opt-stl-quantize"
                    checked={options.quantizeStl}
                    onChange={(e) => handleOptionChange({ quantizeStl: e.target.checked })}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>Snap vertex coordinates to tolerance grid &amp; cull degenerate zero-area triangles</span>
                </label>
              )}

              {inspection.family === 'dxf' && !inspection.isBinary && (
                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-xl p-3">
                  <input
                    type="checkbox"
                    data-testid="opt-dxf-thumbnail"
                    checked={options.stripDxfThumbnail}
                    onChange={(e) => handleOptionChange({ stripDxfThumbnail: e.target.checked })}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>Strip embedded THUMBNAILIMAGE bitmap preview section (preserves 100% of entities)</span>
                </label>
              )}

              {inspection.family === 'obj' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-xl p-3">
                    <input
                      type="checkbox"
                      checked={options.stripObjNormals}
                      onChange={(e) => handleOptionChange({ stripObjNormals: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span>Strip vertex normals (vn)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-white border border-slate-200 rounded-xl p-3">
                    <input
                      type="checkbox"
                      checked={options.stripObjUvs}
                      onChange={(e) => handleOptionChange({ stripObjUvs: e.target.checked })}
                      className="w-4 h-4 accent-blue-600"
                    />
                    <span>Strip texture UVs (vt)</span>
                  </label>
                </div>
              )}

              {showPrecisionSlider && (
                <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Coordinate Decimal Precision</span>
                    <span className="font-mono text-blue-700">{options.decimalPrecision} decimals</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={6}
                    step={1}
                    value={options.decimalPrecision}
                    onChange={(e) => handleOptionChange({ decimalPrecision: Number(e.target.value) })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                    <span>2 (Aggressive)</span>
                    <span>4 (Engineering Default)</span>
                    <span>6 (High Precision)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Real Compression Metrics & Download */}
            <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 space-y-5 shadow-md">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-widest text-blue-300">
                  Real Compression Output
                </span>
                {result && (
                  <span className="text-[11px] font-mono text-slate-400">
                    {result.durationMs} ms local
                  </span>
                )}
              </div>

              {isProcessing ? (
                <div className="py-10 text-center text-sm text-slate-300 font-bold">
                  Compressing locally in browser...
                </div>
              ) : result ? (
                <>
                  <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold">Original Size</div>
                      <div
                        data-testid="result-original-bytes"
                        data-bytes={result.originalBytes}
                        className="text-lg font-black text-slate-200 mt-0.5"
                      >
                        {formatByteSize(result.originalBytes)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold">Compressed Size</div>
                      <div
                        data-testid="result-compressed-bytes"
                        data-bytes={result.compressedBytes}
                        className="text-lg font-black text-emerald-400 mt-0.5"
                      >
                        {formatByteSize(result.compressedBytes)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-slate-400 font-semibold">Space Reduced</div>
                      <div data-testid="result-saved-percent" className="text-3xl font-black text-emerald-400 mt-0.5">
                        {result.savedPercent >= 0
                          ? `-${result.savedPercent.toFixed(1)}%`
                          : `+${Math.abs(result.savedPercent).toFixed(1)}%`}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400 font-semibold">Output File</div>
                      <div data-testid="result-output-filename" className="text-xs font-mono font-bold text-blue-200 mt-1 break-all">
                        {result.outputFileName}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 bg-slate-800/70 rounded-xl p-3.5 text-xs">
                    <div className="font-bold text-slate-200 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{result.methodSummary}</span>
                    </div>
                    {result.metrics.map((m, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px] text-slate-300 pt-1 border-t border-slate-700/60">
                        <span>{m.label}</span>
                        <span className="font-mono font-bold text-white">{m.value}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    data-testid="btn-download-compressed"
                    onClick={handleDownloadOutput}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black shadow-sm transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {result.outputFileName}</span>
                  </button>

                  {result.cleanupScript && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                          <FileCode2 className="w-4 h-4" />
                          <span>Native AutoCAD Purge Script ({result.cleanupScript.fileName})</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyScript}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
                        >
                          {copiedScript ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedScript ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <pre data-testid="dwg-purge-script" className="text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                        {result.cleanupScript.content}
                      </pre>
                      <button
                        type="button"
                        data-testid="btn-download-script"
                        onClick={handleDownloadScript}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download {result.cleanupScript.fileName}</span>
                      </button>
                    </div>
                  )}

                  {result.notes.length > 0 && (
                    <ul className="space-y-1 text-[11px] text-slate-400 leading-relaxed">
                      {result.notes.map((n, i) => (
                        <li key={i}>• {n}</li>
                      ))}
                    </ul>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </section>

      {/* Transparent Format Capability Matrix */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-900">
              Supported CAD &amp; BIM Formats — What Happens Inside Your Browser
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Full technical transparency: open ASCII/mesh formats are rewritten or packed natively in-browser; closed proprietary binaries are never mutated blindly.
            </p>
          </div>
          <Link
            href="/convert/compress-cad-file"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 shrink-0"
          >
            <span>Open Offline Size Budget &amp; Command Guide →</span>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-black uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4">Engine Mode</th>
                <th className="py-3 px-4">Actual Compression Action</th>
                <th className="py-3 px-4">Typical Reduction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {FORMAT_CAPABILITY_MATRIX.map((row) => (
                <tr key={row.format}>
                  <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">{row.format}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${row.badgeClass}`}>
                      {row.badge}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 leading-relaxed">{row.capability}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-700 whitespace-nowrap">{row.typicalSaving}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Related Internal Engineering Utilities */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/toolbox/drawing-lag-performance-cleaner"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 space-y-1.5 transition-colors"
        >
          <div className="text-xs font-black text-blue-600 uppercase tracking-wider">DWG Cleanup Script</div>
          <div className="text-sm font-black text-slate-900">Drawing Lag &amp; DWG Performance Cleaner</div>
          <p className="text-xs text-slate-600">Inspect ASCII DXF tables and build custom AutoCAD PURGE/AUDIT/OVERKILL checklists.</p>
        </Link>
        <Link
          href="/toolbox/stl-mesh-checker"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 space-y-1.5 transition-colors"
        >
          <div className="text-xs font-black text-blue-600 uppercase tracking-wider">3D Mesh QA</div>
          <div className="text-sm font-black text-slate-900">STL Mesh Inspector &amp; Manifold Checker</div>
          <p className="text-xs text-slate-600">Verify triangle count, bounding box, and surface volume before or after STL compression.</p>
        </Link>
        <Link
          href="/toolbox/online-ifc-viewer-validator"
          className="bg-white border border-slate-200 hover:border-blue-400 rounded-2xl p-5 space-y-1.5 transition-colors"
        >
          <div className="text-xs font-black text-blue-600 uppercase tracking-wider">OpenBIM QA</div>
          <div className="text-sm font-black text-slate-900">IFC Schema Inspector &amp; Validator</div>
          <p className="text-xs text-slate-600">Audit IFC2x3/IFC4 spatial hierarchy and entity counts locally before packaging .ifczip.</p>
        </Link>
      </section>
    </div>
  );
}
