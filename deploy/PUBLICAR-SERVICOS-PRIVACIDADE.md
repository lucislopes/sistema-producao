# Publicar serviços, orientações e privacidade aprovados

Rodada aprovada pelo usuário após revisão da prévia. Somente o serviço `site` precisa de uma imagem nova. Backend e painel continuam em `f1f4052ff40c`; a imagem anterior do site é `c463545ab31f`. Não executar migração, seed, importação do banco local, `down` ou alteração de credenciais.

As mudanças são fotos/títulos clicáveis dos serviços, ficha com orientações cadastradas e WhatsApp, orientações da home e acesso à política junto aos campos de documento. O build mantém a normalização de permissões que corrigiu o HTTP 403.

## Preparar na VPS, sem trocar o site ativo

Na sessão SSH, em `/opt/sistema-producao`, verificar `git status --short`, buscar a branch `codex/preparacao-site-vps` e usar `git merge --ff-only` no commit indicado pelo assistente. Não forçar atualização com alterações rastreadas ou colisões.

```bash
cd /opt/sistema-producao
revisao=$(git rev-parse --short=12 HEAD)
docker build -t "ferramad-site:$revisao" ./site
```

Continuar somente depois do build concluído. A aplicação ativa permanece na imagem anterior.

## Publicar somente o site

O bloco abaixo altera apenas a etiqueta do site no sétimo Compose, fazendo cópia privada do arquivo anterior. Se a etiqueta atual não corresponder à versão conhecida, interrompe para revisão.

```bash
python3 - "$revisao" <<'PY'
import sys, pathlib, datetime, re, os
p=pathlib.Path('/opt/sistema-producao/docker-compose.ferramad-update.yml')
revisao=sys.argv[1]
if not re.fullmatch(r'[a-f0-9]{12}',revisao):
    raise SystemExit('PARE: revisão inválida.')
s=p.read_text()
antes='    image: ferramad-site:c463545ab31f'
depois='    image: ferramad-site:'+revisao
if s.count(depois)==1 and antes not in s:
    print('OK: imagem nova já configurada.')
    raise SystemExit(0)
if s.count(antes)!=1:
    raise SystemExit('PARE: imagem anterior diferente; conferir antes de alterar.')
destino=pathlib.Path('/root/backups')
destino.mkdir(mode=0o700,exist_ok=True)
b=destino/('compose-antes-servicos-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')+'.yml')
fd=os.open(b,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
with os.fdopen(fd,'w') as f:
    f.write(s)
p.write_text(s.replace(antes,depois))
print('OK: cópia privada criada; somente a imagem do site foi alterada.')
PY
```

Continuar somente com OK. Usar os mesmos sete Compose e os dois arquivos de ambiente:

```bash
novo() {
  docker compose -p sistema-producao \
    --env-file .env --env-file .env.db-runtime \
    -f docker-compose.yml \
    -f docker-compose.site.yml \
    -f docker-compose.release.yml \
    -f docker-compose.db-runtime.yml \
    -f docker-compose.ports-security.yml \
    -f docker-compose.cors.yml \
    -f docker-compose.ferramad-update.yml "$@"
}

novo config --quiet &&
novo up -d --no-deps --no-build --pull never site
```

## Ativar orientações pelo painel existente

Abrir uma página nova de https://ferramad.com.br/empresa/conteudo?secao=preparar-projeto&organizar=1 com acesso autorizado. Revisar os textos já cadastrados e marcar **Ativa** apenas em **Orientações para o projeto**. Salvar. Manter a ordem das partes e as demais opções. Essa ativação estava apenas na base local durante a prévia; não é copiada pelo Git. A própria interface permite desfazê-la.

## Conferir e atualizar o backup

```bash
for caminho in / /index.html /projeto.js /styles.css /app.js /sitemap.xml /robots.txt
do
  curl -fsS -o /dev/null -w "$caminho: %{http_code}\n" \
    "https://ferramad.com.br$caminho" || break
done
curl -fsS https://ferramad.com.br/api/health

docker inspect --format \
  '{{.Name}} imagem={{.Config.Image}} estado={{.State.Status}} portas={{json .HostConfig.PortBindings}}{{range .Mounts}}{{printf "\n  volume=%s destino=%s" .Name .Destination}}{{end}}' \
  sistema-backend sistema-frontend sistema-producao-site-1 sistema-postgres
```

Todos os caminhos devem responder 200, a API OK, e somente o site deve ter etiqueta nova. Aplicações continuam em loopback; PostgreSQL sem porta publicada; volumes `sistema-producao_postgres_data` e `sistema-producao_uploads_data` preservados.

Conferir no navegador serviços, uma ficha, orientações, WhatsApp e privacidade junto aos campos. Confirmar a política abrindo/fechando sem apagar o formulário. Não compartilhar documentos ou senhas nos resultados. Só depois:

```bash
bash deploy/backup-vps-ferramad.sh
```

O backup pausa brevemente o backend, reinicia-o e valida os hashes. Inclui o sétimo Compose atualizado. Copiar a pasta nova para o computador e conferir os oito hashes, como no procedimento anterior.

## Retorno condicional

Se houver falha da imagem nova, restaurar **somente** a linha da imagem do site para `ferramad-site:c463545ab31f`, usando a cópia privada como referência, e recriar exclusivamente `site` com o mesmo contexto de sete arquivos. Não usar o contexto antigo de seis arquivos para esse retorno: ele também aponta para versões anteriores de backend/painel. Não restaurar banco nem desfazer credenciais. A seção de orientações pode ser desativada pelo painel sem apagar seus textos.
