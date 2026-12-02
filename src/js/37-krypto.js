/* ================= KRYPTO: verschlüsselte Backups (v3.255) =================
   Ziel: Backup-Dateien (Dokumente/PixelYou, Teilen, Backup-Code) sind ohne Passwort bzw. Wiederherstellungsschlüssel nicht lesbar –
   und das automatische Backup läuft trotzdem ohne Passwort-Abfrage.

   Aufbau („Tresor“, S.backupKey – enthält KEIN Geheimnis im Klartext):
     · Beim Einrichten entsteht ein Schlüsselpaar (ECDH P-256). Der öffentliche Teil (pub) liegt offen im Spielstand:
       damit kann die App jederzeit verschlüsseln, aber nicht entschlüsseln.
     · Der private Teil (pkcs8) wird zweimal umhüllt (AES-256-GCM):
         wpw = mit dem Passwort-Schlüssel   (PBKDF2-SHA-256, K_IT Iterationen, 16-Byte-Salt)
         wrk = mit dem Wiederherstellungsschlüssel (160 Bit Zufall, HKDF-SHA-256)
       Passwort ändern = nur wpw neu umhüllen; die Daten selbst werden nicht neu verschlüsselt.
   Jede Datei: frisches Wegwerf-Schlüsselpaar (epk) + ECDH mit pub → HKDF (eigenes Salt) → AES-256-GCM, 12-Byte-IV (zufällig, nie doppelt).
   Der komplette Kopf (Parameter, Salt, IV, umhüllte Schlüssel) ist als zusätzliche Authentifizierung (AAD) an den Inhalt gebunden:
   jede Veränderung an Kopf oder Inhalt lässt das Entschlüsseln scheitern („manipuliert oder beschädigt“). Der GCM-Prüfwert ist die Prüfsumme.
   Datei = JSON {fmt:'PXYENC', enc:1, h:'<Kopf als JSON-Text>', ct:'<Base64>'} – lesbar als Text, passt in die bestehende Backup-Ablage.
   Argon2id/scrypt bräuchten eine eingebundene Fremdbibliothek ohne Bundler → bewusst PBKDF2 aus WebCrypto (eingebaut, geprüft, schnell).
   Test: tests/krypto.test.js (läuft ohne jsdom mit der WebCrypto von Node). */
