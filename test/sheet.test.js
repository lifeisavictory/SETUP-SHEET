/*
  Functional tests of setup_sheet.html without a real browser: the page is loaded in jsdom, given the files
  of the sample export (as if a folder was dropped) and the finished setup sheet is checked.
  Run: npm test
*/
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SAMPLE_DIR, openPage, sampleFiles, testDataFiles, makeFile, download } = require('./helpers');
const { EXAMPLE, MERGED_EXAMPLE, buildExample, buildMergedExample } = require('./build_example');
const { DOCS, buildDocs } = require('./build_docs');

// the version of the application (APP_VERSION) – printed in every sheet, named when a sheet is opened again
const APP = /const APP_VERSION = '([^']*)';/.exec(fs.readFileSync(path.join(__dirname, '..', 'setup_sheet.html'), 'utf8'))[1];
const messages = w => [...w.document.querySelectorAll('#status div')].map(d => [d.className, d.textContent]);
const sheetOf = w => w.document.querySelector('#output .sheet');
// the head row of a tool block as one text "T <number> | <name>" (the cells: label "T", .t-no, .t-name)
const headOf = block => ['.t-no', '.t-name'].map(c => block.querySelector(`.head ${c}`).textContent.replace(/\u00A0/g, '').trim())
  .reduce((no, name) => `T ${no} | ${name}`);
const toolsOf = sheet => [...sheet.querySelectorAll('.tool')].map(t => ({
  head: headOf(t),
  time: t.querySelector('.sum').textContent,
  // the number of an operation: from an export a number, in a merged sheet "sheet/number"
  ops: [...t.querySelectorAll('.ops .no')].map(td => (/^\d+$/.test(td.textContent) ? Number(td.textContent) : td.textContent)),
}));

test('dropped folder with export, logo and images → complete sheet', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));

  assert.deepEqual(messages(w), [
    ['info', 'Export: generated_files/generated.htm (kódování windows-1250) – 8 nástrojů, 14 operací.'],
    ['info', 'Logo: generated_files/logo.png'],
    ['info', 'Obrázky operací: nalezeno 14 z 14.'],
  ]);
  const sheet = sheetOf(w);
  assert.ok(sheet, 'sheet was not created');

  // project header from the PRJ line
  const header = Object.fromEntries([...sheet.querySelectorAll('.hdr th')].map(th => [th.textContent, th.nextElementSibling.textContent]));
  assert.equal(header['Název projektu'], 'ABCD2026');
  assert.equal(header['Popis stroje'], 'generic-headhead');
  assert.ok(sheet.querySelector('.hdr .logo img[src^="data:image/png;base64,"]'), 'logo missing');

  // tools sorted by T, operations grouped, times summed
  assert.deepEqual(toolsOf(sheet), [
    { head: 'T 3 | M8 - Primy zavitnik',          time: '00:00:44', ops: [7, 13] },
    { head: 'T 4 | D32 - Platkova freza',         time: '00:06:11', ops: [1, 4] },
    { head: 'T 5 | D6.8 - monolitni vrtak',       time: '00:00:18', ops: [5, 11] },
    { head: 'T 6 | D15 - RO navrtavak',           time: '00:02:03', ops: [6, 9, 12] },
    { head: 'T 7 | D8.5 - monolitni vrtak',       time: '00:00:09', ops: [8] },
    { head: 'T 8 | M10 - Primy zavitnik',         time: '00:00:22', ops: [10] },
    { head: 'T 9 | D20 - monolitni freza',        time: '00:27:32', ops: [2, 14] },
    { head: 'T 10 | D8 - kulova freza',           time: '00:01:52', ops: [3] },
  ]);
  assert.equal(sheet.querySelector('.total td').textContent, '00:39:20');

  // Czech text decoded from windows-1250 and the operation description
  const text = sheet.textContent;
  assert.ok(text.includes('Hrubování <Hybridní>'), 'diacritics decoded incorrectly');
  assert.ok(text.includes('Horni plocha - hotove'));

  // image appendix
  assert.equal(sheet.querySelectorAll('.img-op img').length, 14);
  assert.equal(sheet.querySelectorAll('.img-missing').length, 0);
  assert.equal(w.document.getElementById('actions').hidden, false);
});

test('individually picked files (no folder path) → complete sheet as well', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, ''));
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'info', 'info']);
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
});

test('images are preferred from the export\'s own folder (even if the folder name differs from the export)', async () => {
  const w = openPage();
  // the export lives in ABCD2026_files (named after the project, not the export file);
  // an image with the same name from another folder comes first in the list – it must not be used
  const foreign = { file: new w.File([fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image2.png'))], 'operation_image1.png'), path: 'other_project_files/operation_image1.png' };
  await w.processFiles([foreign, ...sampleFiles(w, 'ABCD2026_files/')]);
  const first = sheetOf(w).querySelector('img[alt="Operace 1"]').getAttribute('src');
  const expected = 'data:image/png;base64,' + fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image1.png')).toString('base64');
  assert.equal(first, expected);
});

test('export next to its _files folder, as VISI writes it → complete sheet, no warning', async () => {
  const w = openPage();
  // the test_data folder dropped as it is in the repository: test_data/generated.htm + test_data/generated_files/*.png
  await w.processFiles(testDataFiles(w));
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
  assert.deepEqual(messages(w), [
    ['info', 'Export: test_data/generated.htm (kódování windows-1250) – 8 nástrojů, 14 operací.'],
    ['info', 'Logo: test_data/generated_files/logo.png'],
    ['info', 'Obrázky operací: nalezeno 14 z 14.'],
  ]);
});

test('images are taken from the <export>_files folder next to the export, not from another project', async () => {
  const w = openPage();
  // another project's folder with an image of the same name comes first in the list – it must not be used
  const foreign = { file: new w.File([fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image2.png'))], 'operation_image1.png'), path: 'test_data/xgenerated_files/operation_image1.png' };
  await w.processFiles([foreign, ...testDataFiles(w)]);
  const first = sheetOf(w).querySelector('img[alt="Operace 1"]').getAttribute('src');
  const expected = 'data:image/png;base64,' + fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image1.png')).toString('base64');
  assert.equal(first, expected);
});

test('logo but no operation images → sheet is created without the appendix, status warns', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, '', name => !name.startsWith('operation_image')));
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'info', 'warning']);
  assert.equal(messages(w)[2][1], 'Obrázky operací nebyly předány, příloha s obrázky se nevytvoří.');
  assert.ok(sheetOf(w));
  assert.equal(sheetOf(w).querySelector('.images'), null);
});

test('only the report file, without its _files folder → sheet without logo and images, one neutral message', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, '', name => name.endsWith('.htm')));
  assert.deepEqual(messages(w), [
    ['info', 'Export: generated.htm (kódování windows-1250) – 8 nástrojů, 14 operací.'],
    ['info', 'Předán jen soubor reportu bez složky report_name_files – list je bez loga a bez přílohy s obrázky operací.'],
  ]);
  assert.equal(sheetOf(w).querySelector('.images, .hdr .logo img'), null);
  assert.equal(w.document.getElementById('noImagesOption').hidden, true);
});

test('file without OP| lines → error message, no sheet', async () => {
  const w = openPage();
  await w.processFiles([makeFile(w, 'other.htm', '<html>nothing</html>')]);
  assert.equal(messages(w)[0][0], 'error');
  assert.equal(sheetOf(w), null);
  // the message says which files arrived and how big, and where a downloaded sheet belongs
  assert.match(messages(w)[0][1], /Předáno: other\.htm \(20 B\)\.$/);
  await w.processFiles([makeFile(w, 'generated.htm', ''), makeFile(w, 'x_setup_sheet.html', 'x'), makeFile(w, 'logo.png', 'x')]);
  assert.match(messages(w)[0][1], /Předáno: generated\.htm \(prázdný soubor\), x_setup_sheet\.html \(1 B\)\. Stažený seřizovací list .* „Editace listu“ nebo spojuje ve „Spojení listů“\.$/);
});

test('downloaded HTML is standalone: sheet styles, embedded images, UTF-8 with BOM', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const { fileName, bytes, html } = await download(w);

  assert.equal(fileName, 'generated_setup_sheet.html');
  assert.deepEqual([...bytes.subarray(0, 3)], [0xEF, 0xBB, 0xBF]);
  assert.ok(html.includes('<title>Seřizovací list</title>'), 'Czech title of the downloaded sheet');
  assert.ok(html.includes('.sheet table'), 'sheet styles missing');
  assert.ok(!html.includes('class="ui"'), 'the control panel does not belong in the downloaded file');
  assert.equal((html.match(/data:image\/png;base64,/g) || []).length, 15);   // logo + 14 images
});


// ticks an option of the output bar ("Tisk" or "Uložení") as the user does
function tick(w, id, checked = true) {
  const box = w.document.getElementById(id);
  box.checked = checked;
  box.dispatchEvent(new w.Event('change'));
}

test('"Tisk – Bez názvu projektu…" hides the details in the preview and the print, "Uložení" removes them from the file', async () => {
  const w = openPage();
  const header = () => Object.fromEntries([...sheetOf(w).querySelectorAll('.hdr th')].map(th => [th.textContent, th.nextElementSibling.textContent]));
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(header()['Název projektu'], 'ABCD2026');
  assert.equal(header()['Jméno autora'], 'lifeisavictory');
  assert.equal(header()['Adresář projektu'], 'C:\\VISI2025.4\\WORKF\\');
  assert.equal((await download(w)).fileName, 'generated_setup_sheet.html');

  // "Tisk": the preview (and so the print) without the details; the downloaded file keeps them
  tick(w, 'hidePrivate');
  assert.equal(header()['Název projektu'], '\u00A0');        // empty cell, the row stays
  assert.equal(header()['Jméno autora'], '\u00A0');
  assert.equal(header()['Adresář projektu'], '\u00A0');
  assert.equal(header()['Popis stroje'], 'generic-headhead'); // the other fields stay
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
  const printOnly = await download(w);
  assert.equal(printOnly.fileName, 'generated_setup_sheet.html');
  assert.ok(printOnly.html.includes('lifeisavictory'), '"Tisk" does not change the file');

  // "Uložení": the downloaded file without the details, under a neutral name; the preview follows "Tisk" only
  tick(w, 'hidePrivate', false);
  tick(w, 'saveHidePrivate');
  assert.equal(header()['Název projektu'], 'ABCD2026', 'the preview keeps them');
  const { fileName, html } = await download(w);
  assert.equal(fileName, 'anonymized_setup_sheet.html', 'the export file name is the project name – not used');
  for (const s of ['ABCD2026', 'lifeisavictory', 'WORKF']) assert.ok(!html.includes(s), `the downloaded sheet must not contain ${s}`);
  assert.equal(sheetOf(w).querySelector('[contenteditable]') !== null, true, 'the preview stays editable');

  // the options stay on for the next export loaded
  tick(w, 'hidePrivate');
  await w.processFiles(sampleFiles(w, ''));
  assert.equal(header()['Adresář projektu'], '\u00A0');
  assert.equal((await download(w)).fileName, 'anonymized_setup_sheet.html');
});

