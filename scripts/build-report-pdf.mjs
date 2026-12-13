// Builds report/PawCare_Report.pdf from report/PawCare_Report.md.
// Markdown -> HTML (marked) -> Mermaid diagrams rendered in headless Chrome -> PDF (puppeteer).
// The table of contents gets real page numbers from a first render (text extracted with pdfjs).
//
// Usage: node scripts/build-report-pdf.mjs <tools-node_modules-dir>
// The tools dir must contain: puppeteer-core, marked, mermaid, pdf-lib, pdfjs-dist.
// These are build tools only and are deliberately not app dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';

const toolsDir = path.resolve(process.argv[2]);
const req = createRequire(path.join(toolsDir, 'x.js'));
const puppeteer = req('puppeteer-core');
const { marked } = req('marked');
const { PDFDocument } = req('pdf-lib');
const pdfjs = await import(pathToFileURL(path.join(toolsDir, 'pdfjs-dist/legacy/build/pdf.mjs')).href);
const mermaidJs = path.join(toolsDir, 'mermaid/dist/mermaid.min.js');

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportDir = path.join(root, 'report');
const mdPath = path.join(reportDir, 'PawCare_Report.md');
const outPdf = path.join(reportDir, 'PawCare_Report.pdf');

// ---------------------------------------------------------------- markdown
let md = fs.readFileSync(mdPath, 'utf8');
const meta = {};
md = md.replace(/^---\n([\s\S]*?)\n---\n/, (_, body) => {
  for (const line of body.split('\n')) {
    const m = line.match(/^(\w+):\s*"?(.*?)"?$/);
    if (m) meta[m[1]] = m[2];
  }
  return '';
});

const slug = (t) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const headings = [];
const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const plain = text.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  const id = slug(plain);
  if (depth === 1) headings.push({ depth, text: plain, id });
  return `<h${depth} id="${id}">${text}</h${depth}>\n`;
};
renderer.code = function ({ text, lang }) {
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // Info string "mermaid <size>" adds a size class (bb, tree, boundary) for the diagram.
  const [kind, size = ''] = (lang || '').trim().split(/\s+/);
  if (kind === 'mermaid') return `<div class="diagram ${size}"><pre class="mermaid">${esc}</pre></div>`;
  return `<pre class="code"><code>${esc}</code></pre>`;
};
// Keep short ID cells (FR-07, NFR-01, E-10, T18 …) on one line.
const bodyHtml = marked
  .parse(md, { renderer, gfm: true })
  .replace(/<td>((?:N?FR|E|T|P|D|K|I|R)-?\d{1,2}[a-z]?)<\/td>/g, '<td style="white-space:nowrap">$1</td>');

