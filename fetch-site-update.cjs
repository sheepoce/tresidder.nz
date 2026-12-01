// Pulls the December 2026 site update from GitHub at build time.
// Every file is pinned to one commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = '278a3c7';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/`;
const FILES = {
  'site/index.html': 'a3496a2d7c4bda24d68df5d7ea9e404d3ba00061',
  'site/styles.css': 'ba4de819ead62f2b3acdaedebec65fe24ace91cb',
  'site/sitemap.xml': '0d4a94cf7b64b2d77cf9051eae6c28996a56d09c',
  'site/websites/index.html': '0e4bcb55d38ac69d7b78995e910ffc5e54214415',
  'site/portal-discovery/index.html': 'aa3b968aa77a0436b19bae28ab4467c677c75f9e',
  'site/work/taxspace.webp': '1904d7053c10f0b13984f7404f26f8f6159e8f1b',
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
