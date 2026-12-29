# Recuperar o site e corrigir o build com permissões restritas

O build anterior copiava as permissões da origem. Um checkout com `umask 077` pode deixar HTML 600 e diretórios 700, ilegíveis pelo worker Nginx. A reprodução local falhou com HTTP 403 e passou após normalizar apenas a árvore estática pública para arquivos 644/diretórios 755. Não alterar permissões do projeto inteiro, `.env`, certificados, banco ou uploads.

## Recuperação imediata na VPS

```bash
docker exec --user 0 sistema-producao-site-1 sh -c \
  'find /usr/share/nginx/html -type d -exec chmod 755 {} + &&
   find /usr/share/nginx/html -type f -exec chmod 644 {} +'

curl -fsS -o /dev/null -w 'home: %{http_code}\n' https://ferramad.com.br/
curl -fsS -o /dev/null -w 'index: %{http_code}\n' https://ferramad.com.br/index.html
```

O ajuste acontece só na camada do contêiner e desaparece quando ele é recriado. Não precisa reiniciar. Se o HTTP 403 persistir, conferir permissões/log do Nginx antes de outros ajustes.

## Correção permanente — apenas o serviço site

Atualizar o código pela branch de preparação com `git fetch` e `git merge --ff-only` no commit da correção indicado pelo assistente. Não forçar atualização se houver alterações rastreadas ou colisões. Depois:

```bash
cd /opt/sistema-producao
revisao=$(git rev-parse --short=12 HEAD)
docker build -t "ferramad-site:$revisao" ./site
```

Continuar somente com build concluído. Preservar as imagens anteriores. Atualizar somente a linha da imagem do site no sétimo Compose, com cópia privada anterior:

```bash
python3 - "$revisao" <<'PY'
import sys, pathlib, datetime, re, os
p=pathlib.Path('/opt/sistema-producao/docker-compose.ferramad-update.yml')
revisao=sys.argv[1]
if not re.fullmatch(r'[a-f0-9]{12}', revisao):
    raise SystemExit('PARE: revisão inválida.')
s=p.read_text()
antes='    image: ferramad-site:f1f4052ff40c'
depois='    image: ferramad-site:'+revisao
if s.count(antes)!=1:
    raise SystemExit('PARE: imagem anterior diferente; conferir antes de alterar.')
destino=pathlib.Path('/root/backups')
destino.mkdir(mode=0o700,exist_ok=True)
b=destino/('compose-antes-correcao-403-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')+'.yml')
fd=os.open(b,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
with os.fdopen(fd,'w') as f:
    f.write(s)
p.write_text(s.replace(antes,depois))
print('OK: cópia privada criada; somente a imagem do site foi alterada.')
PY
```

Continuar somente com OK. Este comando usa os mesmos sete arquivos e ambientes, recriando exclusivamente o site:

```bash
docker compose -p sistema-producao \
  --env-file .env --env-file .env.db-runtime \
  -f docker-compose.yml \
  -f docker-compose.site.yml \
  -f docker-compose.release.yml \
  -f docker-compose.db-runtime.yml \
  -f docker-compose.ports-security.yml \
  -f docker-compose.cors.yml \
  -f docker-compose.ferramad-update.yml \
  up -d --no-deps --no-build --pull never site
```

Conferir home, index, CSS, JS, ficha e Área da Empresa no navegador; API/sitemap/robots devem continuar OK. O backend e o painel continuam com `f1f4052ff40c`; o site recebe a etiqueta do commit da correção. Não aplicar migrações, não usar `down`, não remover volumes nem alterar os arquivos privados. Atualizar o backup depois da validação. Todas as próximas operações continuam com os mesmos sete arquivos, incluindo o override atualizado.
