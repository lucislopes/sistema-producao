# Publicar a revisão Ferramad preservando a manutenção de segurança

Executar por etapas na VPS. Não colar as etapas de retorno junto com as de publicação. Se qualquer conferência falhar, interromper. O usuário executa os comandos; o assistente não tem uma sessão SSH autenticada.

## Alterações apresentadas antes da publicação

- Vitrine e atendimento por WhatsApp, mensagens por produto/serviço/promoção/origem, fichas de produtos, filtros, serviços, início e espaçamentos. Sem novos orçamentos ou pedidos no site público; histórico mantido.
- Indicadores de cliques no painel, com conversão restrita ao histórico. A publicação preserva as opções existentes de medição e lista; não copia a ativação nem os cliques locais.
- Uma tabela adicional, `InteresseWhatsappSite`, criada pela migração `20261228010000_interesse_whatsapp`. A aplicação recebe CRUD apenas nessa tabela nova; não ganha privilégios administrativos.
- Ajuste de `siteUrl` para `https://ferramad.com.br/` e alinhamento explícito da ordem cadastrada à sequência visual publicada, conforme solicitado pelo usuário. A produção antiga antepõe seções pelo código; a nova home respeita o painel. O alinhamento grava essa sequência no cadastro uma única vez e preserva as seções desativadas. Se a ordem atual já tiver sido editada para outra sequência, a conferência interrompe sem sobrescrever.
- Texto de privacidade aprovado pelo usuário: o procedimento preenche somente o campo vazio com `deploy/privacidade-ferramad.txt` e preserva qualquer texto existente. `--alinhar-ordem-publicada` autoriza adicionalmente a ordem da home. O botão do cabeçalho mostra **Iniciar Meu Projeto**, mantendo o WhatsApp contextualizado. A fonte do menu fica em 15 px no computador e 16 px no menu recolhido, sem retomar a quebra de linha.
- Novas imagens para backend, frontend e site. PostgreSQL, volumes, senhas, dados, integrações, conteúdo cadastrado, `sistemaUrl`, certificados, firewall e os seis overrides atuais preservados. CORS dos domínios já foi corrigido e o usuário confirmou os dois logins.
- Ferramentas de publicação: conferência de checksums e migração com credencial administrativa temporária montada somente para leitura, backup privado e retorno das imagens mantendo os overrides de segurança.
- Área da Empresa: login com identidade cadastrada e sem registrar o erro completo no console; navegação agrupada, atalhos autorizados, filtros do catálogo e edição direta de privacidade. Os endpoints e as regras de acesso existentes são preservados. Ver [revisão final](../site/REVISAO-FINAL-ANTES-VPS.md).

## 1. Registrar configuração atual e atualizar somente o código

```bash
cd /opt/sistema-producao
git status --short
git fetch origin codex/preparacao-site-vps
git log --oneline HEAD..origin/codex/preparacao-site-vps
git diff --stat HEAD..origin/codex/preparacao-site-vps
```

As cópias Compose locais não rastreadas são esperadas. Se aparecer alteração em arquivo rastreado ou colisão, não forçar checkout e não usar reset/clean. A branch remota não contém os arquivos privados nem os overrides específicos da VPS.

```bash
git merge --ff-only origin/codex/preparacao-site-vps
```

O merge atualiza arquivos; os serviços usam imagens e continuam na versão atual. Não existe migração automática no startup.

## 2. Backup atual, incluindo CORS, antes de alterar banco ou imagens ativas

```bash
bash deploy/backup-vps-ferramad.sh
```

Há breve pausa do backend para consistência de banco/uploads, com tentativa de reinício mesmo em caso de falha. O resultado precisa terminar em backup concluído; guardar a pasta privada fora do Git e copiar ao computador. O teste de restauração anterior foi confirmado pelo usuário; uma atualização do backup não dispensa conferir os novos hashes. Registrar a pasta e seus IDs de imagens para o retorno.

