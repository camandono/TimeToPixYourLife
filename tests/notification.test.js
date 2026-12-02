'use strict';
/* Benachrichtigungs-Icon und Quest-Kachel – reine Datei-Prüfungen, kein jsdom nötig. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('Capacitor: eigenes Statusleisten-Icon ist gesetzt und als Datei in jeder Dichte vorhanden', () => {
  const cfg = JSON.parse(read('capacitor.config.json'));
  const icon = cfg.plugins.LocalNotifications.smallIcon;
  assert.equal(icon, 'ic_stat_pixelyou');
  for (const d of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
    const f = path.join(ROOT, 'native/notification/res', 'drawable-' + d, icon + '.png');
    assert.ok(fs.existsSync(f), 'fehlt: ' + f);
    assert.equal(fs.readFileSync(f).subarray(1, 4).toString(), 'PNG');
  }
  assert.ok(fs.existsSync(path.join(ROOT, 'native/notification/res/drawable-nodpi/ic_large_pixelyou.png')));
});

test('Workflow kopiert die Benachrichtigungs-Icons ins Android-Projekt', () => {
  assert.match(read('.github/workflows/build-apk.yml'), /cp -r native\/notification\/res\/\. android\/app\/src\/main\/res\//);
});

test('Quests-Reiter: Kachel heißt „Ruhetag“ (v3.257, vorher „Schwerer Tag“), aktiv „Schonmodus / läuft“', () => {
  const src = read('src/js/44-view-quests.js');
  assert.ok(src.includes("${hard ? 'Schonmodus' : 'Ruhetag'}"));
  assert.ok(src.includes("${hard ? 'läuft' : 'Schonmodus'}"));
  assert.ok(!src.includes("'Schwer'"));
});

test('Erinnerungs-Einrichtung (Start-Popup): alle Gruppen und Uhrzeiten einstellbar, nichts fest auf 19 Uhr', () => {
  const src = read('src/js/86-lifecycle-onboarding.js');
  const fn = src.slice(src.indexOf('function askReminders('), src.indexOf('function welcome()'));
  for (const k of ['daily', 'evening', 'streak', 'quest', 'weekly', 'due', 'pet', 'morning', 'night', 'trip', 'rescue',
    'steps', 'diary', 'money', 'boss', 'water', 'chest', 'focusR', 'bossEve', 'bday', 'quiet', 'quietWe', 'petInApp']) {
    assert.ok(fn.includes(`'${k}'`), 'fehlt im Popup: ' + k);
  }
  for (const t of ['dailyTime', 'eveningTime', 'streakTime', 'stepsTime', 'diaryTime', 'moneyTime', 'bossTime']) assert.ok(fn.includes(`'${t}'`), 'fehlt: ' + t);
  assert.ok(!fn.includes('19:00'));
  assert.ok(fn.includes('Object.assign(S.settings.notif, dr)'), 'Auswahl wird erst beim Speichern übernommen');
});

test('Quests-Schnellkacheln: alle vier mit Pixel-Icons im selben Stil, keine Emojis mehr', () => {
  const src = read('src/js/44-view-quests.js');
  const tile = id => src.slice(src.indexOf(`id="${id}"`), src.indexOf('</button>', src.indexOf(`id="${id}"`)));
  for (const [id, spr] of [['focusq', 'clock'], ['winq', 'trophy'], ['calq', 'calendar'], ['hardday', 'moon']]) {
    assert.ok(tile(id).includes(`ic('${spr}'`), id + ' braucht das Pixel-Icon ' + spr);
  }
  const css = read('src/css/50-v3-additions.css');
  assert.ok(css.includes('.qquick .qq{') && !/\.qquick \.qq\{[^}]*var\(--tc\)/.test(css), 'Kacheln nutzen keine unterschiedlichen Farben mehr');
  assert.ok(!/\.qquick \.qq \.qqi\{[^}]*var\(--tc\)/.test(css));
});
