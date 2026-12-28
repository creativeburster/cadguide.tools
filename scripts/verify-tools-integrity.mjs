#!/usr/bin/env node
/**
 * Tools Directory Integrity Gate (`npm run verify:tools`)
 *
 * Validates all software records in `src/lib/data/c1.ts` .. `c7.ts` against:
 * 1. Duplicate Capterra IDs across tools
 * 2. Duplicate third-party rating URLs (G2 / Capterra / TrustRadius / GetApp / etc.)
 * 3. Rating URL domain mismatches against declared `source`
 * 4. Unverified tools carrying non-empty `external_ratings`, or malformed rating entries
 * 5. Missing or invalid `official_url` / `pricing_url`
 * 6. Duplicate `official_url` across active (non-discontinued) tools
 * 7. Hardcoded currency amounts in pricing tiers or copy
 * 8. Legacy/renamed product names (e.g. "Fusion 360")
 * 9. Dead/410 `/guides/*` internal links inside `related_links`
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'src', 'lib', 'data');
const TOOL_FILES = ['c1.ts', 'c2.ts', 'c3.ts', 'c4.ts', 'c5.ts', 'c6.ts', 'c7.ts'];

const SOURCE_DOMAIN_MAP = {
  G2: 'g2.com',
  Capterra: 'capterra.com',
  TrustRadius: 'trustradius.com',
  Trustpilot: 'trustpilot.com',
  'Gartner Peer Insights': 'gartner.com',
  'Software Advice': 'softwareadvice.com',
  GetApp: 'getapp.com',
  SourceForge: 'sourceforge.net',
  GitHub: 'github.com',
  AlternativeTo: 'alternativeto.net',
};

const PRICE_REGEX = /(?:US?\$|€|£|¥)\s?\d[\d,]*(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?\s?(?:USD|EUR|GBP)\b/gi;
const LEGACY_NAME_RULES = [
  { label: 'Legacy name "Fusion 360" (renamed to Autodesk Fusion)', regex: /\bfusion\s*360\b/i },
];

function loadToolFile(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  const src = fs.readFileSync(fullPath, 'utf8');
  const lines = src.split(/\r?\n/);
  const transpiled = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  }).outputText;

  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled);
  fn(mod.exports, require, mod, fullPath, DATA_DIR);
  const arr = Object.values(mod.exports).find((v) => Array.isArray(v)) || [];

  return arr.map((tool) => {
    const escapedSlug = String(tool.slug || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const slugRegex = new RegExp(`["']?slug["']?:\\s*["']${escapedSlug}["']`);
    let line = -1;
    for (let i = 0; i < lines.length; i++) {
      if (slugRegex.test(lines[i])) {
        line = i + 1;
        break;
      }
    }
    return { tool, file: `src/lib/data/${filename}`, line };
  });
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const pathname = parsed.pathname.replace(/\/+$/, '').toLowerCase();
    return `${host}${pathname}`;
  } catch {
    return '';
  }
}

function isValidHttpUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const records = TOOL_FILES.flatMap(loadToolFile);
const errors = [];
const warnings = [];

const slugSet = new Map();
const capterraIdMap = new Map();
const ratingUrlMap = new Map();
const officialUrlMap = new Map();

let verifiedCount = 0;
let totalRatings = 0;

for (const { tool, file, line } of records) {
  const loc = `${file}:${line} (${tool.slug})`;

  if (typeof tool.verified !== 'boolean') {
    errors.push(`[MISSING_VERIFIED_FLAG] ${loc}: missing boolean field "verified"`);
  } else if (tool.verified) {
    verifiedCount++;
  }

  // Unique slug check
  if (slugSet.has(tool.slug)) {
    errors.push(`[DUPLICATE_SLUG] ${loc} duplicates ${slugSet.get(tool.slug)}`);
  } else {
    slugSet.set(tool.slug, loc);
  }

  // Official URL validation
  if (!isValidHttpUrl(tool.official_url)) {
    errors.push(`[INVALID_OFFICIAL_URL] ${loc}: official_url="${tool.official_url || ''}"`);
  } else {
    const norm = normalizeUrl(tool.official_url);
    if (norm.startsWith('cadguide.tools')) {
      errors.push(`[SELF_REFERENCING_URL] ${loc}: official_url points to cadguide.tools ("${tool.official_url}")`);
    }
    if (!tool.discontinued) {
      const list = officialUrlMap.get(norm) || [];
      list.push(loc);
      officialUrlMap.set(norm, list);
    }
  }

  // Discontinued tools must carry an explanation note
  if (tool.discontinued && (!tool.discontinued_note || !String(tool.discontinued_note).trim())) {
    errors.push(`[MISSING_DISCONTINUED_NOTE] ${loc}: discontinued=true requires discontinued_note`);
  }

  // Pricing URL validation
  const isFree = tool.pricing_type === 'Free' || tool.pricing_type === 'Open Source';
  if (tool.pricing_url !== undefined && tool.pricing_url !== '') {
    if (!isValidHttpUrl(tool.pricing_url)) {
      errors.push(`[INVALID_PRICING_URL] ${loc}: pricing_url="${tool.pricing_url}"`);
    } else if (normalizeUrl(tool.pricing_url).startsWith('cadguide.tools')) {
      errors.push(`[SELF_REFERENCING_URL] ${loc}: pricing_url points to cadguide.tools ("${tool.pricing_url}")`);
    }
  } else if (!isFree && !tool.discontinued) {
    errors.push(`[MISSING_PRICING_URL] ${loc}: commercial tool (${tool.pricing_type}) lacks pricing_url`);
  }

  // External ratings validation
  const ratings = Array.isArray(tool.external_ratings) ? tool.external_ratings : [];
  if (ratings.length > 0 && tool.verified !== true) {
    errors.push(`[UNVERIFIED_RATINGS] ${loc}: has ${ratings.length} external_ratings while verified !== true`);
  }

  for (const r of ratings) {
    totalRatings++;
    if (!r.url || !isValidHttpUrl(r.url)) {
      errors.push(`[INVALID_RATING_URL] ${loc}: source=${r.source} url="${r.url || ''}"`);
      continue;
    }
    const expectedDomain = SOURCE_DOMAIN_MAP[r.source];
    if (expectedDomain && !r.url.toLowerCase().includes(expectedDomain)) {
      errors.push(`[RATING_DOMAIN_MISMATCH] ${loc}: source=${r.source} expected "${expectedDomain}" got "${r.url}"`);
    }
    if (typeof r.score !== 'number' || r.score <= 0 || r.score > r.max) {
      errors.push(`[INVALID_RATING_SCORE] ${loc}: source=${r.source} score=${r.score}/${r.max}`);
    }
    if (typeof r.count !== 'number' || r.count <= 0) {
      errors.push(`[INVALID_RATING_COUNT] ${loc}: source=${r.source} count=${r.count}`);
    }
    if (!r.verified_date || !String(r.verified_date).trim()) {
      errors.push(`[MISSING_VERIFIED_DATE] ${loc}: source=${r.source} missing verified_date`);
    }

    const normRatingUrl = normalizeUrl(r.url);
    const rList = ratingUrlMap.get(normRatingUrl) || [];
    rList.push(`${loc} [${r.source}]`);
    ratingUrlMap.set(normRatingUrl, rList);

    const capMatch = r.url.match(/capterra\.com\/p\/(\d+)/i);
    if (capMatch) {
      const id = capMatch[1];
      const cList = capterraIdMap.get(id) || [];
      cList.push(`${loc} (${r.url})`);
      capterraIdMap.set(id, cList);
    }
  }

  // Hardcoded currency checks in user-facing text & pricing tiers
  const textFields = [
    ['name', tool.name],
    ['short_desc', tool.short_desc],
    ['description', tool.description],
    ['expert_verdict', tool.expert_verdict],
    ['discontinued_note', tool.discontinued_note],
    ...(tool.pricing_tiers || []).flatMap((pt) => [
      [`pricing_tiers[${pt.name}].name`, pt.name],
      [`pricing_tiers[${pt.name}].price`, pt.price],
      ...(pt.features || []).map((f, idx) => [`pricing_tiers[${pt.name}].features[${idx}]`, f]),
    ]),
    ...(tool.pricing_breakdown || []).flatMap((pb) => [
      [`pricing_breakdown[${pb.tier}].price`, pb.price],
      [`pricing_breakdown[${pb.tier}].notes`, pb.notes],
    ]),
    ...(tool.pros || []).map((p, idx) => [`pros[${idx}]`, p]),
    ...(tool.cons || []).map((c, idx) => [`cons[${idx}]`, c]),
    ...(tool.faqs || []).flatMap((f, idx) => [
      [`faqs[${idx}].q`, f.q],
      [`faqs[${idx}].a`, f.a],
    ]),
    ...(tool.related_links || []).map((rl, idx) => [`related_links[${idx}].label`, rl.label]),
  ];

  for (const [field, value] of textFields) {
    if (!value) continue;
    const str = String(value);
    const priceHits = str.match(PRICE_REGEX);
    if (priceHits) {
      errors.push(`[HARDCODED_PRICE] ${loc}.${field}: matched ${[...new Set(priceHits)].join(', ')}`);
    }
    for (const rule of LEGACY_NAME_RULES) {
      if (rule.regex.test(str)) {
        errors.push(`[LEGACY_PRODUCT_NAME] ${loc}.${field}: ${rule.label}`);
      }
    }
  }

  // Check related_links for dead 410 /guides/* references
  for (const rl of tool.related_links || []) {
    if (typeof rl.href === 'string' && (rl.href === '/guides' || rl.href.startsWith('/guides/'))) {
      errors.push(`[DEAD_GUIDES_LINK] ${loc}.related_links: "${rl.href}" returns 410 Gone`);
    }
  }
}

for (const [id, list] of capterraIdMap.entries()) {
  if (list.length > 1) {
    errors.push(`[DUPLICATE_CAPTERRA_ID] Capterra ID ${id} reused across: ${list.join(' | ')}`);
  }
}

for (const [url, list] of ratingUrlMap.entries()) {
  if (list.length > 1) {
    errors.push(`[DUPLICATE_RATING_URL] Rating URL "${url}" reused across: ${list.join(' | ')}`);
  }
}

for (const [url, list] of officialUrlMap.entries()) {
  if (list.length > 1) {
    errors.push(`[DUPLICATE_OFFICIAL_URL] Official URL "${url}" reused across active tools: ${list.join(' | ')}`);
  }
}

console.log(`Tools Integrity Verification Summary:`);
console.log(`  Total tools scanned : ${records.length}`);
console.log(`  Verified tools      : ${verifiedCount}`);
console.log(`  External ratings    : ${totalRatings}`);
console.log(`  Errors              : ${errors.length}`);
console.log(`  Warnings            : ${warnings.length}`);

if (warnings.length > 0) {
  console.log(`\nWarnings:`);
  for (const w of warnings) console.log(`  WARN  ${w}`);
}

if (errors.length > 0) {
  console.log(`\nErrors (${errors.length}):`);
  for (const e of errors) console.log(`  ERR   ${e}`);
  process.exit(1);
}

console.log(`\nPASS: All tools integrity checks passed with 0 errors.`);
