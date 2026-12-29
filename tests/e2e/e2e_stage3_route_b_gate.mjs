/**
 * Stage 3 Route-B End-to-End & Static Export Integrity Verification
 *
 * 1. Audits `out/sitemap.xml` and all generated HTML under `out/` for zero 404 internal links,
 *    zero `/guides/*` 410 links, zero deleted/301 toolbox leaks, and zero Expert/Editor Score remnants.
 * 2. Serves `out/` over a local Node HTTP server and runs Playwright assertions against key refactored
 *    `/convert/*`, `/toolbox/*` (static + CadFileWorkbench dynamic), and `/tools/*` + directory pages.
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const MW_PATH = path.join(ROOT, 'functions', '_middleware.js');

let passed = 0;
let failed = 0;

function assert(cond, label, detail = '') {
  if (cond) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.error(`  FAIL  ${label}${detail ? ' — ' + detail : ''}`);
  }
}

// ---------- Part 1: Static Export & Sitemap Zero-Dead-Link Audit ----------
console.log('=== PART 1: STATIC EXPORT & SITEMAP AUDIT ===');

const mwSrc = fs.readFileSync(MW_PATH, 'utf8');
const mapMatch = mwSrc.match(/const BACKLINK_301_REDIRECTS = new Map\(\[([\s\S]*?)\]\);/);
const redirectSet = new Set();
for (const m of mapMatch[1].matchAll(/\["([^"]+)",\s*"([^"]+)"\]/g)) {
  redirectSet.add(m[1]);
}

function walkHtml(dir, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const fp = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(fp, list);
    else if (ent.name.endsWith('.html')) list.push(fp);
  }
  return list;
}

const htmlFiles = walkHtml(OUT_DIR);
const existingRoutes = new Set(['/']);
for (const fp of htmlFiles) {
  let rel = '/' + path.relative(OUT_DIR, fp).replace(/\\/g, '/');
  if (rel.endsWith('/index.html')) rel = rel.slice(0, -'/index.html'.length) || '/';
  else if (rel.endsWith('.html')) rel = rel.slice(0, -'.html'.length);
  existingRoutes.add(rel);
}
// Also include static root assets like /sitemap.xml, /robots.txt, /manifest.webmanifest
for (const ent of fs.readdirSync(OUT_DIR)) {
  existingRoutes.add('/' + ent);
}

console.log(`  Total HTML files in out/: ${htmlFiles.length}`);
assert(htmlFiles.length >= 980, `out/ contains >= 980 HTML pages (got ${htmlFiles.length})`);

// Check retired slugs are truly absent from out/toolbox/
const mustBeGone = [
  '/toolbox/gear-module-calculator-2',
  '/toolbox/online-cad-file-compressor',
  '/toolbox/online-rvt-to-nwd-navisworks-converter',
  '/toolbox/online-pdf-to-dwg-converter',
  '/toolbox/cloud-bim-rvt-to-ifc-converter',
  '/toolbox/online-dwg-to-dxf-batch-converter',
  '/toolbox/cloud-dwg-to-step-iges-converter',
  '/toolbox/online-3d-cad-viewer-collaborator',
  '/toolbox/dwg-file-size-reducer',
  '/toolbox/convert',
  '/toolbox/step-to-stl',
];
const leakedRetired = mustBeGone.filter((r) => existingRoutes.has(r));
assert(leakedRetired.length === 0, 'Retired fake/duplicate toolbox pages absent from out/', leakedRetired.join(', '));

// Audit sitemap.xml
const sitemapXml = fs.readFileSync(path.join(OUT_DIR, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>https:\/\/cadguide\.tools([^<]*)<\/loc>/g)].map(
  (m) => m[1].replace(/\/+$/, '') || '/'
);
const missingFromOut = sitemapUrls.filter((u) => !existingRoutes.has(u));
const sitemapHits301 = sitemapUrls.filter((u) => redirectSet.has(u));
console.log(`  Sitemap URL count: ${sitemapUrls.length}`);
assert(missingFromOut.length === 0, 'All sitemap.xml URLs exist in out/', missingFromOut.slice(0, 10).join(', '));
assert(sitemapHits301.length === 0, 'Zero sitemap.xml URLs hit 301 redirects', sitemapHits301.slice(0, 10).join(', '));

// Audit internal links across all generated HTML pages
const brokenInternalLinks = new Map();
const guides410Links = new Map();
const expertScorePages = [];

for (const fp of htmlFiles) {
  const rel = path.relative(OUT_DIR, fp).replace(/\\/g, '/');
  if (rel === '404.html' || rel === '_not-found.html') continue;
  const html = fs.readFileSync(fp, 'utf8');
  if (/\b(?:Expert Score|Editor Score)\b/i.test(html)) {
    expertScorePages.push(rel);
  }
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1].replace(/\/+$/, '') || '/';
    if (href.startsWith('/_next/') || href.startsWith('/logos/') || href.startsWith('/images/') || href.startsWith('/api/') || href.startsWith('/embed/') || href.startsWith('/go')) {
      continue;
    }
    if (href === '/guides' || href.startsWith('/guides/')) {
      guides410Links.set(href, rel);
      continue;
    }
    if (!existingRoutes.has(href) && !redirectSet.has(href)) {
      if (!brokenInternalLinks.has(href)) brokenInternalLinks.set(href, rel);
    }
  }
}

assert(guides410Links.size === 0, 'Zero /guides/* 410 links across all out/*.html', [...guides410Links.entries()].slice(0, 5).map(([k, v]) => `${k} in ${v}`).join('; '));
assert(brokenInternalLinks.size === 0, 'Zero broken internal links across all out/*.html', [...brokenInternalLinks.entries()].slice(0, 10).map(([k, v]) => `${k} in ${v}`).join('; '));
assert(expertScorePages.length === 0, 'Zero Expert/Editor Score text across all out/*.html', expertScorePages.slice(0, 10).join(', '));

// ---------- Part 2: Local Static Server + Playwright E2E Assertions ----------
console.log('\n=== PART 2: PLAYWRIGHT CORE E2E ASSERTIONS ===');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const candidates = [];
  if (urlPath === '/') {
    candidates.push(path.join(OUT_DIR, 'index.html'));
  } else {
    const clean = urlPath.replace(/^\/+/, '').replace(/\/+$/, '');
    candidates.push(path.join(OUT_DIR, clean));
    candidates.push(path.join(OUT_DIR, clean + '.html'));
    candidates.push(path.join(OUT_DIR, clean, 'index.html'));
  }
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) {
      const ext = path.extname(c).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(c).pipe(res);
      return;
    }
  }
  res.writeHead(404);
  res.end('Not Found');
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();

const pageErrors = [];
page.on('pageerror', (err) => pageErrors.push(err.message));

try {
  // 1. /convert/step-to-stl — pure conversion guide, zero file upload input
  await page.goto(`${baseUrl}/convert/step-to-stl`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const convFileInputs = await page.locator('input[type="file"]').count();
  const convBody = await page.locator('body').innerText();
  assert(convFileInputs === 0, '/convert/step-to-stl has 0 file upload inputs (Route-B compliant)');
  assert(!/Workbench Upload Zone/i.test(convBody), '/convert/step-to-stl has no fake upload zone text');
  assert(/STEP/i.test(convBody) && /STL/i.test(convBody), '/convert/step-to-stl renders STEP -> STL guide content');

  // 1b. /convert/compress-cad-file — honest compression guide + hand-verifiable budget calculator, 0 file upload
  await page.goto(`${baseUrl}/convert/compress-cad-file`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const compFileInputs = await page.locator('input[type="file"]').count();
  assert(compFileInputs === 0, '/convert/compress-cad-file has 0 file upload inputs');
  // Default DWG: 45 MB * (1 - 0.65) * 0.45 = 7.0875 -> 7.1 MB
  const defFinalMb = (await page.getByTestId('result-final-mb').innerText()).trim();
  const defCmd = await page.getByTestId('command-snippet').innerText();
  assert(defFinalMb === '7.1', `/convert/compress-cad-file default DWG final MB hand-check (expected 7.1, got ${defFinalMb})`);
  assert(defCmd.includes('-PURGE'), '/convert/compress-cad-file renders real AutoCAD -PURGE commands');
  // Switch to STEP: 180 MB * (1 - 0.55) * 0.22 = 17.82 -> 17.8 MB
  await page.getByTestId('tab-format-step').click();
  const stepFinalMb = (await page.getByTestId('result-final-mb').innerText()).trim();
  assert(stepFinalMb === '17.8', `/convert/compress-cad-file STEP final MB hand-check (expected 17.8, got ${stepFinalMb})`);
  // Empty input must not show NaN
  await page.getByTestId('input-orig-mb').fill('');
  const emptyBody = await page.locator('body').innerText();
  assert(!/\bNaN\b/.test(emptyBody), '/convert/compress-cad-file has no NaN on empty input');

  // 1c. /convert/rvt-to-nwd — honest Revit to Navisworks guide, 0 file upload
  await page.goto(`${baseUrl}/convert/rvt-to-nwd`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const rvtFileInputs = await page.locator('input[type="file"]').count();
  const rvtBody = await page.locator('body').innerText();
  assert(rvtFileInputs === 0, '/convert/rvt-to-nwd has 0 file upload inputs');
  assert(/NWC Export Utility/i.test(rvtBody), '/convert/rvt-to-nwd renders official Navisworks NWC Export Utility guide');

  // 2. /toolbox/online-cad-license-audit-shield — pure calculator, 0 fake file upload
  await page.goto(`${baseUrl}/toolbox/online-cad-license-audit-shield`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const shieldFileInputs = await page.locator('input[type="file"]').count();
  const shieldH1 = await page.locator('h1').first().innerText();
  const shieldBody = await page.locator('body').innerText();
  assert(shieldFileInputs === 0, '/toolbox/online-cad-license-audit-shield has 0 file upload inputs');
  assert(/Floating License Utilization/i.test(shieldH1), `/toolbox/online-cad-license-audit-shield has honest H1 ("${shieldH1}")`);
  assert(!/\bNaN\b/.test(shieldBody), '/toolbox/online-cad-license-audit-shield has no NaN');

  // 3. /toolbox/gear-module-calculator — canonical merged calculator, default & modified checks
  await page.goto(`${baseUrl}/toolbox/gear-module-calculator`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const gearBody = await page.locator('body').innerText();
  assert(/Gear Module/i.test(gearBody) && !/\bNaN\b/.test(gearBody), '/toolbox/gear-module-calculator renders cleanly without NaN');

  // 4. /toolbox/dxf-2d-viewer — real in-browser CadFileWorkbench parses an actual ASCII DXF
  await page.goto(`${baseUrl}/toolbox/dxf-2d-viewer`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[type="file"]', { state: 'attached' });
  const sampleDxf = [
    '0', 'SECTION', '2', 'HEADER', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC',
    '0', 'SECTION', '2', 'ENTITIES',
    '0', 'LINE', '8', '0', '10', '0', '20', '0', '11', '100', '21', '0',
    '0', 'LINE', '8', '0', '10', '100', '20', '0', '11', '100', '21', '50',
    '0', 'ENDSEC', '0', 'EOF',
  ].join('\n');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'test-bracket.dxf',
    mimeType: 'application/dxf',
    buffer: Buffer.from(sampleDxf, 'utf8'),
  });
  await page.waitForSelector('svg line', { state: 'attached', timeout: 5000 });
  const linesMeta = await page.locator('svg line').evaluateAll((els) =>
    els.map((el) => [el.getAttribute('x1'), el.getAttribute('y1'), el.getAttribute('x2'), el.getAttribute('y2')].join(','))
  );
  assert(
    linesMeta.includes('0,0,100,0') && linesMeta.includes('100,0,100,50'),
    `/toolbox/dxf-2d-viewer renders exact parsed DXF <line> coords (got ${linesMeta.join(' | ')})`
  );

  // 5. /toolbox/cloud-dxf-to-gcode-laser-converter — honest title & real G-code output
  await page.goto(`${baseUrl}/toolbox/cloud-dxf-to-gcode-laser-converter`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1');
  const gcodeH1 = await page.locator('h1').first().innerText();
  const gcodePreview = await page.getByTestId('preview-gcode').innerText();
  assert(/ASCII DXF to 2D Laser G-Code/i.test(gcodeH1), `/toolbox/cloud-dxf-to-gcode-laser-converter honest H1 ("${gcodeH1}")`);
  assert(/\bG0\b/.test(gcodePreview) && /\bG1\b/.test(gcodePreview), '/toolbox/cloud-dxf-to-gcode-laser-converter outputs real G0/G1 G-Code in preview-gcode');

  // 6. /tools/autocad, /tools/eagle, /tools/gstarcad, /best/2d-cad, /compare/autocad-vs-bricscad
  for (const route of ['/tools/autocad', '/tools/eagle', '/tools/gstarcad', '/best/2d-cad', '/compare/autocad-vs-bricscad']) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h1');
    const txt = await page.locator('body').innerText();
    assert(!/\b(?:Expert Score|Editor Score)\b/i.test(txt), `${route} has no self-assigned Expert/Editor Score`);
  }

  assert(pageErrors.length === 0, 'Zero uncaught pageerror exceptions during Playwright E2E', pageErrors.join(' | '));
} finally {
  await browser.close();
  server.close();
}

console.log(`\nStage 3 Gate Summary: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
