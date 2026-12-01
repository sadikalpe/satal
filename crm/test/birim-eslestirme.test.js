// Eşleştirme motoru: onaylanan "Eşleşme Puanlaması Önerisi" belgesindeki örnekler birebir sınanır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { eslestir, konumBaglami, talepsizAday, VARSAYILAN_AYAR, ayOnce, guncelMi, talepGuncelMi, mulkGuncelMi, eskiBilgiUyumu } from "../src/alan/eslestirme.js";

const KUR = 40;
// Karşıyaka (1): Bostanlı 11, Mavişehir 12, Atakent 13 · Çiğli (2): 21 · Buca (3): 31 · Urla (5): Kuşçular 51, komşusu 52
const konum = konumBaglami([[1, 2], [1, 4], [5, 6]], [[11, 13], [12, 13], [51, 52]]);
const ctx = { kur: KUR, konum, ayarlar: VARSAYILAN_AYAR };
const tl = (milyon) => (milyon * 1e6) / KUR;

const talep1 = {
  islem: "satilik", alici_tipi: "oturum", kategoriler: ["konut"], alt_turler: ["konut:daire"],
  bolgeler: [{ ilce: 1, mahalle: 11 }, { ilce: 1, mahalle: 12 }],
  butce_min_usd: tl(8), butce_max_usd: tl(10),
  kriterler: { oda: { d: ["3+1"] }, m2: { d: { min: 120 } }, asansor: { d: true }, otopark: { d: true }, bina_yasi: { d: 15 } },
};
const daire = (o) => ({ islem: "satilik", kategori: "konut", alt_tur: "daire", durum: "aktif", fiyat_para: "TRY", ilce_id: 1, ...o });