test('"Uložení – Bez obrázků operací / Bez časů": removed from the downloaded file and its data, the preview keeps them', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  for (const id of ['saveNoImagesOption', 'saveNoTimesOption', 'saveHidePrivateOption']) assert.equal(w.document.getElementById(id).hidden, false, id);
  tick(w, 'saveNoImages');
  tick(w, 'saveNoTimes');
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14, 'the preview keeps the images');
  assert.equal(sheetOf(w).querySelector('.total td').textContent, '00:39:20', 'and the times');
  const d = await download(w);
  assert.equal(d.fileName, 'generated_setup_sheet.html');
  assert.ok(!d.html.includes('class="images"') && !d.html.includes('alt="Operace'), 'no image appendix in the file');
  assert.ok(d.html.includes('alt="Logo"'), 'the logo stays');
  assert.doesNotMatch(d.html, /\d\d:\d\d:\d\d<\/td>/, 'no time in the file');
  assert.match(d.html, /<th class="time">Čas posuvu<\/th>/, 'the labels stay');
  const data = JSON.parse(/<!-- SETUP-SHEET-DATA v3\n([^<>]*)\n-->/.exec(d.html)[1]);
  assert.equal(data.images, false);
  assert.equal(data.header.totalTime, '');
  assert.ok(data.tools.every(tool => tool.totalTime === '' && tool.ops.every(o => o.time === '')), 'no time in the data');

  // opened again: without the appendix and without the times – they are gone, not hidden
  const w2 = openPage();
  await w2.editSheet([{ file: new w2.File([d.bytes], d.fileName), path: d.fileName }]);
  assert.equal(sheetOf(w2).querySelector('.images'), null);
  assert.equal(w2.document.getElementById('saveNoImagesOption').hidden, true, 'nothing left to leave out');
  assert.equal(sheetOf(w2).querySelector('.total td').textContent, '\u00A0');
  assert.equal((await download(w2)).html, d.html, 'downloaded again: the same file');

  // an empty sheet: no options at all
  w.createBlankSheet(1);
  assert.equal(w.document.getElementById('printOptions').hidden, true);
  assert.equal(w.document.getElementById('saveOptions').hidden, true);
});


test('empty sheet for tools added by hand: tool blocks only, no project header', async () => {
  const w = openPage();
  assert.equal(w.document.getElementById('blankCount').value, '1', 'one tool block by default');
  w.document.getElementById('blankCount').value = '2';
  w.document.getElementById('blankSheet').click();
  const sheet = sheetOf(w);
  assert.ok(sheet.classList.contains('blank'));
  assert.equal(sheet.querySelector('.hdr, .notes, .total, .images'), null, 'no project header, notes, total or images');
  const tools = sheet.querySelectorAll('.tool');
  assert.equal(tools.length, 2);
  for (const tool of tools) {
    assert.deepEqual([...tool.querySelectorAll('.head th')].map(th => [th.className, th.textContent]),
                     [['t-label', 'T'], ['t-no', ' '], ['t-name', ' ']], 'head row: label T, empty T number and name');
    assert.ok([...tool.querySelectorAll('.tool-info td')].every(td => td.textContent === ' '), 'parameters are empty');
    const rows = tool.querySelectorAll('.ops tbody tr');
    assert.equal(rows.length, 6);
    assert.ok([...rows].every(r => r.children.length === 9 && r.textContent === ' '.repeat(9)), 'operation rows are empty');
  }
  assert.equal(w.document.getElementById('actions').hidden, false, 'print and download are offered');
  assert.equal(w.document.getElementById('hidePrivateOption').hidden, true, 'nothing to hide in an empty sheet');
  assert.equal(messages(w)[0][0], 'info');
  assert.equal((await download(w)).fileName, 'blank_setup_sheet.html');

  // the number is kept in range 1–30 and written back to the field
  for (const [given, n] of [['0', 1], ['-5', 1], ['abc', 1], ['', 1], ['2.6', 3], ['999', 30]]) {
    assert.equal(w.createBlankSheet(given), n, given);
    assert.equal(sheetOf(w).querySelectorAll('.tool').length, n);
  }
  w.document.getElementById('blankCount').value = '999';
  w.document.getElementById('blankSheet').click();   // an empty sheet not filled in: nothing to lose, nothing asked
  assert.equal(w.document.getElementById('blankCount').value, '30');

  // with "s prázdnou hlavičkou": the project header, program numbers, note and TK/TC/TP come first, all empty
  w.document.getElementById('blankCount').value = '2';
  w.document.getElementById('blankHeader').checked = true;
  w.document.getElementById('blankSheet').click();
  const withHeader = sheetOf(w);
  assert.equal(withHeader.firstElementChild.className, 'hdr');
  const labels = [...withHeader.querySelectorAll('.hdr th')].map(th => th.textContent);
  assert.deepEqual(labels, ['Název projektu', 'Jméno autora', 'Datum', 'Adresář projektu', 'Postprocesor', 'Popis stroje', 'Nástrojová knihovna']);
  assert.ok([...withHeader.querySelectorAll('.hdr th')].every(th => th.nextElementSibling.textContent === ' '), 'header values are empty');
  assert.equal(withHeader.querySelector('.hdr img'), null, 'no logo');
  assert.equal(withHeader.querySelectorAll('.notes').length, 2, 'program numbers, note and TK/TC/TP');
  assert.equal(withHeader.querySelectorAll('.tool').length, 2);
  assert.equal(withHeader.querySelector('.total, .images'), null);
  assert.match(messages(w)[0][1], /s prázdnou hlavičkou projektu/);
  w.document.getElementById('blankHeader').checked = false;

  // "+ Přidat prázdný nástroj" under the preview adds blocks one by one and keeps the header option of the shown sheet
  const addRow = w.document.getElementById('addToolRow');
  const add = w.document.getElementById('addBlankTool');
  assert.equal(addRow.hidden, false, 'offered under an empty sheet');
  assert.equal(addRow.closest('#output'), null, 'not part of the sheet, so not printed or downloaded');
  add.click();
  add.click();
  assert.equal(sheetOf(w).querySelectorAll('.tool').length, 4);
  assert.equal(sheetOf(w).firstElementChild.className, 'hdr', 'still with the empty header');
  assert.equal(w.document.getElementById('blankCount').value, '4', 'the count field follows');
  assert.match(messages(w)[0][1], /4 × blok nástroje/);
  assert.ok(!(await download(w)).html.includes('addBlankTool'));
  w.createBlankSheet(29);
  assert.equal(add.disabled, false);
  add.click();
  assert.equal(sheetOf(w).querySelectorAll('.tool').length, 30);
  assert.equal(add.disabled, true, 'disabled at the limit');
  assert.equal(w.addBlankTool(), 30, 'never past the limit');

  // loading an export afterwards replaces the empty sheet as usual
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(addRow.hidden, true, 'not offered for a sheet from an export');
  assert.equal(w.addBlankTool(), 0);
  assert.ok(!sheetOf(w).classList.contains('blank'));
  assert.equal(w.document.getElementById('hidePrivateOption').hidden, false);
  assert.equal((await download(w)).fileName, 'generated_setup_sheet.html');
});


// Types into a cell as the browser does: focus (NBSP removed), the text, an input event, then leaving the cell.
function typeInto(w, c, text) {
  c.dispatchEvent(new w.FocusEvent('focusin', { bubbles: true }));
  c.textContent = text;
  c.dispatchEvent(new w.InputEvent('input', { bubbles: true }));
  c.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true }));
}

// checks which cells can be filled in: values and tool head rows in plain text only; labels, title, logo never
function checkEditable(sheet) {
  const editable = [...sheet.querySelectorAll('[contenteditable]')];
  assert.ok(editable.length > 0);
  assert.ok(editable.every(c => c.getAttribute('contenteditable') === 'plaintext-only'), 'plain text only, never pasted HTML');
  assert.ok(editable.every(c => c.localName === 'td' || c.closest('.head')), 'values and the tool head row only');
  assert.equal(sheet.querySelector('.hdr th[contenteditable], .ops th[contenteditable], .title[contenteditable], .logo[contenteditable], .images [contenteditable]'),
    null, 'labels, title, logo and the image appendix stay fixed');
  assert.equal(sheet.querySelector('.head .t-label[contenteditable]'), null, 'the label "T" stays fixed');
  for (const sel of ['.hdr td:not(.title):not(.logo)', '.notes td', '.tool-info td', '.tool-info .head th:not(.t-label)', '.ops td:not(.no)'])
    assert.ok([...sheet.querySelectorAll(sel)].every(c => c.getAttribute('contenteditable') === 'plaintext-only'), sel);
  assert.equal(sheet.querySelector('.ops td.no[contenteditable]'), null, 'the number of an operation from an export pairs it with its image');
}

test('empty sheet: the empty fields are filled in on screen, labels stay fixed, adding a tool keeps the values', async () => {
  const w = openPage();
  w.document.getElementById('blankCount').value = '3';
  w.document.getElementById('blankHeader').checked = true;
  w.document.getElementById('blankSheet').click();
  const sheet = sheetOf(w);
  checkEditable(sheet);

  // clicking into an empty cell removes the NBSP, a cell left empty gets it back
  const memo = sheet.querySelector('.memo td');
  memo.dispatchEvent(new w.FocusEvent('focusin', { bubbles: true }));
  assert.equal(memo.textContent, '');
  memo.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true }));
  assert.equal(memo.textContent, ' ');

  // what the user typed stays when a tool is added and goes into the download as static text
  typeInto(w, sheet.querySelector('.tool-info .head .t-no'), '21');
  typeInto(w, sheet.querySelector('.tool-info .head .t-name'), 'Fréza D10\ndruhý řádek');
  typeInto(w, sheet.querySelector('.ops td'), '1');
  w.document.getElementById('addBlankTool').click();
  assert.equal(sheetOf(w), sheet, 'the sheet is not rebuilt');
  assert.equal(sheet.querySelectorAll('.tool').length, 4);
  assert.equal(sheet.querySelector('.tool-info .head .t-no').textContent, '21');
  assert.equal(sheet.querySelector('.tool-info .head .t-name').textContent, 'Fréza D10\ndruhý řádek');
  assert.equal(sheet.querySelector('.ops td').textContent, '1');
  assert.equal(sheet.querySelectorAll(':scope > .tool')[3].querySelector('.ops td').getAttribute('contenteditable'), 'plaintext-only', 'the added block is editable too');
  const { html } = await download(w);
  assert.match(html, /<th class="t-label">T<\/th><th class="t-no">21<\/th><th class="t-name" colspan="2">Fréza D10\ndruhý řádek<\/th>/);
  assert.doesNotMatch(html, /contenteditable/, 'the downloaded sheet is static');
  assert.ok(sheet.querySelector('.ops td').hasAttribute('contenteditable'), 'the preview stays editable after the download');
});

test('sheet from an export: values are corrected on screen and the edits survive hiding the details', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  checkEditable(sheetOf(w));
  assert.match(w.document.getElementById('actions').textContent, /doplnit nebo opravit kliknutím do buňky/);
  const value = label => [...sheetOf(w).querySelectorAll('.hdr th')].find(th => th.textContent === label).nextElementSibling;

  typeInto(w, sheetOf(w).querySelector('.notes .note'), 'Upnout do svěráku');
  typeInto(w, value('Jméno autora'), 'jiný autor');
  typeInto(w, value('Popis stroje'), 'Stroj 2');

  // the option rebuilds the sheet: the edits come back, a hidden private cell stays empty
  const toggle = on => { const c = w.document.getElementById('hidePrivate'); c.checked = on; c.dispatchEvent(new w.Event('change')); };
  toggle(true);
  assert.equal(sheetOf(w).querySelector('.notes .note').textContent, 'Upnout do svěráku');
  assert.equal(value('Popis stroje').textContent, 'Stroj 2');
  assert.equal(value('Jméno autora').textContent, ' ', 'hidden even though it was edited');
  assert.match((await download(w)).html, /jiný autor/, '"Tisk" does not change the file');
  tick(w, 'saveHidePrivate');
  const file = (await download(w)).html;
  assert.doesNotMatch(file, /jiný autor/, '"Uložení" leaves it out of the file');
  assert.match(file, /Stroj 2/, 'the other edits go into the file');
  tick(w, 'saveHidePrivate', false);
  toggle(false);
  assert.equal(value('Jméno autora').textContent, 'jiný autor', 'the edit comes back with the option off');
  assert.match((await download(w)).html, /Upnout do svěráku/);

  // another export starts without edits
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(sheetOf(w).querySelector('.notes .note').textContent, '');
});


