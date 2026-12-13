'use strict';

const fs = require('node:fs');
const path = require('node:path');

const encodedPath = path.join(__dirname, 'redsant-group.ico.b64');
const iconPath = path.join(__dirname, 'redsant-group.ico');
const encoded = fs.readFileSync(encodedPath, 'utf8').replace(/\s+/g, '');
const icon = Buffer.from(encoded, 'base64');

if (icon.length < 22 || icon.readUInt16LE(2) !== 1) {
  throw new Error('Le fichier d’icône REDSANT GROUP est invalide.');
}

fs.writeFileSync(iconPath, icon);
console.log(`Icône prête (${icon.length} octets).`);
