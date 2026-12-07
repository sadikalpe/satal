# Satal — sunucuya kurulum

Hedef: kendi sunucumuz (Ubuntu 24.04, HestiaCP paneli kurulu), Docker; adres `satal.stagayrimenkul.com.tr`.
Şifre ve anahtarlar yalnızca sunucudaki `.env` dosyasında durur; depoya yazılmaz.

Sunucuda HestiaCP 80/443'ü kullanır (WordPress siteleri ve posta da orada). Bu yüzden Satal kendi Nginx'ini
çalıştırmaz: uygulama ve veritabanı Docker'da, uygulama yalnızca `127.0.0.1:3100`'e açık; panel alan adını
`deploy/hestia/satal.stpl` şablonuyla oraya yönlendirir, SSL'i panel (Let's Encrypt) alır. Veritabanı dışarıya hiç açılmaz.

## Önce hazır olması gerekenler
1. Sunucuya anahtarla SSH erişimi; DNS'te `satal` → sunucu IP'si (A kaydı; alan adı Wix'te olduğu sürece Wix'in
   alan adı ayarlarından).
2. Google ile giriş için OAuth istemcisi (yönlendirme adresi: `https://satal.stagayrimenkul.com.tr/giris/google/donus`).
3. E-posta gönderimi için sunucudaki postada bir kutu (ör. `satal@sadikturanalp.com`): SMTP sunucu adı, 587, kutu şifresi.
4. İsteğe bağlı: Claude ile mesaj yazdırma için Anthropic API anahtarı.

## Bizim sunucuda kullanılan yol: Docker'sız (önerilen)
HestiaCP'nin güvenlik duvarı yeniden yüklendiğinde Docker'ın ağ kuralları silinebildiği için bizim sunucuda Satal
Docker'sız kurulur: PostgreSQL 16 ve Node.js 22 doğrudan sunucuda, Satal bir systemd hizmeti (`satal`), yalnızca
`127.0.0.1:3100`'de dinler. Hepsini `deploy/yerel/kur.sh` yapar (tekrar çalıştırmak güvenlidir):
```sh
curl -fsSL https://raw.githubusercontent.com/sadikalpe/satal/main/crm/deploy/yerel/kur.sh -o /tmp/kur.sh && sudo bash /tmp/kur.sh
sudo nano /etc/satal/satal.env        # SMTP_PASS, SAHIP_EPOSTA, YONETICI_EPOSTALARI, GOOGLE_CLIENT_ID/SECRET
sudo systemctl restart satal && journalctl -u satal -n 30
# DNS kaydı sunucuyu gösterince: alan adı + şablon + SSL
sudo bash /opt/satal/crm/deploy/yerel/alan-adi.sh      # panelde "satal" kullanıcısı açar (her site ayrı kullanıcı)
```
Güncelleme: `cd /opt/satal && sudo -u satalapp git pull && sudo -u satalapp bash -c 'cd crm && npm ci --omit=dev' && sudo systemctl restart satal`.
Yedek: `deploy/yerel/yedek.sh` her gece 03:15'te `/var/yedek/satal`'a (kur.sh zamanlar).

Aşağıdaki Docker yolu, panelsiz ya da Docker'lı bir sunucu içindir.

## Kurulum
```sh
# Docker (HestiaCP'nin güvenlik duvarına dokunmaz; uygulama kapısı yalnızca 127.0.0.1'de)
apt update && apt install -y docker.io docker-compose-v2
# Kod
git clone https://github.com/sadikalpe/satal.git /opt/satal && cd /opt/satal/crm
cp .env.ornek .env && chmod 600 .env      # sonra .env dosyasını doldurun
# Başlat (veritabanı kendiliğinden kurulur ve güncellenir)
docker compose up -d --build
docker compose logs -f uygulama            # "veritabanı hazır" ve "çalışıyor" görülmeli
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3100/giris   # 200 beklenir
# Panel şablonu
cp deploy/hestia/satal.tpl deploy/hestia/satal.stpl /usr/local/hestia/data/templates/web/nginx/
# Alan adı (KULLANICI = panel kullanıcısı), şablon ve SSL
v-add-web-domain $KULLANICI satal.stagayrimenkul.com.tr
v-change-web-domain-proxy-tpl $KULLANICI satal.stagayrimenkul.com.tr satal
v-add-letsencrypt-domain $KULLANICI satal.stagayrimenkul.com.tr
v-add-web-domain-ssl-force $KULLANICI satal.stagayrimenkul.com.tr
```
Şablonlar panelin Nginx + Apache düzeni içindir (`%proxy_port%`). Panel yalnız Nginx ile kuruluysa şablonlar
`templates/web/nginx/php-fpm/` klasörüne konur ve içlerinde `%proxy_port%` → `%web_port%`, `%proxy_ssl_port%` →
`%web_ssl_port%` yazılır, şablon `v-change-web-domain-tpl` ile seçilir. Apache de kuruluysa alan adının Apache tarafı boş kalır; istekler Nginx şablonunda doğrudan uygulamaya gider.
Sunucuda kendi Nginx'iyle (panel olmadan) kurmak gerekirse: `docker compose --profile kendi-nginx up -d` ve
`deploy/nginx/satal.conf` (sertifika certbot ile).

