# Atualização Ferramad — revisão antes de publicar

Domínio oficial confirmado: **https://ferramad.com.br/**. Repositório: **https://github.com/lucislopes/sistema-producao**. Branch de preparação: **codex/preparacao-site-vps**. O envio de código para essa branch não publica a aplicação na VPS. O usuário executará a atualização no servidor após conferir esta proposta.

**Estado da preparação:** as saídas da VPS fornecidas pelo usuário confirmaram as imagens, volumes e configurações efetivas. O usuário aplicou a manutenção de segurança, confirmou a conexão `ferramad_app` sem privilégios administrativos, a troca da senha de `postgres`, as portas restritas e o teste local de restauração. A revisão do site ainda não foi publicada. A [auditoria](AUDITORIA-PRODUCAO-FERRAMAD.md) distingue leitura externa, evidências fornecidas e conferências pendentes.

**CORS resolvido antes da publicação:** depois do diagnóstico 204/500, o usuário aplicou o [roteiro de correção do login](deploy/CORRIGIR-LOGIN-DOMINIOS.md), compartilhou preflight 204 para as quatro origens e confirmou os dois logins `.com.br`. A revisão do site continua sem publicação. Manter o sexto override `docker-compose.cors.yml`.

**Comandos operacionais atuais:** seguir o [roteiro de atualização da VPS](deploy/ATUALIZAR-VPS-FERRAMAD.md). Ele preserva os seis arquivos ativos, acrescenta um sétimo apenas para as imagens novas, separa construção/conferência da aplicação e oferece retorno somente das imagens. Não reutilizar exemplos operacionais antigos sem esses overrides.

## O que foi confirmado por leitura em produção

- O domínio resolve para a VPS `187.77.58.213` e já atende HTTPS. Não contratar outro domínio, criar subdomínios ou trocar DNS/certificado nesta atualização.
- Site, API e entradas `sistema.ferramad.com` e `sistema.ferramad.com.br` respondem. O `sistemaUrl` cadastrado é `https://sistema.ferramad.com/` e será preservado.
- A configuração pública informa `siteUrl=https://ferramad.com/`. A proposta corrige somente esse campo para `https://ferramad.com.br/`, conforme o domínio confirmado pelo usuário.
- O usuário confirmou preflight 204 para `.com`, raiz `.com.br`, `www` e sistema `.com.br`, além dos dois logins. A correção acrescentou origens explícitas sem remover as anteriores ou usar curinga; preservá-la na publicação.
- Há seis produtos, três categorias, nove páginas e cinco publicações ativas no conteúdo público de produção. A logo de produção difere da local. Esses dados e arquivos não serão substituídos por uma exportação local.
- O sitemap de produção retornou 404 na conferência anterior; a atualização inclui sua rota e o encaminhamento pelo Nginx do site. A inspeção interna foi executada pelo usuário e analisada pelas saídas compartilhadas. Nenhuma publicação foi realizada pelo assistente.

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
   Preservar também a sequência visual da home que o usuário confirmou como correta na produção. A ordem salva atualmente difere da visual porque o JavaScript antigo antepõe seções. O alinhamento explícito `--alinhar-ordem-publicada` compara o cadastro com o snapshot conferido e grava a ordem efetiva sem alterar as seções desativadas. A home nova continua obedecendo ao painel, sem prefixo fixo.
2. Acrescentar `https://ferramad.com.br`, `https://www.ferramad.com.br` e `https://sistema.ferramad.com.br` a `CORS_ORIGINS`, mantendo todas as origens existentes. Não substituir a lista por um exemplo ou substituir o `.env` inteiro.
3. O usuário aprovou o texto em [deploy/privacidade-ferramad.txt](deploy/privacidade-ferramad.txt). Nesta publicação, preencher somente a política vazia com esse texto, preservando qualquer política já cadastrada. O procedimento atual não usa `--somente-url`.
4. Preservar `sistemaUrl`, contatos, identidade, horários, redes, conteúdo, opções da lista e da medição, `JWT_SECRET`, `DATABASE_URL`, configurações de integrações e demais variáveis existentes. As opções locais não serão copiadas automaticamente para produção.

