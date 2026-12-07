// Sayfa iskeleti ve ortak arayüz parçaları.
import { html, ham, nitelik } from "../lib/html.js";
import { yoneticiMi } from "../servis/ortak.js";

// Çizgi simgeler (24×24, stroke). Yalnızca arayüz süsü; metin her zaman yanında yazılı.
const SIMGE = {
  bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  kisiler: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  mulkler: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  talepler: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6M8 11h6"/>',
  kontrol: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  yonetim: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ara: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  telefon: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
  anahtar: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  takvim: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  yildiz: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>',
  baglanti: '<path d="M7 17 17 7M7 7h10v10"/>',
  sag: '<path d="m9 18 6-6-6-6"/>',
  sol: '<path d="m15 18-6-6 6-6"/>',
  doviz: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
  cikis: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
};
export const simge = (ad, sinif = "") => ham(`<svg class="simge-svg ${sinif}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE[ad] || ""}</svg>`);

const MENU = [
  { yol: "/", ad: "Bugün", simge: "bugun" },
  { yol: "/kisiler", ad: "Kişiler", simge: "kisiler" },
  { yol: "/mulkler", ad: "Mülkler", simge: "mulkler" },
  { yol: "/talepler", ad: "Talepler", simge: "talepler" },
];
const ROL_ADI = { sahip: "Ofis sahibi", yonetici: "Yönetici", danisman: "Danışman" };

