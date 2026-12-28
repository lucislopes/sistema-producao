# Revisão da vitrine Ferramad — 28/12/2026

Implementação local concluída, sem publicação ou commit. O site público passa a encaminhar o atendimento comercial ao WhatsApp oficial. Não foram cadastrados preços, disponibilidade, características técnicas ou prazos novos.

## Estado encontrado e preservação

A revisão começou por `git status` e leitura das implementações do site, CMS, catálogo, marketing, relatórios, convites e atendimento. Não havia alterações em arquivos rastreados; havia imagens, prévias, logs, arquivos ZIP e cópias locais não rastreadas. Esses arquivos foram preservados.

O site já tinha configurações institucionais centralizadas, catálogo, páginas administráveis, promoções, consulta de pedidos e Área do Cliente. Entretanto, o formulário público registrava orçamentos/protocolos, equipamentos e ofertas levavam a esse formulário, e a recompra pública gerava outro orçamento. Produtos acessados pelo slug ainda eram apresentados como cartões. A abertura e a ocultação de marcas também sobrepunham decisões do painel.

Foram reutilizados os componentes de cartões, imagens, galerias, configurações, permissões, relatórios e autenticação. Cadastros, pedidos, orçamentos históricos, anexos anteriores e regras de produção permanecem preservados.

## Resultado

| Área | Implementação |
|---|---|
| Atendimento | Formulário comercial e upload público retirados. Antigas rotas de orçamento, anexos e recompra retornam HTTP 410. Não há novo protocolo, pedido, checkout ou pagamento. |
| WhatsApp | Mensagens com assunto, item e origem; número oficial das configurações. Links antigos de WhatsApp são normalizados ao contato oficial no fluxo de clique. Chamadas comerciais dos banners também seguem para o WhatsApp; navegação informativa cadastrada é preservada. |
| Produtos | Fotos e nomes clicáveis; ficha individual com descrição, marca, condição, especificação e preço somente quando cadastrados. Relacionados da mesma categoria e serviços publicados, com orientação de confirmar compatibilidade. |
| Catálogo | Busca existente preservada e catálogo individual com filtros por tipo, marca e categoria. Estado sem resultados oferece orientação pelo WhatsApp. |
| Lista opcional | Até 20 itens, armazenados neste navegador e removíveis; encaminhamento conjunto pelo WhatsApp. Sem reserva, cálculo de orçamento ou registro no sistema. Desativada por padrão e administrável. |
| Inicial | Hierarquia respeita a ordem e visibilidade configuradas; marcas deixam de ser ocultadas à força. Busca acessível pelo menu, cartões, ações comerciais e apresentação responsiva aperfeiçoados. |
| Serviços | Foto e descrição cadastradas, orientação para preparar a consulta e chamada contextual. O editor orienta o cadastro de aplicações e benefícios confirmados. Informações comerciais ausentes não foram preenchidas por suposição. |
| Cortecloud | Pedir acesso e conversar sobre projeto pronto continuam disponíveis, diretamente pelo WhatsApp. A preparação e conferência do projeto continuam no fluxo existente. |
| Área do Cliente | Convite, ativação, senha, login, isolamento de clientes, histórico e consulta de pedidos preservados. Consultar novamente prepara conversa com a referência do pedido. |
| Institucional | Telefone, WhatsApp, horários, endereço, redes, identidade, topo e rodapé continuam vindos do painel existente. Texto de privacidade foi acrescentado ao editor. |
| Interesse comercial | Contadores diários por origem, tipo e item; validação de publicação no servidor, limite de requisições e relatório autenticado. Exibição separada das conversões históricas. Cliques não comprovam envio, contato ou venda. |
| Privacidade | Coleta desativada por padrão; sem cookies de medição, mensagens ou identificadores persistentes na tabela de indicadores. DNT/GPC impedem coleta. Mapas externos carregam apenas após ação do visitante. |
| SEO e social | Canonical, descrição, Open Graph e Twitter; metadados no HTML pelo SSI do Nginx, incluindo fallback. Sitemap e robots dinâmicos usam domínio configurado e conteúdo publicado. Conteúdo inexistente recebe noindex; páginas administrativas/ativação também recebem noindex. |
| Acessibilidade e desempenho | Foco visível, rótulos, estados anunciados, busca por teclado, respeito a movimento reduzido e imagens com carregamento adiado. Removidos o processamento público de orçamento e uploads. Não foi atribuído resultado Lighthouse sem medição. |

