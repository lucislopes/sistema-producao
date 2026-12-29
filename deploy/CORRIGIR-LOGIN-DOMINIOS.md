# Corrigir login dos domínios Ferramad sem publicar o site

Diagnóstico confirmado externamente, sem enviar credenciais: a API permite a origem `https://ferramad.com` (204) e rejeita `https://ferramad.com.br` e `https://sistema.ferramad.com.br` (500). O bloqueio de CORS acontece antes da autenticação. A correção abaixo acrescenta as duas origens e o alias `https://www.ferramad.com.br`, mantendo todas as origens anteriores.

Este roteiro usa as imagens atuais e os cinco arquivos Compose já conferidos. Não atualiza Git, não constrói imagens, não modifica usuários, senhas, banco, volumes, certificado ou firewall. A aplicação da configuração recria apenas o backend, com uma breve interrupção. Cada domínio mantém sua própria sessão no navegador.

## 1. Preparar e conferir sem reiniciar serviços

Na VPS, em `/opt/sistema-producao`, executar o bloco inteiro. Ele não mostra variáveis privadas e só grava o override depois de conferir a imagem e as demais variáveis do backend.

```bash
cd /opt/sistema-producao
python3 - <<'PY'
import json, os, pathlib, subprocess
from urllib.parse import urlsplit

def executar(args, entrada=None):
    r = subprocess.run(args, input=entrada, capture_output=True,
                       text=True, timeout=45)
    if r.returncode != 0:
        raise RuntimeError()
    return r.stdout

def ambiente(lista):
    return dict(x.split('=', 1) for x in (lista or []) if '=' in x)

try:
    raiz = pathlib.Path('/opt/sistema-producao')
    destino = raiz / 'docker-compose.cors.yml'
    if pathlib.Path.cwd().resolve() != raiz or destino.exists():
        print('PARE: diretório incorreto ou override CORS já existente.')
        raise SystemExit(1)

    atual = json.loads(executar(['docker', 'inspect', 'sistema-backend']))[0]
    env = ambiente(atual['Config'].get('Env'))
    if urlsplit(env['DATABASE_URL']).username != 'ferramad_app':
        raise RuntimeError()

    arquivos = ['docker-compose.yml', 'docker-compose.site.yml',
                'docker-compose.release.yml', 'docker-compose.db-runtime.yml',
                'docker-compose.ports-security.yml']
    labels = atual['Config'].get('Labels') or {}
    ativos = labels.get('com.docker.compose.project.config_files', '').split(',')
    if ativos != [str(raiz / nome) for nome in arquivos]:
        print('PARE: o contexto ativo difere dos cinco Compose conferidos.')
        raise SystemExit(1)

    origens = [x.strip() for x in env.get('CORS_ORIGINS', '').split(',') if x.strip()]
    adicionais = ['https://ferramad.com.br', 'https://www.ferramad.com.br',
                  'https://sistema.ferramad.com.br']
    if not origens:
        raise RuntimeError()
    for origem in origens + adicionais:
        u = urlsplit(origem)
        if u.scheme != 'https' or not u.hostname or u.username or u.password or u.path or u.query or u.fragment or '*' in origem:
            raise RuntimeError()
    novas = list(dict.fromkeys(origens + adicionais))
    valor = ','.join(novas)
    conteudo = 'services:\n  backend:\n    environment:\n      CORS_ORIGINS: ' + json.dumps(valor) + '\n'

    comando = ['docker', 'compose', '-p', 'sistema-producao',
               '--env-file', '.env', '--env-file', '.env.db-runtime']
    for nome in arquivos:
        comando += ['-f', nome]
    candidato = json.loads(executar(comando + ['-f', '-', 'config', '--format', 'json'], conteudo))
    backend = candidato['services']['backend']
    imagem = json.loads(executar(['docker', 'image', 'inspect', backend['image']]))[0]
    if imagem['Id'] != atual['Image']:
        print('PARE: a imagem candidata difere da publicada.')
        raise SystemExit(1)
    esperado = ambiente(imagem['Config'].get('Env'))
    for chave, v in backend.get('environment', {}).items():
        if v is None:
            esperado.pop(chave, None)
        else:
            esperado[chave] = str(v)
    if esperado.get('CORS_ORIGINS') != valor:
        raise RuntimeError()
    if {k:v for k,v in env.items() if k != 'CORS_ORIGINS'} != {k:v for k,v in esperado.items() if k != 'CORS_ORIGINS'}:
        print('PARE: outras variáveis seriam alteradas; valores omitidos.')
        raise SystemExit(1)

    fd = os.open(str(destino), os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as arquivo:
        arquivo.write(conteudo)
    print('OK: mesma imagem e demais variáveis preservadas.')
    print('Origens acrescentadas:', ', '.join(x for x in novas if x not in origens))
    print('Override preparado; nenhum serviço foi reiniciado.')
except Exception:
    print('PARE: verificação não concluída; detalhes omitidos para proteger credenciais.')
    raise SystemExit(1)
PY
```

Se houver erro, não executar a etapa seguinte. Não apagar nem sobrescrever um arquivo existente para contornar a conferência.

## 2. Aplicar somente o CORS na imagem já publicada

Continuar apenas após o resultado OK da etapa 1. A função abaixo acrescenta o sexto arquivo aos cinco atuais e mantém os dois ambientes privados existentes.

```bash
seguro() {
  docker compose -p sistema-producao \
    --env-file .env \
    --env-file .env.db-runtime \
    -f docker-compose.yml \
    -f docker-compose.site.yml \
    -f docker-compose.release.yml \
    -f docker-compose.db-runtime.yml \
    -f docker-compose.ports-security.yml \
    -f docker-compose.cors.yml "$@"
}

seguro config --quiet &&
seguro up -d --no-deps --no-build --pull never \
  --wait --wait-timeout 120 backend
```

Não recriar PostgreSQL, frontend ou site para esta correção. Não omitir os overrides de conexão, portas e CORS nas operações seguintes.

## 3. Conferir sem enviar senha

```bash
curl -fsS https://ferramad.com.br/api/health

for origem in https://ferramad.com https://ferramad.com.br https://www.ferramad.com.br https://sistema.ferramad.com.br; do
  printf '\nOrigem: %s\n' "$origem"
  curl -sS -o /dev/null -D - -X OPTIONS \
    -H "Origin: $origem" \
    -H 'Access-Control-Request-Method: POST' \
    -H 'Access-Control-Request-Headers: content-type' \
    https://ferramad.com.br/api/auth/login
done
```

Esperado: saúde OK; preflight 204 e `Access-Control-Allow-Origin` correspondente a cada origem. Não testar login automático com senhas em argumentos. Testar os acessos pelo navegador, preferencialmente em janela privativa; as sessões dos domínios não são compartilhadas.

Depois de validar, incluir `docker-compose.cors.yml` no próximo backup privado de configurações. Os backups anteriores continuam válidos para o estado que registram. Não é necessário renovar certificados, trocar DNS, alterar usuários ou publicar a revisão do site para corrigir o CORS.

Se a correção falhar, interromper e conferir somente a mensagem de erro. Não usar o retorno antigo que remove os overrides de banco e segurança. O código e as imagens continuam os mesmos; retornar CORS não exige restaurar dados ou senhas.
