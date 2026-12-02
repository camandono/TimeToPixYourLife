'use strict';
/* Verschlüsselte Backups (37-krypto.js, v3.255) – läuft ohne jsdom: die Datei wird in einer kleinen VM mit der WebCrypto von Node geladen.
   Iterationen im Test klein (Geschwindigkeit); die echte Zahl (K_IT) wird separat geprüft. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', '37-krypto.js'), 'utf8');
function load() {
  const ctx = { crypto: webcrypto, TextEncoder, TextDecoder, btoa, atob, Date, JSON, Math, Uint8Array, Object, String, Number, Error, Promise };
  vm.createContext(ctx);
  vm.runInContext(src + '\n;this.K = {K_IT, kVaultCreate, kVaultOpen, kVaultRepass, kEncryptText, kDecryptText, kIsEncrypted, kVaultOfFile, kRecoveryNew, kRecoveryNorm, kRecoveryValid, kPwScore, kB64, kUnB64};', ctx);
  return ctx.K;
}
const K = load();
const IT = 2000;
const DATA = JSON.stringify({ app: 'pixelyou', v: 2, data: { habits: [{ id: 'h1', name: 'Laufen' }], diary: [{ t: 1, txt: 'Liebes Tagebuch, heute war schön 😊' }], photos: [{ img: 'x'.repeat(200000) }] } });

test('Rundreise: verschlüsseln ohne Passwort, entschlüsseln mit Passwort und mit Wiederherstellungsschlüssel', async () => {
  const { vault, recovery } = await K.kVaultCreate('richtig-geheim-1', { it: IT });
  assert.ok(!JSON.stringify(vault).includes('richtig-geheim'), 'Passwort steht nirgends im Tresor');
  const file = await K.kEncryptText(vault, DATA);
  assert.ok(K.kIsEncrypted(file));
  assert.ok(!file.includes('Tagebuch') && !file.includes('Laufen'), 'kein Klartext in der Datei');
  assert.equal(await K.kDecryptText(file, { pw: 'richtig-geheim-1' }), DATA);
  assert.equal(await K.kDecryptText(file, { rk: recovery }), DATA);
  assert.equal(await K.kDecryptText(file, { rk: recovery.toLowerCase().replace(/-/g, ' ') }), DATA, 'Schreibweise des Schlüssels egal');
});

test('Falsches Passwort / falscher Schlüssel → code WRONG; Klartext-Text ist nicht „verschlüsselt“', async () => {
  const { vault } = await K.kVaultCreate('pw-eins-12345', { it: IT });
  const file = await K.kEncryptText(vault, DATA);
  await assert.rejects(K.kDecryptText(file, { pw: 'pw-zwei-12345' }), e => e.code === 'WRONG' && /Passwort/.test(e.message));
  await assert.rejects(K.kDecryptText(file, { rk: K.kRecoveryNew() }), e => e.code === 'WRONG');
  await assert.rejects(K.kDecryptText(file, { pw: '' }), e => e.code === 'WRONG');
  assert.equal(K.kIsEncrypted('{"app":"pixelyou","v":2,"data":{}}'), false);
});

test('Manipulation an Inhalt oder Kopf wird erkannt (TAMPERED/WRONG), kaputte Datei → BROKEN, neueres Format → NEWER', async () => {
  const { vault } = await K.kVaultCreate('pw-manipulation', { it: IT });
  const file = await K.kEncryptText(vault, DATA);
  const f = JSON.parse(file);
  const ct = K.kUnB64(f.ct); ct[100] ^= 1;
  await assert.rejects(K.kDecryptText(JSON.stringify({ ...f, ct: K.kB64(ct) }), { pw: 'pw-manipulation' }), e => e.code === 'TAMPERED');
  const h = JSON.parse(f.h); h.at = 1;   // Kopf verändert (AAD) – Schlüssel passt noch, Inhalt nicht mehr
  await assert.rejects(K.kDecryptText(JSON.stringify({ ...f, h: JSON.stringify(h) }), { pw: 'pw-manipulation' }), e => e.code === 'TAMPERED');
  const h2 = JSON.parse(f.h); h2.kdf = { ...h2.kdf, it: IT + 1 };  // Iterationen verändert → Passwort-Schlüssel falsch
  await assert.rejects(K.kDecryptText(JSON.stringify({ ...f, h: JSON.stringify(h2) }), { pw: 'pw-manipulation' }), e => e.code === 'WRONG');
  await assert.rejects(K.kDecryptText('{"fmt":"PXYENC", kaputt', { pw: 'x' }), e => e.code === 'BROKEN');
  await assert.rejects(K.kDecryptText(JSON.stringify({ ...f, enc: 99 }), { pw: 'x' }), e => e.code === 'NEWER');
});

test('Jede Datei hat eigenes IV/Salt – gleicher Inhalt ergibt verschiedene Dateien', async () => {
  const { vault } = await K.kVaultCreate('pw-zufall-123', { it: IT });
  const a = JSON.parse(await K.kEncryptText(vault, 'gleich')), b = JSON.parse(await K.kEncryptText(vault, 'gleich'));
  const ha = JSON.parse(a.h), hb = JSON.parse(b.h);
  assert.notEqual(ha.iv, hb.iv); assert.notEqual(ha.hs, hb.hs); assert.notEqual(ha.epk, hb.epk); assert.notEqual(a.ct, b.ct);
  assert.equal(K.kUnB64(ha.iv).length, 12); assert.equal(K.kUnB64(vault.kdf.salt).length, 16);
});

test('Passwort ändern: neue Dateien mit neuem Passwort, alte weiter mit altem Passwort oder Schlüssel', async () => {
  const { vault, recovery } = await K.kVaultCreate('altes-pw-123', { it: IT });
  const old = await K.kEncryptText(vault, 'alt');
  const v2 = await K.kVaultRepass(vault, { pw: 'altes-pw-123' }, 'neues-pw-456', { it: IT });
  assert.equal(v2.pub, vault.pub, 'Schlüsselpaar bleibt'); assert.notEqual(v2.kdf.salt, vault.kdf.salt);
  const neu = await K.kEncryptText(v2, 'neu');
  assert.equal(await K.kDecryptText(neu, { pw: 'neues-pw-456' }), 'neu');
  await assert.rejects(K.kDecryptText(neu, { pw: 'altes-pw-123' }), e => e.code === 'WRONG');
  assert.equal(await K.kDecryptText(old, { pw: 'altes-pw-123' }), 'alt');
  assert.equal(await K.kDecryptText(old, { rk: recovery }), 'alt');
  assert.equal(await K.kDecryptText(neu, { rk: recovery }), 'neu');
  // Passwort vergessen: mit dem Schlüssel ein neues setzen
  const v3 = await K.kVaultRepass(v2, { rk: recovery }, 'drittes-pw-789', { it: IT });
  assert.equal(await K.kDecryptText(await K.kEncryptText(v3, 'x'), { pw: 'drittes-pw-789' }), 'x');
  await assert.rejects(K.kVaultRepass(v2, { pw: 'falsch-falsch' }, 'egal-egal-1', { it: IT }), e => e.code === 'WRONG');
});

test('Neues Gerät: Tresor steckt im Dateikopf (kVaultOfFile) und lässt sich mit dem Passwort öffnen', async () => {
  const { vault } = await K.kVaultCreate('geraetewechsel', { it: IT });
  const file = await K.kEncryptText(vault, DATA);
  const v = K.kVaultOfFile(file);
  assert.equal(v.pub, vault.pub);
  const priv = await K.kVaultOpen(v, { pw: 'geraetewechsel' }); assert.ok(priv.length > 50);
});

test('Wiederherstellungsschlüssel: 8 Gruppen à 4 Zeichen, ohne I/L/O/U, Prüfung', () => {
  const r = K.kRecoveryNew();
  assert.match(r, /^([0-9A-HJKMNP-TV-Z]{4}-){7}[0-9A-HJKMNP-TV-Z]{4}$/);
  assert.equal(K.kRecoveryValid(r), true); assert.equal(K.kRecoveryValid(r.slice(0, -1)), false);
  assert.equal(K.kRecoveryNorm('abcd-oil1'), 'ABCD0111');
  assert.notEqual(K.kRecoveryNew(), r);
});

test('Parameter: echte Iterationen ≥ 600.000; Passwort-Stärke', () => {
  assert.ok(K.K_IT >= 600000);
  assert.equal(K.kPwScore('kurz'), 0); assert.equal(K.kPwScore('aaaaaaaaaaaa'), 0); assert.equal(K.kPwScore('12345678abc'), 0);
  assert.ok(K.kPwScore('Ein langer Satz mit 7 Wörtern!') >= 4); assert.ok(K.kPwScore('pixelmonster') >= 1);
});

test('Große Datenmenge (≈ 8 MB) bleibt heil', async () => {
  const { vault } = await K.kVaultCreate('gross-gross', { it: IT });
  const big = 'ä'.repeat(4e6);
  assert.equal(await K.kDecryptText(await K.kEncryptText(vault, big), { pw: 'gross-gross' }), big);
});
