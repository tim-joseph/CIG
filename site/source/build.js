/* Builds ../index.html (site/index.html) from index.src.html: every \( … \) and \[ … \] outside <script> and <style> becomes
   MathJax 3.2.2 SVG (currentColor, so it follows the theme; \class{life|epi|cig}{…} picks up the page's colours). */
const fs = require('fs');
const path = require('path');
const { mathjax } = require('mathjax-full/js/mathjax.js');
const { TeX } = require('mathjax-full/js/input/tex.js');
const { SVG } = require('mathjax-full/js/output/svg.js');
const { liteAdaptor } = require('mathjax-full/js/adaptors/liteAdaptor.js');
const { RegisterHTMLHandler } = require('mathjax-full/js/handlers/html.js');
const { AllPackages } = require('mathjax-full/js/input/tex/AllPackages.js');

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', {
  InputJax: new TeX({ packages: AllPackages }),
  OutputJax: new SVG({ fontCache: 'local' })
});
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const label = (tex) => tex.replace(/\\class\{[a-z]+\}/g, '').replace(/\\(,|;|!|quad|qquad)/g, ' ').replace(/\s+/g, ' ').trim();

let n = 0;
function render(tex, display) {
  n++;
  const node = doc.convert(tex, { display });
  let svg = adaptor.innerHTML(node);
  svg = svg.replace(/<svg /, '<svg aria-hidden="true" ');
  const cls = display ? 'tex tex-d' : 'tex';
  return '<span class="' + cls + '" role="img" aria-label="' + esc(label(tex)) + '">' + svg + '</span>';
}

const src = fs.readFileSync(path.join(__dirname, 'index.src.html'), 'utf8');
/* leave scripts and styles alone */
const parts = src.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
let out = parts.map((p, i) => {
  if (i % 2) return p;
  return p
    .replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => render(t.trim(), true))
    .replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => render(t.trim(), false));
}).join('');

const logos = JSON.parse(fs.readFileSync(path.join(__dirname, 'logos.json'), 'utf8'));
out = out.replace('<!--KIT-->', logos.KIT).replace('<!--FZI-->', logos.FZI);

const ids = out.match(/id="MJX-[^"]+"/g) || [];
const dup = ids.length - new Set(ids).size;
fs.writeFileSync(path.join(__dirname, '..', 'index.html'), out);
console.log('formulas', n, 'bytes', out.length, 'duplicate MathJax ids', dup);
