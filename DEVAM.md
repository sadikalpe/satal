# Kaldığımız yer (08.12.2026)

**Şu an:** Yeni Satal sunucuya kuruldu ve çalışıyor: https://satal.stagayrimenkul.com (kendi Radore sunucumuz,
HestiaCP; Docker'sız kurulum, adımlar `crm/KURULUM.md` ve `crm/deploy/yerel/`). Alan adının DNS'i Wix'te.
Google ile giriş çalışıyor (Google uygulaması şimdilik "Testing", yalnız Sadık girebiliyor). Sadık'ın rehberi
yüklendi (4.328 kişi, 315 mülk, 7 talep, 354 geçmiş ilgi, 38 hatırlatma; yüklemeden önce veritabanı yedeği alındı).
Giriş: Google önerilir; e-posta + şifre yedek olarak kalır, şifreyle girene Authenticator zorunlu (PR 8).
Bir süre yalnız Sadık deneyecek; diğerleri sonra davet edilir.
Sıradaki adımlar: (1) PR 8 (dal `claude/project-thread-0jvv3u`) birleşince sunucudaki kod ana kopyaya çevrilir,
(2) başkaları katılmadan önce Satal'a gizlilik sayfası eklenip Google uygulaması yayınlanır, (3) ayar dosyasındaki
gönderen adresi satırı kabukla okunabilir hale getirilir, (4) ikinci danışmanın rehberi o danışman katılınca yüklenir,
(5) Sadık'ın denemesinden çıkan istekler.

**Yeni görünüm (08.12.2026, dal `claude/yeni-gorunum`, sunucuda yayında):** Sadık "şekil yönünden sınıfta kaldı,
iyinin daha iyisi vardır" dedi. Arayüz baştan giydirildi: Plus Jakarta Sans yazı tipi (`crm/src/statik/yazi/`, OFL),
çizgi simgeler, Bugün ekranında karşılama alanı (selam, sayılar, altın "kim alır?" düğmesi), baş harfli renkli
avatarlar, yeni kart / liste / form / puan görünümü, telefonda taşma düzeltmeleri. Yalnızca görünüş değişti; 75 test
geçiyor. Sadık beğendi ("güzel olmuş, uygula"); sunucudaki kod artık bu dalda (`/opt/satal`,
`git checkout claude/yeni-gorunum`, hizmet yeniden başlatıldı). Bu dal PR 8 dalının üstündedir; ikisi birlikte birleşir. Yerelde deneme: `crm/README.md` (Windows'ta `node src/sunucu.js` ana modül denetimi
yüzünden çalışmaz; `import()` ile başlatılmalı — düzeltilecek küçük bir iş).