const K_IT = 600000;                 // PBKDF2-Iterationen (OWASP-Empfehlung 2023 für SHA-256); steht im Kopf → später erhöhbar
const K_FMT = 'PXYENC', K_ENC = 1;   // Dateiformat + Formatversion
const K_RK_ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford-Base32: ohne I, L, O, U – nichts zum Verwechseln
const kSub = () => { const c = (typeof crypto !== 'undefined' && crypto) || (typeof window !== 'undefined' && window.crypto); if (!c || !c.subtle) throw new Error('Verschlüsselung wird auf diesem Gerät nicht unterstützt'); return c; };
const kEnc = s => new TextEncoder().encode(s);
const kDec = b => new TextDecoder().decode(b);
function kRand(n) { const a = new Uint8Array(n); kSub().getRandomValues(a); return a; }
/* Base64 in Stücken: große Backups (viele MB Fotos) würden String.fromCharCode(...alles) sprengen */
function kB64(buf) { const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function kUnB64(str) { const s = atob(String(str || '')); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
/* ----- Wiederherstellungsschlüssel: 20 Byte Zufall → 32 Zeichen, in 8 Vierergruppen ----- */
function kRecoveryNew() {
  const b = kRand(20); let bits = 0, val = 0, out = '';
  for (const x of b) { val = (val << 8) | x; bits += 8; while (bits >= 5) { out += K_RK_ALPHA[(val >>> (bits - 5)) & 31]; bits -= 5; } }
  return out.match(/.{4}/g).join('-');
}
/** Eingabe säubern: Leerzeichen/Striche weg, Großbuchstaben, O→0, I/L→1 (Tippfehler beim Abschreiben) */
function kRecoveryNorm(s) { return String(s || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); }
const kRecoveryValid = s => { const n = kRecoveryNorm(s); return n.length === 32 && [...n].every(ch => K_RK_ALPHA.includes(ch)); };
/* ----- Schlüssel ableiten ----- */
async function kPwKey(pw, salt, it) {
  if (!pw) throw new Error('Kein Passwort');
  const C = kSub(); const base = await C.subtle.importKey('raw', kEnc(String(pw).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return C.subtle.deriveKey({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
}
async function kRkKey(rk, salt) {
  const C = kSub(); const base = await C.subtle.importKey('raw', kEnc(kRecoveryNorm(rk)), 'HKDF', false, ['deriveKey']);
  return C.subtle.deriveKey({name: 'HKDF', hash: 'SHA-256', salt, info: kEnc('pxy-recovery-v1')}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
}
async function kWrap(key, bytes) { const iv = kRand(12); const ct = await kSub().subtle.encrypt({name: 'AES-GCM', iv, additionalData: kEnc('pxy-priv-v1')}, key, bytes); return {iv: kB64(iv), ct: kB64(ct)}; }
async function kUnwrap(key, w) { return new Uint8Array(await kSub().subtle.decrypt({name: 'AES-GCM', iv: kUnB64(w.iv), additionalData: kEnc('pxy-priv-v1')}, key, kUnB64(w.ct))); }
/** Neuen Tresor anlegen. Ergebnis: {vault, recovery} – recovery nur EINMAL anzeigen, nie speichern. */
async function kVaultCreate(pw, opts = {}) {
  const C = kSub(), it = opts.it || K_IT;
  const kp = await C.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const pub = new Uint8Array(await C.subtle.exportKey('raw', kp.publicKey)), priv = new Uint8Array(await C.subtle.exportKey('pkcs8', kp.privateKey));
  const salt = kRand(16), rsalt = kRand(16), recovery = kRecoveryNew();
  const vault = {v: 1, at: Date.now(), pub: kB64(pub), kdf: {alg: 'PBKDF2-SHA256', it, salt: kB64(salt)},
    wpw: await kWrap(await kPwKey(pw, salt, it), priv), wrk: Object.assign({salt: kB64(rsalt)}, await kWrap(await kRkKey(recovery, rsalt), priv))};
  priv.fill(0);
  return {vault, recovery};
}
/** Privaten Schlüssel (pkcs8-Bytes) mit Passwort ({pw}) oder Wiederherstellungsschlüssel ({rk}) holen. Falsch → Error code 'WRONG'. */
async function kVaultOpen(vault, secret) {
  if (!vault || !vault.pub || !vault.wpw || !vault.wrk || !vault.kdf) throw Object.assign(new Error('Schlüsseldaten fehlen oder sind beschädigt'), {code: 'BROKEN'});
  try {
    if (secret && secret.rk) return await kUnwrap(await kRkKey(secret.rk, kUnB64(vault.wrk.salt)), vault.wrk);
    const it = +vault.kdf.it; if (!Number.isFinite(it) || it < 1000 || it > 1e8) throw new Error('kdf');
    return await kUnwrap(await kPwKey(secret && secret.pw, kUnB64(vault.kdf.salt), it), vault.wpw);
  } catch (e) { throw Object.assign(new Error(secret && secret.rk ? 'Wiederherstellungsschlüssel stimmt nicht' : 'Passwort stimmt nicht'), {code: 'WRONG'}); }
}
/** Passwort ändern: Tresor mit neuem Passwort-Umschlag (neues Salt), Wiederherstellungs-Umschlag bleibt */
async function kVaultRepass(vault, secret, newPw, opts = {}) {
  const priv = await kVaultOpen(vault, secret); const it = opts.it || K_IT, salt = kRand(16);
  const out = Object.assign({}, vault, {kdf: {alg: 'PBKDF2-SHA256', it, salt: kB64(salt)}, wpw: await kWrap(await kPwKey(newPw, salt, it), priv), at: Date.now()});
  priv.fill(0); return out;
}
async function kAesFromEcdh(privKey, pubRaw, hs) {
  const C = kSub(); const pub = await C.subtle.importKey('raw', pubRaw, {name: 'ECDH', namedCurve: 'P-256'}, false, []);
  const bits = await C.subtle.deriveBits({name: 'ECDH', public: pub}, privKey, 256);
  const base = await C.subtle.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  return C.subtle.deriveKey({name: 'HKDF', hash: 'SHA-256', salt: hs, info: kEnc('pxy-backup-v1')}, base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
}
/** Text verschlüsseln – braucht nur den öffentlichen Teil des Tresors (kein Passwort) */
async function kEncryptText(vault, text) {
  const C = kSub(); const eph = await C.subtle.generateKey({name: 'ECDH', namedCurve: 'P-256'}, true, ['deriveBits']);
  const epk = new Uint8Array(await C.subtle.exportKey('raw', eph.publicKey)), hs = kRand(16), iv = kRand(12);
  const key = await kAesFromEcdh(eph.privateKey, kUnB64(vault.pub), hs);
  const h = JSON.stringify({v: K_ENC, at: Date.now(), alg: 'ECDH-P256+HKDF-SHA256+AES-256-GCM', epk: kB64(epk), hs: kB64(hs), iv: kB64(iv), pub: vault.pub, kdf: vault.kdf, wpw: vault.wpw, wrk: vault.wrk});
  const ct = await C.subtle.encrypt({name: 'AES-GCM', iv, additionalData: kEnc(h)}, key, kEnc(text));
  return JSON.stringify({fmt: K_FMT, enc: K_ENC, h, ct: kB64(ct)});
}
/** Ist der Text ein verschlüsseltes Pixel-You-Backup? (billig, ohne alles zu parsen) */
const kIsEncrypted = txt => /^\s*\{\s*"fmt"\s*:\s*"PXYENC"/.test(String(txt || '').slice(0, 40));
function kParseFile(txt) {
  let f; try { f = JSON.parse(String(txt).trim()); } catch (e) { throw Object.assign(new Error('Verschlüsselte Datei ist beschädigt'), {code: 'BROKEN'}); }
  if (!f || f.fmt !== K_FMT || typeof f.h !== 'string' || typeof f.ct !== 'string') throw Object.assign(new Error('Keine verschlüsselte Pixel-You-Datei'), {code: 'BROKEN'});
  if (+f.enc > K_ENC) throw Object.assign(new Error('Die Datei stammt aus einer neueren App-Version. Bitte zuerst die App aktualisieren.'), {code: 'NEWER'});
  let h; try { h = JSON.parse(f.h); } catch (e) { throw Object.assign(new Error('Verschlüsselte Datei ist beschädigt'), {code: 'BROKEN'}); }
  return {f, h};
}
/** Tresor-Daten aus dem Kopf einer Datei (für die Wiederherstellung auf einem neuen Gerät) */
function kVaultOfFile(txt) { const {h} = kParseFile(txt); return {v: 1, pub: h.pub, kdf: h.kdf, wpw: h.wpw, wrk: h.wrk}; }
/** Entschlüsseln mit {pw} oder {rk}. Fehler: code 'WRONG' (Passwort/Schlüssel falsch), 'TAMPERED' (verändert/beschädigt), 'BROKEN', 'NEWER' */
async function kDecryptText(txt, secret) {
  const {f, h} = kParseFile(txt); const C = kSub();
  const pkcs8 = await kVaultOpen({pub: h.pub, kdf: h.kdf, wpw: h.wpw, wrk: h.wrk}, secret);
  let plain;
  try {
    const priv = await C.subtle.importKey('pkcs8', pkcs8, {name: 'ECDH', namedCurve: 'P-256'}, false, ['deriveBits']); pkcs8.fill(0);
    const key = await kAesFromEcdh(priv, kUnB64(h.epk), kUnB64(h.hs));
    plain = await C.subtle.decrypt({name: 'AES-GCM', iv: kUnB64(h.iv), additionalData: kEnc(f.h)}, key, kUnB64(f.ct));
  } catch (e) { throw Object.assign(new Error('Die Datei wurde verändert oder ist beschädigt – sie lässt sich nicht entschlüsseln.'), {code: 'TAMPERED'}); }
  return kDec(plain);
}
/** Passwort-Stärke grob einschätzen: 0 (zu schwach) … 4 (stark) – nur Hilfe für die Anzeige, keine Garantie */
function kPwScore(pw) {
  pw = String(pw || ''); if (pw.length < 8) return 0;
  let v = 0; if (/[a-zäöüß]/.test(pw)) v++; if (/[A-ZÄÖÜ]/.test(pw)) v++; if (/\d/.test(pw)) v++; if (/[^a-zA-Z0-9äöüÄÖÜß]/.test(pw)) v++;
  let s = pw.length >= 16 ? 3 : pw.length >= 12 ? 2 : 1; if (v >= 3) s++; if (/^(.)\1+$/.test(pw) || /^(1234|passwort|password|qwert)/i.test(pw)) s = 0;
  return Math.max(0, Math.min(4, s));
}
const K_PW_MIN = 8;
