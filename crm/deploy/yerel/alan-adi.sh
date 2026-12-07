#!/bin/bash
# Satal — alan adını panele ekler, yönlendirme şablonunu seçer, SSL alır. DNS kaydı bu sunucuyu gösterdikten sonra çalıştırılır.
# Kullanım: sudo bash alan-adi.sh <panel-kullanıcısı>
set -euo pipefail
K="${1:?panel kullanıcısını yazın}"; ALAN=satal.stagayrimenkul.com.tr
B=/usr/local/hestia/bin
[ -d "/home/$K/web/$ALAN" ] || $B/v-add-web-domain "$K" "$ALAN"
$B/v-change-web-domain-proxy-tpl "$K" "$ALAN" satal
$B/v-add-letsencrypt-domain "$K" "$ALAN"
$B/v-add-web-domain-ssl-force "$K" "$ALAN" || true
curl -fsS -o /dev/null -w "https://$ALAN/giris -> %{http_code}\n" "https://$ALAN/giris"
