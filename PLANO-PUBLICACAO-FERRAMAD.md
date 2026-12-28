# Atualização Ferramad — revisão antes de publicar

Domínio oficial confirmado: **https://ferramad.com.br/**. Repositório: **https://github.com/lucislopes/sistema-producao**. Branch de preparação: **codex/preparacao-site-vps**. O envio de código para essa branch não publica a aplicação na VPS. O usuário executará a atualização no servidor após conferir esta proposta.

## O que foi confirmado por leitura em produção

- O domínio resolve para a VPS `187.77.58.213` e já atende HTTPS. Não contratar outro domínio, criar subdomínios ou trocar DNS/certificado nesta atualização.
- Site, API e entradas `sistema.ferramad.com` e `sistema.ferramad.com.br` respondem. O `sistemaUrl` cadastrado é `https://sistema.ferramad.com/` e será preservado.
- A configuração pública informa `siteUrl=https://ferramad.com/`. A proposta corrige somente esse campo para `https://ferramad.com.br/`, conforme o domínio confirmado pelo usuário.
- A API aceita `Origin: https://ferramad.com` e `https://sistema.ferramad.com` (204), mas rejeita `https://ferramad.com.br` e `https://sistema.ferramad.com.br` (500). É necessário acrescentar a origem oficial à lista existente, sem remover entradas. Se o acesso operacional também utilizar o alias `.com.br`, acrescentar essa origem adicional após confirmar seu uso.
- Há seis produtos, três categorias, nove páginas e cinco publicações ativas no conteúdo público de produção. A logo de produção difere da local. Esses dados e arquivos não serão substituídos por uma exportação local.
- O sitemap de produção ainda retorna 404; a atualização inclui sua rota e o encaminhamento pelo Nginx do site. A inspeção interna de pastas, imagens, volumes e migrações será executada pelo usuário; não houve autenticação SSH nem alteração remota.

## O que muda no código

- Atendimento público pelo WhatsApp, mensagens contextuais, fichas de produtos, filtros e lista opcional de interesse. O site deixa de registrar novos orçamentos/protocolos; o histórico existente permanece disponível no painel.
- Indicadores agregados de cliques, separados de vendas. A visão principal destaca produto, serviço, promoção e origem; conversão fica apenas no histórico fechado por padrão.
- Cortecloud, consulta de pedidos, convites e Área do Cliente preservados.
- SEO, metadados no HTML via SSI, canonical, sitemap, robots, privacidade administrável e espaçamento dos cartões de serviços.
- Builds Docker passam a usar `npm ci`, respeitando os arquivos de lock. O cliente Prisma é gerado no build Linux.
- Scripts antigos de exportação/importação deixam de impor domínios da Biomadeira. **Eles não fazem parte do procedimento de atualização de uma instalação que já possui conteúdo.**

## O que muda no banco e na configuração

A migração nova desta revisão, `20261228010000_interesse_whatsapp`, cria apenas a tabela de contadores diários. Não modifica clientes, usuários, pedidos ou tabelas financeiras. A branch também contém migrações das revisões anteriores: antes de aplicar, comparar **todas** com `_prisma_migrations` da instalação existente. Não pressupor que a VPS tenha o mesmo histórico do computador local.

Proposta de configuração em [deploy/ferramad-proposta.json](deploy/ferramad-proposta.json):

1. Corrigir `siteUrl` de `.com` para `.com.br`.
2. Acrescentar `https://ferramad.com.br` a `CORS_ORIGINS`, mantendo todas as origens existentes. Não substituir a lista por um exemplo ou substituir o `.env` inteiro.
3. Preencher o texto de privacidade proposto **somente se o campo atual estiver vazio**. O texto está em [deploy/privacidade-ferramad.txt](deploy/privacidade-ferramad.txt), para conferência da empresa antes de aplicar.
4. Preservar `sistemaUrl`, contatos, identidade, horários, redes, conteúdo, opções da lista e da medição, `JWT_SECRET`, `DATABASE_URL`, configurações de integrações e demais variáveis existentes. As opções locais não serão copiadas automaticamente para produção.

Não transferir banco local, cliques de teste, senhas, clientes, pedidos, preços ou disponibilidade. Os contadores de teste existentes no computador não são dados da VPS.

## Primeiro comando: conferência sem alterar a aplicação

Na pasta real da instalação atual na VPS, confira o estado do Git antes de obter a branch. Preserve quaisquer alterações locais; não usar checkout forçado, reset ou limpeza.

```bash
git status --short
git remote -v
git fetch origin codex/preparacao-site-vps
```

Para executar a conferência sem trocar a branch nem alterar o código ativo:

```bash
git show origin/codex/preparacao-site-vps:deploy/conferir-vps.sh | bash
```

O script apresenta commit, branch, serviços, imagens, projeto Compose, diretório, volumes, variáveis públicas relevantes, contagens e migrações aplicadas. Não mostra senhas, tokens ou o `.env` completo. Execute dentro da instalação correta e traga essa saída para conferir os comandos finais de atualização.

## Procedimento operacional depois da conferência