## Yeni Satal yazıldı (23–24.11.2026) — `crm/` klasörü
Sadık "yaz, dene, denet" dedi; ilk sürüm tam kapsamlı yazıldı, yerelde çalıştırılıp denendi. **Sunucuya kurulmadı**
(Halis Bey'in sunucu bilgisi bekleniyor; sunucuya ve alan adına dokunulmadı).
- Var olanlar: giriş (davet, e-posta + şifre, Google, yönetici onayı, 1 ay oturum), kişiler ve rehber yükleme
  (vcf/csv), mülkler, talepler, iki yönlü eşleştirme ve puan, "bugün kimi aramalıyım", "kim alır", WhatsApp mesajı
  (şablon + isteğe bağlı Claude), günlük mesaj sınırı, belgeler, yönetim (ekip, bölümler, ekip eşleşmeleri, çift
  kayıt, kur, komşuluk, ayarlar, işlem kaydı, silinenler, dışa aktarma, devir), telefona "ana ekrana ekle".
- Denetim: `npm test` → 61 test (gizlilik hem ekranlarda hem veritabanı düzeyinde sınanıyor). Tarayıcıda telefon ve
  bilgisayar görünümüyle gezildi.
- Kurulumda gerekecekler (Sadık'tan / Halis Bey'den): sunucu SSH erişimi, DNS `crm` kaydı, Google OAuth istemcisi,
  SMTP bilgileri, isteğe bağlı Anthropic API anahtarı. Adımlar: `crm/KURULUM.md`.
- Bilinen eksikler / varsayımlar: mahalle komşuluğu her ilçede yok (Yönetim → Komşuluk'tan elle eklenir);
  TL bütçe kuralı kiralıkta da uygulanıyor; yönetici başkasının kaydını görür ama değiştiremez; TKGM ve Kent
  Rehberi yalnızca bağlantı olarak var (veri çekilmiyor); ada/parsel teknik analizi ve ekspertiz sonraki modüller.
- Depo herkese açık: koda şifre, anahtar, gerçek kişi verisi yazılmadı. Kapalı depoya geçiş hâlâ öneri.

## Satal'a hafıza eklemeleri (25.11.2026) — PR 6, dal `claude/project-thread-zypzh0`
Sadık'ın isteği: "Bizim işimiz database'i eşleştirmek. Referansları hatırlamak." Ofiste 20'den fazla danışman var,
yüzlerce yer geliyor; kendisi sıfırdan ayrı bir uygulama istemiyor. **Karar: ayrı uygulama yok.** Kayıtların yeri
Satal; Satal canlıya çıkana kadar her şey aktarım kitabında (Excel) tutulur, yeni notlar oraya işlenir.
Satal'a eklenenler (şema: `crm/migrations/002_hafiza.sql`):
- **Kim tanıştırdı:** kişide tanıştıran kişi (rehberden seçilir) + not. Tanıştıranın kartında tanıştırdığı herkes ve
  getirdiği bütün yerler bir arada görünür ("Ondan gelenler").
- **Kimden geldi:** mülkte yeri getiren kişi + not. Sahibi belli olmayan yer "ofis mülkü" olarak girer.
- **Üçüncü kişi tipi "olursa alır"** (aramıyor, iyi yer çıkarsa alır). Al-satçı ve yatırımcı gibi, çalıştığı bölge ve
  türe uyan yer gelince "Talebi yok ama alabilir" listesine girer.
- **Her şeyde arama** (üstteki kutu, `/ara`): kişi, mülk, talep, görüşme notu ve hatırlatmalarda aynı anda arar
  (ad, yer, ada / parsel, telefon, notta geçen söz). Danışman yalnızca kendi kayıtlarında arar; yönetici "Bütün ekip"
  seçebilir; mülk notunu yalnızca sahibi arar.
- **Geçmiş ilgiler:** görüşmenin tarihi boş (bilinmiyor) ya da yalnızca yıl olabilir; satılık / kiralık ayrımı var.
  "Talebi yok ama alabilir"de geçmiş ilgi yalnızca aynı tür ve aynı işlem için sayılır (kiralık daire soran, satılık
  depo için aday gösterilmez). 01.12.2026'dan beri ayrıca yalnızca son 6 ay içindeyse sayılır (aşağıda "Güncel bilgi
  kuralı").
- Gizlilik: iki bağlantı için ayrıca veritabanı kuralı yazılmadı (nedeni 002_hafiza.sql'de). Uygulama, bağlanan kişinin
  danışmanın kendi rehberinde olduğuna bakar; gösterimde okuma kuralı korur (başka danışmanın ya da silinmiş kişinin
  adı hiçbir ekrana gelmez). Bunların sınamaları `test/butun.test.js`'te.
- Bilinenler: kalıcı silmede (KVKK) kişinin adı başka kayıtların serbest notlarında geçiyorsa oradan kendiliğinden
  silinmez; sistem sahibi arama kutusuyla bulup notu düzeltir. Arama düz metin taraması yapar; kayıt çok büyürse
  dizin (pg_trgm) eklenir.

## Kontrol listesi (25.11.2026) — PR 7, dal `claude/project-thread-zypzh0`
Sadık'ın isteği (bir yeri getirenin kim olduğunu hatırlayamayınca): "Unutuyorum gidiyor. Bunları bana unutturmaman
lazım. Bunları check edebilmem lazım." Sorunun kökü: nota yalnızca ad yazılıyor, kişi rehberden seçilmiyor; yıllar sonra
o adın kim olduğu bilinmiyor. Çözüm: adı yazdığı gün sormak ve açık kalan her soruyu tek ekranda toplamak.
Satal'a eklenenler (şema: `crm/migrations/003_kontrol.sql`, ekran: `/kontrol`):
- **Bu kim?** Getireni ya da tanıştıranı yalnızca adla yazılmış, rehberdeki bir kişiye bağlanmamış her kayıt açık
  sorudur. Kayıt kaydedilir kaydedilmez kartında sorulur; yanıtlanana kadar kontrol listesinde ve "Bugün" ekranındaki
  sayaçta durur. Aynı ada ait kayıtlar tek öbekte toplanır ("Feride Hanım", "Feride Hanım üzerinden", "Feride'nin
  arkadaşı"), rehberden adı benzeyenler telefonuyla önerilir, tek dokunuşla hepsi bağlanır. Öbekleme ve öneri kuralı:
  `crm/src/alan/kontrol.js`.
- Üç yanıt: rehberdeki kişiye bağla · "Rehberimde yok" (adıyla kalır, bir daha sorulmaz) · "Hatırlamıyorum" (kayıtta
  "kim olduğu bilinmiyor" diye görünür, listenin altında "hatırlanmayanlar"da bekler; hatırlanınca oradan bağlanır).
- **Teyit bekleyen:** kayıttaki bir varsayım ya da eksik (kontrol notu). Aktarım kitabındaki "Kontrol" sütunu buraya
  gelir. "Kontrol ettim" notu kaldırır; geçmiş görüşmede "Yanlış" denirse görüşmenin yeri boşaltılır, notu kalır.
- Herkes yalnızca kendi kayıtlarının sorularını görür ve yanıtlar (yönetici de). Rehber devrinde ayrılanın yanıtlamadığı
  "bu kim?" soruları devralana soru olarak geçmez, "hatırlanmayanlar"a düşer.
- Aktarım: kitaptaki "Tanıştıran durumu" (Kişiler) ve "Getiren durumu" (Mülkler) sütunları okunur ("Rehberde yok" /
  "Bilinmiyor"). Kontrol notu yalnızca yeni açılan kayda yazılır; Satal'da yanıtlanan soru yeniden yüklemede geri gelmez.
- Bilerek yapılmayanlar: getiren hiç yazılmamışsa sorulmaz (her yerin getireni olmaz); kontrol notu Satal'da elle
  eklenmez (ihtiyaç doğarsa eklenir).
- Denetim: `npm test` → 67 test. Gerçek kitapla yerel deneme veritabanında denendi (sonra silindi), liste tarayıcıda
  baştan sona kullanıldı. `npm run ornek-veri` ile gelen uydurma kayıtlarda da listede örnek sorular var.
- Satal açılana kadar aynı iş aktarım kitabında yürür: "Kontrol listesi" sayfası (aşağıda).

## Adlara yazılan bilgiler ve güncel rehber (26.11.2026) — PR 7'ye eklendi
Sadık: "Bazı kişileri kaydederken isime bilgiler yazıyorum, onları da değerlendir." ve "Sabit numaralara ihtiyacım
yok; çalışma temamız GSM numaraları ve bu numaralara WhatsApp'tan mesaj atmak üzerine kurulu."
- Sadık'ın ad düzeni (kendisi doğruladı): "Ad + yer / iş / ilgi + referans kişi". Ad her zaman kişi adıyla başlamıyor
  (firma, cihaz ya da tarifle başlayabiliyor), bazılarında hiç kişi adı yok.
- Kitapta yapılan (betikler proje dosyalarında: ayıklayıcı `ad_bilgi.py`, `rehber2.py`, elle verilen kararlar
  `rehber2_veri.py`): adlardan meslek, şirket, şehir, hitap, tip, "kim tanıştırdı" bağlantısı, geçmiş ilgi etiketi ve
  mülk satırı çıkarıldı; adın kendisi değiştirilmedi. Emin olunmayan hiçbir şey kesin gibi yazılmadı: birden çok adayı
  olan adlar kontrol listesinde "bu kim?" olarak bekliyor, varsayımlar "Kontrol" sütununda. İçinde sağlık, dava gibi
  özel bir sözcük geçen adlara dokunulmadı. Eski dosyadan kalan hitap sütunu (kısalmış adlardan çıkmıştı) tam adlara
  göre yeniden kuruldu.
- Yalnızca cep numarası tutulur (kalıcı kural, aşağıda). Sabit numaralar çıkarıldı; cep numarası olmayan 137 kişi
  "Aktar: Hayır" oldu (Sadık isterse geri alınır). Dökümdeki toplu yüklenmiş firma dizini (3.640 kart) rehber
  sayılmadı. Dökümden yalnızca ad, telefon, e-posta, kurum ve not okundu; doğum günü, fotoğraf ve adres okunmadı.
- Satal'a eklenenler:
  - **Seslenilecek ad aktarımda okunuyor:** kayıt adı kişinin kendi adıyla başlamıyorsa mesajda kullanılacak ad
    kitaptaki "Seslenilecek ad" sütunundan gelir (kişi kartındaki aynı adlı alana yazılır). Sütun boşsa adın ilk
    sözcüğü kullanılır; tamamı büyük ya da küçük harfle yazılmış ad düzeltilir ("AHMET" → "Ahmet").
  - **Adsız hitap** (şema: `crm/migrations/004_adsiz_hitap.sql`): kayıtta kişi adı hiç yoksa hitap "Adını yazma" olur
    ve mesaj yalnızca "Merhaba," diye başlar (önceden adın ilk sözcüğüyle başlıyordu). Kitapta "Seslenilecek ad"
    sütununda "(yok)" yazan 643 kişi (604'ü aktarılacak) böyle girer; kişi kartından değiştirilebilir. Claude'a
    yazdırılan mesajda da geçerli.
  - **Bir talepte birden çok mahalle:** tek ilçe yazılıysa mahalle sütununa "A; B; C" yazılabilir, her biri ayrı bölge olur.
- "Seslenilecek ad" kitapta nasıl doldu: adı bilgiyle başlayan kayıtta ayıklayıcı içindeki kişi adını bulur; "Dr., Av.,
  Prof." ile başlayan adda sonraki adı alır; adın ardından "Teyze, Amca, Dayı, Yenge, Enişte, Hala, Usta, Hoca"
  geliyorsa onu da yazar ("Feride Teyze"; Bey / Hanım / Abi / Abla yazılıysa o geçerlidir). Adı ayıklayıcının
  tanımadığı bir sözcükle başlayan 560 kayıt tek tek okundu: 175'inde kişinin adı yazıldı, 311'i adsız selama alındı,
  ilk sözcüğü az rastlanan bir ad ya da lakap olabilecek 74'ü olduğu gibi bırakıldı (mesaj o sözcükle başlar; yanlışsa
  kişi kartından düzeltilir). Deneme yüklemesinde 4.313 kişinin selamı tek tek üretildi; yazımı bozuk selam kalmadı.
- Denetim: `npm test` → 67 test. Güncel kitap yerel deneme veritabanına yüklendi (sonra silindi), sayılar aşağıda.

## Güncel bilgi kuralı (26.11–01.12.2026) — PR 7'ye eklendi
Sadık (2022 tarihli bir not uygun yer diye gösterilince): "Eşleşme yaptığın zaman elindeki verinin en fazla 9 aylık
olması lazım. Bilgi olarak gösterebilirsin ama eşleşme olarak bunu kabul etmem." Daha önce: "Bir ev talebi 6 aydan
fazla olmaz."
- **Kural:** eşleşmede yalnızca güncel bilgi kullanılır. Yerin bilgisi 9 ayı, talebin teyidi 6 ayı geçince kayıt
  eşleşmeden düşer. Silinmez; "eski bilgi" olarak ayrı, puansız, bilgi tarihiyle ve "o günkü fiyat" diye gösterilir.
  Danışman teyit edince eşleşmeye geri girer. Süreler Yönetim → Puanlama ve sınırlar ekranından değişir (başlangıç:
  talep 3 ayda sorulur, 6 ayda düşer; yer 6 ayda sorulur, 9 ayda düşer).
- Satal'a eklenenler (şema: `crm/migrations/005_guncel_bilgi.sql`, kural: `crm/src/alan/eslestirme.js`):
  - **Yerin bilgi tarihi** (talepteki "son teyit" gibi): kayıt açılınca, düzenlenince, durumu satışa çevrilince ya da
    "hâlâ satışta" denince bugüne çekilir. Bilgi tarihi bilinmeyen kayıt güncel sayılmaz.
  - **Açılış ekranında iki soru listesi:** "Bu kişiler hâlâ arıyor mu?" ve "Bu yerler hâlâ satışta mı?" (süresi
    yaklaşanlar ve geçenler; geçenler "eşleşmeye girmiyor" etiketiyle). "Evet" kaydı günceller ve eşleşmeleri yeniden
    hesaplar; "hayır" talebi kapatır, yeri pasife alır. Aynı soru kaydın kartında da çıkar.
  - **Eski bilgi listeleri:** talebin kartında "Eski bilgiler" (bölgeye ve türe uyan, bilgisi eski ya da pasif yerler),
    yerin kartında "Eski arayışlar" (süresi geçmiş talepler) ve "Bu ilçeyi eskiden soranlar" (geçmiş ilgiler). Hiçbiri
    eşleşme sayılmaz, puanı yoktur, toplu mesaj listesine girmez.
  - **Geçmiş ilgi de kurala uyar:** "Talebi yok ama alabilir" listesinde ilgi yalnızca son 6 ay içindeyse neden
    sayılır; daha eskisi ve tarihi bilinmeyeni "Bu ilçeyi eskiden soranlar"da durur.
  - Süresi dolan kayıt gece hesabı beklenmeden, ekran açıldığı anda eşleşme listelerinden düşer.
  - **Aktarım:** talebin "Tarih"i ve yerin "Not tarihi" bilgi tarihi olur. Süresi geçmiş ya da tarihi yazılmamış talep
    ve satıştaki yer girer ama teyit edilene kadar eşleşmez; raporda kaç kayıt olduğu yazar.
- Aktarım kitabında: "Satışta" yalnızca bilgisi en fazla 9 aylık olan yerdir (kitaptaki sınır 26.02.2026); daha eskisi
  ve tarihi belli olmayan "Arşiv"dir. Sohbetteki önerilerde de aynı ayrım yapılır: güncel yerler "uygun yerler",
  eskiler "eski notlardaki yerler" diye ayrı ve tarihiyle söylenir.
- Bu işte düzeltilen iki eski hata: (1) "N eşleşme bulundu" bildirimi ve aktarım raporu başka danışmanların
  kayıtlarıyla çıkan eşleşmeleri de sayıyordu; artık yalnızca danışmanın kendi kayıtları sayılıyor (danışman,
  göremediği kayıtların varlığını sayıdan öğrenmesin). (2) Aktarım, kitapta "İl" sütunu yoksa "İlçe" sütununu il
  diye okuyor, bu yüzden satırı almıyordu.
- Bilinenler: liste sayfalarındaki "N alıcı / N mülk" sayıları ve yöneticinin ekip sayıları gece hesabıyla güncellenir
  (süresi o gün dolan kayıt için en çok bir gün gecikir; kartın içindeki listeler anında doğrudur). Kural gelmeden
  önce açılmış yerlerde bilgi tarihi olarak kaydın açıldığı gün alındı.
- Denetim: `npm test` → 74 test. 01.12.2026'da iki gerçek kitapla yerel deneme veritabanında denendi (sonra silindi);
  ekranlar uydurma örnek kayıtlarla tarayıcıda gezildi (`npm run ornek-veri` artık bilgisi eski bir yer, sorulacak bir
  yer ve eski bir ilgi de içeriyor).

## İkinci bir danışmanın rehberi (01.12.2026)
Sadık, ofisteki bir danışmanın telefon rehberini verdi (üç döküm; aynı rehberin farklı zamanları, teke indirildi):
adlara yazılmış açıklamalar da işlenerek o danışmanın ayrı veri tabanı hazırlansın.
- Ayrı kitap, ayrı klasör: proje dosyalarında `satal-aktarim/` altında danışmanın adını taşıyan klasör (kitap, onu
  üreten betikler ve döküm). Sadık'ın kitabına karıştırılmadı; Satal'a o danışmanın kendi e-postasıyla yüklenecek
  (danışmanlar birbirini görmez). Gerçek kişi verisi olduğu için depoda DEĞİL.
- 4.602 kişi (yalnızca cep numarası; adlar değiştirilmedi). Adlardaki açıklamalardan 207 talep, 810 geçmiş ilgi ve
  425 mülk satırı çıktı. Kural (Sadık, 01.12.2026): adda "… istiyor / arıyor / için aradı" yazıyor, ilçe ve tür
  belliyse talep olur (tarihsiz; teyit edilene kadar eşleşmez); ilan için arayanlar ve ilçesi ya da türü yazmayanlar
  geçmiş ilgide kalır. Danışman kiralık çalışmıyor: kiralık arayanlar (48) alınmadı. Sadık'ın "adlarda yer bilgisi
  var, hepsine bak" uyarısıyla kaydı açılmamış adlar tek tek okundu; 91 kişinin satırları elle verildi. Mülklerin hepsi
  "Arşiv" (tarihi yok), 267'si yüklenecek; ilçesi yazmayanlar yüklenmez. Sahibi mi arayanı mı olduğu yazmayan 148 kayıtta
  tahmin yapılmadı; ayrı sayfada bekliyor.
- Sadık'ın kararları (01.12.2026, üç soru yanıtlandı): iki rehberde de olan kişiler iki rehberde de kalır (436 kişi;
  listesi yalnızca Sadık için ayrı bir dosyada, danışmanın kitabına ve Sheets'ine yazılmadı). Danışmanın ailesi ve
  yakınları da aktarılır. En çok aranan ilan şirketin eski bir projesiymiş; Sadık'ın değerlendirmesiyle o ilan için
  arayan 205 kişi "olursa alır" tipiyle, bir alım gücü ve çalışma bölgesiyle işaretlendi (ayrıntı kitabın Okuyun
  sayfasında). Böylece o bölgede uygun fiyatlı bir yer girildiğinde "talebi yok ama alabilir" listesinde çıkarlar.
- Potansiyeller danışmana soruluyor: adlardan çıkan arayanlar (812), yeri olanlar (425), o ilan için arayanlar
  (205), yatırımcılar (60) ve rolü belli olmayanlar (148) bir Google Sheets dosyasına dizildi; danışman "hâlâ arıyor
  mu, satışta mı, bütçe ne" sütunlarını dolduracak, eksikleri ekleyecek. Dosya Sadık'ın Drive'ında (adı danışmanın
  adıyla başlar, "… potansiyel kişiler (Satal)"); Claude kimseyle paylaşmadı, paylaşmayı Sadık yapar. İçinde yalnızca
  o danışmanın kendi rehberi var. Yanıtlar "Kişi No" ile geri okunur ve kitaba işlenir ("hâlâ arıyor" → talep,
  "satışta" → güncel mülk); danışman böyle demeden hiçbiri eşleşmeye girmez (güncel bilgi kuralı). Dosya yeniden
  yüklenip üzerine yazılmaz (yanıtlar silinir).
- Yerel deneme yüklemesi sorunsuz (01.12.2026, sonra silindi). Gerçek yükleme için danışmanın Satal'a gireceği
  e-posta gerekiyor (kurulumda sorulacak).

## Günlük notlar (26.11.2026'dan beri)
Sadık talepleri ve notları sohbete yazıyor ya da dikte ediyor ("… şu taraflardan şu kadarlık yer arıyor"). Her notta:
kişi rehberde bulunur (iki aday varsa sorulur), talep `hafiza_veri.py` → `GUNCEL_TALEP`'e eklenir, kitap yeniden
üretilir ve kısa bir yanıt verilir: kim kaydedildi, eldeki uygun yerler, eski notlardaki yerler (o günün tarihi ve
fiyatıyla), sorulabilecek kişiler. Notta rehberde bulunamayan bir ad geçerse aynı gün sorulur.

## Eldeki verilerin aktarımı (24–26.11.2026)
- Kaynaklar: Sadık'ın telefon rehberi (ilk dosya 4.172 satır; 26.11.2026'da Google "Kişiler" dökümüyle güncellendi),
  Google Keep notları, WhatsApp (24 sohbet + ofis grubu). Hepsi tek bir "aktarım çalışma kitabı"nda; gerçek kişi verisi
  içerdiği için depoda DEĞİL, proje dosyalarında: `satal-aktarim/satal-aktarim.xlsx` (asıl kopya). Betikler de orada
  (`temizle.py`, `wa_ekle.py`, `hafiza.py`, `hafiza_veri.py`, `rehber2.py`, `rehber2_veri.py`, `ad_bilgi.py`); ilk
  düzenin yedeği ve döküm `kaynak/` klasöründe. Kişilerin hepsi Sadık'ın adına girecek.
- Kitabın sayfaları (01.12.2026 durumu): Okuyun (açıklama, sorular ve yanıtlar), Kontrol listesi (açık sorular tek
  sayfada: 44 "bu kim?", 9 hatırlanmayan, 74 teyit; Sadık yanıtını sohbette söyler ya da "Yanıtınız" sütununa yazar),
  Kişiler (4.457, 4.313'ü aktarılacak; tipi, çalıştığı bölge ve tür, kim tanıştırdı, tanıştıran durumu, meslek, şirket,
  şehir, seslenilecek ad, hitap; "Kontrol" yanıt bekleyenler, "Açıklama" yalnızca bilgi), Geçmiş ilgiler (358), Talepler
  (7), Aranacaklar (37), Mülkler (323: 77 satışta, 236 arşiv, 10 satıldı; kimden geldi, getiren durumu, not tarihi),
  Ofis grubu (266), Keep notları, WhatsApp, Alınmayanlar, Listeler.
- Kurallar (Sadık): bir talep 6 aydan uzun geçerli olmaz (sınır 24.05.2026); bir yerin bilgisi en fazla 9 aylık
  olur (sınır 26.02.2026). Eski arayışlar talep değil "geçmiş ilgi", eski ve tarihi belli olmayan yerler "Arşiv" olur
  (Satal'da pasif: eşleştirmeye girmez; aramada, getirenin kartında ve uyduğu talebin "eski bilgiler" listesinde görünür).
- Varsayımlar: alım gücü sütunu boş (notlarda güncel rakam yok, tahmin yazılmadı; Satal'da bu kişiler "parası
  bilinmiyor" diye görünür). Arşivdeki yerlerin fiyatı yazılmadı. Şifre, banka, kimlik numarası gibi kişisel bilgiler
  ve komisyon konuşmaları kitaba hiç alınmadı.
- Ofis grubu sayfası Satal'a YÜKLENMEZ: oradaki yerler ve arayışlar danışmanların kendi müşterileri, çoğunun telefonu
  yok. Sadık'ın başvurusu için kitapta durur; Satal açılınca her danışman kendi kaydını kendi hesabına girer. Sadık'ın
  ve Recep Bey'in grupta paylaştığı önemli yerler Mülkler sayfasına da işlendi. Ofis içi özel sohbet aktarılmadı.
- Yükleme: `crm/scripts/aktar.js` (adımlar `crm/KURULUM.md` → "Eldeki verileri aktarma"). 01.12.2026'da güncel kitapla
  yerel deneme veritabanında denendi (sonra silindi): 4.313 kişi, 315 mülk (76 satışta, 229 arşiv, 10 satıldı),
  339 geçmiş ilgi, 37 hatırlatma, 7 talep, 7 eşleşme; 200 "kim tanıştırdı" bağlantısı; kontrol listesine 44 "bu kim?"
  sorusu ve 67 teyit notu; 171 satır bilerek alınmadı (144'ü kişi: cep numarası olmayanlar). Bir bilgisi eksik giren
  satır ve bilgisi eski olduğu için eşleşmeden düşen kayıt çıkmadı. Satıştaki 76 yerin 6'sının bilgisi 6–9 aylık:
  açılışta "hâlâ satışta mı?" diye sorulacak; 339 geçmiş ilginin 4'ü son 6 ay içinde, kalanı yalnızca bilgi. İkinci
  yüklemede hiçbir şey çift yazılmadı. (25.11.2026 denemesinde listeden yanıtlanan soruların sonraki yüklemede geri
  açılmadığı da görülmüştü.)
- Sorular: Okuyun sayfasında 16 soru vardı (notlarda yalnızca adıyla geçen kişiler kim, bazı yerler hangi ilçede).
  Altısını Sadık 25.11.2026'da yanıtladı (1, 2, 3, 4, 9, 12); kitaba işlendi: iki kişi rehberdeki kayıtlarına bağlandı,
  bir mahallenin ilçesi ve ofis grubundaki bir takma adın kime ait olduğu netleşti, iki adı hatırlamadı (bunlar
  "Bilinmiyor" diye işaretlendi, yalnızca adlarıyla duruyor). Yanıtlar Okuyun sayfasında "Yanıtladıklarınız"
  başlığında, betikte `hafiza_veri.py` → `YANITLAR`. Yanıt gelince: `hafiza_veri.py` düzeltilir, `hafiza.py` yeniden
  çalıştırılır (girdi `kaynak/` klasöründeki ilk düzen), eski ve yeni kitap hücre hücre karşılaştırılır, yükleme
  yeniden denenir.
- Bekleyen: Okuyun sayfasındaki 14 soru (5, 6, 7, 8, 10, 11, 13, 14, 15, 16 ve adlardan çıkan 19–22); Sadık'a sohbette
  üçer üçer sorulur (en çok kaydı kapatacak ve en yeni olanlar önce). 25.11.2026'da iki "bu kim?" sorusu (6 ve 20),
  26.11.2026'da üçü (17, 18, 19) soruldu. 17 ve 18 aynı gün yanıtlandı ve kitaba işlendi; 19 için Sadık örnek istedi
  (verildi). 6, 19 ve 20'nin yanıtı bekleniyor. Yanıtlanmış ya da "hatırlamıyorum" denmiş soru yeniden sorulmaz.
- Güncel rehber geldi (26.11.2026): Sadık Google "Kişiler" dökümünü yükledi. Eski dosyada orta sözcükleri düşmüş 1.215 ad
  düzeltildi, 410 yeni kişi ve 41 eksik cep numarası eklendi. WhatsApp'ta yazışılan ama numarası eski dosyada olmayan
  11 kişinin hepsi bulundu; sohbet özetleri kişi notlarına da yazıldı. Rehber yeniden gelirse: dosya `kaynak/`
  klasörüne konur, `rehber2_veri.py`'deki `DOKUM` adı güncellenir, `hafiza.py` yeniden çalıştırılır (Kişi No'lar
  değişmez; yeni kişiler sona eklenir).

## Kalıcı kurallar (kullanıcı söyledi)
- Güncel bilgi (26.11.2026): eşleşmede kullanılan bilgi en fazla 9 aylık olur; bir arayış 6 aydan uzun geçerli
  sayılmaz. Daha eskisi yalnızca "bilgi" olarak, ayrı ve tarihiyle gösterilir; eşleşme diye sunulmaz. Satal'da,
  aktarım kitabında ve sohbetteki önerilerde aynı kural geçerlidir.
- Yalnızca cep numarası (26.11.2026): Sadık'ın sabit numaralara ihtiyacı yok; çalışma cep numaraları ve bu numaralara
  WhatsApp'tan mesaj atmak üzerine kurulu. Aktarımda sabit numara tutulmaz, cep numarası olmayan kişi aktarılmaz.
- Unutturma (25.11.2026): Sadık'ın notunda getiren ya da tanıştıran olarak geçen bir ad rehberde bulunamıyorsa o gün
  kendisine sorulur ve yanıtı kayda işlenir. Tahmin edilen bilgi sessizce kesin gibi yazılmaz; "Kontrol" olarak
  işaretlenir ki Sadık sonradan tek tek bakabilsin.
- Halis Bey'e (Pixelibol) ya da başka bir tedarikçiye yazılan hiçbir mesajda ücret SORULMAZ.
- Taslak onaylanmadan kuruluma başlanmaz. Şu an taslak aşamasındayız: kullanıcının aklına gelenler toparlanır,
  tekrar tekrar iş yapılmaz.
- Modül ayrımına (hangi parça hangi modülde) EN SONDA karar verilecek.
- Revy, Tapusor, Endeksa gibi uygulamalardan veri ALINMAZ; yalnızca ne yaptıklarını anlamak için incelendi.
  Açık kaynaklardan (TKGM, belediye e-İmar, AFAD, MTA, TÜİK, TCMB vb.) toplanan veriler kullanılabilir;
  kaynak ve tarih gösterilir, lisans kontrol edilir, "resmi belge yerine geçmez" notu düşülür.

## Halis Bey (Pixelibol) ile durum
- Halis: sunucu Türkiye'de olur, DNS'te `crm` kaydını açar; teknolojiyi sordu.
- 23.11.2026'da yanıt gönderildi (Node.js 22 + PostgreSQL 16/PostGIS + Nginx + Docker; Ubuntu 24.04 VDS,
  2 vCPU / 4 GB / 60–80 GB, SSH anahtarı, dışarı HTTPS, günlük yedek, SMTP). İmza: "Mehdi — Sadık Bey adına".
- Beklenen: Halis'in cevabı, VDS ve SSH erişim bilgileri. Sonra DNS'te `crm` → sunucu IP.

## Proje taslağı (canlı belge, her şey orada)
https://claude.ai/artifact/RbtgmPsBQWGgwBA5RWFG3g — "Satal — Proje Taslağı"

### Taslaktaki bölümler ve netleşenler
- Amaç: rehberdeki kişileri unutturmamak; talep ↔ mülk iki yönlü eşleşme, puan 0–100, 80+ = A.
- Barındırma: Halis'in sunucusu (Türkiye), `crm.stagayrimenkul.com.tr`, web + telefona "ana ekrana ekle".
  Teknik işler Claude'da.
- Modüler yapı (çizimli): ortak çekirdek + modüller (CRM ilk sürüm; sonra Ekspertiz, Arazi analizi, Piyasa verileri).
  Kullanıcı ileride ekspertiz programı ve arazi analizleri de istiyor. Modül ayrımı en sonda kesinleşecek.
- Gizlilik: danışman yalnızca kendi verisini görür, yönetici hepsini; ilk girişte gizlilik beyanı onayı.
- Giriş (karar 23.11.2026): Google ile giriş ya da e-posta + şifre (Apple YOK). Danışman kendisi üye olur,
  e-postasına giden linkten şifresini belirler, "Şifremi unuttum" var; şifreyi yönetici vermez. Yönetici onayı
  şart. Oturum aynı cihazda 1 ay açık. Authenticator ŞİMDİLİK YOK. Danışman profilinde fotoğraf.
- Kişiler: aynı kişi hem alıcı hem satıcı olabilir; hitap (Ahmet / Bey / Hanım / abi / abla, sen-siz); belge yükleme
  (tapu, imar); aynı numara birden çok danışmanda ise yöneticiye "çift kayıt" uyarısı.
- Kategori ağacı: Konut (daire 3+1/2+1, kat konumu, bahçeli…; villa müstakil/ikiz/sıra…), Ticari (cadde dükkan,
  depo tavan yüksekliği…), **Arazi** (arsa, tarla, zeytinlik, bağ/bahçe, hazine arazisi). Alanlar isteğe bağlı.
- Talepler ve mülkler: aralıklar, "olmazsa olmaz / tercih". TL kuralı: alıcı bütçesi girildiği günün TCMB kuruyla
  dolara sabitlenir; mülk TL fiyatı güncel kurla çevrilir.
- Eşleştirme (karar 23.11.2026): fiyat (+%10 pay) ve ana kategori yalnızca eler; puan konum 45, özellikler 40,
  alt tür 15; geçmiş puan değil ayrı işaret. Belge: https://claude.ai/artifact/JfQVQ4Ae9eKUaGZyYiLKjh
  Güncellik (karar 26.11.2026): yerin bilgisi 9 ayı, talebin teyidi 6 ayı geçmişse eşleşme sayılmaz, "eski bilgi"dir.
  Yönetici için danışman bazlı ekip eşleşmeleri (fotoğraflı); danışmana ekip eşleşmesi hakkında hiçbir şey söylenmez.
- WhatsApp mesajları: hitap ve tona göre otomatik metin. Claude ile yazdırma (ücretli) yalnızca Sadık'ın
  hesabında açık; Sadık modülleri ve ücretli özellikleri kullanıcı bazında açıp kapatır.
- Ada/parsel teknik analizi: plan lejantları (açık kaynak; "özel imar uygulama alanı" gibi), plan ölçeği
  (1/1000 – 1/5000), plan notları, dere mutlak koruma, kıyı kenar çizgisi/koruma, baraj havzası, sit alanı ve
  derecesi. Aday kaynak: belediye KEOS / NetCAD e-İmar (örn. https://keos.cesme.bel.tr/keos/ — yurt dışından
  503 veriyor, Türkiye'deki sunucudan denenecek). Lejant kaynağının adı henüz bilinmiyor (araştırılacak).
- İncelenen uygulamalar: Revy, Endeksa, Tapusor, ParselTapu, Parsel, TKGM — özellik tablosu ve Satal için fikirler.
- Mevcut deneme sürümünden korunacaklar. Deneme sürümündeki kişiler yeni sisteme AKTARILMAYACAK (karar 23.11.2026).
- Kategori listesi (Emlakjet tabanlı + hazine arazisi) onaylandı. Kiralık olacak. CRM'den sonraki modül: ekspertiz.

## Toptan inceleme (23.11.2026)
Rapor: https://claude.ai/artifact/6AVFdBVrGf9RLztQjmcRUs — "Satal — Toptan İnceleme Raporu". 18 bulgu ve Sadık'ın
kararını bekleyen 10 madde var; onaylananlar taslağa işlenecek. En acil olanlar deneme sürümünde:
- Deneme sürümünde gizlilik kuralını delen iki nokta var; ayrıntısı raporda (bu depo herkese açık olduğu için
  buraya yazılmadı).
- Düzeltmek için yeni Supabase yönetim kodu gerekiyor (eskisi iptal). Sadık'ın onayı bekleniyor.
- Bu depo herkese açık (GitHub Pages ücretsiz hesapta bunu gerektiriyor). Yeni sürüm kapalı depoda yazılmalı;
  bu dosyaya kişisel ya da gizli bilgi yazma.

## Birden fazla bilgisayar (24.11.2026)
- Sadık ev ve işte farklı bilgisayarlarla çalışıyor; köprü GitHub. Oturum başında `.claude/hooks/oturum-basi.ps1`
  GitHub'dan son hali indirir; "kaydet" deyince bu dosya güncellenip GitHub'a gönderilir (kurallar CLAUDE.md'de).
- Yeni bilgisayar: `kurulum/README.md` (tek komut). İkinci laptop 24.11.2026'da kuruldu (proje `C:\Users\sadik\code\satal`,
  PostgreSQL 16 hizmet olarak çalışıyor, 48 test geçti). Sıfır bilgisayarda betik henüz baştan sona denenmedi.

## Bilgisayara bağlantı
- Kullanıcının bilgisayarı DESKTOP-K2A4AJV; Remote Control listesinde "satal", "STA Claude", "8629 9" klasörleri var
  ama hiçbiri bulut oturumuna açılmıyor (Claude uygulaması güncellemesi gerekebilir ya da özellik hesapta açık değil).
- Chrome/ekran izleme bu bulut oturumunda yok. Alternatif: bilgisayardaki Claude uygulamasında `C:\Satal` seçili
  yerel bir Claude Code oturumu açıp bu dosyadan devam etmek. Video gelirse ffmpeg ile kare çıkarılıp incelenebilir.

## Deneme sürümü (kapandı, 23.11.2026)
- Sadık'ın isteğiyle Supabase'deki `satal` projesi 23.11.2026'da silindi; içindeki kişiler, portföyler ve hesaplar
  kalıcı olarak gitti. Kişiler yeni sisteme zaten aktarılmayacaktı.
- https://sadikalpe.github.io/satal artık yalnızca "Yakında" notunu gösterir (Sadık'ın kararı). `web/` içindeki eski kod
  başvuru için duruyor, çalışmaz.
- https://stagayrimenkul.com.tr/crm (Wix) sayfası bu siteyi çerçeve içinde gösteriyor; kaldırılmadı, "Yakında" yazıyor.
