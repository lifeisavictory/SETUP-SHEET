/*
  Shared test helpers: loading setup_sheet.html into jsdom, preparing files
  and capturing the downloaded HTML. Contains no tests itself.
*/
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const PAGE = fs.readFileSync(path.join(ROOT, 'setup_sheet.html'), 'utf8');
// Sample data as VISI writes it: test_data/generated.htm next to test_data/generated_files/ (logo, images).
const DATA_DIR = path.join(ROOT, 'test_data');
const SAMPLE_DIR = path.join(DATA_DIR, 'generated_files');
const SAMPLE_EXPORT = path.join(DATA_DIR, 'generated.htm');

// Loads the page into a new jsdom window and adds what jsdom is missing.
// Downloads are not written to disk: createObjectURL and click() are captured into window.downloaded.
function openPage() {
  const w = new JSDOM(PAGE, { runScripts: 'dangerously', pretendToBeVisual: true }).window;
  w.TextDecoder = TextDecoder;            // Node's TextDecoder supports windows-1250
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;   // jsdom has none; browsers have it
  if (!w.Blob.prototype.arrayBuffer) {
    w.Blob.prototype.arrayBuffer = function () {
      return new Promise((resolve, reject) => {
        const r = new w.FileReader();
        r.onload = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        r.readAsArrayBuffer(this);
      });
    };
  }
  w.downloaded = null;
  let blob = null;
  w.URL.createObjectURL = b => { blob = b; return 'blob:test'; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { w.downloaded = { fileName: this.getAttribute('download'), blob }; };
  return w;
}

// All sample files (export, logo, images) as absolute paths.
const samplePaths = () => [SAMPLE_EXPORT, ...fs.readdirSync(SAMPLE_DIR).map(name => path.join(SAMPLE_DIR, name))];

// Sample files in the shape processFiles() expects: { file, path }, all in one folder –
// as if the export had been moved into the folder with the images (also supported, not required).
// prefix = the path the files "live" under (as if a folder was dropped); '' = picked individually.
function sampleFiles(w, prefix, filter = () => true) {
  return samplePaths().map(p => path.basename(p)).filter(filter).map(name => ({
    file: new w.File([fs.readFileSync(name.endsWith('.htm') ? SAMPLE_EXPORT : path.join(SAMPLE_DIR, name))], name),
    path: prefix + name,
  }));
}

// Sample files with their real paths in the repository, as if the test_data folder was dropped
// (export next to the folder with the images, as VISI writes it).
function testDataFiles(w) {
  return samplePaths().map(p => ({
    file: new w.File([fs.readFileSync(p)], path.basename(p)),
    path: path.relative(ROOT, p).split(path.sep).join('/'),
  }));
}

// A single file from text or bytes.
const makeFile = (w, name, content) => ({ file: new w.File([content], name), path: name });

// Clicks "Stáhnout HTML" and returns { fileName, bytes, html } of the downloaded file.
async function download(w) {
  w.document.getElementById('download').click();
  if (!w.downloaded) throw new Error('nothing was downloaded');
  const bytes = Buffer.from(await w.downloaded.blob.arrayBuffer());
  // html without the BOM – a browser strips it when reading the file, jsdom does not strip it from a string
  return { fileName: w.downloaded.fileName, bytes, html: bytes.toString('utf8').replace(/^﻿/, '') };
}

module.exports = { ROOT, PAGE, SAMPLE_DIR, SAMPLE_EXPORT, openPage, sampleFiles, testDataFiles, makeFile, download };