// Ad soyadın baş harfleri (avatar için)
export const basHarf = (ad) => String(ad || "?").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toLocaleUpperCase("tr") || "?";
// Aynı ada hep aynı renk (6 sakin renkten biri)
export const avatarRengi = (ad) => { let h = 0; for (const c of String(ad || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0; return "r" + (h % 6); };
export const kisiAvatari = (ad, sinif = "") => html`<span class="avatar ${avatarRengi(ad)} ${sinif}" aria-hidden="true">${basHarf(ad)}</span>`;
const benAvatari = (k, sinif = "") => (k.foto_yol ? html`<img class="avatar ${sinif}" src="/foto/${k.id}" alt="">` : kisiAvatari(k.ad, sinif));

export function sayfa(req, { baslik, icerik, geri = null, dar = false, govdeSinifi = "" }) {
  const k = req.kullanici;
  const yol = req.url.split("?")[0];
  const etkin = (m) => (m.yol === "/" ? yol === "/" || yol.startsWith("/kim-alir") : yol.startsWith(m.yol));
  const menuOgesi = (m, ek = "") => html`<a href="${m.yol}"${nitelik('class="etkin" aria-current="page"', etkin(m))}>${simge(m.simge)}<span>${m.ad}</span>${ek}</a>`;
  const yonetim = { yol: "/yonetim", ad: "Yönetim", simge: "yonetim" };
  const kontrol = { yol: "/kontrol", ad: "Kontrol listesi", simge: "kontrol" };
  const bildirim = req.bildirim;
  return "<!doctype html>" + html`
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${baslik ? baslik + " · " : ""}Satal</title>
<meta name="theme-color" content="#2b2a28">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="/statik/manifest.webmanifest">
<link rel="icon" href="/statik/simge-192.png?v=2" type="image/png">
<link rel="apple-touch-icon" href="/statik/simge-180.png?v=2">
<link rel="preload" href="/statik/yazi/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/statik/stil.css?v=${req.surum}">
<script src="/statik/uygulama.js?v=${req.surum}" defer></script>
</head>
<body class="${k ? "girisli" : "girissiz"} ${govdeSinifi}" data-csrf="${req.csrf}">
${k ? html`
<aside class="yan-menu" aria-label="Ana menü">
  <a class="marka" href="/"><img class="marka-logo" src="/statik/sta-logo-acik.png" alt="STA"><span class="marka-yazi"><b>Satal</b><small>STA Gayrimenkul</small></span></a>
  <nav class="yan-nav">
    ${MENU.map((m) => menuOgesi(m))}
    ${menuOgesi(kontrol)}
    ${yoneticiMi(k) ? menuOgesi(yonetim) : ""}
  </nav>
  <a class="yan-profil" href="/profil">${benAvatari(k)}<span><b>${k.ad || "Profil"}</b><small>${ROL_ADI[k.rol] || ""}</small></span></a>
</aside>
<header class="ust">
  <a class="marka mobil" href="/"><img class="marka-logo" src="/statik/sta-logo.png" alt="STA"><b>Satal</b></a>
  ${yol === "/ara" ? html`<span class="ust-bos"></span>` : html`<form class="ust-ara" action="/ara" method="get" role="search">${simge("ara")}<input type="search" name="q" placeholder="Her şeyde ara" aria-label="Her şeyde ara"></form>`}
  <a class="profil-dugme" href="/profil" title="Profil">${benAvatari(k)}</a>
</header>` : ""}
<main class="${dar ? "dar" : ""}">
  ${bildirim ? html`<div class="bildirim ${bildirim.tur}" role="status">${bildirim.metin}</div>` : ""}
  ${geri ? html`<a class="geri" href="${geri.yol}">${simge("sol")}${geri.ad}</a>` : ""}
  ${icerik}
</main>
${k ? html`
<nav class="alt-menu" aria-label="Ana menü">
  ${MENU.map((m) => menuOgesi(m))}
  ${yoneticiMi(k) ? menuOgesi(yonetim) : menuOgesi({ yol: "/profil", ad: "Profil", simge: "profil" })}
</nav>` : ""}
<dialog id="yardim-kutusu"><div class="yardim-ic"></div><form method="dialog"><button class="dugme">Tamam</button></form></dialog>
</body>
</html>`;
}

// 💡 yardım ampulü: tıklayınca açıklama aynı yerde açılır
export const ampul = (anahtar) => html`<button type="button" class="ampul" data-yardim="${anahtar}" aria-label="Bu nedir?">💡</button>`;

export const csrfAlani = (req) => html`<input type="hidden" name="_csrf" value="${req.csrf}">`;

export function rozet(sinif) {
  if (!sinif) return "";
  return html`<span class="rozet rozet-${sinif.toLowerCase()}">${sinif}</span>`;
}
export function puanRozeti(e) {
  if (e.puansiz || e.puan == null) return html`<span class="puan puan-yok" title="Bu alıcı tipinde puan ekspertiz bölümüyle açılacak">Uygun</span>`;
  return html`<span class="puan puan-${(e.sinif || "c").toLowerCase()}">${e.puan}<small>${e.sinif}</small></span>`;
}
export const bos = (metin, ek = "") => html`<div class="bos"><p>${metin}</p>${ek}</div>`;

// Form alanı
export function alan({ ad, etiket, deger = "", tip = "text", ipucu = "", zorunlu = false, yardim = null, ek = "", yer = "", liste = null, sinif = "" }) {
  const nit = ham(`${zorunlu ? " required" : ""}${ek ? " " + ek : ""}`);
  let giris;
  if (tip === "textarea") giris = html`<textarea name="${ad}" id="a-${ad}" rows="3" placeholder="${yer}"${nit}>${deger ?? ""}</textarea>`;
  else if (tip === "select") giris = html`<select name="${ad}" id="a-${ad}"${nit}>${liste.map((s) => html`<option value="${s.kod}"${nitelik("selected", String(s.kod) === String(deger ?? ""))}>${s.ad}</option>`)}</select>`;
  else giris = html`<input type="${tip}" name="${ad}" id="a-${ad}" value="${deger ?? ""}" placeholder="${yer}"${nit}>`;
  return html`<label class="alan ${sinif}"><span class="etiket">${etiket}${zorunlu ? html`<i>*</i>` : ""} ${yardim ? ampul(yardim) : ""}</span>${giris}${ipucu ? html`<small>${ipucu}</small>` : ""}</label>`;
}
export const EVET_HAYIR = [{ kod: "", ad: "—" }, { kod: "evet", ad: "Evet" }, { kod: "hayir", ad: "Hayır" }];
export const PARA = [{ kod: "TRY", ad: "TL" }, { kod: "USD", ad: "$" }];
// Tutar + para birimi yan yana
export function paraAlani({ ad, etiket, tutar, para, yardim = null, ipucu = "", zorunlu = false }) {
  return html`<div class="alan"><span class="etiket">${etiket}${zorunlu ? html`<i>*</i>` : ""} ${yardim ? ampul(yardim) : ""}</span>
    <div class="yan-yana"><input type="text" inputmode="decimal" name="${ad}_tutar" value="${tutar ?? ""}" placeholder="örn. 6.500.000"${nitelik("required", zorunlu)} class="sayi-alani">
    <select name="${ad}_para" class="para-secimi">${PARA.map((p) => html`<option value="${p.kod}"${nitelik("selected", p.kod === (para || "TRY"))}>${p.ad}</option>`)}</select></div>
    ${ipucu ? html`<small>${ipucu}</small>` : ""}</div>`;
}
export const danismanEtiketi = (d) => (d ? html`<span class="danisman">${d.foto ? html`<img src="/foto/${d.id}" alt="">` : kisiAvatari(d.ad, "kucuk")}${d.ad}</span>` : "");
