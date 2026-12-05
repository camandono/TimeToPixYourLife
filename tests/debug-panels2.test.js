'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

test('Debug panel grouping', async () => {
  const a = bootApp({ local: legacyLocal() });
  await a.ready();

  // Run settingsModal with debug
  const result = a.ev(`
    settingsSec = null;
    const body = openModal('Einstellungen', \`\${backupPanelHTML()}\`);
    const panels = [...body.children].filter(el => el.classList.contains('panel'));
    panels.map(p => ({h3: p.querySelector('h3')?.textContent?.trim(), isDirectChild: p.parentElement === body}));
  `);
  console.log('Direct children panels:', JSON.stringify(result, null, 2));
  a.close();
});