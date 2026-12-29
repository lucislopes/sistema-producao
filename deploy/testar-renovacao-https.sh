#!/usr/bin/env bash
set -euo pipefail
umask 077
# Simulação ACME staging; não instala certificados e não modifica o Docker.
# Nenhum hook personalizado é executado. Os relatórios contêm dados privados.
if [ "$(id -u)" != 0 ]; then echo 'Execute como root na VPS.'; exit 1; fi
for nome in ferramad.com.br sistema.ferramad.com.br ferramad.com sistema.ferramad.com; do
  test -s "/etc/letsencrypt/renewal/$nome.conf"
done
mkdir -p /root/backups
backup_tls=$(mktemp -d /root/backups/ferramad-tls-teste-XXXXXXXX)
printf 'Pasta privada: %s\n' "$backup_tls"
nginx -t >"$backup_tls/nginx-antes.log" 2>&1
systemctl is-active --quiet nginx
systemctl is-active --quiet certbot.timer
limpar() {
  codigo=$?
  trap - EXIT
  if systemctl start certbot.timer; then
    echo 'Timer do Certbot reativado.'
  else
    echo 'ATENÇÃO: falha ao reativar certbot.timer.'
    codigo=1
  fi
  printf 'Relatórios privados: %s\n' "$backup_tls"
  exit "$codigo"
}
trap limpar EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
trap 'exit 129' HUP
systemctl stop certbot.timer
if [ "$(systemctl show certbot.service -p ActiveState --value)" != inactive ]; then
  echo 'PARE: há execução do Certbot ativa ou em transição. Nada será interrompido.'
  exit 1
fi
pastas=(etc/nginx etc/letsencrypt)
if [ -d /var/lib/letsencrypt ]; then pastas+=(var/lib/letsencrypt); fi
tar -czf "$backup_tls/configuracoes-privadas.tar.gz" -C / "${pastas[@]}"
tar -tzf "$backup_tls/configuracoes-privadas.tar.gz" >/dev/null
(cd "$backup_tls"; sha256sum configuracoes-privadas.tar.gz > BACKUP.sha256; sha256sum -c BACKUP.sha256)
find /etc/nginx -type f -print0 | sort -z | xargs -0 sha256sum > "$backup_tls/nginx.sha256"
find /etc/nginx -printf '%y %m %u %g %p %l\n' | LC_ALL=C sort > "$backup_tls/nginx-antes.meta"
find /etc/letsencrypt -type f \( -name '*.conf' -o -name '*.ini' -o -name 'ssl-dhparams.pem' \) -print0 | sort -z | xargs -0 sha256sum > "$backup_tls/parametros-tls.sha256"
find /etc/letsencrypt/live /etc/letsencrypt/archive -printf '%y %m %u %g %p %l\n' | LC_ALL=C sort > "$backup_tls/certificados-antes.meta"
sha256sum /etc/letsencrypt/live/*/cert.pem > "$backup_tls/certificados.sha256"
touch "$backup_tls/BACKUP_OK"
conferir_http() {
  for url in https://ferramad.com.br/ https://ferramad.com.br/api/health https://ferramad.com.br/empresa/login https://sistema.ferramad.com.br/ https://ferramad.com/ https://sistema.ferramad.com/; do
    codigo_http=$(curl -fsSL --proto '=https' --proto-redir '=https' --connect-timeout 10 --max-time 30 -o /dev/null -w '%{http_code}' "$url")
    [ "$codigo_http" = 200 ] || return 1
    printf '%s: HTTP %s\n' "$url" "$codigo_http"
  done
}
conferir_http
resultado=0
for nome in ferramad.com.br sistema.ferramad.com.br ferramad.com sistema.ferramad.com; do
  test -s "/etc/letsencrypt/renewal/$nome.conf"
  echo "Testando: $nome"
  if LC_ALL=C certbot renew --cert-name "$nome" --dry-run --non-interactive --server https://acme-staging-v02.api.letsencrypt.org/directory --no-random-sleep-on-renew --no-directory-hooks --pre-hook /bin/true --post-hook /bin/true --deploy-hook /bin/true >"$backup_tls/teste-$nome.log" 2>&1; then
    if grep -q 'all simulated renewals succeeded' "$backup_tls/teste-$nome.log"; then
      echo "OK: simulação concluída para $nome"
    else
      echo "INCONCLUSIVO: $nome; código zero, mas confirmação da simulação não identificada."
      resultado=1
      break
    fi
  else
    echo "FALHA: $nome. Detalhes mantidos no relatório privado."
    resultado=1
    break
  fi
done
if ! nginx -t >"$backup_tls/nginx-depois.log" 2>&1; then
  echo 'FALHA: configuração do Nginx não passou na validação final.'
  exit 1
fi
if ! sha256sum -c "$backup_tls/nginx.sha256" >"$backup_tls/conferencia-nginx.log" 2>&1; then
  echo 'FALHA: conteúdo da configuração Nginx diferente do backup.'
  exit 1
fi
find /etc/nginx -printf '%y %m %u %g %p %l\n' | LC_ALL=C sort > "$backup_tls/nginx-depois.meta"
if ! cmp -s "$backup_tls/nginx-antes.meta" "$backup_tls/nginx-depois.meta"; then
  echo 'FALHA: arquivos, links ou permissões do Nginx diferentes do backup.'
  exit 1
fi
if ! sha256sum -c "$backup_tls/parametros-tls.sha256" >"$backup_tls/conferencia-parametros-tls.log" 2>&1; then
  echo 'FALHA: parâmetros TLS ou de renovação diferentes do backup.'
  exit 1
fi
find /etc/letsencrypt/live /etc/letsencrypt/archive -printf '%y %m %u %g %p %l\n' | LC_ALL=C sort > "$backup_tls/certificados-depois.meta"
if ! cmp -s "$backup_tls/certificados-antes.meta" "$backup_tls/certificados-depois.meta"; then
  echo 'FALHA: arquivos, links ou permissões dos certificados diferentes do backup.'
  exit 1
fi
sha256sum -c "$backup_tls/certificados.sha256"
echo 'OK: configuração, permissões e certificados públicos preservados.'
conferir_http
if [ "$resultado" -eq 0 ]; then touch "$backup_tls/TESTE_OK"; echo 'OK: os quatro testes passaram.'; fi
exit "$resultado"
