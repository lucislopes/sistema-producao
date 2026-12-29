# Estado consolidado — Ferramad

A revisão de [SEO local, desempenho e acessibilidade](site/REVISAO-SEO-LOCAL.md) foi publicada no commit `75e7ed2ae6d6` e aprovada pelo usuário após conferência em produção. Este resumo reúne as evidências fornecidas pelo usuário e os testes locais da revisão.

## Publicado e conferido

- Site: `ferramad-site:75e7ed2ae6d6`.
- Backend e painel: `ferramad-backend:75e7ed2ae6d6` e `ferramad-frontend:75e7ed2ae6d6`.
- PostgreSQL: `postgres:16`; volumes originais `sistema-producao_postgres_data` e `sistema-producao_uploads_data` preservados.
- Aplicações em `127.0.0.1:3333`, `127.0.0.1:5173` e `127.0.0.1:8080`; PostgreSQL sem porta publicada, conforme saídas após publicação e após teste TLS.
- Conexão do backend como `ferramad_app`, sem os cinco privilégios administrativos conferidos. Senha administrativa separada e arquivos privados preservados.
- Contexto operacional com sete Compose e dois arquivos de ambiente. Não reutilizar os seis arquivos anteriores como operação normal, pois representam imagens antigas para retorno de outra rodada.
- Atendimento público pelo WhatsApp, mensagens contextuais, catálogo, fichas, filtros, lista opcional, indicadores separados de vendas, serviços com fotos/títulos clicáveis e orientações cadastradas.
- Painel com navegação agrupada, atalhos por permissão, filtros, edição de contatos/privacidade e histórico comercial preservado. CORS explícito e logins dos dois domínios confirmados pelo usuário.
- Privacidade aprovada e publicada; acesso junto aos documentos na consulta, login de cliente e ativação. Fluxos não criam nova fila comercial ou pedidos públicos.
- Correção permanente do HTTP 403 no build do site; arquivos estáticos legíveis pelo Nginx.
- Checagem pública adicional: home, index, módulo projeto, sitemap, robots, API e login administrativo com HTTP 200; API com status OK; canonical `https://ferramad.com.br/`.
- Última consulta pública sem cache: site ativo, política preenchida, lista de interesse e medição ativas, orientações ativas com três textos. Home, módulo projeto, sitemap, robots, API e login administrativo responderam 200; canonical oficial confirmado.

## Publicação da revisão de SEO e interface

- Os metadados dos serviços usam a cidade e a UF do cadastro. As fichas de serviços e de produtos mostram endereço, horários e telefone cadastrados. URLs e atendimento pelo WhatsApp foram preservados.
- A revisão adicionou compressão de recursos textuais, melhorias de navegação por teclado e banners e promoções estáticos por padrão, com controle manual e opção de rotação.
- O roteiro concluiu a troca de site, backend e painel e conferiu PostgreSQL, variáveis de ambiente, portas e volumes. A home, o módulo de acessibilidade, sitemap, robots e tela de login retornaram HTTP 200. A API retornou status OK. O usuário conferiu a versão em produção e aprovou.
- O plano de retorno das imagens anteriores está em `/root/backups/ferramad-publicacao-seo-vxq517bq`. A publicação dispensou migrações e alterações de cadastro.

## Orientações — ativação concluída

A divergência encontrada na consulta pública foi corrigida pelo usuário em produção. O comando usou `ferramad_app`, bloqueio da linha e transação; criou `configuracao-antes.json` em pasta privada e comparou o registro completo, excluindo apenas a data técnica de atualização, com o resultado esperado. A saída confirmou que somente `preparar-projeto` foi removido de `secoesDesativadas`.

A consulta pública posterior retornou `orientacoesAtivas=true`, `ordemIncluiOrientacoes=true` e três orientações com texto. As demais seções desativadas permaneceram `como-funciona`, `solucoes` e `promocoes`. O hash da configuração anterior foi conferido e o usuário confirmou que as orientações ficaram visíveis. Pendência encerrada; ordem, textos e demais configurações preservados na comparação da transação.

## Certificados e cópias de segurança

