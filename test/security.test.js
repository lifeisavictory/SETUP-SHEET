/*
  SECURITY TESTS
  Ensure that neither setup_sheet.html nor the downloaded setup sheet can put the computer they are opened on at risk:
   - no network communication, no external resources (CSP + code checks),
   - no execution of code from export data (text is inserted as text only),
   - the downloaded sheet contains no script, link or event handler; images only as embedded PNG,
   - the page stores nothing in the browser or on disk (except the download the user asks for),
   - the report template data_export_report.htm is plain text and its fields match parseExport().
  If a test fails after a code change, the change must be assessed for security – do not just adjust the test.
*/
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const { ROOT, PAGE, SAMPLE_DIR, openPage, sampleFiles, makeFile, download } = require('./helpers');
const { EXAMPLE, MERGED_EXAMPLE } = require('./build_example');
const { scriptHash } = require('./csp_hash');

// Expected CSP rules – changing them is a security decision, not a test update.
// The page allows only its own script by hash; when the script changes, run: npm run csp-hash
const PAGE_CSP  = `default-src 'none'; script-src ${scriptHash(PAGE)}; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`;
const SHEET_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'";

// Tags that must not appear in the page or the sheet (they load foreign content, run code or submit data).
const FORBIDDEN_TAGS = ['iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'form', 'input[formaction]',
                        'link', 'base', 'svg', 'math', 'video', 'audio', 'source', 'track', 'portal', 'template'];

const script = (() => {
  const s = [...PAGE.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)];
  assert.equal(s.length, 1, 'the page must have exactly one <script>');
  return s[0][1];
})();
const markup = PAGE.replace(script, '');   // HTML and CSS without the script body


// ===== static checks of setup_sheet.html =====

test('page: CSP is correct and takes effect before any style or script loads', () => {
  const d = new JSDOM(PAGE).window.document;   // scripts are not executed
  const csp = [...d.querySelectorAll('meta[http-equiv]')];
  assert.equal(csp.length, 1, 'exactly one meta http-equiv (CSP), no refresh etc.');
  assert.equal(csp[0].getAttribute('http-equiv'), 'Content-Security-Policy');
  assert.doesNotMatch(csp[0].getAttribute('content'), /script-src[^;]*unsafe/, 'scripts allowed only by hash, never unsafe-inline/unsafe-eval');
  assert.equal(csp[0].getAttribute('content'), PAGE_CSP, 'the script hash in the CSP is out of date – run: npm run csp-hash');
  assert.equal(csp[0].parentElement, d.head);
  const pos = re => PAGE.search(re);
  assert.ok(pos(/<meta http-equiv="Content-Security-Policy"/) < pos(/<style/), 'CSP must come before the first <style>');
  assert.ok(pos(/<meta http-equiv="Content-Security-Policy"/) < pos(/<script/), 'CSP must come before <script>');
});