## Como administrar

- **Configurações do site/empresa:** WhatsApp oficial, telefone, identidade, redes e endereço público `siteUrl`.
- **Textos e fotos do site:** lista de interesse, medição de cliques, política de privacidade, horários, endereço e ordem/visibilidade das seções.
- **Produtos e categorias:** fotos, slug, descrições e especificações. Nenhuma informação técnica é inferida.
- **Páginas e serviços:** fotos e descrição editorial com aplicações, benefícios e orientações aprovadas pela empresa.
- **Promoções e banners:** conteúdo, imagens, preços e vigência cadastrados.
- **Visão geral/relatórios do site:** cliques por período, origem e item, separados dos orçamentos históricos. Até 500 combinações são mostradas por período; o relatório informa esse limite.

## Arquivos alterados ou criados

| Grupo | Arquivos |
|---|---|
| Site | `app.js`, `index.html`, `pagina.js`, `pagina.html`, `marketing.js`, `ofertas.js`, `cliente.js`, `modernizacao.css`, novos `comercial.js`, `interesses.js` e `seo.js` |
| Execução/SEO | `package.json`, `build.mjs`, `server.mjs`, `nginx.conf`, `admin.html`, `estudio.html`, `ativar-acesso.html` |
| Backend | `src/routes/comercialSite.routes.js`, `site.routes.js`, `siteRelatorios.routes.js`; `src/utils/siteConteudo.js`, `siteTextos.js`, novos `interesseSite.js` e `seoSite.js` |
| Banco | `prisma/schema.prisma`; nova migração `20261228010000_interesse_whatsapp/migration.sql` |
| Painel | `frontend/src/pages/ConteudoSite.jsx`, `MarketingSite.jsx`, `SiteDashboard.jsx` |
| Testes | `site/marketing.test.js`, novos `site/comercial.test.js`, `browser-check.mjs`, `nginx-check.mjs`; `backend/test/anexosOrcamento.integration.test.js`, `comercialSite.integration.test.js`, novos `interesseSite.test.js`, `interesseSite.db.test.js`, `vitrineWhatsapp.http.test.js` |
| Documentação | Este relatório, `README.md`, `FLUXO-COMERCIAL.md`, `GUIA-DE-USO.md`, `CONTEUDO-E-CATALOGO.md` |

## Validação realizada

| Verificação | Resultado |
|---|---|
| `node --test site` | 22 testes aprovados |
| `npm test --prefix frontend` | 13 testes aprovados |
| Backend com `RUN_SITE_DB_TESTS=1`, `RUN_DB_TESTS=1` e `npm run test:integration` | 151 testes aprovados, nenhum ignorado |
| Builds do painel e site | Aprovados; `frontend/dist` e `site/dist` gerados |
| Chrome real, API isolada | 7 cenários aprovados: inicial em 1440/768/390/320 px, produto e catálogo em 390 px, serviço em 1440 px. Sem erros JavaScript ou transbordamento horizontal; fichas, busca, lista e mensagens verificados |
| Nginx temporário com API isolada | Sintaxe válida; SSI entrega um único título no HTML, preserva parâmetros, usa fallback e encaminha robots/sitemap |
| Prisma | Schema válido; migrações aplicadas no banco local após backup |
| ESLint das três páginas alteradas | Nenhum erro; dois avisos preexistentes de dependências de hooks em `MarketingSite.jsx` |
| `git diff --check` | Sem problemas de espaços |

Total: **186 testes automatizados aprovados**, além dos cenários em navegador, Nginx e builds. A regressão inclui convites, isolamento de clientes, histórico, anexos históricos privados e expiração, conversão dos registros antigos, limites de agenda, concorrência e contadores reais no PostgreSQL. Os testes novos confirmam que o atendimento público não grava orçamentos. Dados descartáveis de teste são removidos ao final.