Não transferir banco local, cliques de teste, senhas, clientes, pedidos, preços ou disponibilidade. Os contadores de teste existentes no computador não são dados da VPS.

## Contexto obrigatório após a manutenção de segurança

Projeto: `sistema-producao`; diretório: `/opt/sistema-producao`.

- Ambientes: `.env` e `.env.db-runtime`.
- Compose, nesta ordem: `docker-compose.yml`, `docker-compose.site.yml`, `docker-compose.release.yml`, `docker-compose.db-runtime.yml`, `docker-compose.ports-security.yml` e `docker-compose.cors.yml`. A publicação acrescentará `docker-compose.ferramad-update.yml` no final; o retorno mantém os seis primeiros.
- Segredo adicional: `.env.postgres-admin-password`, montado apenas no PostgreSQL. Não enviar arquivos privados para o Git ou para o computador de desenvolvimento como configuração ativa.
- Volumes: `sistema-producao_postgres_data` e `sistema-producao_uploads_data`; rede: `sistema-producao_default`.
- Backend usa `ferramad_app`; não substituir por uma conexão administrativa. Migrações futuras precisam de conexão administrativa temporária e separada.
- Backend, frontend e site em `127.0.0.1:3333`, `127.0.0.1:5173` e `127.0.0.1:8080`; PostgreSQL sem publicação de porta.

Não reutilizar os comandos antigos que carregavam somente o Compose base ou os três arquivos anteriores. Eles podem descartar as novas restrições e reintroduzir a conexão antiga.

## Conferência do Git sem publicar

Na pasta real da instalação atual na VPS, confira o estado do Git antes de obter a branch. Preserve quaisquer alterações locais; não usar checkout forçado, reset ou limpeza.

```bash
git status --short
git remote -v
git fetch origin codex/preparacao-site-vps
```

Depois do fetch, apresentar `git log --oneline HEAD..origin/codex/preparacao-site-vps` e `git diff --stat HEAD..origin/codex/preparacao-site-vps`. Isso não troca código nem reinicia serviços. O script de conferência original pertence ao contexto anterior e não deve ser usado como autorização para recriar serviços sem os overrides novos.

## Procedimento operacional depois da conferência

Esta sequência exige revisão dos arquivos Compose e nomes reais encontrados acima. O `docker-compose.yml` do repositório contém valores de desenvolvimento; **não utilizá-lo para substituir a configuração efetiva da VPS**. Preservar o mesmo projeto Compose, `.env`, arquivos de override, rede e volumes atualmente montados.

1. Registrar commit e IDs das imagens atuais. Atualizar o backup privado de banco, papéis, uploads, todos os arquivos Compose, os três arquivos privados e proxy/certificados. O usuário confirmou cópia local e teste de restauração bem-sucedido; se houver novas mudanças depois desse ponto, atualizar a cópia. Não publicar backups no GitHub.
2. Com a árvore de trabalho conferida, atualizar o código pela branch revisada. Se a instalação tiver alterações locais no Compose/proxy, preservá-las e reconciliá-las antes do build. Nenhum comando de reset ou substituição automática está previsto.
3. Construir apenas backend, frontend e site com o contexto completo preservado e **novas etiquetas de imagem**, sem sobrescrever as etiquetas das imagens de retorno. Para o frontend, manter a API em `/api`. Não recriar o PostgreSQL.
4. Consultar `prisma migrate status` com a imagem nova e uma conexão administrativa temporária. A conta normal do backend não deve executar DDL. Comparar também checksums antigos e revisar a única migração adicional encontrada pelos nomes: `20261228010000_interesse_whatsapp`. Após backup e aprovação da publicação, aplicar com `prisma migrate deploy`; a senha não deve aparecer em argumentos, saída ou histórico. Preservar a propriedade das tabelas e os privilégios padrão que permitem acesso a `ferramad_app`.
5. Conferir o CORS efetivo após a correção do login. Manter o override de CORS em todos os comandos futuros. Verificar que a tabela nova permite as operações necessárias a `ferramad_app` sem conceder privilégios administrativos.

