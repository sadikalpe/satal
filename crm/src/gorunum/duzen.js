// Sayfa iskeleti ve ortak arayüz parçaları.
import { html, ham, nitelik } from "../lib/html.js";
import { yoneticiMi } from "../servis/ortak.js";

// Çizgi simgeler (24×24, renk yazı renginden gelir)
const SIMGE_YOL = {
  bugun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  kisiler: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  mulkler: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  talepler: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  yonetim: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  ara: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  kontrol: '<path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',
  anahtar: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
};
export const simge = (ad, sinif = "") => ham(`<svg class="svg-simge ${sinif}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIMGE_YOL[ad] || ""}</svg>`);
// Ad baş harfleri ve addan türeyen sabit renk (aynı kişi her yerde aynı renkte)
export function basHarf(ad) {
  const p = String(ad || "?").trim().split(/\s+/).filter(Boolean);
  return ((p[0] || "?")[0] + (p.length > 1 ? p[p.length - 1][0] : "")).toLocaleUpperCase("tr");
}
export function avatarHarf(ad, sinif = "") {
  let h = 0; for (const c of String(ad || "")) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return html`<span class="avatar renk-${h % 8} ${sinif}" aria-hidden="true">${basHarf(ad)}</span>`;
}
const MARKA = ham('<svg class="marka-simge" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="9" fill="currentColor" opacity=".14"/><path d="M8 15.5 16 9l8 6.5" fill="none" stroke="#e9c27a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 14.5V23h10v-8.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');

const MENU = [
  { yol: "/", ad: "Bugün", simge: "bugun" },
  { yol: "/kisiler", ad: "Kişiler", simge: "kisiler" },
  { yol: "/mulkler", ad: "Mülkler", simge: "mulkler" },
  { yol: "/talepler", ad: "Talepler", simge: "talepler" },
];

export function sayfa(req, { baslik, icerik, geri = null, dar = false, govdeSinifi = "" }) {
  const k = req.kullanici;
  const yol = req.url.split("?")[0];
  const etkin = (m) => (m.yol === "/" ? yol === "/" || yol.startsWith("/kim-alir") : yol.startsWith(m.yol));
  const bildirim = req.bildirim;
  return "<!doctype html>" + html`
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${baslik ? baslik + " · " : ""}Satal</title>
<meta name="theme-color" content="#0c2f30">
<link rel="preload" href="/statik/yazi/jakarta-latin.woff2" as="font" type="font/woff2" crossorigin>
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="/statik/manifest.webmanifest">
<link rel="icon" href="/statik/simge.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/statik/simge-180.png">
<link rel="stylesheet" href="/statik/stil.css?v=${req.surum}">
<script src="/statik/uygulama.js?v=${req.surum}" defer></script>
</head>
<body class="${k ? "girisli" : "girissiz"} ${govdeSinifi}" data-csrf="${req.csrf}">
${k ? html`
<header class="ust">
  <a class="marka" href="/">${MARKA}<span>Satal</span></a>
  <nav class="ust-menu">
    ${MENU.map((m) => html`<a href="${m.yol}"${nitelik('class="etkin"', etkin(m))}>${simge(m.simge)}${m.ad}</a>`)}
    ${yoneticiMi(k) ? html`<a href="/yonetim"${nitelik('class="etkin"', yol.startsWith("/yonetim"))}>${simge("yonetim")}Yönetim</a>` : ""}
  </nav>
  ${yol === "/ara" ? "" : html`<form class="ust-ara" action="/ara" method="get" role="search">${simge("ara")}<input type="search" name="q" placeholder="Her şeyde ara" aria-label="Her şeyde ara"></form>`}
  <a class="profil-dugme" href="/profil" title="Profil">${k.foto_yol ? html`<img src="/foto/${k.id}" alt="">` : avatarHarf(k.ad)}</a>
</header>` : ""}
<main class="${dar ? "dar" : ""}">
  ${bildirim ? html`<div class="bildirim ${bildirim.tur}" role="status">${bildirim.metin}</div>` : ""}
  ${geri ? html`<a class="geri" href="${geri.yol}">‹ ${geri.ad}</a>` : ""}
  ${icerik}
</main>
${k ? html`
<nav class="alt-menu">
  ${MENU.map((m) => html`<a href="${m.yol}"${nitelik('class="etkin"', etkin(m))}><span class="simge">${simge(m.simge)}</span>${m.ad}</a>`)}
  ${yoneticiMi(k)
    ? html`<a href="/yonetim"${nitelik('class="etkin"', yol.startsWith("/yonetim"))}><span class="simge">${simge("yonetim")}</span>Yönetim</a>`
    : html`<a href="/profil"${nitelik('class="etkin"', yol.startsWith("/profil"))}><span class="simge">${simge("profil")}</span>Profil</a>`}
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
export const danismanEtiketi = (d) => (d ? html`<span class="danisman">${d.foto ? html`<img src="/foto/${d.id}" alt="">` : avatarHarf(d.ad, "kucuk")}${d.ad}</span>` : "");
