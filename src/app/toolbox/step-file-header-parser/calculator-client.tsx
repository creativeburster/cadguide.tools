'use client';

import { useState, useCallback } from 'react';
import { RelatedTools } from '@/components/related-tools';
import { Upload, FileBox, AlertTriangle, Loader, Info, Download, RotateCcw, ExternalLink } from 'lucide-react';

interface STEPHeader {
  fileName: string;
  fileSize: number;
  description: string;
  implementationLevel: string;
  name: string;
  timeStamp: string;
  author: string[];
  organization: string[];
  preprocessorVersion: string;
  originatingSystem: string;
  authorization: string;
  schema: string[];
  schemaPretty: string;
  entityCount: number;
  detectedUnit: string;
}

const AP_NAMES: Record<string, string> = {
  AP203: 'Configuration Controlled Design (2D/3D Mechanical Parts)',
  CONFIG_CONTROL_DESIGN: 'ISO 10303-203 Configuration Controlled Design',
  AP203_IS: 'Configuration Controlled Design (ISO 10303-203)',
  AP214: 'Core Data for Automotive Mechanical Design Processes',
  AUTOMOTIVE_DESIGN: 'ISO 10303-214 Core Data for Automotive Mechanical Design Processes',
  AP214_IS: 'Core Data for Automotive Mechanical Design (ISO 10303-214)',
  AP242: 'Managed Model Based 3D Engineering',
  AP242_MANAGED_MODEL_BASED_3D_ENGINEERING: 'ISO 10303-242 Managed Model Based 3D Engineering',
  AP242_IS: 'Managed Model Based 3D Engineering (ISO 10303-242)',
};

