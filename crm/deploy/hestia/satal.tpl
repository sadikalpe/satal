# HestiaCP Nginx yönlendirme şablonu (HTTP). Kopyala: /usr/local/hestia/data/templates/web/nginx/satal.tpl
server {
    listen      %ip%:%proxy_port%;
    server_name %domain_idn% %alias_idn%;
    include %home%/%user%/conf/web/%domain%/nginx.forcessl.conf*;
    location /.well-known/acme-challenge/ { root %docroot%; }
    location / { return 301 https://$host$request_uri; }
    location /error/ { alias %home%/%user%/web/%domain%/document_errors/; }
    include %home%/%user%/conf/web/%domain%/nginx.conf_*;
}
