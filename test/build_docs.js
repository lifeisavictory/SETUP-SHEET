/*
  Builds the documentation for the ZIP archive: every Markdown document (the source, shown by GitHub) becomes
  a standalone HTML page that an ordinary user opens in a browser (the .md files are left out of the ZIP).
    Dokumentace.html         ← docs/README.md (entry page in the root of the archive)
    docs/*.html              ← docs/*.md, CHANGELOG*.md, SECURITY.md
  Run after a change of the documentation: npm run docs
  (test/sheet.test.js fails while a committed page is out of date.)

  The converter knows exactly the Markdown the documentation uses – headings (with an <a id> anchor), paragraphs,
  **bold**, *italic*, `code`, [links](…), tables, "- " lists, ``` code blocks, the "> [!CAUTION]" alert and
  <div align="center"> blocks – and nothing else. All text is escaped; no HTML from the documents passes through
  except these known forms. The pages have no script and a Content-Security-Policy like the downloaded sheet.
*/
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const PROJECT = 'https://github.com/lifeisavictory/SETUP-SHEET';
// [source, page, language]
const DOCS = [
  ['docs/README.md', 'Dokumentace.html', 'cs'],
  ['docs/README.en.md', 'docs/index.en.html', 'en'],
  ['docs/user-guide.md', 'docs/user-guide.html', 'cs'],
  ['docs/user-guide.en.md', 'docs/user-guide.en.html', 'en'],
  ['docs/reference.md', 'docs/reference.html', 'cs'],
  ['docs/reference.en.md', 'docs/reference.en.html', 'en'],
  ['CHANGELOG.md', 'docs/changelog.html', 'cs'],
  ['CHANGELOG.en.md', 'docs/changelog.en.html', 'en'],
  ['SECURITY.md', 'docs/security.html', 'cs'],
];
const PAGE_OF = new Map(DOCS.map(([source, page]) => [source, page]));
// documents that are not in the archive: links to them lead to the project on GitHub
const ON_GITHUB = { 'README.md': PROJECT, 'README.en.md': `${PROJECT}/blob/main/README.en.md` };
const CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";

const escapeHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// a link of a document → the address in its page: another document → its page, a file of the archive → that file,
// README → GitHub, an address or an anchor stays
function linkTarget(href, source, page) {
  if (/^(https?:|#)/.test(href)) return href;
  const [file, anchor] = href.split('#');
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(source), file));
  const hash = anchor ? `#${anchor}` : '';
  if (ON_GITHUB[target]) return ON_GITHUB[target] + hash;
  const resolved = PAGE_OF.get(target) || target;
  if (!PAGE_OF.has(target) && !fs.existsSync(path.join(ROOT, target))) throw new Error(`${source}: link to a missing file ${href}`);
  return path.posix.relative(path.posix.dirname(page), resolved) + hash;
}

// inline text: `code`, [link](address), **bold**, *italic*; everything else escaped
function inline(text, source, page) {
  return text.split(/(`[^`]*`)/).map(part => {
    if (/^`[^`]*`$/.test(part)) return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
    let s = escapeHtml(part.replace(/\\\|/g, '|'));
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, href) => `<a href="${escapeHtml(linkTarget(href.replace(/&amp;/g, '&'), source, page))}">${label}</a>`);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');
    return s;
  }).join('');
}

// table cells of a row "| a | b |" (an escaped "\|" is part of a cell)
const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.trim());

