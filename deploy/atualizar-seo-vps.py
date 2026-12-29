#!/usr/bin/env python3
"""Publicação em duas etapas; nunca altera PostgreSQL, credenciais ou o proxy do host."""
import argparse
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.parse import urlsplit

RAIZ = Path('/opt/sistema-producao')
COMPOSE = ['docker-compose.yml', 'docker-compose.site.yml',
           'docker-compose.release.yml', 'docker-compose.db-runtime.yml',
           'docker-compose.ports-security.yml', 'docker-compose.cors.yml',
           'docker-compose.ferramad-update.yml']
PRIVADOS = ['.env', '.env.db-runtime', '.env.postgres-admin-password']
NOMES = {'backend': 'sistema-backend', 'frontend': 'sistema-frontend',
         'site': 'sistema-producao-site-1', 'postgres': 'sistema-postgres'}
ANTIGAS = {'backend': 'ferramad-backend:f1f4052ff40c',
           'frontend': 'ferramad-frontend:f1f4052ff40c',
           'site': 'ferramad-site:122126a50603'}


def exigir(ok, mensagem):
    if not ok:
        raise RuntimeError(mensagem)


def executar(args, log=None, timeout=60):
    r = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    if log:
        log.write_text(r.stdout + '\n' + r.stderr)
    exigir(r.returncode == 0, 'Comando falhou; detalhes não exibidos. ' +
           ('Consulte o log privado: ' + str(log) if log else 'Pare para conferir.'))
    return r.stdout


def contexto(ultimo=None):
    args = ['docker', 'compose', '--project-directory', str(RAIZ),
            '-p', 'sistema-producao', '--env-file', '.env',
            '--env-file', '.env.db-runtime']
    for f in COMPOSE[:-1] + [str(ultimo or COMPOSE[-1])]:
        args += ['-f', f]
    return args


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True,
                                    separators=(',', ':')).encode()).hexdigest()


def configuracao(ultimo=None):
    return json.loads(executar(contexto(ultimo) + ['config', '--format', 'json']))


def sem_imagens(config):
    c = copy.deepcopy(config)
    for nome in ANTIGAS:
        c['services'][nome]['image'] = '<imagem>'
    return c


def arquivos_seguranca():
    # Inclui Compose base/overrides e as credenciais; só digests vão ao estado privado.
    return {f: hashlib.sha256((RAIZ / f).read_bytes()).hexdigest()
            for f in COMPOSE[:-1] + PRIVADOS}


def runtime():
    itens = json.loads(executar(['docker', 'inspect', *NOMES.values()]))
    return {nome: next(i for i in itens if i['Name'] == '/' + container)
            for nome, container in NOMES.items()}


def fingerprint_runtime(itens):
    return digest({n: {'id': i['Id'], 'image': i['Image'],
                       'env': i['Config'].get('Env'), 'mounts': i['Mounts'],
                       'ports': i['HostConfig'].get('PortBindings'),
                       'restart': i['HostConfig'].get('RestartPolicy')}
                   for n, i in itens.items()})


def conferir_seguranca(config, itens):
    for nome, (publica, interna) in {
        'backend': (3333, 3333), 'frontend': (5173, 80), 'site': (8080, 80)
    }.items():
        s = config['services'][nome]
        portas = s.get('ports') or []
        exigir(len(portas) == 1 and portas[0].get('host_ip') == '127.0.0.1'
               and str(portas[0]['published']) == str(publica)
               and portas[0]['target'] == interna,
               'Portas Compose diferentes das aprovadas.')
        exigir(itens[nome]['HostConfig'].get('PortBindings') == {
            str(interna) + '/tcp': [{'HostIp': '127.0.0.1', 'HostPort': str(publica)}]
        }, 'Portas ativas diferentes das aprovadas.')
    exigir(not config['services']['postgres'].get('ports')
           and not itens['postgres']['HostConfig'].get('PortBindings'),
           'PostgreSQL com porta publicada.')
    for nome, destino, volume in [
        ('backend', '/app/uploads', 'sistema-producao_uploads_data'),
        ('postgres', '/var/lib/postgresql/data', 'sistema-producao_postgres_data')
    ]:
        v = next(v for v in config['services'][nome]['volumes'] if v['target'] == destino)
        exigir(v['type'] == 'volume' and config['volumes'][v['source']]['name'] == volume,
               'Volume Compose diferente do original.')
        exigir(any(m['Destination'] == destino and m.get('Name') == volume
                   for m in itens[nome]['Mounts']), 'Volume ativo diferente do original.')
    for nome, i in itens.items():
        exigir(i['State']['Running'], 'Há serviço parado; pare para conferir.')
        exigir(config['services'][nome].get('restart') == 'always'
               and i['HostConfig']['RestartPolicy']['Name'] == 'always',
               'Política de reinício diferente da aprovada.')
        ambiente = dict(v.split('=', 1) for v in i['Config'].get('Env', []) if '=' in v)
        exigir(all(ambiente.get(k) == str(v) for k, v in
                   config['services'][nome].get('environment', {}).items() if v is not None),
               'Variáveis Compose e contêiner ativo divergentes; valores omitidos.')
    exigir(urlsplit(config['services']['backend']['environment']['DATABASE_URL']).username
           == 'ferramad_app', 'Conexão da aplicação não usa ferramad_app.')
    pg = json.loads(executar(['docker', 'image', 'inspect',
                             config['services']['postgres']['image']]))[0]
    exigir(pg['Id'] == itens['postgres']['Image'], 'Imagem PostgreSQL divergente.')


