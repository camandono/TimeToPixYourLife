'use strict';
/* v3.274: Die Zerstörung ist auf mehrere Dateien verteilt (65-welt-zerstoerung*.js, ein gemeinsamer Scope).
   Tests, die den Quelltext prüfen oder in einer VM laden, nehmen alle Module zusammen – in derselben Reihenfolge wie scripts/build.js. */
const fs = require('node:fs');
const path = require('node:path');
const DIR = path.join(__dirname, '..', '..', 'src', 'js');
const czFiles = () => fs.readdirSync(DIR).filter(f => /^65-welt-zerstoerung.*\.js$/.test(f)).sort((a, b) => a.localeCompare(b, 'en'));
const czSource = () => czFiles().map(f => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n');
module.exports = { czFiles, czSource };