test('page: no external resources, dangerous tags or event handlers in the HTML', () => {
  assert.doesNotMatch(PAGE, /https?:\/\//i, 'no http(s):// addresses');
  assert.doesNotMatch(markup, /<script\b[^>]*\bsrc\s*=/i, 'the script must not be loaded from a file');
  assert.doesNotMatch(markup, /\s(src|href|action|formaction|poster|background|srcset|data)\s*=/i, 'no links in the HTML');
  assert.doesNotMatch(markup, /\son[a-z]+\s*=/i, 'no onclick= etc. in the HTML');
  assert.doesNotMatch(markup, /@import|url\s*\(|expression\s*\(/i, 'CSS must not load anything');
  const d = new JSDOM(PAGE).window.document;
  for (const t of FORBIDDEN_TAGS) assert.equal(d.querySelector(t), null, `forbidden tag <${t}>`);
});

test('script: uses nothing that goes over the network, runs text as code or stores data', () => {
  const forbidden = {
    'inserting HTML from text': /\binnerHTML\b|\bouterHTML\s*=|insertAdjacentHTML|document\.write|createContextualFragment|DOMParser|srcdoc/,
    'running text as code': /\beval\s*\(|\bFunction\s*\(|set(Timeout|Interval)\s*\(\s*['"`]|javascript:/,
    'network communication': /\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon|RTCPeerConnection|\bimport\s*\(|importScripts|\bWorker\s*\(/,
    'navigation and windows': /\blocation\b|window\.open|\bopen\s*\(|postMessage|history\./,
    'browser storage': /localStorage|sessionStorage|indexedDB|document\.cookie|\bcaches\b/,
    'disk and clipboard access': /show(Open|Save)FilePicker|showDirectoryPicker|createWritable|navigator\.clipboard|execCommand/,
  };
  for (const [what, re] of Object.entries(forbidden)) assert.doesNotMatch(script, re, `forbidden: ${what}`);
});

test('script: elements are created only from allowed tags, attributes are never event handlers', () => {
  // select + option: drop-down lists of the pairing table in "Spojení listů" – allowed by the user's explicit decision
  // (2026-12-14); they show text only, run nothing and lead nowhere
  const ALLOWED = new Set(['div', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'b', 'img', 'a', 'select', 'option']);
  const calls = [...script.matchAll(/(?<!function )\bel\(\s*([^,)]*)/g)].map(m => m[1].trim());
  assert.ok(calls.length > 10);
  for (const c of calls) {
    const m = /^'([a-z0-9]+)'$/.exec(c);
    assert.ok(m, `el() must get the tag as a literal string, not ${c}`);
    assert.ok(ALLOWED.has(m[1]), `tag not allowed: el('${m[1]}')`);
  }
  assert.equal((script.match(/createElement\(/g) || []).length, 1, 'elements are created only via el()');
  // object keys only (after "{" or ","), so English words like "once:" in comments do not match
  assert.doesNotMatch(script, /[{,]\s*['"]?on[a-z]+['"]?\s*:/i, 'el() must not get an onXxx attribute');
  // the only link = downloading the sheet via a blob: URL; the only outerHTML read = building the downloaded file
  assert.equal((script.match(/\bhref\b/g) || []).length, 1);
  assert.match(script, /el\('a', \{ href: url, download: current\.name\(without\.private\) \}\)/);
  assert.match(script, /const url = URL\.createObjectURL\(blob\)/);
  assert.equal((script.match(/outerHTML/g) || []).length, 1);
  assert.match(script, /<body>\\n' \+ sheet\.outerHTML \+/, 'the sheet for the file (fileSheet), not the shown one');
});


// ===== checks of the generated sheet (on the page and downloaded) =====

// Checks any DOM subtree: allowed tags only, no onXxx, images only as embedded PNG, no links.
function checkDom(root, label) {
  for (const t of FORBIDDEN_TAGS) assert.equal(root.querySelector(t), null, `${label}: forbidden tag <${t}>`);
  for (const e of root.querySelectorAll('*')) {
    for (const a of e.attributes) {
      assert.ok(!/^on/i.test(a.name), `${label}: attribute ${a.name} on <${e.localName}>`);
      assert.doesNotMatch(a.value, /javascript:|vbscript:/i, `${label}: ${a.name}="${a.value}"`);
    }
    if (e.localName === 'img') assert.match(e.getAttribute('src'), /^data:image\/png;base64,[A-Za-z0-9+/]+=*$/, `${label}: image only as embedded PNG`);
    if (e.localName === 'meta' && e.hasAttribute('http-equiv')) assert.equal(e.getAttribute('http-equiv'), 'Content-Security-Policy', `${label}: meta http-equiv`);
  }
}

// Checks the downloaded file as a whole.
function checkDownloaded(html) {
  // addresses may appear only as text from the export (harmless); styles and attributes must not contain them
  assert.doesNotMatch(html, /<script/i, 'the downloaded sheet must not contain a script');
  const d = new JSDOM(html).window.document;
  for (const s of d.querySelectorAll('style')) assert.doesNotMatch(s.textContent, /@import|url\s*\(|:\/\//i, 'sheet styles must not load anything');
  const meta = [...d.head.querySelectorAll('meta')];
  assert.equal(meta[0].getAttribute('charset'), 'utf-8');
  assert.equal(meta[1].getAttribute('http-equiv'), 'Content-Security-Policy');
  assert.equal(meta[1].getAttribute('content'), SHEET_CSP);
  assert.equal(meta.length, 2);
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<style'), 'CSP must come before the style');
  assert.equal(d.querySelectorAll('style').length, 1);
  assert.equal(d.querySelectorAll('a, [href], [src]:not(img)').length, 0, 'the downloaded sheet must not contain links');
  checkDom(d.documentElement, 'downloaded sheet');
}

test('sample export: the sheet on the page and the downloaded file are safe', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  checkDom(w.document.getElementById('output'), 'preview');
  checkDownloaded((await download(w)).html);
});

test('empty sheet for tools added by hand: the page and the downloaded file are safe', async () => {
  const w = openPage();
  for (const withHeader of [false, true]) {
    w.createBlankSheet(3, withHeader);
    checkDom(w.document.getElementById('output'), 'empty sheet preview');
    checkDownloaded((await download(w)).html);
  }
});

test('sheet filled in on screen: fields accept plain text only, typed code stays text, the download is static', async () => {
  const w = openPage();
  let executed = 0;
  w.alert = () => { executed++; };
  const typed = '<script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)">x</a>';
  for (const show of [() => w.createBlankSheet(2, true), () => w.processFiles(sampleFiles(w, 'generated_files/'))]) {
    await show();
    w.addBlankTool();   // only does something for an empty sheet
    const fields = [...w.document.querySelectorAll('[contenteditable]')];
    // "true" would let the user paste HTML (images, links) copied from another page; plaintext-only takes plain text only
    assert.ok(fields.length > 0);
    assert.ok(fields.every(c => c.getAttribute('contenteditable') === 'plaintext-only'));
    assert.ok(fields.every(c => c.closest('#output .sheet')), 'only fields of the sheet are editable');
    for (const c of fields) {   // what the browser puts into a plaintext-only field: text, reported by an input event
      c.textContent = typed;
      c.dispatchEvent(new w.InputEvent('input', { bubbles: true }));
    }
    checkDom(w.document.getElementById('output'), 'filled-in sheet');
    const { html } = await download(w);
    checkDownloaded(html);
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'typed code is saved as text');
    assert.doesNotMatch(html, /contenteditable/i, 'the downloaded sheet cannot be edited');
  }
  // the hide option rebuilds the sheet from the remembered edits – still text only
  const c = w.document.getElementById('hidePrivate');
  c.checked = true;
  c.dispatchEvent(new w.Event('change'));
  checkDom(w.document.getElementById('output'), 'rebuilt filled-in sheet');
  assert.ok(w.document.querySelector('#output .ops td:not(.no)').textContent === typed);
  assert.equal(executed, 0, 'nothing may be executed');
});

test('example results in example/ are safe like any downloaded sheet', () => {
  for (const file of [EXAMPLE, MERGED_EXAMPLE]) checkDownloaded(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
});

test('malicious export: code in the data is never executed or inserted as HTML', async () => {
  const w = openPage();
  let executed = 0;
  w.alert = () => { executed++; };

  const attacks = [
    '<script>alert(1)</script>', '"><img src=x onerror=alert(2)>', '</style><script>alert(3)</script>',
    '<iframe src=https://example.com></iframe>', '<a href="javascript:alert(4)">click</a>',
    '<meta http-equiv="refresh" content="0;url=https://example.com">', '<svg onload=alert(5)>', '<!--', ']]>',
  ];
  const prj = ['PRJ', attacks[0], attacks[1], 'date', 'C:\\x\\', 'pp', attacks[5], attacks[6], '00:01:00', 'javascript:alert(6)'];
  const op = (t, code, description) => ['OP', t, 'Type', code, '10', '0', '80', '60', '40', attacks[3], 'Kap', '1000', '100', '0', '0', '0', '00:00:30', description].join('|');
  const exportText = [prj.join('|'),
    op('1"><svg onload=alert(7)>', attacks[2], attacks[4]),
    op('2', 'K2', attacks[7]),
    op('3', attacks[8], attacks.join(' '))].join('\r\n');

  const png = fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image2.png'));
  await w.processFiles([
    makeFile(w, 'evil"><script>alert(8)<\\script>.htm', exportText),
    makeFile(w, 'operation_image1.png', '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(9)"><script>alert(10)</script></svg>'),
    makeFile(w, 'operation_image2.png', png),
    makeFile(w, 'logo.png', '<html><script>alert(11)</script></html>'),
  ]);

  const d = w.document;
  assert.equal(d.querySelectorAll('script').length, 1, 'only the page\'s own script may remain on the page');
  checkDom(d.body, 'page');

  const sheet = d.querySelector('#output .sheet');
  assert.ok(sheet, 'the sheet should be created');
  for (const a of attacks.slice(0, 8)) assert.ok(sheet.textContent.includes(a), `the attack must be shown as text only: ${a}`);
  // fake "images" that are not PNG are rejected
  assert.equal(sheet.querySelector('.hdr .logo img'), null, 'a fake logo must not be used');
  assert.equal(sheet.querySelector('img[alt="Operace 1"]'), null, 'a fake operation image must not be used');
  assert.ok(sheet.querySelector('img[alt="Operace 2"]'), 'a genuine PNG is used');

  const { fileName, html } = await download(w);
  assert.match(fileName, /_setup_sheet\.html$/);
  checkDownloaded(html);
  assert.equal(executed, 0, 'nothing may be executed');
});

test('oversized image (over 10 MB) is rejected, even if it looks like a PNG', async () => {
  const w = openPage();
  const hugePng = Buffer.alloc(11 * 1024 * 1024);
  Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]).copy(hugePng);   // PNG signature at the start
  await w.processFiles([
    makeFile(w, 'a.htm', 'OP|1|Type|K|10|0|80|60|40|Op|Kap|1000|100|0|0|0|00:00:30|'),
    makeFile(w, 'operation_image1.png', hugePng),
  ]);
  const sheet = w.document.querySelector('#output .sheet');
  assert.ok(sheet);
  assert.equal(sheet.querySelector('img[alt="Operace 1"]'), null);
  assert.ok(sheet.querySelector('.img-missing'));
});

test('images together over 100 MB stop processing with a message instead of filling the memory', async () => {
  const w = openPage();
  const png = fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image1.png'));
  const op = n => `OP|1|Type|K|10|0|80|60|40|Op|Kap|1000|100|0|0|0|00:00:30|${n}`;
  const files = [makeFile(w, 'a.htm', Array.from({ length: 11 }, (_, i) => op(i + 1)).join('\n'))];
  for (let i = 1; i <= 11; i++) {
    const f = makeFile(w, `operation_image${i}.png`, png);
    Object.defineProperty(f.file, 'size', { value: 9.5 * 1024 * 1024 });   // 11 × 9.5 MB, each under the 10 MB limit
    files.push(f);
  }
  await w.processFiles(files);
  assert.equal(w.document.querySelector('#output .sheet'), null);
  assert.match(w.document.getElementById('status').textContent, /Obrázky mají dohromady více než 100 MB/);
});

test('crafted export with very long numbers does not freeze the page (no ReDoS)', async () => {
  const w = openPage();
  const long = '1'.repeat(200000) + 'x';   // took minutes with the former regular expression
  let t = Date.now();
  assert.ok(Number.isNaN(w.parseNumber(long)));
  assert.equal(w.sumTimes([long + ':00']), '-');
  await w.processFiles([makeFile(w, 'a.htm', `OP|${long}|Type|K|10|0|80|60|40|Op|Kap|1000|100|0|0|0|${long}|`)]);
  assert.ok(w.document.querySelector('#output .sheet'));
  assert.ok(Date.now() - t < 1000, `processing took ${Date.now() - t} ms`);
  // the numbers accepted stay the same
  for (const [s, v] of [['12', 12], ['12.5', 12.5], ['5.', 5], ['.5', 0.5], ['-3.2e4', -32000], [' +7 ', 7]]) assert.equal(w.parseNumber(s), v, s);
  for (const s of ['1.2.3', 'e5', '.', '', '1,5', '00:10', '0x10', 'Infinity']) assert.ok(Number.isNaN(w.parseNumber(s)), s);
});


// ===== the VISI report template data_export_report.htm =====
// The template is distributed with the application and opened by VISI and possibly in a browser.
// It must stay plain text, and its fields must stay in the order parseExport() expects.

const TEMPLATE = fs.readFileSync(path.join(ROOT, 'data_export_report.htm'));

test('template: plain text only – no script, link, attribute or external resource', () => {
  assert.ok(TEMPLATE.every(b => b === 0x0A || b === 0x0D || (b >= 0x20 && b < 0x7F)),
            'only printable ASCII (no encoding tricks, no control characters)');
  const text = TEMPLATE.toString('latin1');
  const tags = [...text.matchAll(/<[^>]*>/g)].map(m => m[0].toLowerCase());
  const allowed = ['html', 'head', 'title', 'body', 'pre', 'operation_loop'];
  for (const t of tags) {
    const name = t.match(/^<\/?([a-z_]+)>$/);
    assert.ok(name && allowed.includes(name[1]), `only plain tags without attributes are allowed: ${t}`);
  }
  assert.doesNotMatch(text, /:\/\/|javascript:|url\s*\(|@import|\son[a-z]+\s*=/i, 'no addresses, handlers or CSS loading');
  assert.doesNotMatch(text, /<!--|<!\[|&#?\w+;/, 'no comments, CDATA or character references');
});

test('template: one PRJ and one OP line whose fields match parseExport()', () => {
  const text = TEMPLATE.toString('latin1');
  const lines = text.split(/\r\n|\n|\r/).map(l => l.trim());
  assert.equal(lines.filter(l => /^PRJ\|/.test(l)).length, 1, 'exactly one PRJ line');
  assert.equal(lines.filter(l => /^OP\|/.test(l)).length, 1, 'exactly one OP line');
  assert.match(text, /<operation_loop>\s*OP\|[^\n]*\s*<\/operation_loop>/, 'the OP line is inside <operation_loop>');

  // replace every {Variable} by its name, so each parsed field shows which VISI variable it came from
  const w = openPage();
  const data = w.parseExport(text.replace(/\{(\w+)\}/g, '$1'));
  assert.deepEqual([...data.prj].slice(0, 10), ['PRJ', 'Prj_Remark', 'Prj_Author', 'Prj_CreationDate', 'Prj_Wkf_Path\\',
    'NCM_PostProcessorName', 'NCM_MachineDescription', 'Prj_ToolsListRemark', 'Prj_GEN_Feed_Time', 'Visilogo']);
  assert.equal(data.operationCount, 1);
  const op = data.tools.get(data.sortedKeys[0])[0];
  assert.deepEqual({ ...op }, {
    no: 1, t: 'Tool_StorePos', type: 'Tool_SubType_String', code: 'Tool_InternalCode1', diameter: 'Tool_Diameter',
    radius: 'Tool_CornerRadius', length: 'Tool_Length', overhang: 'ToolHld_Presetting', usableLength: 'Tool_UsableLength',
    operation: 'GEN_OpType', coolant: 'Cc_Coolant_Name', spindleSpeed: 'Cc_SpindleSpeed', feedRate: 'Cc_Feedrates1',
    sideAllowance: 'GEN_SideAllowance', bottomAllowance: 'GEN_BottomAllowance', minZ: 'GEN_MinZ', time: 'Tp_FeedTime',
    description: 'Operation_Remark',
  });
});


// ===== "Editace listu": a downloaded sheet opened again is untrusted input =====

// the data comment of a downloaded sheet, and a sheet with other data put into it (escaped as the page writes it)
const DATA = /<!-- SETUP-SHEET-DATA v3\n([^<>]*)\n-->/;
const escapeData = json => json.replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
const withData = (source, data) => source.replace(DATA, () => `<!-- SETUP-SHEET-DATA v3\n${escapeData(JSON.stringify(data))}\n-->`);
const dataOf = html => JSON.parse(DATA.exec(html)[1]);

test('Editace listu: a crafted sheet gets only text and checked PNG images into the page, odd data is refused', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const { html } = await download(w);
  const data = dataOf(html);
  assert.doesNotMatch(DATA.exec(html)[1], /[<>]/, 'the stored data cannot end the comment early or contain HTML');
  assert.equal(html.split('-->').length, 2, 'the data comment is the only one and ends where it should');

  // code in every kind of text of the data; an SVG with a script in place of an operation image; a script added to the file
  const attack = '<img src=x onerror=alert(1)><script>alert(2)</script>javascript:alert(3)';
  const crafted = structuredClone(data);
  crafted.header.machine = attack;
  crafted.notes.note = attack;
  crafted.tools[0].name = attack;
  crafted.tools[0].memo = attack;
  crafted.tools[0].ops[0].operation = attack;
  crafted.tools[0].ops[1].description = attack;
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(4)"/>').toString('base64');
  const file = withData(html, crafted)
    .replace(/(<img src="data:image\/png;base64,)[A-Za-z0-9+/=]*(" alt="Operace 1">)/, `$1${svg}$2`)
    .replace('</body>', '<script>alert(5)</script><img src=x onerror=alert(6) alt="Operace 2"></body>');

  const w2 = openPage();
  await w2.editSheet([makeFile(w2, 'x_setup_sheet.html', file)]);
  const output = w2.document.getElementById('output');
  checkDom(output, 'opened crafted sheet');
  assert.equal(w2.document.querySelectorAll('script').length, 1, 'only the page\'s own script');
  const sheet = output.querySelector('.sheet');
  assert.equal(sheet.textContent.split(attack).length, 9, 'the code is shown as plain text: six cells and two image titles');
  assert.equal(sheet.querySelector('img[alt="Operace 1"]'), null, 'an SVG in place of a PNG is not used');
  assert.ok(sheet.querySelector('img[alt="Operace 2"]').getAttribute('src').startsWith('data:image/png;base64,iVBOR'), 'the genuine PNG is used');
  checkDownloaded((await download(w2)).html);

  // HTML put into the comment unescaped is not taken as data at all
  await w2.editSheet([makeFile(w2, 'x_setup_sheet.html', html.replace(DATA, () => `<!-- SETUP-SHEET-DATA v3\n${JSON.stringify(crafted)}\n-->`))]);
  assert.match(w2.document.getElementById('status').textContent, /neobsahuje data seřizovacího listu/);
  assert.equal(output.querySelector('.sheet'), null);

  // data that do not have the expected shape open nothing
  const tooLong = 'x'.repeat(5001);
  const tools = change => data.tools.map((t, i) => change(structuredClone(t), i));
  const ops = change => tools(t => ({ ...t, ops: t.ops.map(change) }));
  const emptyTool = { t: '', name: '', code: '', diameter: '', radius: '', length: '', overhang: '', usableLength: '', material: '', totalTime: '', memo: '', ops: [] };
  const row = { no: '', operation: 'x', coolant: '', spindleSpeed: '', feedRate: '', sideAllowance: '', bottomAllowance: '', minZ: '', time: '' };
  const bad = [
    'text', [], { ...data, v: 1 }, { ...data, kind: 'other' }, { ...data, name: '../../x' }, { ...data, name: 'a\\b' },
    { ...data, header: undefined }, { ...data, header: { ...data.header, project: 1 } }, { ...data, notes: undefined },
    { ...data, tools: [] }, { ...data, tools: tools(t => ({ ...t, code: { toString: 'x' } })) },
    { ...data, tools: tools((t, i) => (i === 0 ? { ...t, ops: [] } : t)) },
    { ...data, tools: ops(o => ({ ...o, no: o.no + 1 })) }, { ...data, tools: ops(o => ({ ...o, no: o.no === 2 ? 1 : o.no })) },
    { ...data, tools: ops(o => ({ ...o, no: String(o.no) })) }, { ...data, tools: ops(o => ({ ...o, time: 5 })) },
    { ...data, tools: ops(o => ({ ...o, operation: tooLong })) }, { ...data, tools: ops(o => ({ ...o, noImage: 'yes' })) },
    { ...data, logo: 'yes' },
    { v: 3, app: data.app, kind: 'blank', tools: Array(31).fill(emptyTool) }, { v: 3, app: data.app, kind: 'blank', tools: [{ ...emptyTool, ops: Array(7).fill(row) }] },
    { v: 3, app: data.app, kind: 'blank', tools: [{ ...emptyTool, ops: [{ ...row, no: 1 }] }] }, { v: 3, app: data.app, kind: 'blank', notes: data.notes, tools: [emptyTool] },
    // the version of the application goes into the last line of the sheet: only digits, dots and "+dev"
    { ...data, app: undefined }, { ...data, app: 1 }, { ...data, app: '1.1' }, { ...data, app: '1.1.0-beta' }, { ...data, app: '1.1.0<b>' },
    { ...data, v: 2 },
  ];
  for (const b of bad) {
    await w2.editSheet([makeFile(w2, 'x_setup_sheet.html', withData(html, b))]);
    assert.match(w2.document.getElementById('status').textContent, /poškozená nebo změněná/, JSON.stringify(b).slice(0, 80));
    assert.equal(output.querySelector('.sheet'), null);
  }
});

test('Editace listu, Spojení listů: a crafted merged sheet – its numbers, legend and size are checked, code stays text', async () => {
  const attack = '<img src=x onerror=alert(1)><script>alert(2)</script>';
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const sheet = await download(w);
  await w.mergeSheets([makeFile(w, 'a_setup_sheet.html', sheet.bytes), makeFile(w, 'b_setup_sheet.html', sheet.bytes)]);
  w.document.getElementById('buildMerged').click();
  const { html } = await download(w);
  const data = dataOf(html);
  assert.equal(data.kind, 'merged');

  // code in the legend (sheet name, program numbers) stays text, opened for editing and merged again
  const crafted = structuredClone(data);
  crafted.sources[0].name = attack;
  crafted.sources[1].programs = attack;
  const file = withData(html, crafted);
  const w2 = openPage();
  await w2.editSheet([makeFile(w2, 'x_setup_sheet.html', file)]);
  const output = w2.document.getElementById('output');
  checkDom(output, 'opened crafted merged sheet');
  assert.equal(output.querySelector('.notes .sources').textContent.split(attack).length, 3, 'shown as text, twice');
  checkDownloaded((await download(w2)).html);
  await w2.mergeSheets([makeFile(w2, 'x_setup_sheet.html', file), makeFile(w2, 'c_setup_sheet.html', sheet.bytes)]);
  checkDom(w2.document.getElementById('pairing'), 'pairing with a crafted merged sheet');
  w2.document.getElementById('buildMerged').click();
  checkDom(output, 'merged again');
  assert.ok(output.querySelector('.notes .sources').textContent.includes(attack));
  assert.equal(w2.document.querySelectorAll('script').length, 1, 'only the page\'s own script');

  // numbers "sheet/number" and a legend of an unexpected shape open nothing; the number also goes into alt="Operace …"
  const ops = change => ({ ...data, tools: data.tools.map(t => ({ ...t, ops: t.ops.map(change) })) });
  const firstOp = no => ({ ...data, tools: data.tools.map((t, i) => (i ? t : { ...t, ops: t.ops.map((o, j) => (j ? o : { ...o, no })) })) });
  const bad = [
    { ...data, sources: [] }, { ...data, sources: undefined }, { ...data, sources: 'x' },
    { ...data, sources: data.sources.map((src, i) => ({ ...src, sheet: i + 2 })) }, { ...data, sources: data.sources.map(src => ({ ...src, name: 1 })) },
    { ...data, sources: data.sources.map(src => ({ ...src, app: undefined })) }, { ...data, sources: data.sources.map(src => ({ ...src, app: '<script>' })) },
    ops(o => ({ ...o, no: 1 })), ops(() => ({ ...data.tools[0].ops[0] })),
    firstOp('3/1'), firstOp('0/1'), firstOp('1/0'), firstOp('1/1/1'), firstOp('1/1"><script>alert(1)</script>'), firstOp(`1/${'9'.repeat(7)}`),
    { ...dataOf(sheet.html), sources: data.sources },
  ];
  for (const b of bad) {
    await w2.editSheet([makeFile(w2, 'x_setup_sheet.html', withData(html, b))]);
    assert.match(w2.document.getElementById('status').textContent, /poškozená nebo změněná/, JSON.stringify(b).slice(0, 120));
    assert.equal(output.querySelector('.sheet'), null);
  }

  // a merged sheet larger than the stored data may be (MAX_OPS operations) is not made: it could not be opened again
  const report = dataOf(sheet.html);
  const big = n => withData(sheet.html, { ...report, images: false,
    tools: [{ ...report.tools[0], ops: Array.from({ length: n }, (_, i) => ({ ...report.tools[0].ops[0], no: i + 1 })) }] });
  await w2.mergeSheets([makeFile(w2, 'a_setup_sheet.html', big(2501)), makeFile(w2, 'b_setup_sheet.html', big(2500))]);
  assert.match(w2.document.getElementById('status').textContent, /více než 5000 operací/);
  assert.equal(w2.document.getElementById('pairing').hidden, true);
  await w2.mergeSheets([makeFile(w2, 'a_setup_sheet.html', big(2500)), makeFile(w2, 'b_setup_sheet.html', big(2500))]);
  assert.equal(w2.document.getElementById('pairing').hidden, false, '5000 operations are still fine');
});

test('Spojení listů: code in the sheets stays text in the pairing table, its drop-down lists and the merged sheet', async () => {
  const attack = '<img src=x onerror=alert(1)><script>alert(2)</script>';
  const exportText = t => `PRJ|${attack}|a|d|p|pp|m|l|00:00:10|\nOP|${t}|${attack}|${attack}|${attack}|0|80|60|40|${attack}|Kap|1000|100|0|0|0|00:00:05|${attack}`;
  // a downloaded sheet made from such an export, with the code typed in by hand as well
  const sheetFrom = async (name, t) => {
    const s = openPage();
    await s.processFiles([makeFile(s, name, exportText(t))]);
    for (const c of s.document.querySelectorAll('#output .memo td, #output .notes .note')) {
      c.textContent = attack;
      c.dispatchEvent(new s.InputEvent('input', { bubbles: true }));
    }
    return (await download(s)).bytes;
  };
  const w = openPage();
  await w.mergeSheets([makeFile(w, 'a_setup_sheet.html', await sheetFrom('a.htm', 1)), makeFile(w, 'b_setup_sheet.html', await sheetFrom('b.htm', attack))]);
  const pairing = w.document.getElementById('pairing');
  assert.equal(pairing.hidden, false);
  checkDom(pairing, 'pairing table');
  assert.equal(pairing.querySelectorAll('img, script').length, 0);
  assert.ok([...pairing.querySelectorAll('option')].some(o => o.textContent.includes(attack)), 'shown as text in the drop-down list');
  assert.ok(pairing.querySelector('tbody').textContent.includes(attack), 'shown as text in the table');
  const select = pairing.querySelectorAll('select')[1];
  select.value = '1';
  select.dispatchEvent(new w.Event('change', { bubbles: true }));
  w.document.getElementById('buildMerged').click();
  const output = w.document.getElementById('output');
  checkDom(output, 'merged sheet');
  assert.ok(output.querySelector('.memo td').textContent.includes(attack), 'typed code taken over as text');
  assert.equal(w.document.querySelectorAll('script').length, 1, 'only the page\'s own script');
  checkDownloaded((await download(w)).html);
});


test('documentation pages for the ZIP: no script, a strict CSP, links only to the archive or the project', () => {
  const { DOCS, CSP } = require('./build_docs');
  assert.equal(CSP, SHEET_CSP, 'the same policy as the downloaded sheet');
  for (const [, page] of DOCS) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    assert.doesNotMatch(html, /<script|<iframe|<object|<embed|<form|<img|<svg|javascript:/i, `${page}: nothing active`);
    const d = new JSDOM(html).window.document;
    const meta = [...d.head.querySelectorAll('meta')];
    assert.equal(meta[0].getAttribute('charset'), 'utf-8');
    assert.equal(meta[1].getAttribute('http-equiv'), 'Content-Security-Policy');
    assert.equal(meta[1].getAttribute('content'), SHEET_CSP);
    assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<style'), `${page}: CSP before the style`);
    for (const st of d.querySelectorAll('style')) assert.doesNotMatch(st.textContent, /@import|url\s*\(|:\/\//i, `${page}: styles load nothing`);
    checkDom(d.documentElement, page);
    for (const a of d.querySelectorAll('[href]')) {
      assert.equal(a.localName, 'a', `${page}: href only on links`);
      assert.match(a.getAttribute('href'), /^(#|[a-z0-9./-]+\.html(#|$)|\.\.\/LICENSE$|https:\/\/(github\.com\/lifeisavictory\/SETUP-SHEET|keepachangelog\.com\/))/i, `${page}: ${a.getAttribute('href')}`);
    }
    assert.equal(d.querySelectorAll('[src]').length, 0, `${page}: nothing loaded`);
  }
});
