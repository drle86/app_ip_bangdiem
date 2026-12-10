'use strict';

// Run after changing APP_VERSION or any precached resource.
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = __dirname;
const sw = path.join(root, 'sw.js');
const source = fs.readFileSync(sw, 'utf8').replace(/\r\n/g, '\n');
const assetPattern = /const RELEASE_ASSETS = (\{[\s\S]*?\n\});/;
const assets = JSON.parse(source.match(assetPattern)[1]);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
for (const asset of Object.keys(assets)) {
  if (!/^\.\/(?:[\w.-]+)?$/.test(asset) || asset.includes('..')) {
    throw new Error('Invalid precache asset: ' + asset);
  }
  const filename = asset === './' ? 'index.html' : asset.slice(2);
  const bytes = fs.readFileSync(path.join(root, filename));
  const canonical = asset.endsWith('.png') ? bytes : new TextDecoder().decode(bytes).replace(/\r\n/g, '\n');
  assets[asset] = hash(canonical);
}
const release = hash(JSON.stringify(assets));
const updated = source
  .replace(assetPattern, () => 'const RELEASE_ASSETS = ' + JSON.stringify(assets, null, 2) + ';')
  .replace(/const RELEASE_ID = '[^']+';/, "const RELEASE_ID = '" + release + "';");
if (process.argv.includes('--check')) {
  if (updated !== source) {
    console.error('The precache manifest is out of date. Run node update-precache.js.');
    process.exitCode = 1;
  }
} else if (updated !== source) {
  fs.writeFileSync(sw, updated);
}
