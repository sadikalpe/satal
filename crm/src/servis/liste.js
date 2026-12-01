// Eşleşme listeleri: bir mülkün alıcıları, bir talebin mülkleri, talebi olmayan adaylar.
// Sorgular isteği yapan kullanıcının kimliğiyle çalışır; kimin neyi göreceğini veritabanı kuralı belirler.
import { sirala, talepsizAday, eskiBilgiUyumu, talepGuncelMi, mulkGuncelMi, gecerlilikAyi, KONUM_SIRASI } from "../alan/eslestirme.js";
import { konumYukle, ayarlarAl, kurAl } from "./ortak.js";
import { mulkTarifi, talepTarifi, fiyatYaz } from "../gorunum/parcalar.js";
import { PROJE_KARSILIGI } from "../alan/kategoriler.js";

const isaretler = (r) => [r.potansiyel === "A" ? "A potansiyel" : null, r.bolgede_gorusuldu ? "bu ilçede daha önce görüşüldü" : null].filter(Boolean);

// Güncel bilgi kuralı listeler okunurken de uygulanır: eşleşmeler tablosu gece yeniden hesaplanır; o saate kadar geçen
// sürede bile bilgisi eskimiş yer ya da teyidi eskimiş talep eşleşme diye gösterilmez.

// Mülke uyan alıcılar. kapsam: "kendi" (mülk sahibinin kendi alıcıları) | "ekip" (başka danışmanların alıcıları; yalnızca yönetici görür)
export async function mulkunAlicilari(q, mulk, kapsam = "kendi") {
  const konum = await konumYukle(), ayarlar = await ayarlarAl();
  if (!mulkGuncelMi(mulk, ayarlar)) return [];
  const satirlar = await q(
    `select e.talep_id, e.mulk_id, e.puan, e.sinif, e.ayrinti, e.durum, e.fiyat_dustu, e.ilk_at, e.ekip_durum, e.talep_sahip_id,
            t.kisi_id, t.butce_tarih, t.butce_para, t.butce_min_tutar, t.butce_max_tutar, t.bolgeler, t.alt_turler, t.kategoriler, t.kriterler, t.alici_tipi, t.son_teyit_at,
            k.ad as kisi_ad, k.potansiyel, k.mesaj_istemiyor,
            exists (select 1 from gorusmeler g where g.kisi_id = k.id and g.ilce_id = $2 and g.tur = 'gorusme') as bolgede_gorusuldu,
            (select max(ms.gonderildi_at) from mesajlar ms where ms.kisi_id = k.id and ms.mulk_id = e.mulk_id) as son_mesaj_at,
            (select numara from kisi_telefonlari kt where kt.kisi_id = k.id and kt.aktif order by kt.ana desc limit 1) as telefon
       from eslesmeler e join talepler t on t.id = e.talep_id join kisiler k on k.id = t.kisi_id
      where e.mulk_id = $1 and e.gecerli and e.durum <> 'reddedildi'
        and ${kapsam === "ekip" ? "e.talep_sahip_id <> e.mulk_sahip_id" : "e.talep_sahip_id = e.mulk_sahip_id"}`,
    [mulk.id, mulk.ilce_id]);
  return sirala(satirlar.filter((r) => talepGuncelMi(r, ayarlar)).map((r) => ({ ...r, ...r.ayrinti, ayrinti: r.ayrinti, isaretler: isaretler(r), talep_tarifi: talepTarifi(r, konum) })));
}

// Talebe uyan mülkler.
export async function talebinMulkleri(q, talep, kapsam = "kendi") {
  const konum = await konumYukle(), ayarlar = await ayarlarAl();
  if (!talepGuncelMi(talep, ayarlar)) return [];
  const satirlar = await q(
    `select e.talep_id, e.mulk_id, e.puan, e.sinif, e.ayrinti, e.durum, e.fiyat_dustu, e.ilk_at, e.ekip_durum, e.mulk_sahip_id,
            m.kategori, m.alt_tur, m.ilce_id, m.mahalle_id, m.fiyat_tutar, m.fiyat_para, m.islem, m.ozellikler, m.baslik, m.son_teyit_at,
            (select max(ms.gonderildi_at) from mesajlar ms where ms.kisi_id = $2 and ms.mulk_id = e.mulk_id) as son_mesaj_at
       from eslesmeler e join mulkler m on m.id = e.mulk_id
      where e.talep_id = $1 and e.gecerli and e.durum <> 'reddedildi'
        and ${kapsam === "ekip" ? "e.talep_sahip_id <> e.mulk_sahip_id" : "e.talep_sahip_id = e.mulk_sahip_id"}`,
    [talep.id, talep.kisi_id]);
  return sirala(satirlar.filter((r) => mulkGuncelMi(r, ayarlar)).map((r) => ({ ...r, ...r.ayrinti, ayrinti: r.ayrinti, mulk_tarifi: mulkTarifi(r, konum), fiyat_yazi: fiyatYaz(r) })));
}

