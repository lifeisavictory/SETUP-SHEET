/*
  SHA-256 hash of the script in setup_sheet.html for its Content-Security-Policy.
  The page allows only a script with exactly this content (script-src 'sha256-…'), so any script
  slipped into the page later (e.g. via a future innerHTML mistake, an onerror= attribute) is blocked.
  After every change of the script run: npm run csp-hash
  (test/security.test.js fails while the hash in the page does not match the script.)
*/
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const PAGE_FILE = path.join(__dirname, '..', 'setup_sheet.html');
const CSP_META = /(<meta http-equiv="Content-Security-Policy"\s+content="[^"]*script-src )'[^']*'/;

// The text of the only <script> as the browser sees it: the HTML parser turns CRLF and CR into LF
// before hashing, so the hash is the same whether the file was checked out with CRLF or LF.
function scriptText(html) {
  const s = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)];
  if (s.length !== 1) throw new Error('setup_sheet.html must have exactly one <script>');
  return s[0][1].replace(/\r\n?/g, '\n');
}

// CSP source expression of the script, e.g. 'sha256-AbC…='.
function scriptHash(html) {
  return `'sha256-${crypto.createHash('sha256').update(scriptText(html), 'utf8').digest('base64')}'`;
}

if (require.main === module) {
  const html = fs.readFileSync(PAGE_FILE, 'utf8');
  if (!CSP_META.test(html)) throw new Error('CSP meta tag with script-src not found');
  const hash = scriptHash(html);
  const updated = html.replace(CSP_META, `$1${hash}`);
  if (updated !== html) fs.writeFileSync(PAGE_FILE, updated);
  console.log(`script-src ${hash}${updated === html ? ' (unchanged)' : ' written to setup_sheet.html'}`);
}

module.exports = { scriptHash };