## 3. Definir o contexto de segurança e as imagens novas

```bash
seguro() {
  docker compose -p sistema-producao \
    --env-file .env --env-file .env.db-runtime \
    -f docker-compose.yml \
    -f docker-compose.site.yml \
    -f docker-compose.release.yml \
    -f docker-compose.db-runtime.yml \
    -f docker-compose.ports-security.yml \
    -f docker-compose.cors.yml "$@"
}

(
  set -eC
  umask 077
  revisao=$(git rev-parse --short=12 HEAD)
  cat > docker-compose.ferramad-update.yml <<YAML
services:
  backend:
    image: ferramad-backend:$revisao
  frontend:
    image: ferramad-frontend:$revisao
  site:
    image: ferramad-site:$revisao
YAML
)

novo() { seguro -f docker-compose.ferramad-update.yml "$@"; }
novo config --quiet
```

Se o arquivo da atualização já existir, parar e conferir; ele não é sobrescrito. Novas publicações precisam de um arquivo correspondente ao commit novo. As etiquetas antigas `biomadeira-*` continuam disponíveis e não são sobrescritas pelo build.

## 4. Conferir as configurações sem expor valores privados

```bash
novo config --format json | python3 -c '
import sys, json, subprocess
from urllib.parse import urlsplit
c=json.load(sys.stdin)
esperadas={"backend":(3333,3333),"frontend":(5173,80),"site":(8080,80)}
for nome,(publica,interna) in esperadas.items():
    s=c["services"][nome]
    portas=s.get("ports") or []
    assert len(portas)==1 and portas[0].get("host_ip")=="127.0.0.1"
    assert str(portas[0]["published"])==str(publica) and portas[0]["target"]==interna
    print(nome+": "+s["image"]+"; porta somente local")
assert not c["services"]["postgres"].get("ports")
atual=json.loads(subprocess.check_output(["docker","inspect","sistema-backend"],text=True))[0]
env=dict(x.split("=",1) for x in atual["Config"]["Env"] if "=" in x)
futuro=c["services"]["backend"]["environment"]
assert urlsplit(futuro["DATABASE_URL"]).username=="ferramad_app"
assert all(env.get(k)==str(v) for k,v in futuro.items() if v is not None)
for servico,alvo,volume,container in [
    ("backend","/app/uploads","sistema-producao_uploads_data","sistema-backend"),
    ("postgres","/var/lib/postgresql/data","sistema-producao_postgres_data","sistema-postgres")]:
    v=next(v for v in c["services"][servico]["volumes"] if v["target"]==alvo)
    assert v["type"]=="volume" and c["volumes"][v["source"]]["name"]==volume
    a=json.loads(subprocess.check_output(["docker","inspect",container],text=True))[0]
    assert next(m for m in a["Mounts"] if m["Destination"]==alvo)["Name"]==volume
a=json.loads(subprocess.check_output(["docker","inspect","sistema-postgres"],text=True))[0]
imagem=json.loads(subprocess.check_output(["docker","image","inspect",c["services"]["postgres"]["image"]],text=True))[0]
assert imagem["Id"]==a["Image"]
print("OK: banco sem porta, volumes e variáveis do backend preservados; imagem PostgreSQL mantida.")
'
```

Continuar somente com OK e sem traceback.

## 5. Construir sem publicar

```bash
novo build backend frontend site
```

Continuar apenas com as três imagens construídas. Não usar `up --build`, não construir PostgreSQL e não remover imagens antigas.

## 6. Conferir migrações e configuração — ainda sem publicação

```bash
novo run --rm --no-deps -T \
  -v "$PWD/.env.postgres-admin-password:/run/secrets/ferramad_postgres_admin:ro" \
  backend node scripts/migrarVpsFerramad.js --conferir

novo run --rm --no-deps -T \
  -v "$PWD/deploy:/proposta:ro" \
  backend node scripts/prepararConfiguracaoSite.js \
  /proposta/ferramad-proposta.json --alinhar-ordem-publicada
```