// İlgi kayıtlarında (görüşme) tür ve işlem süzgeci: ilgi yalnızca aynı ana kategoride ve aynı işlemde (satılık / kiralık)
// sayılır. Menderes'te kiralık daire sormuş biri, Menderes'teki satılık depo için gösterilmez. Kategorisi ya da işlemi
// yazılmamış görüşmeler her mülk için sayılır.
const ilgiKategorileri = (mulk) => (mulk.kategori === "proje" ? ["proje", ...(PROJE_KARSILIGI[mulk.alt_tur] || [])] : [mulk.kategori]);

// "Talebi yok ama alabilir": mülk sahibinin rehberinde, bu mülkle eşleşen açık talebi olmayan kişiler.
// Geçmiş ilgi ("bu ilçede yakın zamanda görüşüldü") güncel bilgi kuralına uyar (karar 26.11.2026): bir ilgi, talep gibi,
// talep_gecerlilik_ay (6 ay) geçince aday gösterme nedeni olmaktan çıkar; tarihi bilinmeyen ilgi de neden sayılmaz.
// Bunlar silinmez, "bu ilçeyi eskiden soranlar" diye ayrı bir bilgi listesinde durur (mulkunEskiIlgileri).
export async function talepsizAdaylar(q, mulk, sahipId, haricKisiler = []) {
  const [ayarlar, kur] = [await ayarlarAl(), await kurAl(q)];
  const kategoriler = ilgiKategorileri(mulk);
  const kisiler = await q(
    `select k.id, k.ad, k.potansiyel, k.alim_gucu_usd, k.alim_gucu_tutar, k.alim_gucu_para, k.yatirimci_tipi, k.calisma_bolgeleri, k.calisma_kategorileri, k.mesaj_istemiyor,
            coalesce((select array_agg(distinct g.ilce_id) from gorusmeler g where g.kisi_id = k.id and g.tur = 'gorusme' and g.ilce_id is not null
                        and (g.kategori is null or g.kategori = any($6::text[])) and (g.islem is null or g.islem = $7)
                        and g.tarih >= (now() - make_interval(months => $8))::date), '{}') as gorusme_ilceleri,
            coalesce((select array_agg(distinct g.ilce_id) from gorusmeler g where g.kisi_id = k.id and g.sonuc = 'aldi' and g.ilce_id is not null
                        and (g.islem is null or g.islem = $7)), '{}') as aldigi_ilceler,
            (select max(ms.gonderildi_at) from mesajlar ms where ms.kisi_id = k.id and ms.mulk_id = $3) as son_mesaj_at
       from kisiler k
      where k.sahip_id = $1 and k.silindi_at is null and not (k.id = any($2::uuid[]))
        and (k.id is distinct from $4)
        and (k.potansiyel = 'A' or k.yatirimci_tipi is not null or exists (select 1 from gorusmeler g where g.kisi_id = k.id and g.ilce_id = $5))`,
    [sahipId, haricKisiler, mulk.id || null, mulk.malik_kisi_id || null, mulk.ilce_id || null, kategoriler, mulk.islem || "satilik", gecerlilikAyi(ayarlar, "talep")]);
  const liste = [];
  for (const k of kisiler) {
    const s = talepsizAday(k, mulk, { kur: kur?.usd_try, ayarlar });
    if (s) liste.push({ ...k, kisi_id: k.id, ...s });
  }
  return liste.sort((a, b) => (a.para_bilinmiyor ? 1 : 0) - (b.para_bilinmiyor ? 1 : 0) || b.nedenler.length - a.nedenler.length || a.ad.localeCompare(b.ad, "tr"));
}

