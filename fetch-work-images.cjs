// Downloads portfolio screenshots that are kept in GitHub into site/work at build time.
// Each file is pinned to a commit and checked against its SHA-1, so a changed or missing file fails the build.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const COMMIT = 'c2159a96acc384f4777deba39887098459d8fdad';
const BASE = `https://raw.githubusercontent.com/sheepoce/tresidder.nz/${COMMIT}/site/work/`;
const FILES = {
  'taxspace.webp': '1904d7053c10f0b13984f7404f26f8f6159e8f1b',
  'gibson-building.webp': '4921b6c475924b10061a4246efc091098d6c27c7',
  'eloanz.webp': 'dff820a67d79d08c4ff8a693c031c5612ac65d8c',
};

(async () => {
  const outDir = path.join(__dirname, 'site', 'work');
  fs.mkdirSync(outDir, { recursive: true });
  for (const [name, expected] of Object.entries(FILES)) {
    const target = path.join(outDir, name);
    if (fs.existsSync(target)) {
      const have = crypto.createHash('sha1').update(fs.readFileSync(target)).digest('hex');
      if (have === expected) { console.log(`ok (present) ${name}`); continue; }
    }
    const res = await fetch(BASE + name);
    if (!res.ok) throw new Error(`Download failed for ${name}: HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const got = crypto.createHash('sha1').update(buf).digest('hex');
    if (got !== expected) throw new Error(`Checksum mismatch for ${name}: ${got}`);
    fs.writeFileSync(target, buf);
    console.log(`ok (downloaded) ${name} ${buf.length} bytes`);
  }
})().catch((err) => { console.error(err.message); process.exit(1); });
