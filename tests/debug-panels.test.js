'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, legacyLocal } = require('./helpers/app');

test('Debug panel visibility', async () => {
  const a = bootApp({ local: legacyLocal() });
  await a.ready();
  a.ev(`settingsSec = null; settingsModal(); null`);
  const panels = a.ev(`[...document.querySelectorAll("#modalRoot .panel")].map(p => ({h3: p.querySelector("h3")?.textContent?.trim(), display: p.style.display, hidden: p.hidden}))`);
  console.log('Panels:', JSON.stringify(panels, null, 2));
  a.close();
});