- Timer Certbot habilitado/ativo, reativado após o teste, com próxima execução agendada.
- Quatro simulações de renovação Ferramad passaram no staging: raiz e sistema `.com.br` e `.com`. Nenhum certificado de produção foi substituído.
- Configurações, permissões, parâmetros TLS e certificados preservados nas comparações do roteiro. Site, API, painel e sistema com HTTP 200 antes/depois.
- Certificados antigos da Biomadeira preservados, mas sem simulação de renovação nessa rodada.
- Backup completo anterior: `/root/backups/ferramad-seguranca-20261229T124056Z`, validado na VPS e copiado ao computador com hashes conferidos.
- Backup pós-manutenção Ubuntu/Docker: `/root/backups/ferramad-seguranca-20261229T140153Z`, validado na VPS e copiado ao computador; o usuário confirmou os oito hashes OK.
- Backup posterior à padronização TLS: `/root/backups/ferramad-seguranca-20261229T141731Z`, validado na VPS e copiado ao computador; o usuário confirmou os oito hashes OK.
- Backup anterior à publicação de SEO: `/root/backups/ferramad-seguranca-20261229T165325Z`, com os oito arquivos validados na VPS.
- Backup completo mais recente, pós-publicação: `/root/backups/ferramad-seguranca-20261229T165746Z`, com marcador de conclusão na VPS. O usuário confirmou a cópia para o computador e a conferência dos oito hashes.

- Backup TLS: `/root/backups/ferramad-tls-teste-QrnYNqI3`, validado e copiado com manifesto completo, conforme confirmação do usuário.
- Teste de restauração isolada foi confirmado anteriormente. As cópias mais recentes foram conferidas por hashes; não foi confirmado um novo ensaio de restauração delas.

## TLS — padronização e conferência concluídas

O usuário aplicou a substituição exclusivamente da diretiva global de `/etc/nginx/nginx.conf` para `ssl_protocols TLSv1.2 TLSv1.3;`. O arquivo do Certbot `/etc/letsencrypt/options-ssl-nginx.conf` já declarava essas versões e foi preservado. O procedimento criou backup privado em `/root/backups/ferramad-nginx-tls-0DwITnEC`, validou os hashes e a sintaxe e recarregou o Nginx. Seis endereços do site, API e sistema responderam HTTP 200 após a aplicação. Não houve operação Docker, migração ou troca de certificados nesse procedimento.

A tentativa de executar `ssl_protocols` diretamente no shell não alterou a configuração. O bloco de retorno posteriormente colado com o sufixo literal `COLOQUE_O_SUFIXO` parou antes da cópia e não desfez a alteração. A consulta posterior confirmou TLS 1.2 e 1.3 nos dois arquivos.

Os testes de negociação após a recarga, via `127.0.0.1:443` com SNI e validação de certificado, passaram em `ferramad.com.br`, `www.ferramad.com.br`, `sistema.ferramad.com.br`, `ferramad.com` e `sistema.ferramad.com`: TLS 1.0/1.1 recusados pelo servidor, TLS 1.2/1.3 aceitos com certificado validado. Essa matriz foi testada localmente em IPv4; não foi repetida integralmente por conexão externa IPv6.

## Firewall e IPv6 — regras e acesso conferidos

A captura do firewall Hostinger associado à VPS mostrou quatro regras: aceitar TCP 22 de qualquer origem; aceitar TCP 80 de qualquer origem; aceitar TCP 443 de qualquer origem; descartar os demais acessos. Não foi observada liberação abrangente nem regra para as portas internas. O firewall gerenciado estava ativo na conferência anterior; a documentação oficial consultada informa filtragem IPv4 e IPv6. UFW permaneceu inativo, sem alteração nesta revisão.

A VPS apresentou IPv6 global `2a02:4780:6e:7f7b::1`, rota padrão e listeners IPv6 nas portas 22/80/443. O teste do computador do usuário pelo IPv6 retornou sucesso nessas três portas e falha nas portas 3333/5173/8080/5432. O Docker continuou com os aplicativos vinculados somente a `127.0.0.1` e PostgreSQL sem porta publicada.

Os cinco domínios testados responderam HTTP 200 em HTTPS externo forçado para o IPv6 da VPS, mantendo nome do domínio e validação de certificado habilitada. As consultas DNS não retornaram registros AAAA: o IPv6 funciona quando forçado, mas não é anunciado pelos domínios no DNS consultado. Nenhum registro DNS foi alterado.

Essas evidências são coerentes com a política conferida e a ausência de exposição dos serviços internos. Como estes também não escutam publicamente nas portas testadas, as falhas de conexão não isolam o efeito do firewall Hostinger. Não foi aberta porta de diagnóstico nem executada auditoria completa de portas/protocolos. O SSH permanece acessível a qualquer origem; eventual restrição depende de acesso administrativo confiável e caminho de recuperação, sem alteração nesta rodada.

## Ubuntu e Docker — manutenção concluída

As saídas fornecidas pelo usuário confirmaram a instalação de pacotes dentro do Ubuntu 24.04 e o reinício da VPS. Kernel em execução: `6.8.0-163-generic`. A simulação final previa 29 atualizações e seis pacotes novos, sem remoções. Na conferência pós-manutenção, `dpkg --audit` não indicou pendências e `apt list --upgradable` não listou pacotes nos índices então consultados.

