/*
  Builds the example results in example/, exactly as the "Stáhnout HTML" button would download them:
    - generated_setup_sheet.html from the sample data in test_data/ ("List z reportu"),
    - merged_setup_sheet.html from the two sheets in test_data_merge/ ("Spojení listů", the pairing as suggested).
  Run after a change of setup_sheet.html or of the sample data: npm run example
  (test/sheet.test.js fails while a committed example is out of date.)
*/
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ROOT, openPage, testDataFiles, download } = require('./helpers');

const EXAMPLE = path.join(ROOT, 'example', 'generated_setup_sheet.html');
const MERGED_EXAMPLE = path.join(ROOT, 'example', 'merged_setup_sheet.html');
const MERGE_DIR = path.join(ROOT, 'test_data_merge');

// Returns the bytes of the sheet built from test_data/ (UTF-8 with BOM, as downloaded).
async function buildExample() {
  const w = openPage();
  await w.processFiles(testDataFiles(w));
  return (await download(w)).bytes;
}

// The sheets in test_data_merge/ as files given to the page, with their paths in the repository.
const mergeFiles = w => fs.readdirSync(MERGE_DIR).map(name => ({
  file: new w.File([fs.readFileSync(path.join(MERGE_DIR, name))], name), path: `test_data_merge/${name}`,
}));

// Returns the bytes of the merged sheet built from test_data_merge/ with the suggested pairing.
async function buildMergedExample() {
  const w = openPage();
  await w.mergeSheets(mergeFiles(w));
  w.document.getElementById('buildMerged').click();
  return (await download(w)).bytes;
}

if (require.main === module) {
  (async () => {
    for (const [file, build] of [[EXAMPLE, buildExample], [MERGED_EXAMPLE, buildMergedExample]]) {
      const bytes = await build();
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, bytes);
      console.log(`written ${path.relative(ROOT, file)} (${bytes.length} bytes)`);
    }
  })();
}

module.exports = { EXAMPLE, MERGED_EXAMPLE, buildExample, buildMergedExample };
