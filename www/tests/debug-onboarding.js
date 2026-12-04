'use strict';
const { bootApp } = require('./helpers/app');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function test() {
  const a = bootApp(); await a.ready();
  // Check state before welcome
  const before = a.ev(`({ onboard: S.onboard, pet: !!S.pet, obStep: S.ui.obStep, showOnboarding: S.settings.showOnboarding, seenVersion: S.settings.seenVersion, habits: S.habits.length, stats: S.stats.hatched, graves: S.graves.length })`);
  console.log('State before welcome:', JSON.stringify(before));

  // Check if welcome was already called during boot
  const modalBefore = a.ev(`document.querySelector('#mod') ? 'open' : 'closed'`);
  console.log('Modal before welcome call:', modalBefore);

  // Set showOnboarding first
  a.ev(`S.settings.showOnboarding = true; S.settings.seenVersion = APP_VERSION; null`);
  await sleep(50);
  const afterSet = a.ev(`({ showOnboarding: S.settings.showOnboarding, onboard: S.onboard, obStep: S.ui.obStep })`);
  console.log('State after setting showOnboarding:', JSON.stringify(afterSet));

  // Now call welcome
  a.ev(`if (!S.pet && !S.onboard && !document.querySelector('#mod')) welcome(); null`);
  await sleep(100);
  const after = a.ev(`({ onboard: S.onboard, pet: !!S.pet, obStep: S.ui.obStep, showOnboarding: S.settings.showOnboarding })`);
  console.log('State after welcome:', JSON.stringify(after));

  const modalAfter = a.ev(`document.querySelector('#mod') ? 'open' : 'closed'`);
  console.log('Modal after welcome call:', modalAfter);

  const title = a.ev(`(document.querySelector('#modalRoot h2 span') || {}).textContent || '-'`);
  console.log('Title after welcome:', title);
  const body = a.ev('document.getElementById("mbody")');
  console.log('Body innerHTML:', body ? body.innerHTML.substring(0, 500) : 'no body');

  // Check what openModal was called with
  const modalTitle = a.ev(`document.querySelector('#modalRoot h2 span') ? document.querySelector('#modalRoot h2 span').textContent : 'none'`);
  console.log('Modal title element:', modalTitle);

  a.ev('document.querySelector("#mx").click(); null');
  await sleep(500);
  const title2 = a.ev(`(document.querySelector('#modalRoot h2 span') || {}).textContent || '-'`);
  console.log('Title after click #mx:', title2);
  const body2 = a.ev('document.getElementById("mbody")');
  console.log('Body2 innerHTML:', body2 ? body2.innerHTML.substring(0, 1000) : 'no body2');
  const buttons = a.ev('document.querySelectorAll("[data-egg]")');
  console.log('Buttons found:', buttons.length);
  a.close();
}
test().catch(e => console.error(e));