6. Executar primeiro a simulação com `--alinhar-ordem-publicada`. Depois de comparar a saída com esta proposta, usar a mesma chamada com `--aplicar`. Ela corrige `siteUrl`, preenche somente a privacidade vazia com o texto aprovado e, se necessário, alinha a ordem cadastrada para preservar a sequência visual atual; não inicializa tabelas, não importa conteúdo e não ativa opções por conta própria.

Usar o serviço backend com **todos** os arquivos e ambientes descritos acima, a imagem nova e `deploy` montado somente para leitura. A chamada interna é `node scripts/prepararConfiguracaoSite.js /proposta/ferramad-proposta.json`; sem `--aplicar`, apenas informa as mudanças. Não usar o serviço com sua imagem antiga, que ainda não contém esse script.

7. Atualizar somente os serviços de aplicação, sem reiniciar/recriar o serviço PostgreSQL e sem mudar os volumes. O proxy HTTPS externo permanece; o Nginx do serviço site recebe SSI e rotas de sitemap/robots. Validar configurações antes de recarregar o proxy externo, se ele precisar de algum ajuste.
8. Validar domínio, API com a origem `.com.br`, imagens, WhatsApp, login do sistema e do cliente, pedidos e contagens. Conferir `sitemap.xml`, `robots.txt`, canonical e compartilhamento. Medição e lista podem ser habilitadas pelo painel depois de decidir as opções de produção.

Esta seção descreve a sequência a revisar; não é uma autorização de publicação nem um comando para executar sem a comparação final das imagens, arquivos e variáveis. O usuário solicitou conferir as mudanças antes de publicar.

## Retorno

Guardar as imagens anteriores para retornar apenas o código, **mantendo todos os overrides, a conexão ferramad_app, as senhas fortes e as portas restritas**. A tabela nova de contadores pode permanecer ao retornar uma versão anterior. Não restaurar um dump sobre pedidos recebidos depois do backup como retorno comum. Não usar `down -v`, `volume rm`, `migrate reset`, `db push`, `seed` ou restauração do banco local em produção.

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

## Validação adicional após a manutenção de segurança

- 161 testes do backend aprovados em PostgreSQL 16 descartável, com os dois grupos de testes de banco habilitados e nenhuma omissão. O banco local padrão estava indisponível; o ensaio final usou rede Docker interna, sem portas, com dados sintéticos e sem tocar em bancos existentes.
- 22 testes do site e 13 do painel aprovados novamente: **196 testes no total**.
- Ensaio do auxiliar de migração: 24 migrações aplicadas no baseline, checksums conferidos, simulação sem criar tabela, apenas a migração 25 aplicada, acesso limitado conferido e repetição idempotente.
- Nova imagem Linux do backend construída localmente, com cliente Prisma gerado; validação de sintaxe dos roteiros Bash, Node e JSON.
- O modo `--somente-url` foi testado preservando privacidade vazia ou preenchida e as demais opções do site.

## Ajuste visual solicitado antes da publicação

A comparação em Chromium confirmou que o tema antigo força a abertura da página em banners, serviços, catálogo, softwares, Cortecloud e acesso aos pedidos; o cadastro tinha outra sequência. A prévia local foi alinhada à ordem visual publicada, mantendo as seções desativadas e os demais campos. A publicação deve usar `--alinhar-ordem-publicada` conforme o roteiro atual, para preservar essa apresentação também com o tema novo e manter futuras alterações administráveis pelo painel.

O menu passou de 13 para 15 px no computador e 16 px no menu recolhido; o botão do cabeçalho ficou em 14 px. Em larguras intermediárias de computador o cabeçalho omite o bloco duplicado do telefone para acomodar a navegação maior, mantendo a marca e a chamada de WhatsApp.

Validação desta rodada: 162 testes do backend com banco local e rollback, 22 do site e 13 do painel (**197 aprovados**), build do site, sete cenários de navegador e comparação da ordem/legibilidade em 13 larguras reais de 320 a 1920 px. A ordem visível coincide com a produção, desconsiderando a lista opcional ativa somente na prévia. Os itens do menu foram conferidos dentro dos limites, com abertura e fechamento no modo recolhido. Nenhuma alteração foi enviada à VPS.

## Revisão final do gerenciamento

