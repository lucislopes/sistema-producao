"""Testes isolados: não consultam Docker, VPS, banco ou arquivos privados."""
import copy
import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('publicacao', Path(__file__).with_name('atualizar-seo-vps.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


def fixture():
    config = {'services': {}, 'volumes': {'uploads_data': {'name': 'sistema-producao_uploads_data'},
                                        'postgres_data': {'name': 'sistema-producao_postgres_data'}}}
    itens = {}
    for n in m.NOMES:
        env = {'DATABASE_URL': 'postgresql://ferramad_app:valor-ficticio@postgres/base'} if n == 'backend' else {}
        config['services'][n] = {'image': 'postgres:16' if n == 'postgres' else m.ANTIGAS[n],
                                 'restart': 'always', 'environment': env, 'volumes': []}
        itens[n] = {'Id': n, 'Image': n + '-image', 'Config': {'Image': config['services'][n]['image'],
                    'Env': [k + '=' + v for k, v in env.items()]}, 'State': {'Running': True},
                    'HostConfig': {'PortBindings': {}, 'RestartPolicy': {'Name': 'always'}}, 'Mounts': []}
    for n, (publica, interna) in {'backend': (3333, 3333), 'frontend': (5173, 80), 'site': (8080, 80)}.items():
        config['services'][n]['ports'] = [{'host_ip': '127.0.0.1', 'published': str(publica), 'target': interna}]
        itens[n]['HostConfig']['PortBindings'] = {str(interna) + '/tcp': [{'HostIp': '127.0.0.1', 'HostPort': str(publica)}]}
    for n, alvo, origem in [('backend', '/app/uploads', 'uploads_data'), ('postgres', '/var/lib/postgresql/data', 'postgres_data')]:
        config['services'][n]['volumes'] = [{'type': 'volume', 'source': origem, 'target': alvo}]
        itens[n]['Mounts'] = [{'Destination': alvo, 'Name': config['volumes'][origem]['name']}]
    return config, itens


class PublicacaoTest(unittest.TestCase):
    def test_contexto_sempre_preserva_sete_compose_e_dois_ambientes(self):
        args = m.contexto('/root/backups/plano/compose-proposto.yml')
        self.assertEqual(args.count('-f'), 7)
        self.assertEqual(args.count('--env-file'), 2)
        for f in m.COMPOSE[:-1]:
            self.assertIn(f, args)
        self.assertEqual(args[-1], '/root/backups/plano/compose-proposto.yml')

    def test_substitui_somente_as_imagens_esperadas(self):
        texto = 'services:\n' + ''.join('  ' + n + ':\n    image: ' + tag + '\n' for n, tag in m.ANTIGAS.items())
        novo = m.nova_proposta(texto, 'abcdef123456')
        for n in m.ANTIGAS:
            self.assertIn('ferramad-' + n + ':abcdef123456', novo)
        for n, antiga in m.ANTIGAS.items():
            novo = novo.replace('ferramad-' + n + ':abcdef123456', antiga)
        self.assertEqual(novo, texto)

    def test_rejeita_imagem_desconhecida_ausente_duplicada_e_revisao_invalida(self):
        texto = '\n'.join('image: ' + t for t in m.ANTIGAS.values())
        for entrada in [texto.replace('f1f4052ff40c', 'outra'), texto + '\nimage: ' + m.ANTIGAS['site'], 'services: {}']:
            with self.subTest(entrada=entrada), self.assertRaises(RuntimeError):
                m.nova_proposta(entrada, 'abcdef123456')
        with self.assertRaises(RuntimeError):
            m.nova_proposta(texto, 'main;comando')

    def test_comparacao_ignora_somente_imagens_das_tres_aplicacoes(self):
        config, _ = fixture()
        futuro = copy.deepcopy(config)
        futuro['services']['site']['image'] = 'nova'
        self.assertEqual(m.sem_imagens(config), m.sem_imagens(futuro))
        futuro['services']['postgres']['image'] = 'outro'
        self.assertNotEqual(m.sem_imagens(config), m.sem_imagens(futuro))

    def test_nao_ignora_credenciais_cors_volumes_ou_portas(self):
        config, _ = fixture()
        for chave in ['environment', 'volumes', 'ports']:
            futuro = copy.deepcopy(config)
            futuro['services']['backend'][chave] = {'outro': 'valor'}
            self.assertNotEqual(m.digest(m.sem_imagens(config)), m.digest(m.sem_imagens(futuro)))

    def test_configuracao_correta_passaria_sem_expor_ambiente(self):
        config, itens = fixture()
        with patch.object(m, 'executar', return_value=json.dumps([{'Id': 'postgres-image'}])):
            m.conferir_seguranca(config, itens)

    def test_barra_porta_publica_banco_exposto_volume_trocado_e_usuario_admin(self):
        for erro in ['porta', 'postgres', 'volume', 'usuario', 'reinicio']:
            config, itens = fixture()
            if erro == 'porta':
                config['services']['site']['ports'][0]['host_ip'] = '::'
            elif erro == 'postgres':
                config['services']['postgres']['ports'] = [{'published': '5432'}]
            elif erro == 'volume':
                config['volumes']['postgres_data']['name'] = 'outro'
            elif erro == 'usuario':
                config['services']['backend']['environment']['DATABASE_URL'] = 'postgresql://postgres:valor-ficticio@postgres/base'
                itens['backend']['Config']['Env'] = ['DATABASE_URL=' + config['services']['backend']['environment']['DATABASE_URL']]
            else:
                config['services']['backend']['restart'] = 'no'
            with self.subTest(erro=erro), patch.object(m, 'executar', return_value=json.dumps([{'Id': 'postgres-image'}])), self.assertRaises(RuntimeError):
                m.conferir_seguranca(config, itens)

    def test_detecta_recriacao_e_mudanca_de_ambiente(self):
        _, itens = fixture()
        antes = m.fingerprint_runtime(itens)
        itens['postgres']['Id'] = 'recriado'
        self.assertNotEqual(antes, m.fingerprint_runtime(itens))
        itens['postgres']['Id'] = 'postgres'
        itens['backend']['Config']['Env'].append('CORS_ORIGINS=outro')
        self.assertNotEqual(antes, m.fingerprint_runtime(itens))


if __name__ == '__main__':
    unittest.main()
