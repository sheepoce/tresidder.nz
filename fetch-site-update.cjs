// Pulls the December 2026 site update from GitHub at build time.
// Every file is pinned to one commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = 'c688fcf76d756dde7b0644dc4c683fb9182e86e0';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/`;
const FILES = {
  'site/index.html': '03b523662f2cd484ecd96feca07d087baae04cdc',
  'site/styles.css': 'ab3a21046f5d9ac0bea0d32160a3081b28429f19',
  'site/sitemap.xml': '0d4a94cf7b64b2d77cf9051eae6c28996a56d09c',
  'site/websites/index.html': 'b4ef9e22000c17020022b91624bec8fd5860a608',
  'site/portal-discovery/index.html': '6ddb85d57aec99aeb71647235c575ac8b12201c3',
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
