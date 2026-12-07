#!/bin/bash
# Satal — alan adını panele ekler, yönlendirme şablonunu seçer, SSL alır. DNS kaydı bu sunucuyu gösterdikten sonra çalıştırılır.
# Kural: her site ayrı panel kullanıcısı. Satal'ınki "satal"; yoksa açılır, şifresi yalnızca root'un okuyabildiği
# /etc/satal/hestia-satal dosyasına yazılır (panele bu kullanıcıyla girmek gerekmez).
# Kullanım: sudo bash alan-adi.sh [panel-kullanıcısı]
set -euo pipefail
K="${1:-satal}"; ALAN=satal.stagayrimenkul.com.tr
B=/usr/local/hestia/bin
if ! $B/v-list-user "$K" >/dev/null 2>&1; then
  umask 077; openssl rand -base64 24 > /etc/satal/hestia-$K
  $B/v-add-user "$K" "$(cat /etc/satal/hestia-$K)" sadikalpe@gmail.com default "Satal"
fi
[ -d "/home/$K/web/$ALAN" ] || $B/v-add-web-domain "$K" "$ALAN"
$B/v-change-web-domain-proxy-tpl "$K" "$ALAN" satal
$B/v-add-letsencrypt-domain "$K" "$ALAN"
$B/v-add-web-domain-ssl-force "$K" "$ALAN" || true
curl -fsS -o /dev/null -w "https://$ALAN/giris -> %{http_code}\n" "https://$ALAN/giris"