Evidências locais: `../backend/revisao-vitrine-integracao.log`, `../revisao-vitrine-site.log`, `../revisao-vitrine-painel.log`, `../revisao-vitrine-build.log` e `../revisao-vitrine-browser.log`.

## Banco local e pendências

Backup criado em `C:\sistema-producao\backups\pre-configuracao-site-2026-12-28T19-36-27-955Z.dump`. Depois do backup, foram aplicadas apenas no PostgreSQL local a migração anterior pendente `20261008010000_origem_comercial` e a nova `20261228010000_interesse_whatsapp`. Ambas acrescentam estruturas; não substituem cadastros ou pedidos.

A regeneração do cliente Prisma local encontrou `EPERM` na substituição de `query_engine-windows.dll.node`, mantida em uso no Windows. Nenhum processo existente do usuário foi encerrado. Os indicadores utilizam consultas parametrizadas e passaram nos testes com o cliente atual. Reexecute `npx prisma generate` quando o processo que mantém a DLL em uso puder ser reiniciado. O Dockerfile do backend já gera o cliente durante o build de implantação.

Nada foi publicado. Na implantação, aplicar migrações após backup e publicar backend, painel e site juntos, incluindo o Nginx atualizado com SSI. Conferir `siteUrl` com o domínio HTTPS oficial, DNS, certificados e redirecionamentos entre domínios no proxy real; nenhum domínio foi presumido. A validação de infraestrutura foi local, sem acesso à VPS.

A empresa deve revisar o texto de privacidade e completar fotos, aplicações, benefícios ou informações técnicas que ainda não estejam cadastrados. Lista de interesse e medição continuam opcionais e não foram ativadas silenciosamente nas configurações reais.

## Conferência posterior da prévia, a pedido do usuário

A lista de interesse foi ativada explicitamente no banco local. A medição de cliques permanece desativada. O link “Conheça o serviço” perdeu a borda inferior fixa e recebeu separação do botão de WhatsApp.

Na prévia real, uma conferência em Chrome, em 1440 e 390 pixels, confirmou para os seis serviços: borda inferior de 0 pixels, intervalo de 12 pixels entre as ações e mensagem de WhatsApp identificando o serviço. Também foram verificados dois produtos reunidos em uma mensagem, nomes de produtos clicáveis, formulário da Área do Cliente presente, ausência do formulário comercial, ausência de erros JavaScript e ausência de transbordamento horizontal. Nenhuma mensagem foi enviada e nenhum login de cliente foi tentado nessa conferência; autenticação e isolamento foram cobertos pela regressão anterior.

Estado público atual da API local: site ativo, seis produtos, nove páginas (seis serviços), nenhuma publicação promocional ativa, lista de interesse ativa, indicadores desativados, `siteUrl` vazio e texto próprio de privacidade ainda vazio. O CSS servido já contém o espaçamento atualizado.

Os doze itens solicitados têm implementação local ou reaproveitamento da estrutura existente, com as limitações registradas acima. A publicação ainda depende do domínio/HTTPS, do preenchimento do endereço público que habilita o sitemap (atualmente HTTP 503), da revisão do texto de privacidade e do conteúdo comercial aprovado pela empresa. Promoções reais só poderão ser conferidas na prévia quando houver publicações ativas; os componentes foram cobertos pelos testes com dados isolados. A regeneração do Prisma local continua registrada como pendência operacional por bloqueio da DLL no Windows.

## Ativação posterior dos indicadores locais

Por solicitação explícita do usuário, a medição de cliques também foi ativada no banco local, preservando a lista de interesse e as demais configurações. Três cliques controlados foram executados no Chrome pelo fluxo real do site/API: um em MDF Branco (origem catálogo), um em Corte sob medida (origem serviços) e um na lista de interesse. A navegação ao WhatsApp foi impedida durante o teste; nenhuma mensagem foi enviada. Os três contadores foram conferidos no PostgreSQL e mantidos para inspeção do usuário. Não representam clientes, contatos confirmados ou vendas.