Esperado: checksums antigos iguais, apenas a migração nova pendente (ou nenhuma, se já aplicada) e a conexão normal `ferramad_app` sem privilégios. A configuração deve apresentar a correção de `siteUrl`, o preenchimento de privacidade somente se vazia e a correção da ordem cadastrada para manter a sequência visual atual: banners, serviços, catálogo, softwares, Cortecloud, consulta/Área do Cliente e demais seções publicadas. Nenhuma mudança de contatos, opções, seções desativadas, `sistemaUrl` ou política já preenchida. Nunca executar `migrate resolve`, reset ou seed para contornar erro.

**Ponto de revisão antes de publicar:** enviar as duas saídas e conferir o plano. Até aqui houve somente atualização do código, backup, builds e leitura do banco/configuração; não houve troca de imagens ativas, migração ou mudança de configuração.

## 7. Aplicação — executar somente depois de revisar a etapa 6

```bash
novo run --rm --no-deps -T \
  -v "$PWD/.env.postgres-admin-password:/run/secrets/ferramad_postgres_admin:ro" \
  backend node scripts/migrarVpsFerramad.js --aplicar &&
novo run --rm --no-deps -T \
  -v "$PWD/deploy:/proposta:ro" \
  backend node scripts/prepararConfiguracaoSite.js \
  /proposta/ferramad-proposta.json --alinhar-ordem-publicada --aplicar &&
novo up -d --no-deps --no-build --pull never \
  --wait --wait-timeout 180 backend frontend site
```

Este é o único bloco que aplica a publicação. O contêiner de migração recebe o arquivo administrativo somente para essa tarefa; o backend continua com `ferramad_app`. Não recriar nem reiniciar o PostgreSQL.

## 8. Validação após publicação

```bash
curl -fsS https://ferramad.com.br/api/health
curl -fsS -o /dev/null -w 'sitemap: %{http_code}\n' https://ferramad.com.br/sitemap.xml
curl -fsS -o /dev/null -w 'robots: %{http_code}\n' https://ferramad.com.br/robots.txt
docker inspect --format '{{.Name}} {{.Config.Image}} {{.State.Status}}{{if .State.Health}} {{.State.Health.Status}}{{end}} portas={{json .HostConfig.PortBindings}}' \
  sistema-backend sistema-frontend sistema-producao-site-1 sistema-postgres
```

Testar no navegador os dois logins `.com.br`, pedidos existentes, Área do Cliente, Cortecloud, imagens, catálogo, fichas, mensagens de WhatsApp e painel. Os indicadores e a lista só estarão ativos se habilitados no cadastro de produção; decidir pelo painel sem importar configuração local. Conferir canonical `.com.br`. Comparar usuários/clientes/pedidos com o backup considerando inclusões legítimas ocorridas após a cópia.

Depois de validar, incluir o sétimo Compose no próximo backup. Todas as operações futuras da versão nova devem incluir os sete arquivos; a função `seguro` sozinha representa as imagens antigas para retorno, enquanto `novo` inclui as imagens publicadas.

## Retorno condicional — NÃO executar durante a publicação normal

Se houver falha da versão nova, usar o contexto dos seis arquivos com suas etiquetas antigas, mantendo conta limitada, CORS, senhas fortes, portas e volumes:

```bash
seguro up -d --no-deps --no-build --pull never \
  --wait --wait-timeout 180 backend frontend site
```

Não restaurar o dump como retorno comum, não remover a tabela adicional e não desfazer as senhas. O `siteUrl` oficial pode permanecer. A árvore Git pode continuar no código novo: os serviços retornam pelas imagens anteriores, sem build. Não executar `down -v`, remoção de volumes, reset do Git ou restauração do banco local.
