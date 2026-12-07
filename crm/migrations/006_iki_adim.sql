-- Satal CRM — şifreyle girişte iki adımlı doğrulama (Authenticator, 07.12.2026).
-- Karar (Sadık): e-posta + şifreyle giren herkes Authenticator kodu da yazar; Google ile girenlerden istenmez
-- (onları Google hesabının kendi iki adımı korur).
-- Gizli anahtar ayrı tabloda durur: kullanicilar tablosunu yöneticiler okuyabildiği için oraya konmadı.
-- Yalnızca uygulamanın iç (sistem) işlemleri okur ve yazar.
create table iki_adim (
  kullanici_id uuid primary key references kullanicilar on delete cascade,
  gizli text not null,                 -- base32 anahtar
  son_adim bigint not null default 0,  -- en son kabul edilen 30 saniyelik adım (aynı kod ikinci kez kullanılamaz)
  olusturma_at timestamptz not null default now()
);
alter table iki_adim enable row level security;
create policy sistem on iki_adim for all using (s_rol() = 'sistem') with check (s_rol() = 'sistem');