// ===== menu and "Spojení listů" (several exports → one common sheet) =====

// the sample export as VISI writes it (generated.htm next to generated_files/), moved under `folder`;
// images = false leaves out its generated_files folder
const projectFiles = (w, folder, images = true) => testDataFiles(w)
  .filter(f => images || !f.path.includes('_files/'))
  .map(f => ({ ...f, path: f.path.replace(/^test_data\//, folder + '/') }));
const shownPanels = w => ['panelReport', 'panelBlank', 'panelEdit', 'panelMerge'].filter(id => !w.document.getElementById(id).hidden);
const headerOf = sheet => Object.fromEntries([...sheet.querySelectorAll('.hdr th')].map(th => [th.textContent, th.nextElementSibling.textContent]));

test('menu: a header of its own with the title, each item shows its own panel, a shown sheet stays', () => {
  const w = openPage();
  const d = w.document;
  assert.deepEqual([...d.querySelectorAll('.menu [role="tab"]')].map(b => b.textContent),
                   ['List z reportu', 'Prázdný list', 'Editace listu', 'Spojení listů']);
  const header = d.querySelector('header.topbar');
  assert.ok(header && header.querySelector('h1') && header.querySelector('.menu'), 'title and menu in the header');
  assert.equal(header.compareDocumentPosition(d.getElementById('ui')) & w.Node.DOCUMENT_POSITION_FOLLOWING, w.Node.DOCUMENT_POSITION_FOLLOWING,
               'the header is above the panels');
  assert.deepEqual(shownPanels(w), ['panelReport'], 'the report panel is shown at the start');
  for (const [tab, panel] of [['tabBlank', 'panelBlank'], ['tabEdit', 'panelEdit'], ['tabMerge', 'panelMerge'], ['tabReport', 'panelReport']]) {
    d.getElementById(tab).click();
    assert.deepEqual(shownPanels(w), [panel]);
    assert.deepEqual([...d.querySelectorAll('.menu [aria-selected="true"]')].map(b => b.id), [tab]);
  }
});

test('menu: choosing another item clears everything loaded and filled in; the same item keeps it', async () => {
  const w = openPage();
  const d = w.document;
  const cleared = () => {
    assert.equal(sheetOf(w), null, 'no sheet');
    assert.equal(d.getElementById('output').childNodes.length, 0);
    for (const id of ['status', 'actions', 'previewTitle', 'addToolRow']) assert.equal(d.getElementById(id).hidden, true, id);
    assert.equal(d.getElementById('blankCount').value, '1');
    assert.equal((d.getElementById('download').click(), w.downloaded), null, 'nothing left to download');
    for (const id of ['hidePrivate', 'noImages', 'noTimes', 'saveHidePrivate', 'saveNoImages', 'saveNoTimes'])
      assert.equal(d.getElementById(id).checked, false, `option ${id} unticked`);
    assert.ok(!d.body.classList.contains('print-no-images') && !d.body.classList.contains('print-no-times'), 'the preview shows everything again');
  };

  // empty sheet with an added tool and a typed value
  d.getElementById('tabBlank').click();
  d.getElementById('blankSheet').click();
  d.getElementById('addBlankTool').click();
  const c = sheetOf(w).querySelector('.ops td');
  c.textContent = 'typed';
  c.dispatchEvent(new w.InputEvent('input', { bubbles: true }));
  d.getElementById('tabBlank').click();
  assert.equal(sheetOf(w).querySelector('.ops td').textContent, 'typed', 'the current item again changes nothing');
  assert.equal(d.getElementById('blankCount').value, '2');
  d.getElementById('tabReport').click();
  d.getElementById('leaveDiscard').click();   // the sheet is not downloaded: asked first, see the next test
  cleared();

  // sheet from an export with print and save options ticked, then another item
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.ok(sheetOf(w));
  for (const id of ['hidePrivate', 'noImages', 'noTimes', 'saveHidePrivate', 'saveNoImages', 'saveNoTimes']) d.getElementById(id).click();
  assert.ok(d.body.classList.contains('print-no-times'));
  d.getElementById('tabMerge').click();
  d.getElementById('leaveDiscard').click();
  cleared();

  // switching while the files are still being processed: the result of the old run is dropped
  const pending = w.processFiles(sampleFiles(w, 'generated_files/'), true);
  d.getElementById('tabReport').click();
  await pending;
  cleared();
});

test('unsaved sheet: leaving the page or discarding it is asked first, nothing is asked once it is downloaded', async () => {
  const w = openPage();
  const d = w.document;
  const warning = () => !d.getElementById('leaveWarning').hidden;
  // closing or reloading the page: the browser asks when the beforeunload event is cancelled
  const leaving = () => { const e = new w.Event('beforeunload', { cancelable: true }); w.dispatchEvent(e); return e.defaultPrevented; };
  const selected = () => d.querySelector('.menu [aria-selected="true"]').id;
  assert.equal(leaving(), false, 'nothing loaded, nothing asked');

  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(leaving(), true, 'a sheet made from an export is not saved yet');
  // another menu item: the bar under the menu asks, "Zpět k listu" keeps everything as it was
  d.getElementById('tabBlank').click();
  assert.ok(warning());
  assert.equal(selected(), 'tabReport', 'not switched before the answer');
  assert.ok(sheetOf(w));
  d.getElementById('leaveStay').click();
  assert.ok(!warning());
  assert.equal(selected(), 'tabReport');
  assert.ok(sheetOf(w), 'the sheet stays');
  // other files picked: also asked first
  const input = d.getElementById('pickFiles');
  Object.defineProperty(input, 'files', { value: rawSampleFiles(w).filter(f => f.name.endsWith('.htm')), configurable: true });
  input.dispatchEvent(new w.Event('change'));
  assert.ok(warning());
  assert.ok(sheetOf(w).querySelector('.images'), 'the sheet with images is still shown');
  d.getElementById('leaveStay').click();

  // downloaded: nothing to lose, nothing asked; a value typed in afterwards makes it unsaved again
  await download(w);
  assert.equal(leaving(), false);
  typeInto(w, sheetOf(w).querySelector('.notes .note'), 'poznámka');
  assert.equal(leaving(), true, 'typed in after the download');
  const again = await download(w);
  d.getElementById('tabEdit').click();
  assert.ok(!warning());
  assert.equal(selected(), 'tabEdit', 'switched at once');

  // a sheet opened in "Editace listu" is the same as its file until something is changed
  await w.editSheet([{ file: new w.File([again.bytes], again.fileName), path: again.fileName }]);
  assert.equal(leaving(), false);
  typeInto(w, sheetOf(w).querySelector('.notes .note'), 'oprava');
  assert.equal(leaving(), true);
  // "Pokračovat bez uložení" does what was asked
  d.getElementById('tabMerge').click();
  d.getElementById('leaveDiscard').click();
  assert.equal(selected(), 'tabMerge');
  assert.equal(sheetOf(w), null);
  assert.equal(leaving(), false);

  // loaded sheets to merge and a changed pairing are unsaved too
  await w.mergeSheets([await sampleSheet(w, 'p1'), await sampleSheet(w, 'p2')]);
  assert.equal(leaving(), true);
});

// a downloaded setup sheet made from export files ("List z reportu" → "Stáhnout HTML"), given to window w as a file
// at `sheetPath`; filesFor(s) gives the export files for the page that builds it, fill(s) may type values in first
async function downloadedSheet(w, sheetPath, filesFor, fill) {
  const s = openPage();
  await s.processFiles(filesFor(s));
  if (fill) fill(s);
  const d = await download(s);
  return { file: new w.File([d.bytes], sheetPath.split('/').pop()), path: sheetPath };
}
// the sample export under folder p1, p2 … made into a downloaded sheet p1/generated_setup_sheet.html …
const sampleSheet = (w, folder, images = true, fill) =>
  downloadedSheet(w, `${folder}/generated_setup_sheet.html`, s => projectFiles(s, folder, images), fill);
// "Spojení listů": merges the sheets (→ pairing table) and, with build = true, presses "Sestavit spojený list"
async function merge(w, sheets, build = true) {
  await w.mergeSheets(sheets);
  if (build) w.document.getElementById('buildMerged').click();
}
// rows of the pairing table: block chosen, T, code, diameter, file, operations, highlighted columns
const pairingRows = w => [...w.document.querySelectorAll('#pairingTable tbody tr')].map(tr => {
  const td = [...tr.children];
  return { block: td[0].querySelector('select').value, t: td[1].textContent, code: td[2].textContent, diameter: td[3].textContent,
           file: td[8].textContent, ops: td[9].textContent, diff: td.filter(c => c.classList.contains('diff')).map(c => c.cellIndex) };
});
// chooses a value in the drop-down list of a row of the pairing table, as the user does
function chooseBlock(w, row, value) {
  const select = w.document.querySelectorAll('#pairingTable select')[row];
  select.value = value;
  select.dispatchEvent(new w.Event('change', { bubbles: true }));
}
// a downloaded sheet of a small export: one OP line per tool [T, code, diameter]
const smallSheet = (w, name, tools) => downloadedSheet(w, name, s => [makeFile(s, 'small.htm', 'PRJ|P|A|D|C:\\x\\|pp|m|lib|00:00:10|\n' +
  tools.map(([t, code, diameter]) => `OP|${t}|Type|${code}|${diameter}|0|80|60|40|Op|Kap|1000|100|0|0|0|00:00:05|`).join('\n'))]);

test('Spojení listů: the sheets are loaded into the pairing table first, the sheet is built by the button', async () => {
  const w = openPage();
  await merge(w, [await sampleSheet(w, 'p2'), await sampleSheet(w, 'p1')], false);
  assert.equal(sheetOf(w), null, 'no sheet before the pairing is confirmed');
  assert.equal(w.document.getElementById('actions').hidden, true);
  assert.equal(w.document.getElementById('pairing').hidden, false);
  assert.deepEqual(messages(w), [
    ['info', 'Načteno listů: 2 – 16 nástrojů, 28 operací. Návrh podle čísla T: 8 nástrojů ve spojeném listu. Zkontrolujte párování a sestavte spojený list.'],
    ['info', 'Obrázky operací: 28 z 28.'],
  ]);
  const rows = pairingRows(w);
  assert.equal(rows.length, 16, 'one row per tool and sheet');
  assert.deepEqual(rows.slice(0, 2), [
    { block: '1', t: '3', code: 'M8 - Primy zavitnik', diameter: '8', file: 'p1/generated_setup_sheet.html', ops: '1/7, 1/13', diff: [] },
    { block: '1', t: '3', code: 'M8 - Primy zavitnik', diameter: '8', file: 'p2/generated_setup_sheet.html', ops: '2/7, 2/13', diff: [] },
  ]);
  assert.equal(w.document.querySelectorAll('#pairingTable select')[0].options.length, 9, '8 blocks + "samostatně"');
  assert.deepEqual([...w.document.querySelectorAll('#pairingFiles div')].map(d => d.textContent), [
    '1. p1/generated_setup_sheet.html – 8 nástrojů, 14 operací (ve spojeném listu 1/…)',
    '2. p2/generated_setup_sheet.html – 8 nástrojů, 14 operací (ve spojeném listu 2/…)',
  ], 'the files being merged are named above the table');
  checkPairingIsText(w);
});

// the pairing table shows the values from the sheets as text only
function checkPairingIsText(w) {
  for (const e of w.document.querySelectorAll('#pairing *')) {
    assert.ok(['span', 'p', 'div', 'b', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'select', 'option', 'button'].includes(e.localName), e.localName);
    for (const a of e.attributes) assert.ok(!/^on/i.test(a.name));
  }
}

test('Spojení listů: two sheets → one sheet, shared tools, operations numbered sheet/number, times added up, images taken over', async () => {
  const w = openPage();
  await merge(w, [await sampleSheet(w, 'p2'), await sampleSheet(w, 'p1')]);
  assert.deepEqual(messages(w), [
    ['info', 'Spojený list sestaven – 8 nástrojů, 28 operací.'],
    ['info', 'Obrázky operací: 28 z 28.'],
  ]);
  const sheet = sheetOf(w);
  const tools = toolsOf(sheet);
  assert.equal(tools.length, 8, 'the same tool in both sheets is one block');
  assert.deepEqual(tools[0], { head: 'T 3 | M8 - Primy zavitnik', time: '00:01:28', ops: ['1/7', '1/13', '2/7', '2/13'] });
  assert.deepEqual(tools[7], { head: 'T 10 | D8 - kulova freza', time: '00:03:44', ops: ['1/3', '2/3'] });
  assert.equal(sheet.querySelector('.total td').textContent, '01:18:40');
  assert.equal(headerOf(sheet)['Název projektu'], 'ABCD2026', 'a value the sheets agree on is listed once');
  assert.ok(sheet.querySelector('.hdr .logo img'), 'the logo of the sheets');
  assert.equal(sheet.querySelectorAll('.img-op img').length, 28);
  assert.equal(sheet.querySelector('img[alt="Operace 2/1"]').getAttribute('src'), sheet.querySelector('img[alt="Operace 1/1"]').getAttribute('src'),
               'operation 1 of the second sheet has its own image');
  assert.deepEqual([...sheet.querySelectorAll('.img-title')].slice(0, 2).map(d => d.textContent.split(' | ')[0]), ['#1/7', '#1/13'], 'the appendix uses the same numbers');
  // the legend: which sheet is which; the sheet names are project names, hidden with the details
  const sources = () => sheetOf(w).querySelector('.notes .sources');
  assert.equal(sources().textContent, '1 = generated, 2 = generated');
  assert.equal(sources().hasAttribute('contenteditable'), false, 'the legend is not filled in by hand');
  assert.equal(w.document.getElementById('pairing').hidden, false, 'the pairing stays to be changed');
  assert.equal((await download(w)).fileName, 'merged_setup_sheet.html');
  w.document.getElementById('hidePrivate').click();   // "Tisk": the preview
  assert.equal(sources().textContent, '1, 2');
  assert.equal((await download(w)).fileName, 'merged_setup_sheet.html');
  w.document.getElementById('saveHidePrivate').click();   // "Uložení": the file
  const anonymized = await download(w);
  assert.equal(anonymized.fileName, 'anonymized_setup_sheet.html');
  assert.match(anonymized.html, /<td class="sources">1, 2<\/td>/, 'the legend of the file without the sheet names');
});

test('Spojení listů: what was typed in by hand in the sheets is taken over', async () => {
  const w = openPage();
  const fill = (programs, note, memo, coolant) => s => {
    const sheet = s.document.querySelector('#output .sheet');
    typeInto(s, sheet.querySelector('.notes .programs'), programs);
    typeInto(s, sheet.querySelector('.notes .note'), note);
    typeInto(s, sheet.querySelector('.times td'), '5');
    const t3 = sheet.querySelector('.tool');
    typeInto(s, t3.querySelectorAll('.tool-info td')[6], 'HSS');
    typeInto(s, t3.querySelectorAll('.tool-info td')[8], memo);
    if (coolant) {   // the last operation row of T 3: its coolant is the 7th value from the end (a row may start with the number)
      const row = t3.querySelector('.ops tbody tr:last-child');
      typeInto(s, row.children[row.children.length - 7], coolant);
    }
  };
  await merge(w, [await sampleSheet(w, 'p1', true, fill('O1001', 'Upnout do svěráku', 'zkontrolováno', 'Vzduch')),
                  await sampleSheet(w, 'p2', true, fill('O1002', 'Upnout do svěráku', 'vyměnit destičky'))]);
  const sheet = sheetOf(w);
  assert.equal(sheet.querySelector('.notes .programs').textContent, 'O1001, O1002');
  assert.equal(sheet.querySelector('.notes .note').textContent, 'Upnout do svěráku', 'the same note once');
  assert.equal(sheet.querySelector('.times td').textContent, '5');
  const t3 = sheet.querySelector('.tool');
  assert.equal(t3.querySelectorAll('.tool-info td')[6].textContent, 'HSS');
  assert.equal(t3.querySelectorAll('.tool-info td')[8].textContent, 'zkontrolováno\nvyměnit destičky');
  // the coolant of the last operation of T 3 in sheet 1 (operation 13) was corrected to "Vzduch"
  const op13 = [...t3.querySelectorAll('.ops tbody tr')].find(tr => tr.querySelector('.no') && tr.querySelector('.no').textContent === '1/13');
  const values13 = op13.querySelector('.description') ? op13.nextElementSibling : op13;
  assert.equal(values13.children[values13.children.length - 7].textContent, 'Vzduch', 'a corrected operation value is taken over');
  // the taken-over values are like values typed on screen: kept in the download and in "Editace listu"
  const d = await download(w);
  assert.equal(storedData(d.html).tools[0].memo, 'zkontrolováno\nvyměnit destičky');
  const w2 = openPage();
  await w2.editSheet([{ file: new w2.File([d.bytes], d.fileName), path: d.fileName }]);
  assert.equal((await download(w2)).html, d.html);
});

test('Spojení listů: an empty sheet filled in by hand – its T number pairs the tool', async () => {
  const w = openPage();
  const blank = openPage();
  blank.document.getElementById('blankCount').value = '3';
  blank.document.getElementById('blankSheet').click();
  const tools = blank.document.querySelectorAll('#output .tool');
  typeInto(blank, tools[0].querySelector('.head .t-no'), '3');
  typeInto(blank, tools[0].querySelector('.head .t-name'), 'M8 závitník');
  typeInto(blank, tools[0].querySelectorAll('.tool-info td')[2], '8');
  const row = tools[0].querySelector('.ops tbody tr');
  typeInto(blank, row.children[1], 'Závitování ručně');
  typeInto(blank, row.children[8], '00:01:00');
  typeInto(blank, tools[1].querySelector('.head .t-no'), '40');
  typeInto(blank, tools[1].querySelector('.head .t-name'), 'Odjehlovač');   // a tool without operations
  const b = await download(blank);
  await merge(w, [await sampleSheet(w, 'p1'), { file: new w.File([b.bytes], b.fileName), path: 'z/' + b.fileName }], false);
  assert.match(messages(w)[0][1], /^Načteno listů: 2 – 10 nástrojů, 16 operací\./, 'the third, empty block is left out');
  assert.deepEqual(pairingRows(w).filter(r => r.t === '3').map(r => [r.block, r.code, r.file]),
                   [['1', 'M8 - Primy zavitnik', 'p1/generated_setup_sheet.html'], ['1', 'M8 závitník', 'z/blank_setup_sheet.html']]);
  w.document.getElementById('buildMerged').click();
  const heads = toolsOf(sheetOf(w));
  assert.deepEqual(heads[0], { head: 'T 3 | M8 - Primy zavitnik / M8 závitník', time: '00:01:44', ops: ['1/7', '1/13', '2/1'] });
  assert.deepEqual(heads.at(-1), { head: 'T 40 | Odjehlovač', time: '\u00A0', ops: ['2/2'] });
  assert.equal(sheetOf(w).querySelectorAll('.img-op').length, 14, 'the operations of the empty sheet are not in the appendix');
});

// the choices of the drop-down lists of the pairing table (the same in every row)
const blockOptions = w => [...w.document.querySelectorAll('#pairingTable select')[0].options].map(o => o.textContent);

test('Spojení listů: an emptied block keeps its number and can be chosen again, the other blocks do not move', async () => {
  const w = openPage();
  const tools = [[1, 'Fréza D20', '20'], [2, 'Vrták 6.8', '6.8'], [3, 'Závitník M8', '8'], [4, 'Srážeč', '10']];
  await merge(w, [await smallSheet(w, 'a_setup_sheet.html', tools), await smallSheet(w, 'b_setup_sheet.html', tools)], false);
  const blocks = () => pairingRows(w).map(r => [r.block, r.t]);
  assert.deepEqual(blocks(), [['1', '1'], ['1', '1'], ['2', '2'], ['2', '2'], ['3', '3'], ['3', '3'], ['4', '4'], ['4', '4']]);

  // by mistake, both T 2 drills to the block of T 1: the T 3 and T 4 blocks keep their numbers, block 2 stays offered
  chooseBlock(w, 2, '1');
  chooseBlock(w, pairingRows(w).findIndex(r => r.block === '2'), '1');
  assert.deepEqual(blocks(), [['1', '1'], ['1', '2'], ['1', '1'], ['1', '2'], ['3', '3'], ['3', '3'], ['4', '4'], ['4', '4']]);
  assert.deepEqual(blockOptions(w), ['1: T 1 | Fréza D20', '2: T 2 | Vrták 6.8 (prázdný)', '3: T 3 | Závitník M8', '4: T 4 | Srážeč', 'samostatně (nový blok)']);
  w.document.getElementById('buildMerged').click();
  assert.deepEqual(toolsOf(sheetOf(w)).map(t => t.head), ['T 1 / 2 | Fréza D20 / Vrták 6.8', 'T 3 | Závitník M8', 'T 4 | Srážeč']);

  // and back: the drills return to block 2, the sheet is as suggested again
  while (pairingRows(w).some(r => r.t === '2' && r.block === '1')) chooseBlock(w, pairingRows(w).findIndex(r => r.t === '2'), '2');
  assert.deepEqual(blocks(), [['1', '1'], ['1', '1'], ['2', '2'], ['2', '2'], ['3', '3'], ['3', '3'], ['4', '4'], ['4', '4']]);
  assert.ok(!blockOptions(w).some(o => o.includes('prázdný')));
  // a block of its own gets the next free number (5), stays where its T number puts it and is not renumbered
  chooseBlock(w, 5, 'new');
  assert.deepEqual(blocks(), [['1', '1'], ['1', '1'], ['2', '2'], ['2', '2'], ['3', '3'], ['5', '3'], ['4', '4'], ['4', '4']]);
  w.document.getElementById('buildMerged').click();
  assert.deepEqual(toolsOf(sheetOf(w)).map(t => [t.head, t.ops]), [
    ['T 1 | Fréza D20', ['1/1', '2/1']], ['T 2 | Vrták 6.8', ['1/2', '2/2']],
    ['T 3 | Závitník M8', ['1/3']], ['T 3 | Závitník M8', ['2/3']], ['T 4 | Srážeč', ['1/4', '2/4']],
  ]);
});

test('Spojení listů: a tool moved to a block of its own, two different T numbers joined by hand', async () => {
  const w = openPage();
  await merge(w, [await smallSheet(w, 'a_setup_sheet.html', [[1, 'D20 fréza', '20'], [2, 'Vrták 6.8', '6.8']]),
                  await smallSheet(w, 'b_setup_sheet.html', [[5, 'D20 freza', '20.000'], [2, 'Vrták 7', '7']])], false);
  // suggestion by T: T 1 | T 2 + T 2 | T 5
  assert.deepEqual(pairingRows(w).map(r => [r.block, r.t, r.diff]), [['1', '1', []], ['2', '2', [2, 3]], ['2', '2', [2, 3]], ['3', '5', []]]);

  // the two T 2 drills are different tools: the second one to a block of its own
  w.document.getElementById('buildMerged').click();
  assert.ok(sheetOf(w));
  chooseBlock(w, 2, 'new');
  assert.equal(sheetOf(w), null, 'a sheet built before is removed when the pairing changes');
  assert.equal(w.document.getElementById('actions').hidden, true);
  assert.match(messages(w)[0][1], /Párování se změnilo/);
  // the D20 cutter is T 1 in one program and T 5 in the other: joined by hand
  const t5 = pairingRows(w).findIndex(r => r.t === '5');
  chooseBlock(w, t5, '1');
  assert.deepEqual(pairingRows(w).map(r => [r.block, r.t, r.diff]),
                   [['1', '1', [1, 2]], ['1', '5', [1, 2]], ['2', '2', []], ['4', '2', []]], 'the blocks keep their numbers, differences highlighted');
  assert.deepEqual(blockOptions(w), ['1: T 1 | D20 fréza', '2: T 2 | Vrták 6.8', '3: T 5 | D20 freza (prázdný)', '4: T 2 | Vrták 7', 'samostatně (nový blok)']);

  w.document.getElementById('buildMerged').click();
  const tools = toolsOf(sheetOf(w));
  assert.deepEqual(tools.map(t => [t.head, t.ops]), [
    ['T 1 / 5 | D20 fréza / D20 freza', ['1/1', '2/1']],
    ['T 2 | Vrták 6.8', ['1/2']],
    ['T 2 | Vrták 7', ['2/2']],
  ]);
  const diameter = [...sheetOf(w).querySelectorAll('.tool')][0].querySelectorAll('.tool-info td')[2].textContent;
  assert.equal(diameter, '20', '20 and 20.000 are the same diameter');

  // the merged sheet keeps its blocks when it is downloaded and opened for editing, and can be merged again
  const d = await download(w);
  const w2 = openPage();
  await w2.editSheet([{ file: new w2.File([d.bytes], d.fileName), path: d.fileName }]);
  assert.deepEqual(toolsOf(sheetOf(w2)), toolsOf(sheetOf(w)));
  assert.equal((await download(w2)).html, d.html);
  await merge(w2, [{ file: new w2.File([d.bytes], d.fileName), path: d.fileName }, await smallSheet(w2, 'c_setup_sheet.html', [[7, 'Fréza D6', '6']])]);
  assert.deepEqual(toolsOf(sheetOf(w2)).map(t => [t.head, t.ops]), [
    ['T 1 / 5 | D20 fréza / D20 freza', ['1/1', '2/1']],
    ['T 2 | Vrták 6.8 / Vrták 7', ['1/2', '2/2']],
    ['T 7 | Fréza D6', ['3/1']],
  ], 'a merged sheet joined again keeps its numbers, the next sheet goes after them');
  assert.deepEqual([...w2.document.querySelectorAll('#pairingFiles div')].map(d => d.textContent.replace(/^.* \(/, '(')),
                   ['(ve spojeném listu 1/… až 2/…)', '(ve spojeném listu 3/…)']);
  assert.equal(sheetOf(w2).querySelector('.notes .sources').textContent, '1 = small, 2 = small, 3 = small');
});

test('Spojení listů: a sheet without images is left out of the appendix, a missing image of a sheet stays missing', async () => {
  const w = openPage();
  await merge(w, [await sampleSheet(w, 'b', false), await sampleSheet(w, 'a')]);
  assert.deepEqual(messages(w).at(-1), ['info', 'Obrázky operací: 14 z 14. Listy bez obrázků (v příloze vynechány): b/generated_setup_sheet.html.']);
  const sheet = sheetOf(w);
  assert.ok(sheet.querySelector('img[alt="Operace 1/14"]'));
  assert.equal(sheet.querySelector('img[alt="Operace 2/1"]'), null, 'sheet b has no images');
  assert.equal(sheet.querySelectorAll('.img-missing').length, 0, 'no "Obrázek nenalezen" for the sheet without images');
  assert.equal(sheet.querySelectorAll('.img-op').length, 14);
  assert.equal(toolsOf(sheet).flatMap(t => t.ops).length, 28, 'its operations stay in the tool blocks');

  // opened for editing: the same appendix
  const d = await download(w);
  const w2 = openPage();
  await w2.editSheet([{ file: new w2.File([d.bytes], d.fileName), path: d.fileName }]);
  assert.deepEqual(messages(w2).at(-1), ['info', 'Obrázky operací: načteno 14 z 14.']);
  assert.equal((await download(w2)).html, d.html);

  // one image missing in a sheet (made from an export without it): still shown as missing
  const partial = await downloadedSheet(w, 'b/generated_setup_sheet.html', s => projectFiles(s, 'b').filter(f => !f.path.endsWith('/operation_image3.png')));
  await merge(w, [await sampleSheet(w, 'a'), partial]);
  assert.deepEqual(messages(w).at(-1), ['warning', 'Obrázky operací: 27 z 28.']);
  assert.equal(sheetOf(w).querySelectorAll('.img-missing').length, 1);

  // no sheet with images: no appendix, no message about images
  await merge(w, [await sampleSheet(w, 'a', false), await sampleSheet(w, 'b', false)]);
  assert.equal(sheetOf(w).querySelector('.images'), null);
  assert.equal(messages(w).length, 1);
});

test('Spojení listů: one sheet only → warning; too many sheets, an export or no sheet → message, no sheet', async () => {
  const w = openPage();
  await merge(w, [await sampleSheet(w, 'p1')]);
  assert.ok(messages(w).some(([type, text]) => type === 'warning' && text === 'Předán jen jeden list. Pro spojení předejte alespoň dva.'));
  assert.equal(toolsOf(sheetOf(w)).length, 8);

  await merge(w, Array.from({ length: 21 }, (_, i) => makeFile(w, `s${i}_setup_sheet.html`, 'x')));
  assert.deepEqual(messages(w), [['error', 'Předáno více než 20 listů, do jednoho listu jich lze spojit nejvýše 20.']]);
  assert.equal(sheetOf(w), null);
  assert.equal(w.document.getElementById('pairing').hidden, true);

  await merge(w, [await sampleSheet(w, 'p1'), ...projectFiles(w, 'p2')]);
  assert.equal(messages(w)[0][0], 'error');
  assert.match(messages(w)[0][1], /^Soubor „p2\/generated.htm“ neobsahuje data seřizovacího listu\./, 'an export is not a sheet');
  await merge(w, projectFiles(w, 'p2').filter(f => f.path.endsWith('.png')));
  assert.deepEqual(messages(w), [['error', 'Nebyly předány žádné seřizovací listy (soubory …_setup_sheet.html).']]);

  // "List z reportu" with two exports uses the first
  await w.processFiles([...projectFiles(w, 'p1'), ...projectFiles(w, 'p2')]);
  assert.equal(messages(w)[1][1], 'Nalezeno více exportů, použit „p1/generated.htm“. Ostatní: p2/generated.htm');
  assert.equal(toolsOf(sheetOf(w)).length, 8);
});

test('a program with 100 operations: export, logo and 100 images are all loaded; merging two of them too', async () => {
  const w = openPage();
  const png = fs.readFileSync(path.join(SAMPLE_DIR, 'operation_image1.png'));
  const program = (w, folder) => [
    { file: new w.File(['PRJ|P|A|D|C:\\x\\|pp|m|lib|00:01:40|logo.png\n' +
        Array.from({ length: 100 }, (_, i) => `OP|${i % 10 + 1}|Type|K${i % 10}|10|0|80|60|40|Op ${i + 1}|Kap|1000|100|0|0|0|00:00:01|`).join('\n')], 'big.htm'),
      path: `${folder}/big.htm` },
    { file: new w.File([png], 'logo.png'), path: `${folder}/big_files/logo.png` },
    ...Array.from({ length: 100 }, (_, i) => ({ file: new w.File([png], `operation_image${i + 1}.png`), path: `${folder}/big_files/operation_image${i + 1}.png` })),
  ];
  await w.processFiles(program(w, 'a'));
  assert.equal(messages(w)[0][1], 'Export: a/big.htm (kódování UTF-8) – 10 nástrojů, 100 operací.');
  assert.deepEqual(messages(w).at(-1), ['info', 'Obrázky operací: nalezeno 100 z 100.']);

  await merge(w, [await downloadedSheet(w, 'a/big_setup_sheet.html', s => program(s, 'a')),
                  await downloadedSheet(w, 'b/big_setup_sheet.html', s => program(s, 'b'))]);
  assert.equal(messages(w)[0][1], 'Spojený list sestaven – 10 nástrojů, 200 operací.');
  assert.deepEqual(messages(w).at(-1), ['info', 'Obrázky operací: 200 z 200.']);
  assert.equal(sheetOf(w).querySelector('.total td').textContent, '00:03:20');
});

test('Spojení listů: test_data_merge – two downloaded sheets with 20 + 30 tools, the suggestion by T and its manual correction', async () => {
  const w = openPage();
  const dir = path.join(__dirname, '..', 'test_data_merge');
  const sheets = fs.readdirSync(dir).map(n => ({ file: new w.File([fs.readFileSync(path.join(dir, n))], n), path: 'test_data_merge/' + n }));
  await merge(w, sheets, false);
  assert.deepEqual(messages(w), [
    ['info', 'Načteno listů: 2 – 50 nástrojů, 95 operací. Návrh podle čísla T: 30 nástrojů ve spojeném listu. Zkontrolujte párování a sestavte spojený list.'],
    ['info', 'Obrázky operací: 95 z 95.'],
  ]);
  const byT = t => pairingRows(w).filter(r => r.t === t);
  assert.deepEqual(byT('3').map(r => [r.diameter, r.diff]), [['20', []], ['20.000', []]], '20 = 20.000');
  assert.deepEqual(byT('9').map(r => r.diff), [[2], [2]], 'the name is written differently');
  assert.deepEqual(byT('5').map(r => r.diff), [[6], [6]], 'another overhang');
  assert.deepEqual(byT('19').map(r => [r.code, r.file]),
                   [['D8H7 - vystruznik', 'test_data_merge/ABCD2026_OP10_setup_sheet.html'], ['D16 R0.5 - torusova freza', 'test_data_merge/ABCD2026_OP20_setup_sheet.html']],
                   'the suggestion by T joins two different tools');

  // correction: the torus cutter of program OP20 to a block of its own, the reamer of OP20 (T 24) to the reamer of OP10
  chooseBlock(w, pairingRows(w).findIndex(r => r.code === 'D16 R0.5 - torusova freza'), 'new');
  const reamer = pairingRows(w).find(r => r.code === 'D8H7 - vystruznik' && r.file.endsWith('OP10_setup_sheet.html')).block;
  chooseBlock(w, pairingRows(w).findIndex(r => r.t === '24'), reamer);
  w.document.getElementById('buildMerged').click();
  const sheet = sheetOf(w);
  const heads = toolsOf(sheet).map(t => t.head);
  assert.equal(heads.length, 30, '20 shared + 10 tools of program OP20 only');
  assert.ok(heads.includes('T 19 / 24 | D8H7 - vystruznik'));
  assert.ok(heads.includes('T 19 | D16 R0.5 - torusova freza'));
  assert.ok(heads.includes('T 9 | D12 R1 - torusova freza / D12 R1 - torus. freza'));
  assert.equal(sheet.querySelectorAll('.img-op img').length, 95);
  // typed in by hand in the sheets
  assert.equal(sheet.querySelector('.notes .programs').textContent, 'O1010, O1020');
  assert.equal(sheet.querySelector('.notes .note').textContent, 'Upnout do svěráku, doraz vlevo.\nOtočit díl, upnout za hotovou plochu.');
  const t = n => [...sheet.querySelectorAll('.tool')].find(b => headOf(b).startsWith(`T ${n} |`));
  assert.equal(t(1).querySelectorAll('.tool-info td')[6].textContent, 'SK', 'the same material once');
  assert.equal(t(3).querySelectorAll('.tool-info td')[8].textContent, 'Nová fréza, vyměněno 12/2026.\nKontrola opotřebení po 20 ks.');
  assert.ok(t(2).textContent.includes('Vzduch'), 'the corrected coolant of OP20');
  // both programs have operations 1, 2, …: in the merged sheet they are "1/…" and "2/…", each once, each with its own image
  const labels = toolsOf(sheet).flatMap(x => x.ops);
  assert.equal(labels.length, 95);
  assert.equal(new Set(labels).size, 95, 'no number twice');
  assert.deepEqual(toolsOf(sheet).find(x => x.head.startsWith('T 1 |')).ops, ['1/6', '2/1', '2/4', '2/12']);
  const src = alt => sheet.querySelector(`img[alt="${alt}"]`).getAttribute('src');
  assert.notEqual(src('Operace 1/1'), src('Operace 2/1'), 'operation 1 of OP10 and operation 1 of OP20 keep their own images');
  assert.equal(sheet.querySelector('.notes .sources').textContent, '1 = ABCD2026_OP10 (O1010), 2 = ABCD2026_OP20 (O1020)');
});


test('"Skrýt časy při tisku": offered for a sheet from an export and a merged sheet, leaves the times out of the preview and the print', async () => {
  const w = openPage();
  const option = () => w.document.getElementById('noTimesOption').hidden;
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(option(), false, 'a sheet from an export');
  // the time cells are marked: the feed time column, the total time of each tool; the total of the sheet is a table of its own
  const sheet = sheetOf(w);
  assert.deepEqual([...sheet.querySelectorAll('.tool')[0].querySelectorAll('.time')].map(c => c.textContent).slice(0, 4),
                   ['Celkový čas', '00:00:44', 'Čas posuvu', '00:00:22']);
  assert.equal(sheet.querySelectorAll('.ops td.time').length, 14, 'one feed time per operation');
  const box = w.document.getElementById('noTimes');
  box.checked = true;
  box.dispatchEvent(new w.Event('change'));
  assert.ok(w.document.body.classList.contains('print-no-times'));
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('');
  // the preview shows it at once (panel styles, for the screen and the print), the sheet itself is not changed
  assert.match(css, /\n  body\.print-no-times #output \.time \{ visibility: hidden; \}/);
  assert.match(css, /\n  body\.print-no-times #output \.total \{ display: none; \}/);
  assert.ok(!w.document.getElementById('sheet-css').textContent.includes('print-no-times'), 'not in the styles of the downloaded sheet');
  assert.ok(sheet.querySelector('.total'), 'the sheet keeps the times');
  assert.match((await download(w)).html, /<td class="sum time">00:00:44<\/td>/, 'the download keeps the times');
  // a merged sheet: offered as well; an empty sheet has no times to hide
  await w.mergeSheets([await sampleSheet(w, 'p1'), await sampleSheet(w, 'p2')]);
  w.document.getElementById('buildMerged').click();
  assert.equal(option(), false, 'a merged sheet');
  w.createBlankSheet(1);
  assert.equal(option(), true, 'not for an empty sheet');
});

test('"Netisknout obrázky operací": offered only with the image appendix, leaves it out of the preview and the print', async () => {
  const w = openPage();
  const option = () => w.document.getElementById('noImagesOption').hidden;
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(option(), false, 'a sheet with images');
  const box = w.document.getElementById('noImages');
  box.checked = true;
  box.dispatchEvent(new w.Event('change'));
  assert.ok(w.document.body.classList.contains('print-no-images'));
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('');
  assert.match(css, /\n  body\.print-no-images #output \.images \{ display: none; \}/);
  assert.ok(!w.document.getElementById('sheet-css').textContent.includes('print-no-images'), 'not in the styles of the downloaded sheet');
  assert.ok(sheetOf(w).querySelector('.images'), 'the sheet keeps the images');
  assert.equal(((await download(w)).html.match(/alt="Operace /g) || []).length, 14, 'the download keeps the images');
  await w.processFiles(sampleFiles(w, 'generated_files/', name => !name.startsWith('operation_image')));
  assert.equal(option(), true, 'no images, no option');
  w.createBlankSheet(1);
  assert.equal(option(), true, 'an empty sheet has no images');
});

// ===== "Editace listu" (opening a downloaded sheet again) =====

// the downloaded sheet as a file given to editSheet(); the data it carries, decoded
const asFile = (w, d) => ({ file: new w.File([d.bytes], d.fileName), path: d.fileName });
const DATA = /<!-- SETUP-SHEET-DATA v3\n([^<>]*)\n-->/;
const storedData = html => JSON.parse(DATA.exec(html)[1]);

test('version: every sheet ends with the version that made it, the data store it, a merged sheet names the versions of its sheets', async () => {
  const version = APP, other = '1.1.0';   // `other` = a sheet made by another version
  const line = `Vytvořeno aplikací Seřizovací list, verze ${version}.`;
  const last = sheet => sheet.lastElementChild.classList.contains('images') ? sheet.lastElementChild.previousElementSibling : sheet.lastElementChild;
  // sheet from a report: after the total time, before the image appendix (printed also without the images)
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const note = sheetOf(w).querySelector(':scope > .app-version');
  assert.equal(note.textContent, line);
  assert.ok(note.previousElementSibling.classList.contains('total') && note.nextElementSibling.classList.contains('images'));
  assert.ok(!note.hasAttribute('contenteditable'), 'not editable');
  const d = await download(w);
  assert.ok(d.html.includes(`<div class="app-version">${line}</div>`), 'in the downloaded file');
  assert.equal(JSON.parse(DATA.exec(d.html)[1]).app, version, 'in the data');
  // opened again: the message names the version that made the file, the sheet shows the version that will save it
  const oldHtml = d.html.replace(`"app":"${version}"`, `"app":"${other}"`);
  const old = makeFile(w, 'old_setup_sheet.html', oldHtml);
  await w.editSheet([old]);
  assert.ok(messages(w)[0][1].includes(`(vytvořen ve verzi ${other})`));
  assert.equal(last(sheetOf(w)).textContent, line);

  // empty sheet: the last line, also after a tool is added
  const blank = openPage();
  blank.document.getElementById('blankSheet').click();
  blank.document.getElementById('addBlankTool').click();
  assert.equal(sheetOf(blank).lastElementChild.textContent, line);
  assert.equal(sheetOf(blank).querySelectorAll(':scope > .tool').length, 2);

  // merged sheet: the versions of the joined sheets, grouped (here one made by another version)
  await merge(w, [makeFile(w, 'a_setup_sheet.html', d.bytes), makeFile(w, 'b_setup_sheet.html', oldHtml), makeFile(w, 'c_setup_sheet.html', d.bytes)]);
  const merged = sheetOf(w).querySelector(':scope > .app-version').textContent;
  assert.equal(merged, `${line} Spojené listy vytvořeny ve verzi ${version} (listy 1, 3), ${other} (list 2).`);
  const m = await download(w);
  assert.deepEqual(JSON.parse(DATA.exec(m.html)[1]).sources.map(s => s.app), [version, other, version]);
  // merged again: the joined sheets keep their versions
  const w2 = openPage();
  await merge(w2, [makeFile(w2, 'merged_setup_sheet.html', m.bytes), makeFile(w2, 'd_setup_sheet.html', d.bytes)]);
  assert.ok(sheetOf(w2).querySelector(':scope > .app-version').textContent.endsWith(`ve verzi ${version} (listy 1, 3, 4), ${other} (list 2).`));
});

test('Editace listu: a downloaded sheet opens with its values, typed texts and images; downloading it again gives the same file', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  typeInto(w, sheetOf(w).querySelector('.notes .note'), 'Upnout do svěráku\ndruhý řádek');
  typeInto(w, sheetOf(w).querySelector('.tool .memo td'), 'zkontrolováno');
  const row = sheetOf(w).querySelector('.tool .ops tbody tr:last-child');   // the last operation of T 3 (no. 13)
  typeInto(w, row.children[row.children.length - 7], 'Vzduch');
  const first = await download(w);
  const data = storedData(first.html);
  assert.equal(data.kind, 'report');
  assert.equal(data.tools.length, 8);
  assert.equal(data.tools.flatMap(t => t.ops).length, 14);
  assert.deepEqual(Object.keys(data.header), ['project', 'author', 'date', 'folder', 'postprocessor', 'machine', 'library', 'totalTime'],
                   'the logo path from VISI is not stored');
  // only what the sheet shows: the corrected value replaces the one from the export, no separate edits
  assert.deepEqual(data.tools[0].ops.map(o => [o.no, o.coolant]), [[7, 'Středem'], [13, 'Vzduch']]);
  assert.equal(data.tools[0].memo, 'zkontrolováno');
  assert.equal(data.notes.note, 'Upnout do svěráku\ndruhý řádek');
  assert.equal(data.edits, undefined);
  // readable: one line per tool and operation, Czech as it is, < and > escaped
  const comment = DATA.exec(first.html)[1];
  assert.ok(comment.includes('"operation":"Hrubování \\u003cHybridní\\u003e"'), 'operation with < > escaped');
  assert.equal(comment.split('\n').length, 4 + 8 * 2 + 14);
  assert.ok(!JSON.stringify(data).includes('base64'), 'images are not copied into the data');

  const w2 = openPage();
  w2.document.getElementById('tabEdit').click();
  await w2.editSheet([asFile(w2, first)]);
  assert.deepEqual(messages(w2), [
    ['info', `Otevřen list generated_setup_sheet.html (vytvořen ve verzi ${APP}) – 8 nástrojů, 14 operací.`],
    ['info', 'Obrázky operací: načteno 14 z 14.'],
  ]);
  const sheet = sheetOf(w2);
  assert.equal(sheet.querySelector('.notes .note').textContent, 'Upnout do svěráku\ndruhý řádek');
  assert.equal(sheet.querySelector('.tool .memo td').textContent, 'zkontrolováno');
  assert.deepEqual(toolsOf(sheet), toolsOf(sheetOf(w)));
  assert.equal(sheet.querySelector('.hdr .logo img').getAttribute('src'), sheetOf(w).querySelector('.hdr .logo img').getAttribute('src'));
  assert.equal(sheet.querySelector('.notes .note').getAttribute('contenteditable'), 'plaintext-only', 'can be corrected again');
  assert.equal(w2.document.getElementById('actions').hidden, false);
  const again = await download(w2);
  assert.equal(again.fileName, 'generated_setup_sheet.html');
  assert.equal(again.html, first.html, 'nothing lost or changed on the way');

  // a correction is kept in the next download
  typeInto(w2, sheet.querySelector('.notes .note'), 'opraveno');
  const corrected = await download(w2);
  assert.ok(corrected.html.includes('opraveno'));
  assert.equal(storedData(corrected.html).notes.note, 'opraveno');
});

test('Editace listu: merged sheet with hidden details – the hidden details are not stored, it opens again the same', async () => {
  const w = openPage();
  await merge(w, [await sampleSheet(w, 'p1'), await sampleSheet(w, 'p2')]);
  typeInto(w, sheetOf(w).querySelector('.hdr td.private'), 'typed name');
  w.document.getElementById('saveHidePrivate').click();
  const hidden = await download(w);
  assert.equal(hidden.fileName, 'anonymized_setup_sheet.html');
  const data = JSON.stringify(storedData(hidden.html));
  for (const secret of ['ABCD2026', 'lifeisavictory', 'WORKF', 'typed name', 'generated']) assert.ok(!data.includes(secret), `"${secret}" must not be stored`);

  const w2 = openPage();
  await w2.editSheet([asFile(w2, hidden)]);
  assert.equal(messages(w2)[0][1], `Otevřen spojený list anonymized_setup_sheet.html (vytvořen ve verzi ${APP}) – 8 nástrojů, 28 operací.`);
  assert.equal(headerOf(sheetOf(w2))['Název projektu'], ' ');
  assert.equal(sheetOf(w2).querySelectorAll('.img-op img').length, 28);
  const again = await download(w2);
  assert.equal(again.fileName, 'anonymized_setup_sheet.html');
  assert.equal(again.html, hidden.html);
});

test('Editace listu: empty sheet with an added tool and typed values', async () => {
  const w = openPage();
  w.document.getElementById('blankHeader').checked = true;
  w.document.getElementById('blankCount').value = '2';
  w.document.getElementById('blankSheet').click();
  w.document.getElementById('addBlankTool').click();
  typeInto(w, sheetOf(w).querySelector('.hdr td.private'), 'Projekt X');
  typeInto(w, [...sheetOf(w).querySelectorAll('.tool .head .t-no')][2], '12');
  typeInto(w, [...sheetOf(w).querySelectorAll('.tool .head .t-name')][2], 'ručně');
  const first = await download(w);
  const blankData = storedData(first.html);
  assert.equal(blankData.tools.length, 3, 'all blocks, also the empty ones');
  assert.equal(blankData.header.project, 'Projekt X');
  assert.deepEqual([blankData.tools[2].t, blankData.tools[2].name, blankData.tools[2].ops], ['12', 'ručně', []]);

  const w2 = openPage();
  w2.document.getElementById('hidePrivate').checked = true;   // has no effect on an empty sheet
  await w2.editSheet([asFile(w2, first)]);
  assert.deepEqual(messages(w2), [['info', `Otevřen prázdný list blank_setup_sheet.html (vytvořen ve verzi ${APP}): 3 × blok nástroje, s prázdnou hlavičkou projektu.`]]);
  assert.equal(sheetOf(w2).querySelectorAll('.tool').length, 3);
  assert.equal(sheetOf(w2).querySelector('.hdr td.private').textContent, 'Projekt X');
  assert.equal([...sheetOf(w2).querySelectorAll('.tool .head .t-no')][2].textContent, '12');
  assert.equal([...sheetOf(w2).querySelectorAll('.tool .head .t-name')][2].textContent, 'ručně');
  assert.equal(w2.document.getElementById('addToolRow').hidden, false, 'more tools can be added');
  assert.equal((await download(w2)).html, first.html);
});

test('Editace listu: a file without the data, another file or a damaged one → message, no sheet', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const { html } = await download(w);
  const cases = [
    [[makeFile(w, 'old_setup_sheet.html', html.replace(DATA, ''))], /neobsahuje data seřizovacího listu/],
    [[makeFile(w, 'generated.htm', fs.readFileSync(path.join(SAMPLE_DIR, '..', 'generated.htm')))], /neobsahuje data seřizovacího listu/],
    [[makeFile(w, 'logo.png', 'x')], /Nebyl předán žádný seřizovací list/],
    [[makeFile(w, 'x_setup_sheet.html', html.replace('"tools":[', '"tools":[['))], /poškozená nebo změněná/],
    [[makeFile(w, 'x_setup_sheet.html', html.replace('"v":3', '"v":4'))], /poškozená nebo změněná/],
    [[makeFile(w, 'old_setup_sheet.html', html.replace(DATA, '<!-- SETUP-SHEET-DATA v1 e30= -->'))], /starší verze aplikace/],
    // versions 1.0.0 and 1.1.0 stored the data as v2
    [[makeFile(w, 'old_setup_sheet.html', html.replace('<!-- SETUP-SHEET-DATA v3\n{"v":3,', '<!-- SETUP-SHEET-DATA v2\n{"v":2,'))], /starší verze aplikace/],
  ];
  for (const [files, message] of cases) {
    await w.editSheet(files);
    assert.equal(messages(w).length, 1);
    assert.equal(messages(w)[0][0], 'error');
    assert.match(messages(w)[0][1], message);
    assert.equal(sheetOf(w), null);
    assert.equal(w.document.getElementById('actions').hidden, true);
  }
});

// ===== dropping files and folders (drag & drop) =====
// The browser is simulated here: dataTransfer.items with getAsFile / webkitGetAsEntry / getAsFileSystemHandle.
// Chrome and Edge do not allow entry.file() or readEntries() on file:// pages – simulated by `brokenEntry`.

const encodingError = w => new w.DOMException('A URI supplied to the API was malformed', 'EncodingError');

function fileItem(w, file, { brokenEntry = false } = {}) {
  return {
    kind: 'file',
    getAsFile: () => file,
    webkitGetAsEntry: () => ({
      isFile: true, isDirectory: false, name: file.name, fullPath: '/' + file.name,
      file: (resolve, reject) => (brokenEntry ? reject(encodingError(w)) : resolve(file)),
    }),
  };
}

function folderItem(w, name, files, { handle = true, brokenEntry = false } = {}) {
  const batches = [files.map(f => ({
    isFile: true, isDirectory: false, name: f.name, fullPath: `/${name}/${f.name}`,
    file: (resolve, reject) => (brokenEntry ? reject(encodingError(w)) : resolve(f)),
  })), []];
  return {
    kind: 'file',
    getAsFile: () => new w.File([], name),      // Chrome returns an empty "file" named after the folder
    webkitGetAsEntry: () => ({
      isFile: false, isDirectory: true, name, fullPath: '/' + name,
      createReader: () => ({ readEntries: (resolve, reject) => (brokenEntry ? reject(encodingError(w)) : resolve(batches.shift() || [])) }),
    }),
    getAsFileSystemHandle: handle ? async () => ({
      kind: 'directory', name,
      async *values() { for (const f of files) yield { kind: 'file', name: f.name, getFile: async () => f }; },
    }) : undefined,
  };
}

// Fires a drop event on the page and waits until processing has finished.
async function drop(w, items, files = []) {
  const e = new w.Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(e, 'dataTransfer', { value: { items, files } });
  w.document.body.dispatchEvent(e);
  assert.ok(e.defaultPrevented, 'drop must cancel the browser default (opening the file)');
  for (let i = 0; i < 500; i++) {
    const status = w.document.getElementById('status');
    if (!status.hidden && !status.textContent.includes('Zpracovávám')) return;
    await new Promise(r => setTimeout(r, 10));
  }
  throw new Error('processing after drop did not finish');
}

const rawSampleFiles = w => sampleFiles(w, '').map(s => s.file);

test('drop: individual files work even where the browser forbids entry.file() (file://)', async () => {
  const w = openPage();
  await drop(w, rawSampleFiles(w).map(f => fileItem(w, f, { brokenEntry: true })));
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'info', 'info']);
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
});

test('drop: folder via getAsFileSystemHandle, even when the legacy API fails', async () => {
  const w = openPage();
  await drop(w, [folderItem(w, 'ABCD2026_files', rawSampleFiles(w), { brokenEntry: true })]);
  assert.match(messages(w)[0][1], /^Export: ABCD2026_files\/generated.htm /);
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
});

test('drop: folder via the legacy API (browsers without getAsFileSystemHandle)', async () => {
  const w = openPage();
  await drop(w, [folderItem(w, 'ABCD2026_files', rawSampleFiles(w), { handle: false })]);
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'info', 'info']);
});

test('drop: when the browser cannot read the folder at all, the message points to the button', async () => {
  const w = openPage();
  await drop(w, [folderItem(w, 'ABCD2026_files', rawSampleFiles(w), { handle: false, brokenEntry: true })]);
  const [type, text] = messages(w)[0];
  assert.equal(type, 'error');
  assert.match(text, /Vybrat složku…/);
  assert.match(text, /EncodingError/);
});

// A folder nested `depth` levels deep with no files, for both folder APIs.
function deepFolderItem(depth) {
  const handle = level => ({ kind: 'directory', name: `d${level}`,
    async *values() { if (level < depth) yield handle(level + 1); } });
  const entry = level => ({ isFile: false, isDirectory: true, name: `d${level}`, fullPath: `/d${level}`,
    createReader: () => { let done = level >= depth; return { readEntries: resolve => { resolve(done ? [] : [entry(level + 1)]); done = true; } }; } });
  return { kind: 'file', getAsFile: () => null, webkitGetAsEntry: () => entry(0), getAsFileSystemHandle: async () => handle(0) };
}

test('drop: a folder with too many subfolders stops with a message (both folder APIs)', async () => {
  for (const legacy of [false, true]) {
    const w = openPage();
    const item = deepFolderItem(500);
    if (legacy) delete item.getAsFileSystemHandle;
    await drop(w, [item]);
    const [type, text] = messages(w)[0];
    assert.equal(type, 'error');
    assert.match(text, /více než 200 podsložek/);
    assert.doesNotMatch(text, /nedovolil/, 'a limit is not a browser restriction');
  }
  const w = openPage();
  await drop(w, [deepFolderItem(50)]);   // within the limit: walked to the end, just no files in it
  assert.deepEqual(messages(w), [['error', 'Nebyl předán žádný soubor.']]);
});

test('drop: export file together with its _files folder (nothing moved) → complete sheet', async () => {
  const w = openPage();
  const exportFile = rawSampleFiles(w).find(f => f.name.endsWith('.htm'));
  const imageFiles = rawSampleFiles(w).filter(f => f !== exportFile && !f.name.endsWith('.htm'));
  await drop(w, [fileItem(w, exportFile), folderItem(w, 'generated_files', imageFiles)]);
  assert.deepEqual(messages(w), [
    ['info', 'Export: generated.htm (kódování windows-1250) – 8 nástrojů, 14 operací.'],
    ['info', 'Logo: generated_files/logo.png'],
    ['info', 'Obrázky operací: nalezeno 14 z 14.'],
  ]);
});

test('drop: follows the menu – "Spojení listů" merges sheets, "Prázdný list" switches to "List z reportu"', async () => {
  const w = openPage();
  const sheets = [await sampleSheet(w, 'p1'), await sampleSheet(w, 'p2')];
  w.document.getElementById('tabMerge').click();
  await drop(w, sheets.map(s => fileItem(w, s.file)));
  assert.match(messages(w)[0][1], /^Načteno listů: 2 – 16 nástrojů, 28 operací\./);
  w.document.getElementById('buildMerged').click();
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 28);

  const folders = () => ['p1', 'p2'].map(name => folderItem(w, name, rawSampleFiles(w)));
  w.document.getElementById('tabBlank').click();
  w.document.getElementById('leaveDiscard').click();   // the merged sheet is not downloaded
  w.document.getElementById('status').hidden = true;   // drop() waits for a new status, not the one shown already
  await drop(w, folders());
  assert.deepEqual(shownPanels(w), ['panelReport']);
  assert.match(messages(w)[0][1], /^Export: p1\/generated.htm .* 14 operací\.$/);
});


test('drop: with "Editace listu" chosen a dropped sheet is opened', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  const d = await download(w);
  const w2 = openPage();
  w2.document.getElementById('tabEdit').click();
  await drop(w2, [fileItem(w2, new w2.File([d.bytes], d.fileName))]);
  assert.equal(messages(w2)[0][1], `Otevřen list generated_setup_sheet.html (vytvořen ve verzi ${APP}) – 8 nástrojů, 14 operací.`);
});

test('drop: an older browser without dataTransfer.items uses dataTransfer.files', async () => {
  const w = openPage();
  await drop(w, [], rawSampleFiles(w));
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'info', 'info']);
});

test('example result in example/ is up to date with setup_sheet.html and the sample data', async () => {
  assert.ok(fs.existsSync(EXAMPLE), 'example/generated_setup_sheet.html is missing – run: npm run example');
  const expected = await buildExample();
  assert.ok(fs.readFileSync(EXAMPLE).equals(expected), 'example/generated_setup_sheet.html is out of date – run: npm run example');
});

test('merged example in example/ is up to date with setup_sheet.html and test_data_merge', async () => {
  assert.ok(fs.existsSync(MERGED_EXAMPLE), 'example/merged_setup_sheet.html is missing – run: npm run example');
  const expected = await buildMergedExample();
  assert.ok(fs.readFileSync(MERGED_EXAMPLE).equals(expected), 'example/merged_setup_sheet.html is out of date – run: npm run example');
});


// ===== documentation (docs/, CHANGELOG, SECURITY) =====

test('documentation: in both languages, part of the ZIP, linked from the READMEs, describing every control and the limits', () => {
  const root = path.join(__dirname, '..');
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const guides = { cs: read('docs/user-guide.md'), en: read('docs/user-guide.en.md') };
  const references = { cs: read('docs/reference.md'), en: read('docs/reference.en.md') };
  // every menu item, button, picker, option group and heading of the page is named in both guides (the English guide
  // gives the Czech label with a translation) – a new control fails this test until the guide describes it
  const d = openPage().document;
  const text = e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const labels = [...d.querySelectorAll('.menu [role="tab"], button, label.button, .options-title, .actions-label, label.option:not([id])')]
    .map(text).filter(Boolean);
  assert.ok(labels.length >= 20, labels.join(' | '));
  for (const label of new Set(labels)) for (const [lang, guide] of Object.entries(guides)) assert.ok(guide.includes(label), `${lang} guide: „${label}“`);
  // the limits in the reference are those of the code
  const script = read('setup_sheet.html');
  const constant = name => Number(Function(`return ${new RegExp(`const ${name} = ([^;]+);`).exec(script)[1]}`)());
  const MB = 1024 * 1024;
  const limits = [constant('MAX_FILES'), `${constant('MAX_SIZE') / MB} MB`, `${constant('MAX_IMAGE') / MB} MB`, `${constant('MAX_IMAGES_TOTAL') / MB} MB`,
                  constant('MAX_DIRS'), constant('MAX_MERGE'), constant('MAX_OPS'), `${constant('MAX_BLANK_TOOLS')} / ${constant('BLANK_OP_ROWS')}`];
  for (const [lang, reference] of Object.entries(references)) {
    for (const value of limits) assert.match(reference, new RegExp(`\\| ${value} \\|`), `${lang} reference: limit ${value}`);
    assert.ok(reference.includes(`| ${constant('MAX_TEXT')} `), `${lang} reference: MAX_TEXT`);
  }
  // the caution (check the sheet, no warranty) word for word as in the README of the same language
  const caution = doc => { const l = doc.split(/\r?\n/), i = l.indexOf('> [!CAUTION]'); let j = i; while (j < l.length && l[j].startsWith('>')) j++; return l.slice(i, j).join('\n').replace(/\]\((?:\.\.\/)?LICENSE\)/g, '](LICENSE)'); };
  assert.ok(caution(guides.cs).includes('licence MIT'));
  assert.equal(caution(guides.cs), caution(read('README.md')));
  assert.equal(caution(guides.en), caution(read('README.en.md')));
  // each document in both languages with the same chapters, linked to each other and from the index and the READMEs
  const pairs = [['docs/user-guide.md', 'docs/user-guide.en.md'], ['docs/reference.md', 'docs/reference.en.md'],
                 ['docs/README.md', 'docs/README.en.md'], ['CHANGELOG.md', 'CHANGELOG.en.md']];
  for (const [cs, en] of pairs) {
    assert.equal(read(cs).match(/^#+ /gm).length, read(en).match(/^#+ /gm).length, `the same chapters: ${cs}`);
    assert.ok(read(cs).includes(`[English](${path.basename(en)})`) && read(en).includes(`[Česky](${path.basename(cs)})`), `language links: ${cs}`);
  }
  for (const doc of ['user-guide.md', 'reference.md', '../CHANGELOG.md', '../SECURITY.md']) assert.ok(read('docs/README.md').includes(`](${doc})`), `index: ${doc}`);
  for (const doc of ['docs/user-guide.md', 'docs/reference.md', 'CHANGELOG.md', 'SECURITY.md', 'docs/README.md']) assert.ok(read('README.md').includes(`](${doc})`), `README: ${doc}`);
  for (const doc of ['docs/user-guide.en.md', 'docs/reference.en.md', 'CHANGELOG.en.md', 'SECURITY.md', 'docs/README.en.md']) assert.ok(read('README.en.md').includes(`](${doc})`), `README.en: ${doc}`);
  // the ZIP archive has the documentation as HTML pages, without the Markdown sources
  const ignored = read('.gitattributes').split(/\r?\n/).filter(l => /\bexport-ignore\b/.test(l)).map(l => l.split(/\s+/)[0]);
  assert.ok(ignored.includes('*.md'), 'the Markdown files are left out of the ZIP');
  for (const pattern of ignored) assert.ok(!/docs|Dokumentace|html|^\*$/.test(pattern), `export-ignore must not cover the HTML documentation: ${pattern}`);
  // the local session log stays out of the repository, the rest of docs/ is in it
  assert.match(read('.gitignore'), /^\/docs\/session-log\.md$/m);
  assert.doesNotMatch(read('.gitignore'), /^\/?docs\/?$/m);
});

test('changelog: numbered releases with a date, newest first, the same in both languages, the latest in package.json and in the app (+dev between releases)', () => {
  const root = path.join(__dirname, '..');
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const releases = name => {
    const headings = read(name).match(/^## .*$/gm).slice(1);  // the first one is Unreleased
    for (const h of headings) assert.match(h, /^## \[\d+\.\d+\.\d+\] - \d{4}-\d{2}-\d{2}\s*$/, `${name}: ${h}`);
    return headings.map(h => { const [, version, date] = /\[(.+)\] - (\S+)/.exec(h); return { version, date }; });
  };
  assert.match(read('CHANGELOG.md'), /^## \[Nevydáno\]\s*$/m);
  assert.match(read('CHANGELOG.en.md'), /^## \[Unreleased\]\s*$/m);
  const cs = releases('CHANGELOG.md');
  assert.ok(cs.length >= 1);
  assert.deepEqual(releases('CHANGELOG.en.md'), cs);
  const number = v => v.split('.').map(Number);
  const newer = (a, b) => { const x = number(a), y = number(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
  for (let i = 1; i < cs.length; i++) {
    assert.ok(newer(cs[i - 1].version, cs[i].version), `${cs[i - 1].version} after ${cs[i].version}`);
    assert.ok(cs[i - 1].date >= cs[i].date, `${cs[i - 1].date} after ${cs[i].date}`);
  }
  for (const { date } of cs) assert.ok(!Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && new Date(`${date}T00:00:00Z`).toISOString().startsWith(date), date);
  assert.equal(JSON.parse(read('package.json')).version, cs[0].version, 'package.json has the latest released version');
  // the application: the latest release, or "+dev" after it while there are unreleased changes (Nevydáno not empty)
  const unreleased = name => read(name).split(/^## /m).find(part => /^\[(Nevydáno|Unreleased)\]/.test(part)).split('\n').slice(1).join('\n').trim();
  const pending = !/^Zatím žádné změny\.$/.test(unreleased('CHANGELOG.md'));
  assert.equal(!/^No changes yet\.$/.test(unreleased('CHANGELOG.en.md')), pending, 'Nevydáno / Unreleased: empty in both or in neither');
  const version = cs[0].version + (pending ? '+dev' : '');
  const w = openPage();
  assert.equal(/const APP_VERSION = '([^']*)';/.exec(read('setup_sheet.html'))[1], version, 'APP_VERSION: the latest release, "+dev" with unreleased changes');
  assert.equal(w.document.getElementById('appVersion').textContent, `verze ${version}`, 'the top bar shows APP_VERSION');
});

test('documentation as HTML pages: up to date with the Markdown, every document has its page, every link leads somewhere', () => {
  const root = path.join(__dirname, '..');
  const pages = buildDocs();
  for (const [page, html] of pages) {
    assert.ok(fs.existsSync(path.join(root, page)), `${page} is missing – run: npm run docs`);
    assert.equal(fs.readFileSync(path.join(root, page), 'utf8'), html, `${page} is out of date – run: npm run docs`);
  }
  // every Markdown document of the documentation is converted (the session log is local, the READMEs are for GitHub)
  const sources = ['CHANGELOG.md', 'CHANGELOG.en.md', 'SECURITY.md', ...fs.readdirSync(path.join(root, 'docs')).filter(n => n.endsWith('.md') && n !== 'session-log.md').map(n => `docs/${n}`)];
  assert.deepEqual(DOCS.map(([source]) => source).sort(), sources.sort());
  // links: another page of the archive with an existing anchor, a file of the archive, or an address on the web
  const { JSDOM } = require('jsdom');
  const ids = page => new Set([...new JSDOM(pages.get(page)).window.document.querySelectorAll('[id]')].map(e => e.id));
  for (const [page, html] of pages) {
    for (const a of new JSDOM(html).window.document.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href');
      if (/^https:\/\//.test(href)) { assert.match(href, /^https:\/\/(github\.com\/lifeisavictory\/SETUP-SHEET|keepachangelog\.com\/)/, `${page}: ${href}`); continue; }
      const [file, anchor] = href.split('#');
      const target = file ? path.posix.normalize(path.posix.join(path.posix.dirname(page), file)) : page;
      assert.ok(pages.has(target) || ['LICENSE'].includes(target), `${page}: link to ${href} leaves the archive`);
      if (anchor) assert.ok(pages.has(target) && ids(target).has(anchor), `${page}: anchor ${href} does not exist`);
    }
  }
  // the entry page in the root, the caution as a red box on the guides
  assert.ok(pages.has('Dokumentace.html'));
  for (const page of ['docs/user-guide.html', 'docs/user-guide.en.html']) assert.match(pages.get(page), /<div class="caution">/);
});