const SAMPLE_STEP_CONTENT = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('CADGuide Sample AP214 Mounting Bracket','Single solid assembly'),'2;1');
FILE_NAME('bracket-revA.step','2026-11-19T08:30:00',('Alice Chen','Bob Miller'),('CADGuide Mechanical Lab'),'STEP Translator v2.4','FreeCAD 1.0','Released for Manufacturing');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN'));
ENDSEC;
DATA;
#10=PRODUCT_DEFINITION_CONTEXT('part definition',#11,'design');
#11=APPLICATION_CONTEXT('automotive design');
#12=(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.));
#13=CARTESIAN_POINT('Origin',(0.,0.,0.));
#14=DIRECTION('Z-Axis',(0.,0.,1.));
#15=MANIFOLD_SOLID_BREP('BracketBody',#16);
ENDSEC;
END-ISO-10303-21;`;

function stripStepComments(raw: string): string {
  return raw.replace(/\/\*[\s\S]*?\*\//g, '');
}

type StepArg = string | StepArg[];

function parseStepArgList(inner: string): StepArg[] {
  const result: StepArg[] = [];
  let i = 0;
  const len = inner.length;

  function skipWs() {
    while (i < len && /\s/.test(inner[i])) i++;
  }

  function parseString(): string {
    let val = '';
    i++; // skip opening quote
    while (i < len) {
      if (inner[i] === "'") {
        if (i + 1 < len && inner[i + 1] === "'") {
          val += "'";
          i += 2;
        } else {
          i++;
          break;
        }
      } else {
        val += inner[i++];
      }
    }
    return val;
  }

  function parseValue(): StepArg {
    skipWs();
    if (i >= len) return '';
    if (inner[i] === "'") return parseString();
    if (inner[i] === '(') {
      i++; // skip '('
      const list: StepArg[] = [];
      skipWs();
      while (i < len && inner[i] !== ')') {
        list.push(parseValue());
        skipWs();
        if (i < len && inner[i] === ',') {
          i++;
          skipWs();
        }
      }
      if (i < len && inner[i] === ')') i++;
      return list;
    }
    let token = '';
    while (i < len && inner[i] !== ',' && inner[i] !== ')') {
      token += inner[i++];
    }
    return token.trim();
  }

  while (i < len) {
    skipWs();
    if (i >= len) break;
    result.push(parseValue());
    skipWs();
    if (i < len && inner[i] === ',') i++;
    else if (i < len && inner[i] === ')') break;
  }
  return result;
}

function asString(arg: StepArg | undefined): string {
  if (arg === undefined) return '';
  if (typeof arg === 'string') return arg.trim();
  return arg.map(asString).filter(Boolean).join(', ');
}

function asStringArray(arg: StepArg | undefined): string[] {
  if (arg === undefined) return [];
  if (typeof arg === 'string') {
    const s = arg.trim();
    return s ? [s] : [];
  }
  return arg.map(asString).filter(Boolean);
}

function extractStepStatementArgs(headerContent: string, keyword: string): StepArg[] | null {
  const re = new RegExp(`${keyword}\\s*\\(([\\s\\S]*?)\\)\\s*;`, 'i');
  const m = headerContent.match(re);
  if (!m) return null;
  return parseStepArgList(m[1]);
}

function detectLengthUnit(dataText: string): string {
  if (/SI_UNIT\s*\(\s*\.MILLI\.\s*,\s*\.METRE\.\s*\)/i.test(dataText)) return 'Millimeter (mm)';
  if (/SI_UNIT\s*\(\s*\.CENTI\.\s*,\s*\.METRE\.\s*\)/i.test(dataText)) return 'Centimeter (cm)';
  if (/SI_UNIT\s*\(\s*\$\s*,\s*\.METRE\.\s*\)/i.test(dataText)) return 'Meter (m)';
  if (/CONVERSION_BASED_UNIT\s*\(\s*['"]INCH['"]/i.test(dataText)) return 'Inch (in)';
  if (/CONVERSION_BASED_UNIT\s*\(\s*['"]FOOT['"]/i.test(dataText)) return 'Foot (ft)';
  return 'Not explicitly detected in scanned snippet';
}

function parseStepTextContent(text: string, fileName: string, fileSize: number): STEPHeader | { error: string } {
  const headerMatch = text.match(/HEADER\s*;([\s\S]*?)ENDSEC\s*;/i);
  if (!headerMatch) {
    return { error: 'No HEADER; ... ENDSEC; section found. This may not be a valid STEP (ISO 10303-21) file.' };
  }

  const headerClean = stripStepComments(headerMatch[1]);
  const descArgs = extractStepStatementArgs(headerClean, 'FILE_DESCRIPTION');
  const description = descArgs ? asStringArray(descArgs[0]).join(' | ') : '';
  const implementationLevel = descArgs ? asString(descArgs[1]) : '';

  const nameArgs = extractStepStatementArgs(headerClean, 'FILE_NAME');
  const name = nameArgs ? asString(nameArgs[0]) : '';
  const timeStamp = nameArgs ? asString(nameArgs[1]) : '';
  const author = nameArgs ? asStringArray(nameArgs[2]) : [];
  const organization = nameArgs ? asStringArray(nameArgs[3]) : [];
  const preprocessorVersion = nameArgs ? asString(nameArgs[4]) : '';
  const originatingSystem = nameArgs ? asString(nameArgs[5]) : '';
  const authorization = nameArgs ? asString(nameArgs[6]) : '';

  const schemaArgs = extractStepStatementArgs(headerClean, 'FILE_SCHEMA');
  const schema = schemaArgs ? asStringArray(schemaArgs[0]) : [];
  const schemaPretty = schema
    .map((s) => AP_NAMES[s.toUpperCase()] || AP_NAMES[s] || s)
    .join(' / ');

  const dataMatch = text.match(/DATA\s*;([\s\S]*?)ENDSEC\s*;/i);
  const dataBody = dataMatch ? dataMatch[1] : '';
  const entityMatches = dataBody.match(/^\s*#\d+\s*=/gm);
  const entityCount = entityMatches ? entityMatches.length : 0;
  const detectedUnit = detectLengthUnit(dataBody);

  return {
    fileName,
    fileSize,
    description,
    implementationLevel,
    name,
    timeStamp,
    author,
    organization,
    preprocessorVersion,
    originatingSystem,
    authorization,
    schema,
    schemaPretty,
    entityCount,
    detectedUnit,
  };
}

export default function STEPParserClient() {
  const [header, setHeader] = useState<STEPHeader | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const parseSTEP = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    setHeader(null);

    try {
      const readLimit = Math.min(file.size, 2 * 1024 * 1024);
      const slice = file.slice(0, readLimit);
      const text = await slice.text();
      const parsed = parseStepTextContent(text, file.name, file.size);
      if ('error' in parsed) {
        setError(parsed.error);
      } else {
        setHeader(parsed);
      }
    } catch (err) {
      setError(`Failed to parse STEP file: ${(err as Error).message}`);
    }
    setLoading(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setError(null);
    const parsed = parseStepTextContent(
      SAMPLE_STEP_CONTENT,
      'sample-bracket-ap214.step',
      new TextEncoder().encode(SAMPLE_STEP_CONTENT).length
    );
    if ('error' in parsed) {
      setError(parsed.error);
    } else {
      setHeader(parsed);
    }
  }, []);

  const handleReset = useCallback(() => {
    setHeader(null);
    setError(null);
  }, []);

  const handleExportCsv = useCallback(() => {
    if (!header) return;
    const sanitize = (v: string) =>
      v.replace(/[^\x20-\x7E]/g, ' ').replace(/"/g, '""').trim();
    const rows = [
      ['Field', 'Value'],
      ['File Name', header.fileName],
      ['File Size (bytes)', String(header.fileSize)],
      ['FILE_NAME.name', header.name || '-'],
      ['FILE_NAME.time_stamp', header.timeStamp || '-'],
      ['FILE_NAME.author', header.author.join('; ') || '-'],
      ['FILE_NAME.organization', header.organization.join('; ') || '-'],
      ['FILE_NAME.preprocessor_version', header.preprocessorVersion || '-'],
      ['FILE_NAME.originating_system', header.originatingSystem || '-'],
      ['FILE_NAME.authorization', header.authorization || '-'],
      ['FILE_DESCRIPTION.description', header.description || '-'],
      ['FILE_DESCRIPTION.implementation_level', header.implementationLevel || '-'],
      ['FILE_SCHEMA', header.schema.join('; ') || '-'],
      ['DATA Entity Count', String(header.entityCount)],
      ['Detected Length Unit', header.detectedUnit],
    ];
    const csv = rows.map((r) => r.map((c) => `"${sanitize(c)}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'step-header-metadata.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [header]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.toLowerCase().endsWith('.step') || file.name.toLowerCase().endsWith('.stp'))) {
      parseSTEP(file);
    } else {
      setError('Please drop a .step or .stp file.');
    }
  }, [parseSTEP]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) parseSTEP(file);
    e.target.value = '';
  }, [parseSTEP]);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="step-load-sample-btn"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-black transition cursor-pointer"
          >
            <FileBox className="w-4 h-4" />
            Load Sample STEP
          </button>
          <button
            type="button"
            data-testid="step-reset-btn"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-black transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
        {header && (
          <button
            type="button"
            data-testid="step-export-csv-btn"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        )}
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all cursor-pointer ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
        onClick={() => document.getElementById('step-file-input')?.click()}
      >
        <input id="step-file-input" data-testid="step-file-input" type="file" accept=".step,.stp" className="hidden" onChange={handleFileInput} />
        {loading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader className="w-12 h-12 text-blue-500 animate-spin" />
            <p className="text-lg font-bold text-slate-600">Parsing STEP header...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <Upload className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-black text-slate-900">Drop your STEP file here</p>
              <p className="text-base text-slate-500 font-medium mt-1">or click to browse • .step / .stp files • 100% browser-local parsing</p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div data-testid="step-error-box" className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <p className="text-lg font-bold text-red-700">{error}</p>
        </div>
      )}

      {header && (
        <div className="space-y-6">
          {/* File Info */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <FileBox className="w-6 h-6 text-blue-600" />
              <h2 data-testid="step-filename" className="text-lg font-black text-slate-900 tracking-tight">{header.fileName}</h2>
              <span className="text-base font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-lg">{formatSize(header.fileSize)}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'File Name (internal)', value: header.name || '-' },
                { key: 'timestamp', label: 'Timestamp', value: header.timeStamp || '-' },
                { key: 'author', label: 'Author', value: header.author.join(', ') || '-' },
                { key: 'organization', label: 'Organization', value: header.organization.join(', ') || '-' },
                { key: 'preprocessor', label: 'Preprocessor Version', value: header.preprocessorVersion || '-' },
                { key: 'originating_system', label: 'Originating System', value: header.originatingSystem || '-' },
                { key: 'authorization', label: 'Authorization', value: header.authorization || '-' },
                { key: 'implementation_level', label: 'Implementation Level', value: header.implementationLevel || '-' },
                { key: 'entities', label: 'DATA Entities Scanned', value: header.entityCount.toLocaleString() },
                { key: 'unit', label: 'Detected Length Unit', value: header.detectedUnit },
              ].map(item => (
                <div key={item.label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                  <p className="text-sm font-black text-slate-400 uppercase tracking-wider mb-1">{item.label}</p>
                  <p data-testid={`step-field-${item.key}`} className="text-lg font-bold text-slate-900 break-all">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Schema / AP Protocol */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 mb-4">ISO 10303-21 Application Protocol</h3>
            <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
              <p className="text-sm font-black uppercase tracking-wider opacity-80 mb-1">FILE_SCHEMA</p>
              <p data-testid="step-schema" className="text-2xl font-black">{header.schema.join(', ') || 'Unknown'}</p>
              <p className="text-base mt-2 opacity-90 font-medium">{header.schemaPretty || 'Unknown protocol'}</p>
            </div>
          </div>

          {/* Description */}
          {header.description && (
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-4">FILE_DESCRIPTION</h3>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5">
                <p data-testid="step-description" className="text-lg text-slate-700 font-medium leading-relaxed">{header.description}</p>
              </div>
            </div>
          )}

          {/* Info Note */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-base text-slate-600 font-medium leading-relaxed">
                Parsed entirely inside your browser up to the first 2 MB (ISO 10303-21 HEADER section + DATA entity/unit scan). Files are never uploaded to any server.
              </p>
              <a
                href="https://en.wikipedia.org/wiki/ISO_10303-21"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-bold text-blue-700 hover:underline"
              >
                ISO 10303-21 Reference (Wikipedia) <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      <RelatedTools compact />
    </div>
  );
}
