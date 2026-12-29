import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('out');
const PORT = 4193;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const clean = decodeURIComponent(urlPath).replace(/^\/+/, '');
      const candidates = [
        path.join(OUT_DIR, clean),
        path.join(OUT_DIR, clean, 'index.html'),
        path.join(OUT_DIR, `${clean}.html`),
      ];
      let target = null;
      for (const c of candidates) {
        if (fs.existsSync(c) && fs.statSync(c).isFile()) {
          target = c;
          break;
        }
      }
      if (!target) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log(`  PASS: ${msg}`);
  } else {
    failed++;
    console.error(`  FAIL: ${msg}`);
  }
}

async function main() {
  // 1. Static check: 46 consolidated 301 targets exist in out/ and old pages do NOT exist in out/
  const mwSrc = fs.readFileSync('functions/_middleware.js', 'utf8');
  const sec10 = mwSrc.split('// 10. 2026-12-29 Toolbox slimming')[1] || '';
  const pairs = [...sec10.matchAll(/\["(\/toolbox\/[a-z0-9-]+)",\s*"(\/toolbox\/[a-z0-9-]+)"\]/g)].map(m => [m[1], m[2]]);
  assert(pairs.length === 46, `Middleware section 10 has 46 301 rules (found ${pairs.length})`);

  const all301Sources = new Set([...mwSrc.matchAll(/\["(\/[^"]+)",\s*"(\/[^"]+)"\]/g)].map(m => m[1]));
  let badTarget = 0, leftoverOld = 0, chainErr = 0;
  for (const [oldP, newP] of pairs) {
    const oldHtml = path.join(OUT_DIR, oldP.slice(1) + '.html');
    const oldIdx = path.join(OUT_DIR, oldP.slice(1), 'index.html');
    if (fs.existsSync(oldHtml) || fs.existsSync(oldIdx)) leftoverOld++;
    const newHtml = path.join(OUT_DIR, newP.slice(1) + '.html');
    const newIdx = path.join(OUT_DIR, newP.slice(1), 'index.html');
    if (!fs.existsSync(newHtml) && !fs.existsSync(newIdx)) badTarget++;
    if (all301Sources.has(newP)) chainErr++;
  }
  assert(leftoverOld === 0, `0 consolidated old slugs remain in out/ (found ${leftoverOld})`);
  assert(badTarget === 0, `All 46 canonical 301 targets exist in out/ (missing ${badTarget})`);
  assert(chainErr === 0, `0 301 redirect chains among 46 new rules (chains ${chainErr})`);

  // 2. Browser E2E checks on upgraded dynamic pages
  const server = await startServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    // 2A. Fixed pat-hijack generator 1: cnc-2d-profile-toolpath-generator must generate .NC G-code, NOT .PAT
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/cnc-2d-profile-toolpath-generator`, { waitUntil: 'networkidle' });
    const cncText = await page.locator('pre').first().textContent();
    assert(cncText && cncText.includes('G21 G17') && cncText.includes('X100.000') && cncText.includes('Y60.000') && !cncText.includes('CG_CUSTOM_PATTERN'),
      'cnc-2d-profile-toolpath-generator outputs real 100x60mm ISO G-code (.nc), not hijacked .pat');

    // 2B. Fixed pat-hijack generator 2: spring-flat-pattern-generator must generate .DXF, NOT .PAT
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/spring-flat-pattern-generator`, { waitUntil: 'networkidle' });
    const springText = await page.locator('pre').first().textContent();
    // Developed length = pi * 24 * 8 = 603.186
    assert(springText && springText.includes('SPRING_MEAN_COIL_DIA') && springText.includes('603.186') && !springText.includes('CG_CUSTOM_PATTERN'),
      'spring-flat-pattern-generator outputs real DXF with developed wire length 603.186 mm, not hijacked .pat');

    // 2C. Fixed double-render: dxf-bom-extractor renders workbench ONLY, not fake 3-param generator
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/dxf-bom-extractor`, { waitUntil: 'networkidle' });
    const bomBody = await page.locator('body').innerText();
    assert(!bomBody.includes('Parametric Code & CAD Script Generator Studio'),
      'dxf-bom-extractor hides fake 3-param generator studio and uses real file workbench only');

    // 2D. Dynamic calculator real formulas (no truncation bug) + empty-input NaN safety
    // Truss: default L=12, h=1.5, P=120 => F_chord = 120*12/(8*1.5) = 120.0 kN
    // Change L to 50 (old bug divided >40 by 5!) => 120*50/(8*1.5) = 500.0 kN
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/truss-analysis-2d-calculator`, { waitUntil: 'networkidle' });
    let body = await page.locator('body').innerText();
    assert(body.includes('120.0 kN'), 'truss-analysis-2d-calculator default F_chord = 120.0 kN');
    const trussInputs = page.locator('input[type="number"]');
    await trussInputs.nth(0).fill('50');
    body = await page.locator('body').innerText();
    assert(body.includes('500.0 kN'), 'truss-analysis-2d-calculator L=50 computes exact 500.0 kN (no >40 truncation)');
    await trussInputs.nth(0).fill('');
    body = await page.locator('body').innerText();
    assert(!body.includes('NaN') && !body.includes('Infinity'), 'truss-analysis-2d-calculator empty input produces no NaN/Infinity');

    // RC Section: default Mu=120, d=450, b=300 => As = 120e6 / (0.9*420*0.9*450) = 784 mm^2
    // Change d to 80 (old bug multiplied <100 by 18!) => As = 120e6 / (0.9*420*0.9*80) = 4409 mm^2
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/rc-section-design-calculator`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(body.includes('784 mm²'), 'rc-section-design-calculator default As = 784 mm²');
    await page.locator('input[type="number"]').nth(1).fill('80');
    body = await page.locator('body').innerText();
    assert(body.includes('4409 mm²'), 'rc-section-design-calculator d=80 computes exact 4409 mm² (no <100 multiplier bug)');

    // Braced excavation: default H=8, gamma=19, Ka=0.33 => pa = 0.65*0.33*19*8 = 32.604 kPa, P_total = 260.8 kN/m
    // Change H to 30 (old bug divided >25 by 10!) => pa = 122.265, P_total = 3668.0 kN/m
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/braced-excavation-analysis-calculator`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(body.includes('260.8 kN/m'), 'braced-excavation-analysis-calculator default P_total = 260.8 kN/m');
    await page.locator('input[type="number"]').nth(0).fill('30');
    body = await page.locator('body').innerText();
    assert(body.includes('3668.0 kN/m'), 'braced-excavation-analysis-calculator H=30 computes exact 3668.0 kN/m');

    // BAL fire risk: default d=25, slope=5, veg=1.0 => 420*1*exp(0.275)/25^1.12 = 15.0 kW/m² (BAL-19)
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/bal-fire-risk-assessment-calculator`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(body.includes('15.0 kW/m²') && body.includes('BAL-19'), 'bal-fire-risk-assessment-calculator default 15.0 kW/m² (BAL-19) matches formula');

    // 2E. Compliance checks: no hardcoded competitor dollar amounts or "2027"
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/perpetual-cad-migration-compatibility-matrix`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(!body.includes('$2,030') && !body.includes('Saves 98%') && !body.includes('2027'),
      'perpetual-cad-migration-compatibility-matrix free of hardcoded dollar prices, exaggerated savings, and 2027');

    await page.goto(`http://127.0.0.1:${PORT}/toolbox/cad-hardware-workstation-spec-builder`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(!body.includes('2027'), 'cad-hardware-workstation-spec-builder free of hardcoded 2027');

    // 2F. Canonical steel-section-properties-table still renders its AISC dataset
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/steel-section-properties-table`, { waitUntil: 'networkidle' });
    body = await page.locator('body').innerText();
    assert(body.includes('W8x24') && body.includes('W24x104'), 'steel-section-properties-table renders full AISC W-shape dataset');

    // 2G. Canonical autocad-fatal-error-wizard mentions 0xC0000005
    await page.goto(`http://127.0.0.1:${PORT}/toolbox/autocad-fatal-error-wizard`, { waitUntil: 'networkidle' });
    const title = await page.title();
    assert(title.includes('0xC0000005'), `autocad-fatal-error-wizard title covers 0xC0000005 (${title})`);
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
