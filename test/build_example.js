/*
  Builds the example result example/generated_setup_sheet.html from the sample data in test_data/,
  exactly as the "Stáhnout HTML" button would download it. Run after a change of setup_sheet.html
  or of the sample data: npm run example
  (test/sheet.test.js fails while the committed example is out of date.)
*/
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ROOT, openPage, testDataFiles, download } = require('./helpers');

const EXAMPLE = path.join(ROOT, 'example', 'generated_setup_sheet.html');

// Returns the bytes of the sheet built from test_data/ (UTF-8 with BOM, as downloaded).
async function buildExample() {
  const w = openPage();
  await w.processFiles(testDataFiles(w));
  return (await download(w)).bytes;
}

if (require.main === module) {
  buildExample().then(bytes => {
    fs.mkdirSync(path.dirname(EXAMPLE), { recursive: true });
    fs.writeFileSync(EXAMPLE, bytes);
    console.log(`written ${path.relative(ROOT, EXAMPLE)} (${bytes.length} bytes)`);
  });
}

module.exports = { EXAMPLE, buildExample };