## İlk giriş
Şifreyle giren danışmanlar ilk girişte telefonlarına Google Authenticator kurar (ekranda QR kare çıkar), sonra her
şifreli girişte kodu yazar. Google ile girenlere kod sorulmaz. Telefonunu kaybeden için Yönetim → Ekip → "Authenticator'ı sıfırla".
`.env` içindeki `SAHIP_EPOSTA` ve `YONETICI_EPOSTALARI` adresleriyle "Google ile giriş" yapan kişiler doğrudan
yetkilendirilir. Danışmanlar Yönetim → Ekip ekranından davet edilir.

## Eldeki verileri aktarma (bir kez)
Sadık'ın rehberi ve notları "aktarım çalışma kitabı" adlı Excel dosyasında hazır (proje dosyalarında; gerçek kişi
verisi olduğu için depoda değil). Sadık bir kez giriş yaptıktan sonra:
```sh
docker compose cp satal-aktarim.xlsx uygulama:/tmp/aktarim.xlsx
docker compose exec uygulama node scripts/aktar.js /tmp/aktarim.xlsx --danisman <Sadık'ın e-postası>        # önce dener
docker compose exec uygulama node scripts/aktar.js /tmp/aktarim.xlsx --danisman <Sadık'ın e-postası> --yaz  # sonra yazar
docker compose exec uygulama rm /tmp/aktarim.xlsx
```
Deneme hiçbir şey yazmaz; neyin gireceğini, alınmayan satırları ve bir bilgisi eksik giren satırları nedenleriyle
gösterir. `--rapor sorunlar.csv` eklenirse bu satırların listesi dosyaya yazılır (Excel'de açılır). Yazma tek
işlemdir: bir hata çıkarsa hiçbir şey yazılmaz.

Her danışmanın kitabı ayrı dosyadır ve o danışmanın e-postasıyla (`--danisman`) yüklenir; danışman önce bir kez giriş
yapmış olmalıdır. Bir kitaptaki kayıtlar başka danışmanın hesabına yazılmaz, raporda sayılan eşleşmeler de yalnızca o
kitabın danışmanının kendi kayıtları arasındakilerdir.

Kitaptan okunan sayfalar ve Satal'daki karşılıkları:

| Sayfa | Satal'da |
|---|---|
| Kişiler | Kişiler: tipi (yatırımcı / al-satçı / olursa alır), çalıştığı bölge ve tür, alım gücü, kim tanıştırdı, tanıştıran durumu, mesajda seslenilecek ad ve hitap |
| Geçmiş ilgiler | Kişinin görüşme geçmişi (tarihi bilinmeyebilir ya da yalnızca yıl olabilir). Talep değildir. Son 6 ay içindeki ilgi "talebi yok ama alabilir" listesinde neden sayılır; daha eskisi ve tarihi bilinmeyeni "bu ilçeyi eskiden soranlar" diye yalnızca bilgi olarak görünür. |
| Talepler | Talepler. Kitaptaki tarih talebin söylendiği gün sayılır (yalnızca yıl yazılıysa yılın ilk günü); "hâlâ arıyor mu?" ona göre sorulur. İlçe sütununa birden çok ilçe ("Urla; Çeşme"), tek ilçe yazılıysa mahalle sütununa birden çok mahalle yazılabilir. |
| Aranacaklar | Geri arama hatırlatması; "Bugün kimi aramalıyım?" listesine düşer. |
| Mülkler | Mülkler. Satışta → aktif, Arşiv → pasif (eşleştirmeye girmez; uyduğu talebin kartında "eski bilgi" olarak görünür), Satıldı → satıldı; kimden geldiği, getiren durumu. "Not tarihi" yerin bilgi tarihi olur. |

Öbür sayfalar (Okuyun, Kontrol listesi, Ofis grubu, Keep notları, WhatsApp…) okunmaz. "Aktar" sütununda "Hayır" yazan
satır girmez. Sütun düzeni: `src/lib/aktarim-hazirla.js`.

**Güncel bilgi kuralı** (karar 26.11.2026): eşleşmede yalnızca güncel bilgi kullanılır. Bilgisi 9 ayı geçen yer ve
teyidi 6 ayı geçen talep eşleşme sayılmaz, yalnızca "eski bilgi" olarak gösterilir. Aktarım bu yüzden tarihleri
olduğu gibi taşır: talebin "Tarih"i ve yerin "Not tarihi" kaydın bilgi tarihi olur. Süresi geçmiş ya da tarihi
yazılmamış talep ve "Satışta" yer yine girer ama eşleşmez; danışman kartından "evet, güncel" / "hâlâ satışta"
deyince eşleşmeye girer. Tarihi yazılmamış olanlar raporda uyarı olarak da listelenir; kaçının bu durumda olduğu
raporun "Bilgisi eski ya da tarihsiz olduğu için eşleşmeye girmeyen" satırında yazar. Süre yükleme gününe göre
sayılır: kitap hazırlandıktan aylar sonra yüklenirse o arada eskiyen kayıtlar da eşleşmeden düşer. Süreler Yönetim →
Puanlama ve sınırlar ekranından değişir.

Rehberde ad alanına bilgi de yazılmış olabilir ("Örnek Asansör Ahmet", "kiralık evi soran"). Mesajın doğru başlaması
için Kişiler sayfasındaki "Seslenilecek ad" sütunu okunur: doluysa mesajda o ad kullanılır ("Merhaba Ahmet,";
"Feride Teyze", "Kemal Usta" gibi bir seslenme de yazılabilir); boşsa adın ilk sözcüğü (tamamı büyük ya da küçük
harfle yazılmışsa düzeltilerek: "AHMET" → "Ahmet"); "(yok)" yazıyorsa kayıtta kişi adı yoktur, kişi "Adını yazma"
hitabıyla girer ve mesaj yalnızca "Merhaba," diye başlar. Sonradan kişi kartından değiştirilebilir.

Kitaptaki açık sorular Satal'da danışmanın **Kontrol listesi**ne (`/kontrol`) düşer:
- Kişiler, Geçmiş ilgiler ve Mülkler sayfasındaki "Kontrol" sütunu (bir varsayım ya da eksik) kaydın teyit notu olur;
  danışman "Kontrol ettim" diyene ya da düzeltene kadar listede bekler.
- "Kim tanıştırdı" ya da "Kimden geldi" yalnızca adla yazılıysa (Kişi No yoksa) "Bu kim?" sorusu olur. "Tanıştıran
  durumu" / "Getiren durumu" sütununa "Rehberde yok" yazılan sorulmaz; "Bilinmiyor" yazılan "hatırlanmayanlar"da durur.

Dosya iki kez yüklenirse hiçbir şey çift yazılmaz: rehberde zaten olan numara yeniden eklenmez (kayıtlı kişinin
yalnızca boş alanları dolar; Satal'da elle yazılanın üstüne yazılmaz), aynı talep, mülk, geçmiş ilgi ve hatırlatma
yeniden açılmaz. Satal'da yanıtlanan kontrol sorusu da geri gelmez. Danışmanın Satal'da sildiği bir kişi ise yeniden
yüklemede yeni kayıt olarak açılır.

01.12.2026'da güncel kitapla yerel bir deneme veritabanında denendi (sonra silindi): 4.313 kişi, 315 mülk (76'sı
satışta), 339 geçmiş ilgi, 37 hatırlatma ve 7 talep girdi, 7 eşleşme çıktı; bilgisi eski olduğu için eşleşmeden düşen
kayıt çıkmadı, ikinci yüklemede hiçbir şey eklenmedi. Aynı denemede ikinci bir danışmanın kitabı ayrı bir hesaba
yüklendi (4.602 kişi, 236 mülk, 1.033 geçmiş ilgi); iki danışmanın kayıtları birbirine karışmadı.

## Yedek
Her gece veritabanı ve belgeler yedeklenir, 30 gün saklanır:
```sh
echo '15 3 * * * root /opt/satal/crm/deploy/yedek.sh >> /var/log/satal-yedek.log 2>&1' > /etc/cron.d/satal-yedek
```
Geri yükleme: `docker compose exec -T veritabani pg_restore -U postgres -d satal --clean < satal-TARIH.dump`

## Güncelleme
```sh
cd /opt/satal && git pull && cd crm && docker compose up -d --build
```

## Güvenlik duvarı
Panelin güvenlik duvarı olduğu gibi kalır. Satal için yeni kapı açılmaz: uygulama 127.0.0.1:3100'de, veritabanı
yalnızca Docker'ın iç ağında.
