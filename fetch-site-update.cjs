// Pulls the December 2026 site update from GitHub at build time.
// Every file is pinned to one commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = '65edadebc3a106902da9d5a4a83d514d80e2e0e5';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/`;
const FILES = {
  'site/index.html': '53b5d2b788efcfb7b8cc1f296e6349dbdc56913c',
  'site/styles.css': '6baa1f58a1155bbd83fd58ddd9c4d34191a4305c',
  'site/sitemap.xml': '0d4a94cf7b64b2d77cf9051eae6c28996a56d09c',
  'site/websites/index.html': 'a932986780f7d0d2aa5aca601528e8f87763b1ea',
  'site/portal-discovery/index.html': '447349652756ccaed755b1831238c15c560b6e48',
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
