#!/bin/bash
# Satal — Docker'sız kurulum (Ubuntu 24.04 + HestiaCP). Sunucuda sudo ile çalıştırılır; tekrar çalıştırmak güvenlidir.
# Kullanım: sudo bash kur.sh
# Sonrası: /etc/satal/satal.env içindeki SMTP_PASS, GOOGLE_CLIENT_ID/SECRET doldurulur, `systemctl restart satal`.
set -euo pipefail
ALAN=satal.stagayrimenkul.com
PORT=3100
DEPO=https://github.com/sadikalpe/satal.git
DAL="${DAL:-main}"   # kurulacak dal (varsayılan main)

echo "== Paketler"
apt-get update -q
apt-get install -y -q postgresql-16 git curl ca-certificates openssl
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" != "22" ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x -o /tmp/nodesource.sh
  bash /tmp/nodesource.sh && apt-get install -y -q nodejs && rm -f /tmp/nodesource.sh
fi
node -v

echo "== Kullanıcı ve klasörler"
# Hizmet kullanıcısı "satalapp": "satal" adı paneldeki site kullanıcısına ayrıldı (her site ayrı panel kullanıcısı).
id satalapp >/dev/null 2>&1 || useradd --system --home /opt/satal --shell /usr/sbin/nologin satalapp
install -d -o satalapp -g satalapp -m 750 /var/lib/satal /var/lib/satal/yuklemeler
install -d -o root -g satalapp -m 750 /etc/satal
install -d -o root -g root -m 700 /var/yedek/satal

echo "== Kod"
if [ ! -d /opt/satal/.git ]; then git clone -q -b "$DAL" "$DEPO" /opt/satal; else git -C /opt/satal fetch -q origin "$DAL" && git -C /opt/satal checkout -q "$DAL" && git -C /opt/satal pull -q --ff-only origin "$DAL"; fi
chown -R satalapp:satalapp /opt/satal
sudo -u satalapp bash -c "cd /opt/satal/crm && npm ci --omit=dev --no-audit --no-fund -q"

echo "== Veritabanı (yalnızca bu sunucudan, 127.0.0.1)"
ENV=/etc/satal/satal.env
if [ ! -f "$ENV" ]; then
  YP=$(openssl rand -hex 24); AP=$(openssl rand -hex 24)
  umask 077
  cat > "$ENV" <<ENVEOF
SITE_ADRESI=https://$ALAN
PORT=$PORT
HOST=127.0.0.1
DATABASE_URL=postgres://satal_app:$AP@127.0.0.1:5432/satal
APP_DB_PASSWORD=$AP
MIGRATE_DATABASE_URL=postgres://satal_yonetim:$YP@127.0.0.1:5432/satal
SAHIP_EPOSTA=
YONETICI_EPOSTALARI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SMTP_HOST=mail.sadikturanalp.com
SMTP_PORT=587
SMTP_USER=satal@sadikturanalp.com
SMTP_PASS=
SMTP_FROM=Satal <satal@sadikturanalp.com>
ANTHROPIC_API_KEY=
ENVEOF
  chown root:satalapp "$ENV"; chmod 640 "$ENV"
  sudo -u postgres psql -v ON_ERROR_STOP=1 -q <<SQL
do \$\$ begin
  if not exists (select 1 from pg_roles where rolname = 'satal_yonetim') then create role satal_yonetim login createrole; end if;
end \$\$;
alter role satal_yonetim password '$YP';
SQL
  sudo -u postgres psql -tAc "select 1 from pg_database where datname='satal'" | grep -q 1 || sudo -u postgres createdb -O satal_yonetim satal
fi
# PostgreSQL yalnızca yerelden dinler (Ubuntu varsayılanı); kontrol:
sudo -u postgres psql -tAc "show listen_addresses"

echo "== Hizmet"
install -m 644 /opt/satal/crm/deploy/yerel/satal.service /etc/systemd/system/satal.service
systemctl daemon-reload
systemctl enable -q satal
systemctl restart satal
sleep 5
systemctl --no-pager --lines=15 status satal || true
curl -fsS "http://127.0.0.1:$PORT/saglik" && echo " <- sağlık"

echo "== Panel şablonu (Nginx + Apache düzeni)"
install -m 644 /opt/satal/crm/deploy/hestia/satal.tpl /opt/satal/crm/deploy/hestia/satal.stpl /usr/local/hestia/data/templates/web/nginx/

echo "== Gece yedeği (03:15)"
echo '15 3 * * * root /opt/satal/crm/deploy/yerel/yedek.sh >> /var/log/satal-yedek.log 2>&1' > /etc/cron.d/satal-yedek
chmod 644 /etc/cron.d/satal-yedek
echo "Bitti. Alan adı DNS'te bu sunucuyu gösterince: sudo bash /opt/satal/crm/deploy/yerel/alan-adi.sh"