// "Bu ilçeyi eskiden soranlar" (eşleşme değil, bilgi): mülkün ilçesinde, aynı tür ve işlemde, süresi geçmiş ya da
// tarihi bilinmeyen ilgi kaydı olan kişiler. Kişi başına en yeni eski kayıt gösterilir. Aynı ilçede güncel bir ilgisi
// olan kişi zaten "alabilir" listesinin konusudur; burada yinelenmez. haricKisiler: eşleşme ve aday listelerinde
// zaten görünen kişiler.
export async function mulkunEskiIlgileri(q, mulk, sahipId, haricKisiler = []) {
  if (!mulk.ilce_id) return [];
  const ayarlar = await ayarlarAl();
  const satirlar = await q(
    `select distinct on (k.id) k.id as kisi_id, k.ad as kisi_ad, k.potansiyel, k.mesaj_istemiyor, g.tarih, g.tarih_yaklasik, g.sonuc, g.notu
       from gorusmeler g join kisiler k on k.id = g.kisi_id
      where k.sahip_id = $1 and k.silindi_at is null and not (k.id = any($2::uuid[])) and (k.id is distinct from $3)
        and g.tur = 'gorusme' and g.ilce_id = $4 and (g.kategori is null or g.kategori = any($5::text[])) and (g.islem is null or g.islem = $6)
        and (g.tarih is null or g.tarih < (now() - make_interval(months => $7))::date)
        and not exists (select 1 from gorusmeler y where y.kisi_id = k.id and y.tur = 'gorusme' and y.ilce_id = $4
                          and (y.kategori is null or y.kategori = any($5::text[])) and (y.islem is null or y.islem = $6)
                          and y.tarih >= (now() - make_interval(months => $7))::date)
      order by k.id, g.tarih desc nulls last, g.olusturma_at desc`,
    [sahipId, haricKisiler, mulk.malik_kisi_id || null, mulk.ilce_id, ilgiKategorileri(mulk), mulk.islem || "satilik", gecerlilikAyi(ayarlar, "talep")]);
  // Yenisi üstte; tarihi bilinmeyenler en altta
  return satirlar.sort((a, b) => (b.tarih ? String(b.tarih) : "").localeCompare(a.tarih ? String(a.tarih) : "") || a.kisi_ad.localeCompare(b.kisi_ad, "tr"));
}

// ---------- Eski bilgi (eşleşme değil) ----------
// Karar (26.11.2026): eşleşmede yalnızca güncel bilgi kullanılır; daha eskisi "bilgi" olarak gösterilebilir.
// Bu listeler eşleşmeler tablosuna hiç yazılmaz: puanı yoktur, ana ekrana ve mesaj sırasına girmez. Yalnızca
// danışmanın kendi kayıtlarından kurulur. Yakın olan üstte, aynı yakınlıkta yenisi üstte.
const eskiSirala = (liste) => liste.sort((a, b) => KONUM_SIRASI[a.basamak] - KONUM_SIRASI[b.basamak] || (b.son_teyit_at ? new Date(b.son_teyit_at).getTime() : 0) - (a.son_teyit_at ? new Date(a.son_teyit_at).getTime() : 0));

// Talebin bölgesinde, aynı kategoride olup bilgisi eskimiş (ya da pasife alınmış) yerler.
export async function talebinEskiYerleri(q, talep, sahipId) {
  const [konum, ayarlar] = [await konumYukle(), await ayarlarAl()];
  const mulkler = await q(
    "select m.* from mulkler m where m.sahip_id = $1 and m.silindi_at is null and m.islem = $2 and m.durum in ('aktif', 'opsiyonlu', 'pasif')", [sahipId, talep.islem]);
  const liste = [];
  for (const m of mulkler) {
    if (m.durum !== "pasif" && mulkGuncelMi(m, ayarlar)) continue;     // güncel ve satışta olan yer eşleşme listesinin işidir
    const u = eskiBilgiUyumu(talep, m, { konum: konum.baglam });
    if (u) liste.push({ ...m, ...u, mulk_tarifi: mulkTarifi(m, konum), fiyat_yazi: fiyatYaz(m) });
  }
  return eskiSirala(liste);
}

// Yerin bölgesini ve kategorisini arayan, teyidi eskimiş açık talepler.
export async function mulkunEskiArayislari(q, mulk, sahipId) {
  const [konum, ayarlar] = [await konumYukle(), await ayarlarAl()];
  const talepler = await q(
    `select t.*, k.ad as kisi_ad, k.potansiyel from talepler t join kisiler k on k.id = t.kisi_id
      where t.sahip_id = $1 and t.silindi_at is null and k.silindi_at is null and t.durum = 'aktif' and t.islem = $2`, [sahipId, mulk.islem]);
  const liste = [];
  for (const t of talepler) {
    if (talepGuncelMi(t, ayarlar)) continue;
    const u = eskiBilgiUyumu(t, mulk, { konum: konum.baglam });
    if (u) liste.push({ ...t, ...u, talep_tarifi: talepTarifi(t, konum) });
  }
  return eskiSirala(liste);
}
