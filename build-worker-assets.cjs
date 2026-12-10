'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = __dirname;
const sw = fs.readFileSync(path.join(root,'sw.js'),'utf8');
const assets = JSON.parse(sw.match(/const RELEASE_ASSETS = (\{[\s\S]*?\n\});/)[1]);
const output = path.join(root,'dist');
const filenames = new Set(['sw.js']);
for (const [asset, expected] of Object.entries(assets)){
  const file = asset==='./' ? 'index.html' : asset.slice(2);
  assert.match(asset,/^\.\/(?:[\w-]+\.(?:js|html|png|webmanifest))?$/);
  assert.doesNotMatch(file,/(?:tests?|private|internal|data-thuoc)/i);
  const bytes=fs.readFileSync(path.join(root,file));
  const canonical=file.endsWith('.png')?bytes:new TextDecoder().decode(bytes).replace(/\r\n/g,'\n');
  assert.equal(createHash('sha256').update(canonical).digest('hex'),expected,file);
  filenames.add(file);
}
fs.mkdirSync(output,{recursive:true});
assert.ok(!fs.lstatSync(output).isSymbolicLink(),'dist may not be a link');
for (const entry of fs.readdirSync(output,{withFileTypes:true})){
  assert.ok(entry.isFile()&&filenames.has(entry.name),'Unexpected dist entry: '+entry.name);
}
for(const file of filenames) fs.copyFileSync(path.join(root,file),path.join(output,file));
console.log('Prepared '+filenames.size+' verified public assets in dist');
