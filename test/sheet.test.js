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
const { EXAMPLE, buildExample } = require('./build_example');

const messages = w => [...w.document.querySelectorAll('#status div')].map(d => [d.className, d.textContent]);
const sheetOf = w => w.document.querySelector('#output .sheet');
const toolsOf = sheet => [...sheet.querySelectorAll('.tool')].map(t => ({
  head: t.querySelector('.head th').textContent,
  time: t.querySelector('.sum').textContent,
  ops: [...t.querySelectorAll('.ops .no')].map(td => Number(td.textContent)),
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

test('no images → sheet is created without the appendix, status warns', async () => {
  const w = openPage();
  await w.processFiles(sampleFiles(w, '', name => name.endsWith('.htm')));
  assert.deepEqual(messages(w).map(m => m[0]), ['info', 'warning', 'warning']);
  assert.ok(sheetOf(w));
  assert.equal(sheetOf(w).querySelector('.images'), null);
});

test('file without OP| lines → error message, no sheet', async () => {
  const w = openPage();
  await w.processFiles([makeFile(w, 'other.htm', '<html>nothing</html>')]);
  assert.equal(messages(w)[0][0], 'error');
  assert.equal(sheetOf(w), null);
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


test('option "Skrýt název projektu, adresář projektu a jméno autora" removes them from the preview and the download', async () => {
  const w = openPage();
  const header = () => Object.fromEntries([...sheetOf(w).querySelectorAll('.hdr th')].map(th => [th.textContent, th.nextElementSibling.textContent]));
  const toggle = checked => {
    const box = w.document.getElementById('hidePrivate');
    box.checked = checked;
    box.dispatchEvent(new w.Event('change'));
  };
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(header()['Jméno autora'], 'lifeisavictory');
  assert.equal(header()['Adresář projektu'], 'C:\\VISI2025.4\\WORKF\\');

  assert.equal(header()['Název projektu'], 'ABCD2026');
  assert.equal((await download(w)).fileName, 'generated_setup_sheet.html');

  toggle(true);
  assert.equal(header()['Název projektu'], '\u00A0');        // empty cell, the row stays
  assert.equal(header()['Jméno autora'], '\u00A0');
  assert.equal(header()['Adresář projektu'], '\u00A0');
  assert.equal(header()['Popis stroje'], 'generic-headhead'); // the other fields stay
  assert.equal(sheetOf(w).querySelectorAll('.img-op img').length, 14);
  const { fileName, html } = await download(w);
  assert.equal(fileName, 'anonymized_setup_sheet.html', 'the export file name is the project name – not used');
  for (const s of ['ABCD2026', 'lifeisavictory', 'WORKF']) assert.ok(!html.includes(s), `the downloaded sheet must not contain ${s}`);

  toggle(false);
  assert.equal(header()['Název projektu'], 'ABCD2026');
  assert.equal(header()['Jméno autora'], 'lifeisavictory');
  const shown = await download(w);
  assert.ok(shown.html.includes('WORKF'));
  assert.equal(shown.fileName, 'generated_setup_sheet.html');

  // the option stays on for the next export loaded
  toggle(true);
  await w.processFiles(sampleFiles(w, ''));
  assert.equal(header()['Adresář projektu'], '\u00A0');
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
    assert.equal(tool.querySelector('.head th').textContent, ' ', 'the head row is empty, no "T |"');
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
  w.document.getElementById('blankSheet').click();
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
  for (const sel of ['.hdr td:not(.title):not(.logo)', '.notes td', '.tool-info td', '.tool-info .head th', '.ops td'])
    assert.ok([...sheet.querySelectorAll(sel)].every(c => c.getAttribute('contenteditable') === 'plaintext-only'), sel);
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
  typeInto(w, sheet.querySelector('.tool-info .head th'), 'T 21 | Fréza D10\ndruhý řádek');
  typeInto(w, sheet.querySelector('.ops td'), '1');
  w.document.getElementById('addBlankTool').click();
  assert.equal(sheetOf(w), sheet, 'the sheet is not rebuilt');
  assert.equal(sheet.querySelectorAll('.tool').length, 4);
  assert.equal(sheet.querySelector('.tool-info .head th').textContent, 'T 21 | Fréza D10\ndruhý řádek');
  assert.equal(sheet.querySelector('.ops td').textContent, '1');
  assert.equal(sheet.lastElementChild.querySelector('.ops td').getAttribute('contenteditable'), 'plaintext-only', 'the added block is editable too');
  const { html } = await download(w);
  assert.match(html, /T 21 \| Fréza D10\ndruhý řádek/);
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
  assert.doesNotMatch((await download(w)).html, /jiný autor/);
  toggle(false);
  assert.equal(value('Jméno autora').textContent, 'jiný autor', 'the edit comes back with the option off');
  assert.match((await download(w)).html, /Upnout do svěráku/);

  // another export starts without edits
  await w.processFiles(sampleFiles(w, 'generated_files/'));
  assert.equal(sheetOf(w).querySelector('.notes .note').textContent, '');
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
