// Writes the expertise and project cards into index.html as static HTML and refreshes sitemap.xml.
// Run after editing PROJECTS or XP: node tools/prerender.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const file = new URL('index.html', root);
let html = fs.readFileSync(file, 'utf8');
const start = html.indexOf('const I=(n,a)=>'), end = html.indexOf('/* modal */', start);
if (start < 0 || end < 0) throw new Error('render script markers not found');
const nodes = {};
const doc = { querySelector: s => (nodes[s] ??= { innerHTML: '', addEventListener() {} }) };
new Function('document', 'matchMedia', html.slice(start, end))(doc, () => ({ matches: false }));
for (const id of ['xp', 'pgrid']) {
  const body = nodes['#' + id]?.innerHTML;
  if (!body) throw new Error('nothing rendered for #' + id);
  const re = new RegExp(`(<div class="[^"]*" id="${id}">)(?:<!--pre-->[\\s\\S]*?<!--/pre-->)?(</div>)`);
  if (!re.test(html)) throw new Error('container not found: ' + id);
  html = html.replace(re, (_, a, b) => `${a}<!--pre-->${body}<!--/pre-->${b}`);
}
fs.writeFileSync(file, html);
const url = html.match(/rel="canonical" href="([^"]+)"/)[1];
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(new URL('sitemap.xml', root),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}</loc><lastmod>${day}</lastmod></url>
</urlset>
`);
console.log('ok', (html.match(/<article/g) || []).length - 1, 'project cards');
