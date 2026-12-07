#!/bin/sh
# Satal — gece yedeği (Docker'sız kurulum): veritabanı + yüklenen belgeler. Son 30 günü saklar.
set -eu
HEDEF="${YEDEK_KLASORU:-/var/yedek/satal}"
GUN="$(date +%Y-%m-%d)"
mkdir -p "$HEDEF"; umask 077
sudo -u postgres pg_dump -Fc satal > "$HEDEF/satal-$GUN.dump.tmp" && mv "$HEDEF/satal-$GUN.dump.tmp" "$HEDEF/satal-$GUN.dump"
tar -C /var/lib/satal -czf "$HEDEF/belgeler-$GUN.tar.gz.tmp" yuklemeler && mv "$HEDEF/belgeler-$GUN.tar.gz.tmp" "$HEDEF/belgeler-$GUN.tar.gz"
find "$HEDEF" -type f -mtime +30 \( -name 'satal-*.dump' -o -name 'belgeler-*.tar.gz' \) -delete
echo "Yedek alındı: $HEDEF ($GUN)"
