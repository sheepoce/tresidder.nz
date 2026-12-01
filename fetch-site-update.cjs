// Pulls the December 2026 site update from GitHub at build time.
// Every file is pinned to one commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = 'cc93c28';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/`;
const FILES = {
  'site/index.html': '185fbe2f2cc72e5702cc31f8e6d8fab899e8ca47',
  'site/styles.css': 'ba4de819ead62f2b3acdaedebec65fe24ace91cb',
  'site/sitemap.xml': '0d4a94cf7b64b2d77cf9051eae6c28996a56d09c',
  'site/websites/index.html': 'd8d7b382eb9768aceea953b35b839749064fa64c',
  'site/portal-discovery/index.html': '268180b4c2d76acddf8cd988a926d2cd01e40b86',
  'site/work/taxspace.webp': '1904d7053c10f0b13984f7404f26f8f6159e8f1b',
  'site/work/gibson-building.webp': '4921b6c475924b10061a4246efc091098d6c27c7',
  'site/work/eloanz.webp': 'dff820a67d79d08c4ff8a693c031c5612ac65d8c',
};

(async () => {
  for (const [file, expected] of Object.entries(FILES)) {
    const res = await fetch(BASE + file);
    if (!res.ok) throw new Error(`Download failed for ${file}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const got = crypto.createHash('sha1').update(buf).digest('hex');
    if (got !== expected) throw new Error(`Checksum mismatch for ${file}: ${got}`);
    const target = path.join(__dirname, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, buf);
    console.log(`ok ${file} ${buf.length} bytes`);
  }
})().catch((err) => { console.error(err.message); process.exit(1); });
