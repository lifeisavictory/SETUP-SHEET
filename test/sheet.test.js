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
