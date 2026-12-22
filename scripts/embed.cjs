'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(__dirname, 'lrc-lsp.js'), 'utf8');
const manifestPath = path.join(root, 'plugin.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const server = manifest.contributes.languageServers[0];
server.args[1] = `eval(Buffer.from('${Buffer.from(source, 'utf8').toString('base64')}','base64').toString())`;
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log('Embedded scripts/lrc-lsp.js into plugin.json');
