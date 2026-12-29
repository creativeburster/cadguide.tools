#!/usr/bin/env node
/**
 * Toolbox & Redirects Integrity Gate (`npm run verify:toolbox`)
 *
 * Enforces Route-B quality and SEO/GEO hygiene across `/toolbox/*`, `/convert/*`, and `functions/_middleware.js`:
 * 1. Bans fake-upload / header-only conversion shells in `generic-toolbox-client.tsx` and `converter-detail-client.tsx`,
 *    and bans resurrection of deprecated `cloud-referral-client.tsx` / `open-source-cad-workbench.tsx`.
 * 2. Prevents duplicate slugs in `TOOLBOX_DATA`, slug collisions with `/convert/[pair]`, and resurrection of `/toolbox/convert`.
 * 3. Verifies 1:1 sync between `src/app/toolbox/*` static directories, `TOOLBOX_DATA`, and `toolbox-engineering-specs.json`,
 *    blocks duplicate suffixes like `-2`, and confirms every dynamic `converter`/`viewer`/`validator` has a real in-browser engine.
 * 4. Verifies every 301 redirect in `functions/_middleware.js` points to an existing 200 canonical route with zero redirect chains
 *    and zero conflicts with 410 Gone rules or live routes.
 * 5. Blocks `/guides/*` 410 links, internal links pointing to retired/301 URLs, and legacy "Fusion 360" user-facing copy in toolbox data.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function transpileAndLoad(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const src = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled);
  fn(mod.exports, require, mod, fullPath, path.dirname(fullPath));
  return { exports: mod.exports, src };
}

// ---------- Load canonical datasets ----------
const { exports: tbExports, src: tbSrc } = transpileAndLoad('src/lib/toolbox-data.ts');
const TOOLBOX_DATA = Array.isArray(tbExports.TOOLBOX_DATA) ? tbExports.TOOLBOX_DATA : [];
const convJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/converter-data.json'), 'utf8'));
const CONVERT_SLUGS = new Set(Object.keys(convJson.pairs || {}));
const SPECS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/lib/toolbox-engineering-specs.json'), 'utf8'));
const SPEC_SLUGS = new Set(Object.keys(SPECS));

const tbAppDir = path.join(ROOT, 'src/app/toolbox');
const STATIC_TB_DIRS = new Set(
  fs
    .readdirSync(tbAppDir)
    .filter((entry) => fs.statSync(path.join(tbAppDir, entry)).isDirectory() && !entry.startsWith('['))
);

// ---------- Check 1: Ban fake-upload / header-only conversion shells ----------
const genericClientPath = path.join(ROOT, 'src/components/generic-toolbox-client.tsx');
const genericClientSrc = fs.readFileSync(genericClientPath, 'utf8');
const bannedGenericPatterns = [
  { label: 'processRealFile header-reader', re: /\bprocessRealFile\b/ },
  { label: 'isConverter fake upload branch', re: /\bisConverter\b/ },
  { label: 'isViewerOrValidator fake upload branch', re: /\bisViewerOrValidator\b/ },
  { label: 'isCompressorFamily legacy cross-promo', re: /\bisCompressorFamily\b/ },
  { label: 'raw file input inside generic-toolbox-client', re: /type=["']file["']/ },
];
for (const { label, re } of bannedGenericPatterns) {
  if (re.test(genericClientSrc)) {
    errors.push(`[FAKE_UPLOAD_SHELL] src/components/generic-toolbox-client.tsx contains forbidden ${label}`);
  }
}

const converterClientPath = path.join(ROOT, 'src/app/convert/[pair]/converter-detail-client.tsx');
const converterClientSrc = fs.readFileSync(converterClientPath, 'utf8');
const bannedConverterPatterns = [
  { label: 'processFile header-reader', re: /\bprocessFile\b/ },
  { label: 'handleFileDrop drag upload', re: /\bhandleFileDrop\b/ },
  { label: 'dragActive upload state', re: /\bdragActive\b/ },
  { label: 'fileInfo header state', re: /\bfileInfo\b/ },
  { label: 'raw file input inside converter-detail-client', re: /type=["']file["']/ },
];
for (const { label, re } of bannedConverterPatterns) {
  if (re.test(converterClientSrc)) {
    errors.push(`[FAKE_UPLOAD_SHELL] src/app/convert/[pair]/converter-detail-client.tsx contains forbidden ${label}`);
  }
}

for (const deprecatedRel of [
  'src/components/cloud-referral-client.tsx',
  'src/components/open-source-cad-workbench.tsx',
  'src/app/toolbox/convert',
]) {
  if (fs.existsSync(path.join(ROOT, deprecatedRel))) {
    errors.push(`[DEPRECATED_RESURRECTED] Deprecated path must not exist: ${deprecatedRel}`);
  }
}

// ---------- Check 2: TOOLBOX_DATA uniqueness & /convert/[pair] separation ----------
const tbSlugCounts = new Map();
for (let i = 0; i < TOOLBOX_DATA.length; i++) {
  const item = TOOLBOX_DATA[i];
  if (!item || typeof item.slug !== 'string') {
    errors.push(`[SPARSE_ARRAY_ELEMENT] TOOLBOX_DATA[${i}] is empty or missing slug (check for extra commas)`);
    continue;
  }
  const s = item.slug;
  tbSlugCounts.set(s, (tbSlugCounts.get(s) || 0) + 1);
  if (CONVERT_SLUGS.has(s)) {
    errors.push(`[CONVERT_SLUG_COLLISION] TOOLBOX_DATA slug "${s}" duplicates canonical /convert/${s}`);
  }
  if (/-\d+$/.test(s) || /-copy$/i.test(s) || /-v2$/i.test(s)) {
    errors.push(`[DUPLICATE_SUFFIX] TOOLBOX_DATA slug "${s}" uses forbidden duplicate suffix`);
  }
}
for (const [slug, cnt] of tbSlugCounts.entries()) {
  if (cnt > 1) {
    errors.push(`[DUPLICATE_TOOLBOX_SLUG] "${slug}" appears ${cnt} times in TOOLBOX_DATA`);
  }
}
const TB_SLUGS = new Set(tbSlugCounts.keys());

// ---------- Check 3: Static dir sync & dynamic engine coverage ----------
for (const dir of STATIC_TB_DIRS) {
  if (/-\d+$/.test(dir) || /-copy$/i.test(dir) || /-v2$/i.test(dir)) {
    errors.push(`[DUPLICATE_SUFFIX] Static directory src/app/toolbox/${dir} uses forbidden duplicate suffix`);
  }
  if (!TB_SLUGS.has(dir)) {
    errors.push(`[STATIC_DIR_NOT_IN_DATA] Static directory src/app/toolbox/${dir} missing from TOOLBOX_DATA`);
  }
  if (!SPEC_SLUGS.has(dir)) {
    warnings.push(`[STATIC_DIR_MISSING_SPEC] Static directory src/app/toolbox/${dir} missing from toolbox-engineering-specs.json`);
  }
}
for (const specSlug of SPEC_SLUGS) {
  if (!TB_SLUGS.has(specSlug)) {
    errors.push(`[ORPHAN_SPEC] toolbox-engineering-specs.json contains orphan slug "${specSlug}" not in TOOLBOX_DATA`);
  }
}

// Verify every remaining dynamic converter / viewer / validator has real workbench or calculator support
const wbSrc = fs.readFileSync(path.join(ROOT, 'src/components/cad-file-workbench.tsx'), 'utf8');
const analysisSrc = fs.readFileSync(path.join(ROOT, 'src/lib/cad-file-analysis.ts'), 'utf8');
let dynamicCount = 0;
for (const item of TOOLBOX_DATA) {
  if (STATIC_TB_DIRS.has(item.slug)) continue;
  dynamicCount++;
  if (item.category === 'converter' || item.category === 'viewer' || item.category === 'validator') {
    const inWb = wbSrc.includes(`'${item.slug}'`);
    const inVal = analysisSrc.includes(`'${item.slug}'`);
    const isCalcOverride = item.slug === 'thread-engagement-length-checker';
    if (!inWb && !inVal && !isCalcOverride) {
      errors.push(`[UNHANDLED_DYNAMIC_TOOL] Dynamic ${item.category} "${item.slug}" has no real browser engine in CadFileWorkbench`);
    }
  }
}

// ---------- Check 4: functions/_middleware.js 301 integrity (zero chains, valid targets) ----------
// Build complete set of live canonical routes
const LIVE_ROUTES = new Set([
  '/',
  '/sitemap.xml',
  '/tools',
  '/toolbox',
  '/convert',
  '/convert/compress-cad-file',
  '/compare',
  '/deals',
  '/matchmaker',
  '/free',
  '/open-source',
  '/best',
  '/best/beginners',
  '/platforms',
  '/pricing',
  '/alternatives',
  '/file-formats',
  '/for',
  '/sectors',
  '/all-tools',
  '/about',
  '/contact',
  '/privacy',
  '/affiliate-disclosure',
]);
for (const s of TB_SLUGS) LIVE_ROUTES.add(`/toolbox/${s}`);
for (const s of STATIC_TB_DIRS) LIVE_ROUTES.add(`/toolbox/${s}`);
for (const s of CONVERT_SLUGS) LIVE_ROUTES.add(`/convert/${s}`);

// Load tool slugs from c1..c7.ts
const DATA_DIR = path.join(ROOT, 'src/lib/data');
for (const f of ['c1.ts', 'c2.ts', 'c3.ts', 'c4.ts', 'c5.ts', 'c6.ts', 'c7.ts']) {
  const cSrc = fs.readFileSync(path.join(DATA_DIR, f), 'utf8');
  for (const m of cSrc.matchAll(/["']?slug["']?:\s*["']([a-z0-9-]+)["']/g)) {
    LIVE_ROUTES.add(`/tools/${m[1]}`);
    LIVE_ROUTES.add(`/alternatives/${m[1]}`);
  }
}

// Load compare pairs, pricing, seo-content slugs
const mwPath = path.join(ROOT, 'functions/_middleware.js');
const mwSrc = fs.readFileSync(mwPath, 'utf8');

const validCompareBlock = mwSrc.match(/const VALID_COMPARE_PATHS = new Set\(\[([\s\S]*?)\]\);/);
if (validCompareBlock) {
  for (const m of validCompareBlock[1].matchAll(/"(\/compare\/[^"]+)"/g)) {
    LIVE_ROUTES.add(m[1]);
  }
}

const pricingSrc = fs.readFileSync(path.join(ROOT, 'src/lib/pricing-licensing-content.ts'), 'utf8');
for (const m of pricingSrc.matchAll(/slug:\s*['"]([a-z0-9-]+)['"]/g)) {
  LIVE_ROUTES.add(`/pricing/${m[1]}`);
}

const seoSrc = fs.readFileSync(path.join(ROOT, 'src/lib/seo-content.ts'), 'utf8');
for (const m of seoSrc.matchAll(/slug:\s*['"]([a-z0-9-]+)['"]/g)) {
  LIVE_ROUTES.add(`/file-formats/${m[1]}`);
  LIVE_ROUTES.add(`/sectors/${m[1]}`);
  LIVE_ROUTES.add(`/for/${m[1]}`);
  LIVE_ROUTES.add(`/platforms/${m[1]}`);
  LIVE_ROUTES.add(`/free/${m[1]}`);
}

// Parse BACKLINK_301_REDIRECTS
const mapMatch = mwSrc.match(/const BACKLINK_301_REDIRECTS = new Map\(\[([\s\S]*?)\]\);/);
const redirectMap = new Map();
if (!mapMatch) {
  errors.push(`[MISSING_REDIRECT_MAP] Could not parse BACKLINK_301_REDIRECTS in functions/_middleware.js`);
} else {
  for (const m of mapMatch[1].matchAll(/\["([^"]+)",\s*"([^"]+)"\]/g)) {
    const [, fromPath, toPath] = m;
    if (redirectMap.has(fromPath)) {
      errors.push(`[DUPLICATE_301_KEY] functions/_middleware.js duplicates redirect key "${fromPath}"`);
    }
    redirectMap.set(fromPath, toPath);
  }
}

for (const [fromPath, toPath] of redirectMap.entries()) {
  const cleanTarget = toPath.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
  if (redirectMap.has(cleanTarget)) {
    errors.push(`[REDIRECT_CHAIN] functions/_middleware.js chains 301: "${fromPath}" -> "${toPath}" -> "${redirectMap.get(cleanTarget)}"`);
  }
  if (cleanTarget === '/guides' || cleanTarget.startsWith('/guides/')) {
    errors.push(`[REDIRECT_TO_410] functions/_middleware.js redirects "${fromPath}" to 410 path "${toPath}"`);
  }
  if (!LIVE_ROUTES.has(cleanTarget)) {
    errors.push(`[REDIRECT_DEAD_TARGET] functions/_middleware.js redirects "${fromPath}" to non-existent route "${toPath}"`);
  }
  if (LIVE_ROUTES.has(fromPath)) {
    errors.push(`[REDIRECT_SHADOWS_LIVE] functions/_middleware.js redirects live route "${fromPath}" -> "${toPath}"`);
  }
}

// ---------- Check 5: No /guides/* 410 links, no internal 301 links, no legacy "Fusion 360" copy ----------
const filesToScanLinks = [
  'src/lib/toolbox-data.ts',
  'src/lib/toolbox-engineering-specs.json',
  'src/components/related-tools.tsx',
  'src/components/shortcut-cheatsheet-client.tsx',
  'src/app/file-formats/[slug]/page.tsx',
  'src/app/matchmaker/page.tsx',
];
for (const rel of filesToScanLinks) {
  const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (/["'`]\/guides(?:\/|["'`])/.test(content)) {
    errors.push(`[DEAD_GUIDES_LINK] ${rel} references 410 /guides/* path`);
  }
  for (const m of content.matchAll(/["'`](\/(?:toolbox|convert)\/[a-z0-9-]+)["'`]/g)) {
    const href = m[1];
    if (redirectMap.has(href)) {
      errors.push(`[INTERNAL_LINK_TO_301] ${rel} links to 301-redirected path "${href}" (canonical: "${redirectMap.get(href)}")`);
    }
  }
}

// Ban legacy "Fusion 360" in user-facing toolbox copy (excluding slug identifier `fusion360-shortcuts-sheet` and comparison slug `fusion-360-vs-*`)
const fusionCheckFiles = [
  'src/lib/toolbox-data.ts',
  'src/app/toolbox/fusion360-shortcuts-sheet/page.tsx',
  'src/app/toolbox/fusion360-shortcuts-sheet/calculator-client.tsx',
];
for (const rel of fusionCheckFiles) {
  const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/\bfusion\s+360\b/i.test(line)) {
      errors.push(`[LEGACY_NAME_FUSION360] ${rel}:${idx + 1} still uses legacy name "Fusion 360"`);
    }
  });
}

console.log(`Toolbox & Redirects Integrity Verification Summary:`);
console.log(`  TOOLBOX_DATA entries      : ${TOOLBOX_DATA.length}`);
console.log(`  Static toolbox dirs       : ${STATIC_TB_DIRS.size}`);
console.log(`  Dynamic [slug] entries    : ${dynamicCount}`);
console.log(`  Engineering specs entries : ${SPEC_SLUGS.size}`);
console.log(`  Canonical /convert pairs  : ${CONVERT_SLUGS.size}`);
console.log(`  Middleware 301 rules      : ${redirectMap.size}`);
console.log(`  Errors                    : ${errors.length}`);
console.log(`  Warnings                  : ${warnings.length}`);

if (warnings.length > 0) {
  console.log(`\nWarnings:`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}

if (errors.length > 0) {
  console.log(`\nErrors (${errors.length}):`);
  for (const e of errors) console.log(`  ERR   ${e}`);
  process.exit(1);
}

console.log(`\nPASS: All toolbox & redirect integrity checks passed with 0 errors.`);
