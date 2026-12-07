// Giriş altyapısı: şifre, jeton, oturum, hız sınırı.
import crypto from "node:crypto";
import { ayar } from "./ayar.js";

const N = 16384;
export function sifreHash(sifre) {
  const tuz = crypto.randomBytes(16);
  const h = crypto.scryptSync(String(sifre).normalize("NFKC"), tuz, 64, { N });
  return `scrypt$${N}$${tuz.toString("base64")}$${h.toString("base64")}`;
}
export function sifreDogru(sifre, kayitli) {
  const p = String(kayitli || "").split("$");
  if (p.length !== 4 || p[0] !== "scrypt") return false;
  const tuz = Buffer.from(p[2], "base64"), beklenen = Buffer.from(p[3], "base64");
  const h = crypto.scryptSync(String(sifre).normalize("NFKC"), tuz, beklenen.length, { N: Number(p[1]) });
  return crypto.timingSafeEqual(h, beklenen);
}
export function sifreUygunMu(sifre) {
  const s = String(sifre || "");
  if (s.length < 10) return "Şifre en az 10 karakter olmalı.";
  if (s.length > 200) return "Şifre çok uzun.";
  if (/^(.)\1+$/.test(s) || /^(0123456789|1234567890|12345678910|qwertyuiop|sifresifre|password123)$/i.test(s)) return "Bu şifre çok kolay tahmin edilir; başka bir şifre seçin.";
  return null;
}
export const jetonUret = () => crypto.randomBytes(32).toString("base64url");
export const jetonHash = (j) => crypto.createHash("sha256").update(String(j)).digest("hex");
export function sabitKarsilastir(a, b) {
  const x = Buffer.from(String(a || "")), y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

export const CEREZ = "satal_oturum";
export const cerezAyari = (saniye) => ({ path: "/", httpOnly: true, sameSite: "lax", secure: ayar.uretim, maxAge: saniye });

export async function oturumAc(q, kullaniciId, req, reply) {
  const jeton = jetonUret();
  await q(
    `insert into oturumlar (kullanici_id, jeton_hash, bitis_at, cihaz, ip) values ($1, $2, now() + make_interval(days => $3), $4, $5)`,
    [kullaniciId, jetonHash(jeton), ayar.oturumGun, String(req.headers["user-agent"] || "").slice(0, 300), req.ip || ""],
  );
  reply.setCookie(CEREZ, jeton, cerezAyari(ayar.oturumGun * 86400));
}
export async function oturumKullanicisi(q, jeton) {
  if (!jeton) return null;
  return q.bir(
    `select k.*, o.id as oturum_id from oturumlar o join kullanicilar k on k.id = o.kullanici_id
      where o.jeton_hash = $1 and o.bitis_at > now() and k.durum = 'aktif'`, [jetonHash(jeton)]);
}

// Basit hız sınırı (tek sunucu için yeterli): anahtar başına pencere içinde en çok n deneme.
const sayaclar = new Map();
export function hizSiniri(anahtar, n, pencereSn) {
  const simdi = Date.now();
  let s = sayaclar.get(anahtar);
  if (!s || s.bitis < simdi) { s = { n: 0, bitis: simdi + pencereSn * 1000 }; sayaclar.set(anahtar, s); }
  s.n++;
  if (sayaclar.size > 20000) for (const [k, v] of sayaclar) if (v.bitis < simdi) sayaclar.delete(k);
  return s.n <= n;
}
export const hizSifirla = (anahtar) => sayaclar.delete(anahtar);
export const hizTemizle = () => sayaclar.clear();

// ---------- İki adımlı doğrulama (TOTP, RFC 6238: SHA-1, 30 saniye, 6 hane) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function totpGizliUret() {
  const b = crypto.randomBytes(20);
  let bit = 0, deger = 0, s = "";
  for (const x of b) { deger = (deger << 8) | x; bit += 8; while (bit >= 5) { s += B32[(deger >>> (bit - 5)) & 31]; bit -= 5; } }
  if (bit > 0) s += B32[(deger << (5 - bit)) & 31];
  return s;
}
function b32Coz(s) {
  let bit = 0, deger = 0; const cikti = [];
  for (const c of String(s).replace(/[\s=]/g, "").toUpperCase()) {
    const i = B32.indexOf(c); if (i < 0) continue;
    deger = (deger << 5) | i; bit += 5;
    if (bit >= 8) { cikti.push((deger >>> (bit - 8)) & 255); bit -= 8; }
  }
  return Buffer.from(cikti);
}
export function totpKodu(gizli, adim) {
  const sayac = Buffer.alloc(8); sayac.writeBigUInt64BE(BigInt(adim));
  const h = crypto.createHmac("sha1", b32Coz(gizli)).update(sayac).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
export const totpAdim = (zamanMs = Date.now()) => Math.floor(zamanMs / 30000);
// Kod doğruysa kabul edilen adımı döndürür (saat kayması için ±1 adım); değilse null. sonAdim ve öncesi reddedilir.
export function totpDogrula(gizli, kod, sonAdim = 0, zamanMs = Date.now()) {
  const k = String(kod || "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(k)) return null;
  const simdi = totpAdim(zamanMs);
  for (const a of [simdi - 1, simdi, simdi + 1]) if (a > Number(sonAdim) && sabitKarsilastir(totpKodu(gizli, a), k)) return a;
  return null;
}
export const totpAdresi = (gizli, eposta) =>
  `otpauth://totp/${encodeURIComponent("Satal:" + eposta)}?secret=${gizli}&issuer=Satal&algorithm=SHA1&digits=6&period=30`;