def nova_proposta(texto, revisao):
    exigir(bool(re.fullmatch(r'[a-f0-9]{12}', revisao)), 'Revisão inválida.')
    novo = texto
    for nome, antiga in ANTIGAS.items():
        padrao = re.compile(r'(?m)^([ \t]*image:[ \t]*)' + re.escape(antiga) + r'([ \t]*(?:#.*)?)$')
        exigir(len(padrao.findall(novo)) == 1, 'Imagem anterior inesperada no sétimo Compose.')
        novo = padrao.sub(lambda m: m[1] + 'ferramad-' + nome + ':' + revisao + m[2], novo)
    return novo


def preparar():
    exigir(not executar(['git', 'status', '--porcelain', '--untracked-files=no']).strip(),
           'Há alterações rastreadas no Git; nada foi preparado.')
    config = configuracao()
    itens = runtime()
    conferir_seguranca(config, itens)
    exigir(all(itens[n]['Config']['Image'] == imagem == config['services'][n]['image']
               for n, imagem in ANTIGAS.items()),
           'As imagens ativas diferem da versão anterior conhecida.')
    for n, tag in ANTIGAS.items():
        imagem = json.loads(executar(['docker', 'image', 'inspect', tag]))[0]
        exigir(imagem['Id'] == itens[n]['Image'], 'Etiqueta antiga não corresponde à imagem ativa.')
    commit = executar(['git', 'rev-parse', 'HEAD']).strip()
    revisao = commit[:12]
    pasta = Path(tempfile.mkdtemp(prefix='ferramad-publicacao-seo-', dir='/root/backups'))
    atual = RAIZ / COMPOSE[-1]
    exigir(not atual.is_symlink(), 'Sétimo Compose é link simbólico; conferir.')
    shutil.copy2(atual, pasta / 'compose-anterior.yml')
    proposta = pasta / 'compose-proposto.yml'
    proposta.write_text(nova_proposta(atual.read_text(), revisao))
    futuro = configuracao(proposta)
    exigir(sem_imagens(config) == sem_imagens(futuro),
           'A proposta muda algo além das três imagens.')
    for nome in ANTIGAS:
        exigir(futuro['services'][nome]['image'] == 'ferramad-' + nome + ':' + revisao,
               'Imagem proposta inválida.')
    estado = {'commit': commit, 'config': digest(sem_imagens(config)),
              'seguranca': arquivos_seguranca(), 'runtime': fingerprint_runtime(itens),
              'postgresId': itens['postgres']['Id'], 'postgresImage': itens['postgres']['Image'],
              'antes': {n: {'tag': i['Config']['Image'], 'id': i['Image']}
                        for n, i in itens.items() if n in ANTIGAS}, 'depois': {}}
    (pasta / 'estado.json').write_text(json.dumps(estado, indent=2))
    print('Plano privado: ' + str(pasta), flush=True)
    for nome in ANTIGAS:
        print('Construindo somente ' + nome + ' (sem publicar)...', flush=True)
        executar(contexto(proposta) + ['build', nome], pasta / ('build-' + nome + '.log'), 1800)
        tag = futuro['services'][nome]['image']
        imagem = json.loads(executar(['docker', 'image', 'inspect', tag]))[0]
        estado['depois'][nome] = {'tag': tag, 'id': imagem['Id']}
    exigir(fingerprint_runtime(runtime()) == estado['runtime'],
           'Contêineres mudaram durante a preparação; conferir antes de publicar.')
    exigir(arquivos_seguranca() == estado['seguranca'], 'Configurações de segurança mudaram.')
    (pasta / 'estado.json').write_text(json.dumps(estado, indent=2))
    (pasta / 'PREPARADO_OK').touch()
    print(json.dumps({'modo': 'PREPARAÇÃO SEM PUBLICAÇÃO', 'plano': str(pasta),
                      'imagensAntes': ANTIGAS,
                      'imagensDepois': {n: v['tag'] for n, v in estado['depois'].items()},
                      'segurancaPortasVolumes': 'conferidos e preservados',
                      'bancoMigracoesCadastros': 'sem alteração'}, ensure_ascii=False, indent=2))