test("Talep 1 — Bostanlı 3+1, her şey tutuyor: 100 (A)", () => {
  const r = eslestir(talep1, daire({ mahalle_id: 11, fiyat_tutar: 9.2e6, ozellikler: { oda: "3+1", m2: 130, bina_yasi: 8, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 100); assert.equal(r.sinif, "A");
});
test("Talep 1 — Mavişehir rezidans (yakın tür): 79, en fazla B", () => {
  const r = eslestir(talep1, daire({ alt_tur: "rezidans", mahalle_id: 12, fiyat_tutar: 9.8e6, ozellikler: { oda: "3+1", m2: 125, bina_yasi: 5, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 79); assert.equal(r.sinif, "B"); assert.ok(r.tavan_b);
});
test("Talep 1 — Atakent (komşu mahalle), bütçenin %6 üstünde: 79 (B)", () => {
  const r = eslestir(talep1, daire({ mahalle_id: 13, fiyat_tutar: 10.6e6, ozellikler: { oda: "3+1", m2: 125, bina_yasi: 5, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 79); assert.equal(r.sinif, "B"); assert.equal(r.butce.yuzde, 6);
});
test("Talep 1 — Bostanlı 2+1, küçük ve eski, otopark yok: 71 (B)", () => {
  const r = eslestir(talep1, daire({ mahalle_id: 11, fiyat_tutar: 8.5e6, ozellikler: { oda: "2+1", m2: 95, bina_yasi: 25, asansor: true, otopark: false } }), ctx);
  assert.equal(r.puan, 71); assert.equal(r.sinif, "B");
});
test("Talep 1 — Çiğli (komşu ilçe), ev doğru: 62 (B)", () => {
  const r = eslestir(talep1, daire({ ilce_id: 2, mahalle_id: 21, fiyat_tutar: 9e6, ozellikler: { oda: "3+1", m2: 130, bina_yasi: 5, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 62); assert.equal(r.sinif, "B");
});
test("Talep 1 — Buca: komşu bile değil, listede yok", () => {
  assert.equal(eslestir(talep1, daire({ ilce_id: 3, mahalle_id: 31, fiyat_tutar: 8.5e6, ozellikler: { oda: "2+1", m2: 90, bina_yasi: 30 } }), ctx), null);
});

const talep2 = {
  islem: "satilik", alici_tipi: "oturum", kategoriler: ["arsa"], alt_turler: ["arsa:konut_imarli"],
  bolgeler: [{ ilce: 5, mahalle: 51 }], butce_min_usd: tl(6), butce_max_usd: tl(8),
  kriterler: { m2: { d: { min: 500, max: 1000 } }, tapu_durumu: { d: ["mustakil"], sart: true } },
};
const arsa = (o) => ({ islem: "satilik", kategori: "arsa", alt_tur: "konut_imarli", durum: "aktif", fiyat_para: "TRY", ilce_id: 5, ...o });
test("Talep 2 — Kuşçular 750 m² konut imarlı, müstakil tapu: 100 (A)", () => {
  const r = eslestir(talep2, arsa({ mahalle_id: 51, fiyat_tutar: 7e6, ozellikler: { m2: 750, tapu_durumu: "mustakil" } }), ctx);
  assert.equal(r.puan, 100);
});
test("Talep 2 — komşu mahalle, 1.100 m², tapu türü yazılmamış: 67 (B), teyit notu", () => {
  const r = eslestir(talep2, arsa({ mahalle_id: 52, fiyat_tutar: 7.5e6, ozellikler: { m2: 1100 } }), ctx);
  assert.equal(r.puan, 67); assert.equal(r.sinif, "B");
  assert.ok(r.notlar.some((n) => n.tur === "teyit" && /tapu/.test(n.metin)));
});
test("Talep 2 — tarla: arsada imar ön şart, listede yok", () => {
  assert.equal(eslestir(talep2, arsa({ alt_tur: "tarla", mahalle_id: 51, fiyat_tutar: 3e6, ozellikler: { m2: 800 } }), ctx), null);
});
test("Talep 2 — hisseli tapu: olmazsa olmaz tutmuyor, listede yok", () => {
  assert.equal(eslestir(talep2, arsa({ mahalle_id: 51, fiyat_tutar: 7e6, ozellikler: { m2: 750, tapu_durumu: "hisseli" } }), ctx), null);
});

test("Bütçe: %10'dan fazla aşan elenir; alt sınırın altındaki elenmez", () => {
  assert.equal(eslestir(talep1, daire({ mahalle_id: 11, fiyat_tutar: 11.1e6, ozellikler: { oda: "3+1" } }), ctx), null);
  const r = eslestir(talep1, daire({ mahalle_id: 11, fiyat_tutar: 6e6, ozellikler: { oda: "3+1", m2: 130, bina_yasi: 8, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 100); assert.equal(r.butce.durum, "altinda");
});
test("Bütçe: talepte yoksa kişinin alım gücü; o da yoksa 'parası bilinmiyor'", () => {
  const t = { ...talep1, butce_min_usd: null, butce_max_usd: null, kisi: { alim_gucu_usd: tl(5) } };
  const m = daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: { oda: "3+1" } });
  assert.equal(eslestir(t, m, ctx), null);
  const r = eslestir({ ...t, kisi: {} }, m, ctx);
  assert.ok(r.para_bilinmiyor);
});
test("TL kuralı: bütçe girildiği günün dolarıyla kalır, mülk güncel kurla çevrilir", () => {
  const m = daire({ mahalle_id: 11, fiyat_tutar: 10e6, ozellikler: {} });
  assert.ok(eslestir(talep1, m, ctx));
  // Kur 40'tan 30'a düşerse aynı TL fiyat dolar olarak pahalanır ve bütçeyi %10'dan fazla aşar
  assert.equal(eslestir(talep1, m, { ...ctx, kur: 30 }), null);
});
test("Kategori, işlem türü ve durum eler", () => {
  const m = daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: {} });
  assert.equal(eslestir({ ...talep1, kategoriler: ["arsa"] }, m, ctx), null);
  assert.equal(eslestir(talep1, { ...m, islem: "kiralik" }, ctx), null);
  assert.equal(eslestir(talep1, { ...m, durum: "satildi" }, ctx), null);
  assert.equal(eslestir(talep1, { ...m, alt_tur: "villa" }, ctx), null, "daire arayana villa çıkmaz");
});
test("Söylenmeyen ölçütün puanı diğerlerine dağılır; boş bilgi cezalandırılmaz", () => {
  const t = { ...talep1, kriterler: {} };
  assert.equal(eslestir(t, daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: {} }), ctx).puan, 100);
  const r = eslestir(talep1, daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: { oda: "3+1", m2: 130, asansor: true, otopark: true } }), ctx);
  assert.equal(r.puan, 100);
  assert.ok(r.notlar.some((n) => n.tur === "eksik" && /bina yaşı/.test(n.metin)));
});
test("Yakın oda sayısı kısmi puan alır: 4+1 %70, 2+1 %40", () => {
  const t = { ...talep1, kriterler: { oda: { d: ["3+1"] } } };
  const p = (oda) => eslestir(t, daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: { oda } }), ctx).puan;
  assert.equal(p("3+1"), 100); assert.equal(p("4+1"), 88); assert.equal(p("2+1"), 76); assert.equal(p("5+1"), 60);
});
test("'Yalnızca bu bölgeler' işaretliyse bölge dışı hiç çıkmaz", () => {
  const t = { ...talep1, sadece_bu_bolgeler: true };
  assert.equal(eslestir(t, daire({ mahalle_id: 13, fiyat_tutar: 9e6, ozellikler: {} }), ctx), null);
  assert.ok(eslestir(t, daire({ mahalle_id: 11, fiyat_tutar: 9e6, ozellikler: {} }), ctx));
});
test("İlçenin tamamı seçildiyse ilçedeki her mahalle tam puan alır", () => {
  const t = { ...talep1, bolgeler: [{ ilce: 1, mahalle: null }], kriterler: {} };
  assert.equal(eslestir(t, daire({ mahalle_id: 13, fiyat_tutar: 9e6, ozellikler: {} }), ctx).puan, 100);
  // komşu ilçe, başka hiçbir ölçüt yok: 22/60 = 37 puan, 40'ın altında kaldığı için listelenmez
  assert.equal(eslestir(t, daire({ ilce_id: 2, mahalle_id: 21, fiyat_tutar: 9e6, ozellikler: {} }), ctx), null);
});
test("40'ın altı listelenmez", () => {
  const t = { ...talep1, bolgeler: [{ ilce: 1, mahalle: null }], kriterler: { oda: { d: ["3+1"] }, m2: { d: { min: 200 } } } };
  assert.equal(eslestir(t, daire({ ilce_id: 2, mahalle_id: 21, fiyat_tutar: 9e6, ozellikler: { oda: "1+1", m2: 60 } }), ctx), null);
});
test("Yatırımcı ve al-satçı: puan verilmez, eleme yapılır; serbest al-satçıda konum şartı yok", () => {
  const t = { islem: "satilik", alici_tipi: "al_satci_serbest", kategoriler: ["arsa"], alt_turler: [], bolgeler: [{ ilce: 1 }], butce_max_usd: tl(10), en_az_kazanc: 15, kriterler: {} };
  const m = arsa({ ilce_id: 3, mahalle_id: 31, fiyat_tutar: 5e6, tahmini_deger_tutar: 6e6, tahmini_deger_para: "TRY", tahmini_satis_ay: 4, ozellikler: {} });
  const r = eslestir(t, m, ctx);
  assert.equal(r.puan, null); assert.ok(r.puansiz); assert.equal(r.tahmin.kazanc_yuzde, 20); assert.equal(r.tahmin.satis_ay, 4);
  assert.equal(eslestir({ ...t, en_az_kazanc: 25 }, m, ctx), null, "en az kazanç beklentisinin altı elenir");
  assert.equal(eslestir({ ...t, alici_tipi: "al_satci_bolgesel" }, m, ctx), null, "bölgesel al-satçıda konum eler");
});
test("Ticari kullanıcı: ağırlık 15 / 35 / 50, depo arayana dükkan çıkmaz", () => {
  const t = { islem: "kiralik", alici_tipi: "ticari", kategoriler: ["is_yeri"], alt_turler: ["is_yeri:depo"], bolgeler: [{ ilce: 1 }], butce_max_usd: 10000,
    kriterler: { m2: { d: { min: 2000 } }, tavan_yuksekligi: { d: 8, sart: true }, tir_girisi: { d: true } } };
  const m = { islem: "kiralik", kategori: "is_yeri", alt_tur: "depo", durum: "aktif", fiyat_tutar: 9000, fiyat_para: "USD", ilce_id: 2, ozellikler: { m2: 2500, tavan_yuksekligi: 10, tir_girisi: true } };
  const r = eslestir(t, m, ctx);
  assert.equal(r.puan, Math.round(15 + 35 * (7 / 45) + 50)); assert.equal(r.sinif, "B");
  assert.equal(eslestir(t, { ...m, alt_tur: "dukkan_magaza" }, ctx), null);
  assert.equal(eslestir(t, { ...m, ozellikler: { ...m.ozellikler, tavan_yuksekligi: 6 } }, ctx), null, "olmazsa olmaz tavan yüksekliği");
  assert.equal(eslestir(t, { ...m, alt_tur: "fabrika" }, ctx).sinif, "B", "aynı gruptaki yakın tür çıkar, en fazla B");
});
test("Proje, konut talebinin uygun daire tipiyle eşleşir", () => {
  const p = { islem: "satilik", kategori: "proje", alt_tur: "konut_projesi", durum: "aktif", fiyat_tutar: 8.5e6, fiyat_para: "TRY", ilce_id: 1, mahalle_id: 11,
    ozellikler: { oda_tipleri: ["2+1", "3+1"], m2_min: 90, m2_max: 140 } };
  const r = eslestir({ ...talep1, kriterler: { oda: { d: ["3+1"] }, m2: { d: { min: 120 } } } }, p, ctx);
  assert.equal(r.puan, 100); assert.ok(r.notlar.some((n) => n.metin === "Proje"));
  assert.equal(eslestir(talep2, p, ctx), null);
});
test("Talebi yok ama alabilir", () => {
  const m = arsa({ mahalle_id: 51, fiyat_tutar: 4e6, ozellikler: {} });
  assert.ok(talepsizAday({ potansiyel: "A", alim_gucu_usd: tl(5) }, m, ctx));
  assert.equal(talepsizAday({ potansiyel: "A", alim_gucu_usd: tl(2) }, m, ctx), null, "parası yetmeyen önerilmez");
  assert.equal(talepsizAday({ potansiyel: "B", alim_gucu_usd: tl(5) }, m, ctx), null);
  assert.ok(talepsizAday({ potansiyel: "C", gorusme_ilceleri: [5] }, m, ctx));
  assert.ok(talepsizAday({ yatirimci_tipi: "al_satci", calisma_bolgeleri: [{ ilce: 5 }], calisma_kategorileri: ["arsa"] }, m, ctx));
  assert.equal(talepsizAday({ yatirimci_tipi: "al_satci", calisma_bolgeleri: [{ ilce: 1 }], calisma_kategorileri: ["arsa"] }, m, ctx), null);
});

// ---------- Güncel bilgi kuralı (karar 26.11.2026): eşleşmede bilgi en fazla 9 aylık, arayış en fazla 6 aylık olur ----------
const SIMDI = new Date("2026-12-01T09:00:00Z");
const tamUyan = () => daire({ mahalle_id: 11, fiyat_tutar: 9.2e6, ozellikler: { oda: "3+1", m2: 130, bina_yasi: 8, asansor: true, otopark: true } });

test("Güncellik — ayOnce takvim ayıyla geri gider; o ayda öyle bir gün yoksa ayın son günü alınır", () => {
  const g = (s, ay) => ayOnce(new Date(s), ay).toISOString();
  assert.equal(g("2026-12-01T09:00:00Z", 9), "2026-03-01T09:00:00.000Z");
  assert.equal(g("2026-01-15T00:00:00Z", 6), "2025-07-15T00:00:00.000Z", "yıl geriye döner");
  assert.equal(g("2026-05-31T12:00:00Z", 3), "2026-02-28T12:00:00.000Z");
  assert.equal(g("2024-05-31T12:00:00Z", 3), "2024-02-29T12:00:00.000Z", "artık yıl");
  assert.equal(g("2026-03-31T12:00:00Z", 1), "2026-02-28T12:00:00.000Z");
  assert.equal(g("2026-12-01T09:00:00Z", 0), "2026-12-01T09:00:00.000Z");
});
test("Güncellik — tarih alanı hiç yoksa kayıt taslaktır ve günceldir; tarihi bilinmeyen (boş) kayıt güncel sayılmaz", () => {
  assert.equal(guncelMi(undefined, 9, SIMDI), true, "kaydedilmemiş taslak");
  assert.equal(guncelMi(null, 9, SIMDI), false, "tarihi bilinmiyor");
  assert.equal(guncelMi("", 9, SIMDI), false);
  assert.equal(guncelMi("tarih değil", 9, SIMDI), false);
  assert.equal(guncelMi("2026-03-01T09:00:00Z", 9, SIMDI), true, "tam 9 ay önce: sınırın içinde");
  assert.equal(guncelMi("2026-03-01T08:59:59Z", 9, SIMDI), false, "9 ayı bir saniye geçmiş");
  assert.equal(guncelMi(new Date("2026-11-30T00:00:00Z"), 9, SIMDI), true, "tarih nesnesi de olur");
  // Başlangıç süreleri: arayış 6 ay, yer 9 ay; ayar verilmişse o geçerlidir
  assert.deepEqual([VARSAYILAN_AYAR.talep_teyit_ay, VARSAYILAN_AYAR.talep_gecerlilik_ay, VARSAYILAN_AYAR.mulk_teyit_ay, VARSAYILAN_AYAR.mulk_gecerlilik_ay], [3, 6, 6, 9]);
  assert.equal(talepGuncelMi({ son_teyit_at: "2026-05-01" }, VARSAYILAN_AYAR, SIMDI), false);
  assert.equal(mulkGuncelMi({ son_teyit_at: "2026-05-01" }, VARSAYILAN_AYAR, SIMDI), true);
  assert.equal(talepGuncelMi({ son_teyit_at: "2026-05-01" }, { talep_gecerlilik_ay: 12 }, SIMDI), true);
  assert.equal(mulkGuncelMi({ son_teyit_at: "2026-05-01" }, { mulk_gecerlilik_ay: 3 }, SIMDI), false);
  assert.equal(mulkGuncelMi({ son_teyit_at: "2026-05-01" }, {}, SIMDI), true, "ayarda süre yoksa başlangıç değeri kullanılır");
});
test("Güncellik — bilgisi 9 ayı geçen yer ve teyidi 6 ayı geçen talep eşleşmez; tarihi bilinmeyen de eşleşmez", () => {
  const ile = (talepTarihi, yerTarihi, ayarlar = VARSAYILAN_AYAR) => eslestir({ ...talep1, son_teyit_at: talepTarihi }, { ...tamUyan(), son_teyit_at: yerTarihi }, { ...ctx, ayarlar, simdi: SIMDI });
  assert.equal(ile("2026-11-01", "2026-11-01").puan, 100);
  assert.equal(ile("2026-06-02", "2026-03-02").puan, 100, "sınırın içinde: 6 aydan yeni talep, 9 aydan yeni yer");
  assert.equal(ile("2026-05-31", "2026-11-01"), null, "talebin teyidi 6 ayı geçmiş");
  assert.equal(ile("2026-11-01", "2026-02-28"), null, "yerin bilgisi 9 ayı geçmiş");
  assert.equal(ile("2026-11-01", "2022-06-10"), null, "yıllar önceki not eşleşme sayılmaz");
  assert.equal(ile("2026-11-01", null), null, "yerin bilgi tarihi bilinmiyor");
  assert.equal(ile(null, "2026-11-01"), null, "talebin ne zaman söylendiği bilinmiyor");
  // Süreler ayardan gelir
  assert.equal(ile("2026-11-01", "2026-02-28", { ...VARSAYILAN_AYAR, mulk_gecerlilik_ay: 12 }).puan, 100);
  assert.equal(ile("2026-09-15", "2026-11-01", { ...VARSAYILAN_AYAR, talep_gecerlilik_ay: 2 }), null);
  // Kaydedilmemiş taslak (“kim alır?”): tarih alanı yoktur, bugünün bilgisidir
  assert.equal(eslestir({ ...talep1, son_teyit_at: "2026-11-01" }, tamUyan(), { ...ctx, simdi: SIMDI }).puan, 100);
  assert.equal(eslestir({ ...talep1, son_teyit_at: "2026-05-31" }, tamUyan(), { ...ctx, simdi: SIMDI }), null, "taslak yer de teyidi eski talebe önerilmez");
});
test("Eski bilgi — işlem, ana kategori, tür grubu ve bölge tutuyorsa bilgi olarak gösterilir; fiyata ve özelliklere bakılmaz, puan verilmez", () => {
  const pahali = daire({ mahalle_id: 11, fiyat_tutar: 60e6, ozellikler: { oda: "1+1", m2: 45 } }); // bugün eşleşmezdi: bütçenin çok üstünde
  assert.equal(eslestir(talep1, pahali, ctx), null);
  assert.deepEqual(eskiBilgiUyumu(talep1, pahali, { konum }), { basamak: "tam", konum_metni: "istenen bölgede" });
  assert.deepEqual(eskiBilgiUyumu(talep1, daire({ mahalle_id: 13 }), { konum }), { basamak: "komsu_mahalle", konum_metni: "komşu mahallede" });
  assert.deepEqual(eskiBilgiUyumu(talep1, daire({ mahalle_id: null }), { konum }), { basamak: "ayni_ilce", konum_metni: "aynı ilçede, başka mahallede" });
  assert.deepEqual(eskiBilgiUyumu(talep1, daire({ ilce_id: 2, mahalle_id: 21 }), { konum }), { basamak: "komsu_ilce", konum_metni: "komşu ilçede" });
  assert.equal(eskiBilgiUyumu(talep1, daire({ ilce_id: 3, mahalle_id: 31 }), { konum }), null, "komşu bile olmayan ilçe");
  assert.equal(eskiBilgiUyumu(talep1, daire({ mahalle_id: 11, islem: "kiralik" }), { konum }), null, "satılık arayana kiralık gösterilmez");
  assert.equal(eskiBilgiUyumu(talep1, arsa({ ilce_id: 1, mahalle_id: 11 }), { konum }), null, "ana kategori tutmuyor");
  assert.equal(eskiBilgiUyumu(talep2, arsa({ alt_tur: "tarla", mahalle_id: 51 }), { konum }), null, "arsada imar ön şart: tarla gösterilmez");
  assert.ok(eskiBilgiUyumu({ ...talep2, kriterler: { _tur_sart: false } }, arsa({ alt_tur: "tarla", mahalle_id: 51 }), { konum }), "tür şartı kaldırılmışsa gösterilir");
  assert.equal(eskiBilgiUyumu({ ...talep1, sadece_bu_bolgeler: true }, daire({ mahalle_id: 13 }), { konum }), null, "“yalnızca bu bölgeler” denmişse komşu mahalle gösterilmez");
  assert.equal(eskiBilgiUyumu({ ...talep1, bolgeler: [] }, pahali, { konum }), null, "bölge söylenmemiş talepte liste verilmez");
  assert.equal(eskiBilgiUyumu(talep1, daire({ ilce_id: null, mahalle_id: null }), { konum }), null, "ilçesi yazılmamış yer gösterilmez");
  // Pasife alınmış yer de eski bilgidir (eşleşmez ama hafızadır); proje, karşılık geldiği kategoride gösterilir
  assert.equal(eslestir(talep1, { ...tamUyan(), durum: "pasif" }, ctx), null);
  assert.ok(eskiBilgiUyumu(talep1, { ...tamUyan(), durum: "pasif" }, { konum }));
  const proje = { islem: "satilik", kategori: "proje", alt_tur: "konut_projesi", durum: "aktif", ilce_id: 1, mahalle_id: 11 };
  assert.ok(eskiBilgiUyumu(talep1, proje, { konum })); assert.equal(eskiBilgiUyumu(talep2, proje, { konum }), null);
});