Versões conferidas: Docker servidor/cliente `29.10.2`, Compose `v5.8.1` e containerd `v2.4.3`. Não havia novo aviso de reinício. Nenhuma unidade em falha na checagem após o boot; Nginx, Docker, containerd e `ssh.socket` ativos; contêineres com imagens originais, PostgreSQL/backend/painel saudáveis, mesmas portas e volumes. PostgreSQL aceitando conexões; site, API, login, sistema, sitemap e robots com HTTP 200.

O SSH foi confirmado por ativação via `ssh.socket` habilitado, porta 22 IPv4/IPv6, e configuração válida. O UFW permaneceu intencionalmente inativo (`ENABLED=no`); a unidade systemd habilitada/active-exited não significava regras ativas. Timers do APT e do Certbot reapareceram agendados após o reboot.

Backup pós-manutenção: `/root/backups/ferramad-seguranca-20261229T140153Z`, com os oito arquivos verificados e conclusão confirmada. A transferência dessa última cópia para o computador e sua validação local com os oito hashes OK foram confirmadas pelo usuário. A manutenção da infraestrutura e o fechamento dessa cópia estão concluídos. As verificações de infraestrutura não substituem a aceitação funcional de operações com dados reais.

## Aceitação funcional — concluída e aprovada

O usuário confirmou que realizou e aprovou a aceitação funcional em produção. Esta aprovação encerra os testes de catálogo, contato pelo WhatsApp, nomes e origens nos indicadores, consulta de pedidos, Área do Cliente e Cortecloud descritos no roteiro de homologação. A confirmação é do usuário; não foram usados ou solicitados documentos, senhas ou dados de clientes pelo assistente para esse registro.

Publicação, ativação das orientações, manutenção do Ubuntu/Docker, renovação simulada dos certificados Ferramad e cópias externas dos backups estão concluídas nos limites das evidências registradas. Os itens seguintes são verificações complementares e manutenção futura, sem reabrir a aceitação funcional aprovada.

## Verificações ainda sem confirmação ou auditoria completa

1. Avaliar os domínios/certificados antigos antes de qualquer remoção, preservando integrações e redirecionamentos necessários.
2. Confirmar procedimentos de retenção e atendimento a solicitações de dados com a empresa. A política foi aprovada; a operação desses procedimentos não foi auditada.
3. Manutenção futura: avaliar restrição de origem do SSH com acesso de recuperação; repetir periodicamente restauração isolada e verificações de atualizações, certificados e backups. Nenhuma dessas alterações foi aplicada ou considerada condição para reabrir a aceitação funcional.

4. Confirmar o link oficial do Perfil da Empresa no Google e comparar endereço, telefone e horários. Conferir a indexação e a leitura do sitemap no Search Console.
5. Validar Safari, aparelhos físicos, leitores de tela e carregamento em rede móvel real. Avaliar uma versão mais leve da logo cadastrada.

A leitura das quatro regras, a padronização TLS e a conferência externa IPv6 deixaram de ser pendências. Cadastrar AAAA é uma decisão posterior de publicação DNS, não uma correção necessária identificada nesta manutenção. Repetir a matriz completa de versões TLS externamente por IPv6 pode ampliar a cobertura dos testes; não foi confirmado nesta rodada.

Não foi identificada uma nova falha operacional nas verificações realizadas. Os itens acima são limites de aceitação e auditoria, e não afirmações de defeito.

Melhorias editoriais futuras dependem de conteúdo aprovado: fotos de detalhes do acabamento, antes/depois, formatos aceitos, restrições e condições de retirada/entrega. Não foram inventadas informações para preencher lacunas. Safari real, aparelhos físicos e desempenho em rede móvel permanecem sem validação específica nesta rodada.

## Evidências de testes e arquivos locais

A base da revisão passou 202 testes. A rodada de serviços passou 24 testes do site, oito cenários Chromium, quatro larguras reais, builds estático/Docker e ensaio Nginx da imagem construída. O commit publicado passou na validação automática do GitHub.

`deploy/testar-renovacao-https.sh` foi criado localmente, transferido pelo usuário e executado com sucesso na VPS. O roteiro e a primeira consolidação foram enviados ao GitHub na branch de preparação no commit `73166da`, após autorização explícita para divulgar os registros operacionais. A publicação mais recente foi executada pelo usuário a partir do commit `75e7ed2ae6d6`. A presente atualização do resumo foi feita no arquivo local. Os arquivos de logo e o script de aplicação de logo que já estavam fora do Git foram preservados e não foram publicados por esta revisão. Os relatórios anteriores registram etapas históricas; este arquivo consolida as confirmações posteriores.