Esta sequência exige revisão dos arquivos Compose e nomes reais encontrados acima. O `docker-compose.yml` do repositório contém valores de desenvolvimento; **não utilizá-lo para substituir a configuração efetiva da VPS**. Preservar o mesmo projeto Compose, `.env`, arquivos de override, rede e volumes atualmente montados.

1. Registrar o commit e os IDs das imagens atuais. Criar backup privado do banco, uploads, `.env` e proxy usando a instalação existente; conferir o dump com `pg_restore --list`. Não publicar esses backups no GitHub.
2. Com a árvore de trabalho conferida, atualizar o código pela branch revisada. Se a instalação tiver alterações locais no Compose/proxy, preservá-las e reconciliá-las antes do build. Nenhum comando de reset ou substituição automática está previsto.
3. Construir apenas backend, frontend e site com o Compose de produção preservado. Para o frontend, manter a API em `/api`. Não recriar o PostgreSQL.
4. Consultar `prisma migrate status` usando a nova imagem e revisar as pendências. Após backup, aplicar somente as migrações conferidas com `prisma migrate deploy`.
5. Conferir `CORS_ORIGINS` efetivo no backend e acrescentar a origem oficial na fonte de configuração atual. Um valor candidato pode ser calculado sem gravação:

```bash
docker compose exec -T backend node -e 'const atuais=(process.env.CORS_ORIGINS||"").split(",").map(s=>s.trim()).filter(Boolean); console.log([...new Set([...atuais,"https://ferramad.com.br"])].join(","))'
```

6. Executar primeiro a **simulação de configuração** abaixo. Depois de comparar a saída com esta proposta e aprovar o texto, usar a mesma chamada com `--aplicar`. Ela só altera `siteUrl` e preenche privacidade vazia; não inicializa tabelas, não importa conteúdo e não ativa opções por conta própria.

```bash
docker compose run --rm --no-deps -v "$PWD/deploy:/proposta:ro" backend node scripts/prepararConfiguracaoSite.js /proposta/ferramad-proposta.json
```

7. Atualizar somente os serviços de aplicação, sem reiniciar/recriar o serviço PostgreSQL e sem mudar os volumes. O proxy HTTPS externo permanece; o Nginx do serviço site recebe SSI e rotas de sitemap/robots. Validar configurações antes de recarregar o proxy externo, se ele precisar de algum ajuste.
8. Validar domínio, API com a origem `.com.br`, imagens, WhatsApp, login do sistema e do cliente, pedidos e contagens. Conferir `sitemap.xml`, `robots.txt`, canonical e compartilhamento. Medição e lista podem ser habilitadas pelo painel depois de decidir as opções de produção.

Comandos `docker compose` acima pressupõem o mesmo contexto e os mesmos arquivos/projeto da instalação atual. A conferência inicial é necessária antes de usar os comandos operacionais.

## Retorno

Guardar as imagens anteriores para retornar apenas o código, preservando o banco e uploads. A tabela nova de contadores pode permanecer ao retornar uma versão anterior. Não restaurar um dump sobre pedidos recebidos depois do backup como retorno comum. Não usar `down -v`, `volume rm`, `migrate reset`, `db push`, `seed` ou restauração do banco local em produção.

## Pendências locais resolvidas

- Backend local reiniciado de forma controlada; `prisma generate` concluído e API saudável.
- `siteUrl` da prévia preenchido com `http://127.0.0.1:5180/`, mantendo os testes e convites locais no computador. O domínio oficial aparece na proposta de produção, e não em links que enviariam testes locais à VPS.
- Sitemap local retorna 200. Texto de privacidade proposto aparece na prévia e permanece administrável.
- Lista de interesse e medição local continuam ativas. Dados de produção não foram alterados.

O pacote local de código pode ser produzido com `node scripts/preparar-release-ferramad.mjs` após adicionar ao Git somente os arquivos revisados. O pacote fica em `backups/`, com manifesto SHA-256 e patch, sem banco, uploads, `.env`, logs, cópias ZIP ou dados de teste.

## Validação da preparação

- 156 testes de backend aprovados com PostgreSQL local, incluindo limites, concorrência e ensaio de configuração com rollback; nenhum ignorado.
- 22 testes do site e 13 testes do painel aprovados: **191 testes no total**.
- Lint do frontend sem erros; permanecem 95 avisos do código existente. As cópias locais não rastreadas foram excluídas dessa conferência e do pacote.
- Builds locais do frontend e do site aprovados. As três imagens Docker — backend, frontend e site — foram construídas a partir do pacote de código sem arquivos privados.
- Prisma gerado no Windows e na imagem Linux; carregamento do motor Linux confirmado em rede isolada.
- Testes do backend na imagem Linux: 139 aprovados, 17 de banco ignorados por não haver banco nesse teste; os módulos compartilhados do site foram montados somente para leitura. Os testes de banco já passaram na suíte local completa.
- Nginx da imagem nova validado em contêiner temporário: SSI, parâmetros de metadados, fallback, robots e sitemap.
- Os arquivos preparados para o Git passaram por conferência de nomes e marcadores de chaves privadas/tokens. Os arquivos temporários do usuário foram preservados fora da atualização.

Nenhum teste de preparação publicou a aplicação ou gravou dados na VPS.