// ---------------------------------------------------------------- html
const css = `
@page { size: A4; margin: 15mm 16mm 17mm 16mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Charter, "Iowan Old Style", Georgia, serif; font-size: 9.6pt; line-height: 1.38; color: #1c1917; margin: 0; }
h1, h2, h3, h4, th, .toc, .cover, figcaption, caption { font-family: "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif; }
h1 { font-size: 14pt; color: #0f5f63; margin: 14pt 0 6pt; padding-bottom: 3pt; border-bottom: 1.5px solid #0f5f63; break-after: avoid; }
[id="1-ideation"] { break-before: page; margin-top: 0; }
h2 { font-size: 13.5pt; color: #134e4a; margin: 18pt 0 6pt; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 14pt 0 4pt; break-after: avoid; }
p { margin: 0 0 5pt; text-align: justify; hyphens: auto; }
ul, ol { margin: 0 0 8pt; padding-left: 18pt; }
li { margin-bottom: 2pt; }
blockquote { margin: 8pt 0; padding: 8pt 12pt; background: #ecf5f5; border-left: 4px solid #0f5f63; font-style: italic; }
blockquote p { margin: 0; }
table { width: 100%; border-collapse: collapse; margin: 3pt 0 8pt; font-size: 7.9pt; line-height: 1.3; font-family: "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
th { background: #0f5f63; color: #fff; text-align: left; padding: 2.5pt 4pt; font-weight: 600; }
td { padding: 2pt 4pt; border-bottom: 1px solid #e7e5e4; vertical-align: top; }
tbody tr:nth-child(even) td { background: #f7f6f3; }
code { font-family: Menlo, monospace; font-size: 8pt; background: #f2f1ee; padding: 0 2pt; border-radius: 2pt; }
pre.code { background: #f7f6f3; border: 1px solid #e7e5e4; padding: 8pt; font-size: 7.8pt; line-height: 1.35; white-space: pre-wrap; break-inside: avoid; }
pre.code code { background: none; padding: 0; }
.diagram { break-inside: avoid; text-align: center; margin: 4pt 0 6pt; border: 1px solid #e7e5e4; border-radius: 6pt; padding: 5pt; }
.diagram p, .diagram span, .diagram div { text-align: center !important; hyphens: none; margin: 0; }
.diagram svg { max-width: 100% !important; height: auto; max-height: 215mm; }
.diagram.bb svg { max-height: 52mm; }
.diagram.tree svg { max-height: 98mm; }
.diagram.boundary svg { max-height: 105mm; }
.diagram.arch svg { max-height: 58mm; }
.info { border: 1px solid #0f5f63; border-radius: 6pt; padding: 6pt 9pt 2pt; margin-top: 12pt; background: #f4f9f9; }
.info table { margin: 2pt 0 4pt; }
.info thead { display: none; }
.info tbody tr td { background: none !important; }
.info td:first-child { font-weight: 600; white-space: nowrap; width: 22mm; }
.shotblock { break-inside: avoid; }
.figcap { text-align: center; font-size: 9pt; font-style: italic; color: #57534e; margin: 3pt 0 6pt; }
.phones { display: flex; gap: 10mm; justify-content: center; margin: 2pt 0 0; }
.phones figure { margin: 0; text-align: center; width: 52mm; }
.phones img { width: 100%; border: 1px solid #a8a29e; border-radius: 6pt; }
.phones figcaption { font-size: 7.5pt; color: #57534e; margin-top: 2pt; }
.shots { display: flex; gap: 3mm; justify-content: space-between; break-inside: avoid; margin: 4pt 0 0; }
.shots figure { margin: 0; flex: 1; text-align: center; }
.shots img { width: 100%; max-height: 78mm; object-fit: contain; object-position: top; border: 1px solid #d6d3d1; border-radius: 4pt; }
.shots figcaption { font-size: 7.5pt; color: #57534e; margin-top: 2pt; }
ul li p { margin: 0; }
p.lead { break-after: avoid; margin-bottom: 3pt; }
p > img { margin: 4pt 6pt; border: 1px solid #d6d3d1; border-radius: 6pt; width: 47%; max-width: 76mm; }
p:has(> img) { text-align: center; break-inside: avoid; }
em { color: inherit; }
p > em:only-child { display: block; text-align: center; font-size: 9pt; color: #57534e; }
strong { color: #111; }
.toc h1 { break-before: auto; }
.toc ol { list-style: none; padding: 0; margin: 0; }
.toc li { display: flex; align-items: baseline; margin: 0 0 3pt; }
.toc li.d1 { font-weight: 600; margin-top: 3pt; font-size: 10.5pt; padding-left: 12pt; }
.toc li.stage { font-size: 8.5pt; letter-spacing: 0.6pt; text-transform: uppercase; color: #0f5f63; margin-top: 9pt; font-weight: 700; }
.toc li.d2 { padding-left: 16pt; font-size: 9.5pt; color: #44403c; }
.toc .dots { flex: 1; border-bottom: 1px dotted #a8a29e; margin: 0 4pt; transform: translateY(-3pt); }
.toc a { color: inherit; text-decoration: none; }
`;

const coverHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}
@page { margin: 0; }
.cover { height: 297mm; width: 210mm; display: flex; flex-direction: column; justify-content: space-between; padding: 30mm 24mm 26mm; background: linear-gradient(160deg, #0f5f63 0%, #134e4a 55%, #1c1917 100%); color: #fff; }
.cover .inst { font-size: 13pt; letter-spacing: 0.5pt; opacity: 0.95; }
.cover .paw { font-size: 54pt; margin-bottom: 8mm; }
.cover h1 { all: unset; display: block; font-size: 40pt; font-weight: 700; line-height: 1.1; }
.cover .sub { font-size: 16pt; margin-top: 6mm; opacity: 0.92; max-width: 140mm; line-height: 1.35; }
.cover table { width: auto; font-size: 12pt; color: #fff; margin: 0; }
.cover td { border: none; padding: 2.5pt 14pt 2.5pt 0; background: none !important; }
.cover td:first-child { opacity: 0.75; }
.cover .bar { height: 3px; width: 40mm; background: #fbbf24; margin: 8mm 0; }
</style></head><body><div class="cover">
<div class="inst">${meta.institution}</div>
<div><div class="paw"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><g fill="#fbbf24"><ellipse cx="32" cy="42" rx="14" ry="12"/><ellipse cx="14" cy="26" rx="6" ry="8"/><ellipse cx="25" cy="14" rx="6" ry="8"/><ellipse cx="39" cy="14" rx="6" ry="8"/><ellipse cx="50" cy="26" rx="6" ry="8"/></g></svg></div><h1>${meta.title}</h1><div class="sub">${meta.subtitle}</div><div class="bar"></div>
<div class="sub" style="font-size:12pt">Course assignment report · Expo React Native prototype</div></div>
<table>
<tr><td>Course</td><td>${meta.course}</td></tr>
<tr><td>Student</td><td>${meta.student}</td></tr>
<tr><td>Institution</td><td>${meta.institution}</td></tr>
<tr><td>Date</td><td>${meta.date}</td></tr>
<tr><td>Repository</td><td style="color:#fbbf24;font-weight:600">${meta.repo}</td></tr>
</table></div></body></html>`;

// Template stages: the section number that opens each stage.
const STAGES = { 1: 'Exploration', 6: 'Generation', 8: 'Evaluation', 9: 'Communication' };
function tocHtml(pages) {
  const items = headings
    .map((h) => {
      const p = pages ? pages[h.id] ?? '' : '00';
      const stage = STAGES[parseInt(h.text, 10)];
      const label = stage ? `<li class="stage">${stage}</li>` : '';
      return `${label}<li class="d${h.depth}"><a href="#${h.id}">${h.text}</a><span class="dots"></span><span>${p}</span></li>`;
    })
    .join('');
  return `<section class="toc"><h1 style="margin-top:0">Contents</h1><ol>${items}</ol></section>`;
}

const bodyDoc = (toc) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${meta.title}</title><style>${css}</style>
<script src="${pathToFileURL(mermaidJs).href}"></script></head><body>${toc}${bodyHtml}</body></html>`;

// ---------------------------------------------------------------- render
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--allow-file-access-from-files'],
});

async function render(html, file, withFooter) {
  const tmp = path.join(reportDir, `.${path.basename(file)}.html`);
  fs.writeFileSync(tmp, html);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await page.evaluate(async () => {
    if (!window.mermaid) return;
    window.mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      flowchart: { htmlLabels: true, curve: 'basis', useMaxWidth: true, nodeSpacing: 28, rankSpacing: 45, wrappingWidth: 400 },
      markdownAutoWrap: false,
      themeVariables: {
        fontFamily: 'Avenir Next, Helvetica Neue, Arial, sans-serif',
        fontSize: '15px',
        primaryColor: '#ecf5f5',
        primaryBorderColor: '#0f5f63',
        primaryTextColor: '#1c1917',
        lineColor: '#57534e',
        clusterBkg: '#fbfaf7',
        clusterBorder: '#0f5f63',
      },
    });
    await window.mermaid.run({ querySelector: '.mermaid' });
  });
  await page.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r))))));
  const errors = await page.evaluate(() => [...document.querySelectorAll('.mermaid')].filter((e) => !e.querySelector('svg')).length);
  if (errors) throw new Error(`${errors} Mermaid diagram(s) failed to render`);
  await page.pdf({
    path: file,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: withFooter,
    headerTemplate: '<div></div>',
    footerTemplate: withFooter
      ? `<div style="width:100%;font-size:8pt;font-family:Helvetica,Arial,sans-serif;color:#78716c;padding:0 20mm;display:flex;justify-content:space-between;">
           <span>PawCare – Cat Shelter Shifts · ${meta.course} · ${meta.student}</span>
           <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`
      : '<div></div>',
    outline: true,
    tagged: true,
  });
  await page.close();
  fs.unlinkSync(tmp);
}

async function pageTexts(file) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)) }).promise;
  const texts = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const tc = await (await doc.getPage(i)).getTextContent();
    texts.push(tc.items.map((it) => it.str).join('').normalize('NFKC').replace(/\s+/g, ''));
  }
  return texts;
}

// Whitespace is removed on both sides: pdfjs splits ligatures (fi, fl) into separate items.
const norm = (s) => s.normalize('NFKC').replace(/\s+/g, '');
const tmpBody = path.join(reportDir, '.body.pdf');
const coverPdf = path.join(reportDir, '.cover.pdf');

// Pass 1: placeholder page numbers, find where each heading lands.
await render(bodyDoc(tocHtml(null)), tmpBody, true);
const texts = await pageTexts(tmpBody);
// Page 1 of the body holds the contents list and project information; sections start after it.
const pages = {};
let from = 1;
for (const h of headings) {
  const needle = norm(h.text);
  for (let i = from; i < texts.length; i++) {
    if (texts[i].includes(needle)) {
      pages[h.id] = i + 1;
      from = i;
      break;
    }
  }
}
const missing = headings.filter((h) => !pages[h.id]).map((h) => h.text);
if (missing.length) console.warn('TOC: page not found for', missing);

// Pass 2: real numbers (the TOC has the same length, so pages do not move).
await render(bodyDoc(tocHtml(pages)), tmpBody, true);
await render(coverHtml, coverPdf, false);

const out = await PDFDocument.create();
for (const f of [coverPdf, tmpBody]) {
  const src = await PDFDocument.load(fs.readFileSync(f));
  (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
}
out.setTitle(`${meta.title} – ${meta.subtitle}`);
out.setAuthor(meta.student);
out.setSubject(`${meta.course}, ${meta.institution}`);
out.setCreator('scripts/build-report-pdf.mjs (marked, mermaid, Chrome)');
fs.writeFileSync(outPdf, await out.save());
fs.unlinkSync(tmpBody);
fs.unlinkSync(coverPdf);
await browser.close();
console.log(`Wrote ${outPdf} – ${out.getPageCount()} pages (1 cover + ${out.getPageCount() - 1} numbered)`);