def aplicar(pasta, retorno=False):
    pasta = Path(pasta).resolve()
    exigir(pasta.parent == Path('/root/backups') and pasta.name.startswith('ferramad-publicacao-seo-'),
           'Pasta do plano inválida.')
    exigir((pasta / 'PREPARADO_OK').is_file(), 'Preparação não foi concluída.')
    estado = json.loads((pasta / 'estado.json').read_text())
    exigir(executar(['git', 'rev-parse', 'HEAD']).strip() == estado['commit'], 'Commit mudou desde a preparação.')
    exigir(not executar(['git', 'status', '--porcelain', '--untracked-files=no']).strip(),
           'Há alterações rastreadas no código.')
    exigir(arquivos_seguranca() == estado['seguranca'], 'Configuração de segurança mudou; pare para conferir.')
    exigir(digest(sem_imagens(configuracao())) == estado['config'], 'Configuração Compose mudou.')
    atual = RAIZ / COMPOSE[-1]
    exigir(not atual.is_symlink(), 'Sétimo Compose é link simbólico; conferir.')
    esperado = pasta / ('compose-proposto.yml' if retorno else 'compose-anterior.yml')
    exigir(atual.read_bytes() == esperado.read_bytes(), 'Sétimo Compose mudou; pare para conferir.')
    if not retorno:
        itens = runtime()
        exigir(fingerprint_runtime(itens) == estado['runtime'], 'Contêineres mudaram desde a preparação.')
        conferir_seguranca(configuracao(), itens)
    imagens = estado['antes'] if retorno else estado['depois']
    for v in imagens.values():
        i = json.loads(executar(['docker', 'image', 'inspect', v['tag']]))[0]
        exigir(i['Id'] == v['id'], 'Imagem foi substituída após a preparação.')
    origem = pasta / ('compose-anterior.yml' if retorno else 'compose-proposto.yml')
    destino_config = configuracao(origem)
    exigir(digest(sem_imagens(destino_config)) == estado['config'],
           'O arquivo do plano muda configurações além das imagens.')
    exigir(all(destino_config['services'][n]['image'] == v['tag'] for n, v in imagens.items()),
           'Imagens do arquivo do plano diferentes das conferidas.')
    temporario = atual.with_name(atual.name + '.seo-temporario')
    exigir(not temporario.exists(), 'Arquivo temporário já existe; pare para conferir.')
    try:
        with temporario.open('xb') as f:
            f.write(origem.read_bytes())
        os.chmod(temporario, atual.stat().st_mode & 0o777)
        os.chown(temporario, atual.stat().st_uid, atual.stat().st_gid)
        os.replace(temporario, atual)
    finally:
        if temporario.exists():
            temporario.unlink()
    acao = 'retorno' if retorno else 'publicacao'
    executar(contexto() + ['config', '--quiet'])
    print('Aplicando somente backend, frontend e site...', flush=True)
    executar(contexto() + ['up', '-d', '--no-deps', '--no-build', '--pull', 'never',
                          '--wait', '--wait-timeout', '180', 'backend', 'frontend', 'site'],
             pasta / (acao + '.log'), 240)
    itens = runtime()
    conferir_seguranca(configuracao(), itens)
    exigir(itens['postgres']['Id'] == estado['postgresId'] and
           itens['postgres']['Image'] == estado['postgresImage'], 'PostgreSQL mudou; conferir.')
    for n, v in imagens.items():
        exigir(itens[n]['Image'] == v['id'], 'Imagem ativa diferente da preparada.')
    exigir(arquivos_seguranca() == estado['seguranca'], 'Configuração de segurança mudou.')
    (pasta / ('RETORNO_OK' if retorno else 'PUBLICADO_OK')).touch()
    print('OK: ' + acao + ' concluída; PostgreSQL, ambiente, portas e volumes conferidos.')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('acao', choices=['preparar', 'publicar', 'retornar'])
    p.add_argument('plano', nargs='?')
    args = p.parse_args()
    os.umask(0o077)
    exigir(os.geteuid() == 0 and Path.cwd().resolve() == RAIZ, 'Execute como root em /opt/sistema-producao.')
    for f in COMPOSE + PRIVADOS:
        exigir((RAIZ / f).is_file(), 'Arquivo operacional obrigatório ausente.')
    if args.acao == 'preparar':
        Path('/root/backups').mkdir(mode=0o700, exist_ok=True)
        preparar()
    else:
        exigir(bool(args.plano), 'Informe a pasta exata do plano preparado.')
        aplicar(args.plano, args.acao == 'retornar')


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, OSError, ValueError, KeyError, StopIteration, subprocess.SubprocessError) as erro:
        # Nunca imprimir stderr do Compose/inspect, URLs do banco ou ambientes.
        print('PARE: ' + (str(erro) if isinstance(erro, RuntimeError) else
                         'Falha de consulta/validação; detalhes privados omitidos.'))
        raise SystemExit(1)
