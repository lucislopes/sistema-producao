#!/usr/bin/env bash
# Backup privado; breve pausa do backend. Não publica, migra ou recria serviços.
set -euo pipefail
umask 077
cd /opt/sistema-producao
arquivos=(.env .env.db-runtime .env.postgres-admin-password
  docker-compose.yml docker-compose.site.yml docker-compose.release.yml
  docker-compose.db-runtime.yml docker-compose.ports-security.yml docker-compose.cors.yml)
if test -f docker-compose.ferramad-update.yml; then arquivos+=(docker-compose.ferramad-update.yml); fi
for arquivo in "${arquivos[@]}"; do
  test -s "$arquivo" || { printf 'PARE: arquivo obrigatório ausente ou vazio.\n' >&2; exit 1; }
done
test "$(docker inspect --format '{{.State.Running}}' sistema-backend)" = true
test "$(docker inspect --format '{{.State.Running}}' sistema-postgres)" = true
mkdir -p /root/backups
backup="/root/backups/ferramad-seguranca-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -m 700 "$backup"
tar -czf "$backup/configuracoes-privadas.tar.gz" "${arquivos[@]}"
tar -czf "$backup/proxy-certificados-privados.tar.gz" -C / etc/nginx etc/letsencrypt
git rev-parse HEAD > "$backup/commit.txt"
docker inspect --format '{{.Name}} imagem={{.Config.Image}} id={{.Image}} portas={{json .HostConfig.PortBindings}}{{range .Mounts}}{{printf "\n  tipo=%s nome=%s destino=%s" .Type .Name .Destination}}{{end}}' \
  sistema-backend sistema-frontend sistema-producao-site-1 sistema-postgres > "$backup/imagens-volumes-portas.txt"
imagem=$(docker inspect --format '{{.Image}}' sistema-backend)
(
  set -euo pipefail
  trap '
    codigo=$?
    if ! docker start sistema-backend >/dev/null; then
      printf "ATENÇÃO: não foi possível iniciar o backend novamente.\n" >&2
      exit 1
    fi
    exit "$codigo"
  ' EXIT
  docker stop sistema-backend >/dev/null
  docker exec sistema-postgres pg_dump -U postgres -d sistema_producao -Fc > "$backup/banco.dump"
  docker exec sistema-postgres pg_dumpall -U postgres --globals-only > "$backup/papeis-privados.sql"
  docker run --rm --pull never --network none --volumes-from sistema-backend:ro \
    --entrypoint tar "$imagem" -czf - -C /app/uploads . > "$backup/uploads.tar.gz"
)
docker exec -i sistema-postgres pg_restore --list < "$backup/banco.dump" > "$backup/conteudo-dump.txt"
for arquivo in banco.dump papeis-privados.sql conteudo-dump.txt; do test -s "$backup/$arquivo"; done
for arquivo in configuracoes-privadas.tar.gz proxy-certificados-privados.tar.gz uploads.tar.gz; do tar -tzf "$backup/$arquivo" >/dev/null; done
(
  cd "$backup"
  sha256sum banco.dump papeis-privados.sql uploads.tar.gz configuracoes-privadas.tar.gz \
    proxy-certificados-privados.tar.gz commit.txt imagens-volumes-portas.txt conteudo-dump.txt > SHA256SUMS
  sha256sum --check SHA256SUMS
)
touch "$backup/CONCLUIDO"
printf '\nBackup concluído: %s\nNenhuma publicação ou migração foi executada.\n' "$backup"