function toHtml(markdown, source, page, lang) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let title = '';
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (line.trim() === '') { i++; continue; }
    if (line === '<div align="center">') { out.push('<div class="center">'); i++; continue; }
    if (line === '</div>') { out.push('</div>'); i++; continue; }
    if (line.startsWith('```')) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
      i++;
      continue;
    }
    const heading = /^(#{1,3}) (?:<a id="([a-z0-9-]+)"><\/a>)?(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      if (level === 1 && !title) title = heading[3].replace(/^\P{L}+/u, '').trim();
      out.push(`<h${level}${heading[2] ? ` id="${heading[2]}"` : ''}>${inline(heading[3], source, page)}</h${level}>`);
      i++;
      continue;
    }
    if (line.startsWith('>')) {
      const quote = [];
      for (; i < lines.length && lines[i].startsWith('>'); i++) quote.push(lines[i].replace(/^> ?/, ''));
      const caution = quote[0] === '[!CAUTION]';
      const paragraphs = (caution ? quote.slice(1) : quote).join('\n').split(/\n\s*\n/).filter(p => p.trim());
      const body = paragraphs.map(p => `<p>${inline(p.split('\n').join(' '), source, page)}</p>`).join('\n');
      out.push(caution
        ? `<div class="caution"><p class="caution-title">⛔ ${lang === 'cs' ? 'Upozornění' : 'Caution'}</p>\n${body}\n</div>`
        : `<blockquote>\n${body}\n</blockquote>`);
      continue;
    }
    if (line.startsWith('|')) {
      const rows = [];
      for (; i < lines.length && lines[i].startsWith('|'); i++) rows.push(cells(lines[i]));
      const align = rows[1].map(c => (/^:-+:$/.test(c) ? ' class="c"' : ''));
      const td = (tag, row) => `<tr>${row.map((c, k) => `<${tag}${align[k] || ''}>${inline(c, source, page)}</${tag}>`).join('')}</tr>`;
      const head = rows[0].some(c => c !== '') ? `<thead>${td('th', rows[0])}</thead>` : '';
      out.push(`<table>${head}<tbody>\n${rows.slice(2).map(r => td('td', r)).join('\n')}\n</tbody></table>`);
      continue;
    }
    if (line.startsWith('- ')) {
      const items = [];
      for (; i < lines.length && lines[i].startsWith('- '); i++) items.push(`<li>${inline(lines[i].slice(2), source, page)}</li>`);
      out.push(`<ul>\n${items.join('\n')}\n</ul>`);
      continue;
    }
    const paragraph = [];
    for (; i < lines.length && lines[i].trim() !== '' && !/^(#{1,3} |```|>|\||- |<div align="center">$|<\/div>$)/.test(lines[i]); i++) paragraph.push(lines[i]);
    out.push(`<p>${inline(paragraph.join(' '), source, page)}</p>`);
  }
  const back = lang === 'cs'
    ? `Stránka vytvořená ze souboru <code>${source}</code>. Projekt: <a href="${PROJECT}">${PROJECT.replace('https://', '')}</a> · © 2026 lifeisavictory, licence MIT (soubor <code>LICENSE</code>).`
    : `Page built from the file <code>${source}</code>. Project: <a href="${PROJECT}">${PROJECT.replace('https://', '')}</a> · © 2026 lifeisavictory, MIT licence (file <code>LICENSE</code>).`;
  return `<!DOCTYPE html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${escapeHtml(title)}</title>
<style>
body { font-family: "Segoe UI", Arial, sans-serif; margin: 0; background: #E3E7ED; color: #1F2937; line-height: 1.5; }
.page { max-width: 1000px; margin: 24px auto; padding: 28px 36px; background: #fff; box-shadow: 0 2px 12px rgba(0, 0, 0, .15); border-radius: 6px; }
h1 { color: #13263F; font-size: 28px; margin: 8px 0 16px; }
h2 { color: #1E3A5F; font-size: 21px; margin: 32px 0 12px; padding-bottom: 4px; border-bottom: 2px solid #7FB3F5; }
h3 { color: #1E3A5F; font-size: 17px; margin: 22px 0 8px; }
a { color: #2563EB; }
code { background: #F1F5F9; border-radius: 4px; padding: 1px 5px; font-size: 90%; }
pre { background: #F1F5F9; border-radius: 6px; padding: 12px 16px; overflow-x: auto; }
pre code { background: none; padding: 0; }
table { border-collapse: collapse; margin: 12px 0; }
th, td { border: 1px solid #CBD5E1; padding: 6px 10px; vertical-align: top; text-align: left; }
th { background: #EEF2F7; }
td.c, th.c { text-align: center; }
.center { text-align: center; }
.center table { margin-left: auto; margin-right: auto; }
.caution { border: 1px solid #FCA5A5; border-left: 6px solid #DC2626; background: #FEF2F2; border-radius: 6px; padding: 4px 16px; margin: 16px 0; }
.caution-title { color: #B91C1C; font-weight: 700; margin: 8px 0 4px; }
footer { max-width: 1000px; margin: 0 auto 24px; padding: 0 36px; font-size: 12px; color: #4B5563; }
@media print { body { background: #fff; } .page { box-shadow: none; margin: 0; padding: 0; } }
</style>
</head>
<body>
<main class="page">
${out.join('\n')}
</main>
<footer>${back}</footer>
</body>
</html>
`;
}

// All pages: { page path → HTML }.
function buildDocs() {
  return new Map(DOCS.map(([source, page, lang]) => [page, toHtml(fs.readFileSync(path.join(ROOT, source), 'utf8'), source, page, lang)]));
}

if (require.main === module) {
  for (const [page, html] of buildDocs()) {
    fs.writeFileSync(path.join(ROOT, page), html);
    console.log(`written ${page} (${Buffer.byteLength(html)} bytes)`);
  }
}

module.exports = { DOCS, CSP, buildDocs };
