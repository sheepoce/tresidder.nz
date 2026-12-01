// Pulls the December 2026 site update from GitHub at build time.
// Every file is pinned to one commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = '36d65ad5feca2651c4aa3c3c577dcb117f800692';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/`;
const FILES = {
  'site/index.html': 'a844d79b026696ee92454be2b386684a89a03418',
  'site/styles.css': 'c51155854d02faa4a42d5ad6a1337ae79bb5f2ad',
  'site/sitemap.xml': '0d4a94cf7b64b2d77cf9051eae6c28996a56d09c',
  'site/websites/index.html': 'ace22cf0e308c54fd27e7a445bc552f44008ab59',
  'site/portal-discovery/index.html': '25138149230d48b4d836fea02f74b978d3c071e6',
  'site/work/taxspace.webp': '1904d7053c10f0b13984f7404f26f8f6159e8f1b',
  'site/work/eloanz.webp': 'dff820a67d79d08c4ff8a693c031c5612ac65d8c',
  'site/work/tool-crm.webp': '545403f2531f171b3364a99c38d1763cfcfb0bf7',
  'site/work/tool-tasks.webp': '75a267d07dda5cb546cc2362210534d5a24d5789',
  'site/work/tool-portal.webp': '5027a5da136fca21603df3406de1d689cc03b430',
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