O painel está em `http://localhost:5173/empresa`, na tabela **Interesse comercial — cliques no WhatsApp**. O endpoint de relatório continua protegido por autenticação (HTTP 401 sem sessão). Abas do site abertas antes da ativação precisam ser recarregadas para obter a opção atualizada.

## Visão principal dedicada aos cliques

A pedido do usuário, os cartões de orçamentos, pedidos convertidos, taxa de conversão e tempo de atendimento foram movidos para **Histórico de orçamentos anteriores**, fechado por padrão. O resumo histórico só é consultado ao abrir essa seção. Seus cálculos, registros e operações administrativas foram preservados.

A visão principal agora destaca os cliques exibidos no período, produtos, serviços e promoções, com resumo por origem e tabela de itens consultados. Há filtros combináveis por tipo e origem e o botão **Atualizar cliques**. Listas de interesse aparecem com nome próprio. Os totais informam que correspondem às até 500 combinações exibidas, incluindo listas, destaques e atendimento geral.

Alterado `frontend/src/pages/SiteDashboard.jsx`; nenhuma alteração de banco ou de regras de conversão. Validação desta mudança: 13 testes existentes do painel aprovados, ESLint do componente sem erros, build aprovado e conferência no Chrome em 1440 e 390 pixels, com API e autenticação simuladas isoladas. Foram confirmados totais, filtros, conversão ausente da visão inicial, histórico acessível sob demanda, atualização dos cliques, ausência de erros JavaScript e ausência de transbordamento horizontal. A validação de interface não gravou cliques ou pedidos reais e não alterou a sessão do usuário.

## Preparação para a VPS existente

O usuário confirmou **https://ferramad.com.br/** e executará a publicação na VPS. A pendência da DLL local foi resolvida: o processo do backend foi reiniciado, `prisma generate` concluiu e a API voltou saudável. O `siteUrl` local foi preenchido com `http://127.0.0.1:5180/` para manter testes e convites locais; o sitemap retorna 200. A proposta de privacidade foi preenchida apenas na prévia, sem substituir texto existente.

A conferência pública da produção encontrou `siteUrl=https://ferramad.com/`, CORS aceitando `.com` e rejeitando `.com.br`, e sitemap ainda inexistente (404). A proposta corrige o endereço oficial e acrescenta sua origem à lista existente. O acesso do sistema, os contatos, a logo, o conteúdo publicado, `.env`, credenciais, banco e uploads da VPS serão preservados. Não haverá importação do banco ou dos cliques locais.

O procedimento revisável e os resultados dos 191 testes e builds estão em [PLANO-PUBLICACAO-FERRAMAD.md](../PLANO-PUBLICACAO-FERRAMAD.md). A configuração começa em modo de conferência sem gravação e tem aplicação explícita. O script de conferência da VPS é somente leitura. O código será disponibilizado na branch de preparação; não foi executado deploy remoto.

## Ajuste posterior do cabeçalho

A inclusão da busca e a chamada longa de WhatsApp consumiam o espaço do menu. A busca passou a usar uma lupa com nome acessível no desktop e mantém o rótulo no menu compacto. O botão do cabeçalho e a ação móvel usam “Falar no WhatsApp”. A partir de 1366 pixels, o menu permanece em uma linha; abaixo disso, abre por botão, sem criar uma segunda linha de navegação permanente. Foram removidas duas regras repetidas que forçavam o menu para uma linha abaixo da marca.

Também foram corrigidas a largura da lista de interesse com margens no celular e a quebra do texto nas ações móveis. Conferência via emulação real do Chrome em 1548, 1430, 1366, 1365, 1301, 1280, 1024, 800, 768, 390 e 320 pixels: sem transbordamento ou sobreposição, menu compacto abre/fecha e busca leva ao campo do catálogo. Os 22 testes do site e o build passaram. Nenhum indicador de interesse foi gravado pela conferência do cabeçalho.
