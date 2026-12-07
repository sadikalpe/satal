-- Satal CRM — eşleşmede güncel bilgi kuralı (26.11.2026).
-- Karar: eşleşmede kullanılan bilgi en fazla 9 aylık olur. Daha eski kayıt "bilgi" olarak gösterilir, eşleşme sayılmaz.
-- Bir arayış ise 6 aydan uzun geçerli kalmaz.
--   talepler.son_teyit_at : arayışın en son teyit edildiği gün (001'de var).
--   mulkler.son_teyit_at  : yerin bilgisinin en son teyit edildiği gün (bu dosya). Kayıt açılınca, düzenlenince, durumu
--                           değişince ya da danışman "hâlâ satışta" deyince bugüne çekilir. Toplu aktarım notun tarihini
--                           yazar; notun tarihi yoksa boş bırakır. Boş = bilginin tarihi bilinmiyor: yer, danışman
--                           teyit edene kadar eşleşmeye girmez.
-- Süreler "Puanlama ve sınırlar" ekranından değişir: talep_gecerlilik_ay (6) ve mulk_gecerlilik_ay (9) dolunca kayıt
-- eşleşmeden düşer; talep_teyit_ay (3) ve mulk_teyit_ay (6) dolunca açılış ekranında "hâlâ geçerli mi?" diye sorulur.

alter table mulkler add column son_teyit_at timestamptz default now();
-- Talepte de boş olabilir: toplu aktarımda tarihi yazılmamış talep, teyit edilene kadar eşleşmez.
alter table talepler alter column son_teyit_at drop not null;
-- Var olan kayıtlarda eldeki en doğru tarih kaydın açıldığı gündür (toplu aktarım buraya notun tarihini yazmıştı).
-- Sonradan düzenlenmiş bir kayıt bu yüzden eski görünebilir; danışman "hâlâ satışta" deyince düzelir.
update mulkler set son_teyit_at = olusturma_at;

-- Açılış ekranındaki "hâlâ satışta mı?" listesi ve gece hesabı için
create index mulkler_teyit on mulkler (sahip_id, son_teyit_at) where silindi_at is null and durum in ('aktif', 'opsiyonlu');

-- ---------- Yardım metinleri ----------
-- "Puan" ve "bugün" açıklamaları güncellik kuralını da anlatır. Yönetici metni elle değiştirmediyse eski başlangıç
-- metni silinir; kurulum betiği (scripts/migrate.js) yenisini yazar.
delete from yardim_metinleri where anahtar in ('puan', 'bugun') and guncelleyen is null;