A [conferência dos doze pedidos iniciais](site/REVISAO-FINAL-ANTES-VPS.md) registra o estado atual e as pendências de conteúdo. A Área da Empresa ganhou navegação agrupada, atalhos por permissão, busca e filtros no catálogo, visualização da ficha, edição direta de privacidade e salvamento mais visível. O login usa a identidade pública cadastrada e mantém a autenticação existente; erros completos de login/API não são mais registrados no console. Foram corrigidos links fora do contexto `/empresa`, referência de domínio antigo e orientação incompatível com o atendimento por WhatsApp.

Os indicadores agora aceitam todas as origens das seções administráveis da home, sem aceitar origens arbitrárias nem alterar limites, privacidade ou interpretação de cliques. Nenhuma migração adicional é necessária para esta rodada; a única migração da publicação continua sendo a tabela de indicadores.

Validação atual: **202 testes aprovados** (163 backend com banco local, 17 painel, 22 site), build de produção do painel com API `/api`, lint dos componentes alterados sem erros e build Docker local do frontend. Quatro cenários do painel em Chromium (1440, 1024, 390 e 320 px) conferiram autenticação fictícia, ausência de senha nos logs, atalhos, abertura do histórico sob demanda, filtros combinados, sugestão de URL, privacidade, salvamentos, permissões e ausência de transbordamento. A API do ensaio é isolada, com requisições externas bloqueadas; nenhuma senha ou sessão do usuário foi usada. Os sete cenários públicos de navegador também foram conferidos novamente. Os dados reais e as configurações da VPS não foram alterados.


## Aprovação de conteúdo e chamada do cabeçalho

O usuário aprovou o texto de privacidade em `deploy/privacidade-ferramad.txt`. O roteiro de publicação agora permite preencher somente a política vazia, preservando texto existente e demais configurações. Nenhuma gravação foi feita na VPS. O cabeçalho da home e das páginas internas usa **Iniciar Meu Projeto**, mantendo o destino WhatsApp, a mensagem de origem e os indicadores.


## Publicação confirmada e correção de permissões do site

O usuário publicou `f1f4052ff40c` e apresentou API/sitemap/robots OK, portas em loopback, PostgreSQL sem porta publicada, volumes originais e conexão `ferramad_app` sem privilégios administrativos. A navegação pública revelou HTTP 403 em `/` e `/index.html`, embora CSS respondesse 200. Portanto os primeiros checks não eram suficientes para validar os arquivos públicos.

Foi reproduzido localmente o HTTP 403 com arquivos de origem 600 e diretórios 700. O Dockerfile agora normaliza somente os arquivos públicos da imagem para arquivos 644 e diretórios 755. O teste Nginx passou a aceitar `SITE_IMAGE` para conferir o conteúdo real da imagem, sem sobrepor os arquivos com bind mount, e a exigir HTTP 200 na home, index, CSS e JS. O ensaio com permissões restritas falhou com 403 na imagem anterior e passou com a correção, incluindo SSI, parâmetros, fallback e proxies. Isso valida a causa reproduzida; a confirmação na VPS depende da resposta após o ajuste.

Recuperação e atualização apenas do serviço site em [deploy/CORRIGIR-403-SITE.md](deploy/CORRIGIR-403-SITE.md). Nenhuma alteração em banco, uploads, segredos, autenticação ou portas faz parte dessa correção. Não repetir migrações para corrigir arquivos estáticos.


## Serviços, orientações e privacidade — aprovação da prévia

O usuário aprovou a rodada descrita em [REVISAO-PREVIA-SERVICOS.md](site/REVISAO-PREVIA-SERVICOS.md). A atualização usa somente conteúdo cadastrado, mantém o WhatsApp e não acrescenta tabelas ou migrações. O [roteiro específico](deploy/PUBLICAR-SERVICOS-PRIVACIDADE.md) atualiza exclusivamente a imagem do site, mantendo os sete Compose e as imagens atuais do backend/painel. A seção de orientações será ativada pelo painel existente em produção, preservando ordem e demais opções, sem copiar a base local. A aprovação não significa que o assistente tenha publicado ou acessado a VPS.
