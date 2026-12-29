# Estado consolidado — Ferramad

Consolidado após a publicação de `122126a50603`, a ativação das orientações, o teste de renovação, a manutenção do Ubuntu/Docker e a confirmação do usuário de cópia local do backup pós-manutenção com os oito hashes OK. A inspeção do assistente na VPS foi indireta, pelas saídas do usuário; a checagem adicional do site foi por GET público, sem autenticação ou alteração.

## Publicado e conferido

- Site: `ferramad-site:122126a50603`.
- Backend e painel: `ferramad-backend:f1f4052ff40c` e `ferramad-frontend:f1f4052ff40c`.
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

## Orientações — ativação concluída

A divergência encontrada na consulta pública foi corrigida pelo usuário em produção. O comando usou `ferramad_app`, bloqueio da linha e transação; criou `configuracao-antes.json` em pasta privada e comparou o registro completo, excluindo apenas a data técnica de atualização, com o resultado esperado. A saída confirmou que somente `preparar-projeto` foi removido de `secoesDesativadas`.

A consulta pública posterior retornou `orientacoesAtivas=true`, `ordemIncluiOrientacoes=true` e três orientações com texto. As demais seções desativadas permaneceram `como-funciona`, `solucoes` e `promocoes`. O hash da configuração anterior foi conferido e o usuário confirmou que as orientações ficaram visíveis. Pendência encerrada; ordem, textos e demais configurações preservados na comparação da transação.

## Certificados e cópias de segurança

- Timer Certbot habilitado/ativo, reativado após o teste, com próxima execução agendada.
- Quatro simulações de renovação Ferramad passaram no staging: raiz e sistema `.com.br` e `.com`. Nenhum certificado de produção foi substituído.
- Configurações, permissões, parâmetros TLS e certificados preservados nas comparações do roteiro. Site, API, painel e sistema com HTTP 200 antes/depois.
- Certificados antigos da Biomadeira preservados, mas sem simulação de renovação nessa rodada.
- Backup completo anterior: `/root/backups/ferramad-seguranca-20261229T124056Z`, validado na VPS e copiado ao computador com hashes conferidos.
- Backup completo mais recente, pós-manutenção: `/root/backups/ferramad-seguranca-20261229T140153Z`, validado na VPS e copiado ao computador; o usuário confirmou os oito hashes OK.
- Backup TLS: `/root/backups/ferramad-tls-teste-QrnYNqI3`, validado e copiado com manifesto completo, conforme confirmação do usuário.
- Teste de restauração isolada foi confirmado anteriormente. As cópias mais recentes foram conferidas por hashes; não foi confirmado um novo ensaio de restauração delas.

## Ubuntu e Docker — manutenção concluída

As saídas fornecidas pelo usuário confirmaram a instalação de pacotes dentro do Ubuntu 24.04 e o reinício da VPS. Kernel em execução: `6.8.0-163-generic`. A simulação final previa 29 atualizações e seis pacotes novos, sem remoções. Na conferência pós-manutenção, `dpkg --audit` não indicou pendências e `apt list --upgradable` não listou pacotes nos índices então consultados.

Versões conferidas: Docker servidor/cliente `29.10.2`, Compose `v5.8.1` e containerd `v2.4.3`. Não havia novo aviso de reinício. Nenhuma unidade em falha na checagem após o boot; Nginx, Docker, containerd e `ssh.socket` ativos; contêineres com imagens originais, PostgreSQL/backend/painel saudáveis, mesmas portas e volumes. PostgreSQL aceitando conexões; site, API, login, sistema, sitemap e robots com HTTP 200.

O SSH foi confirmado por ativação via `ssh.socket` habilitado, porta 22 IPv4/IPv6, e configuração válida. O UFW permaneceu intencionalmente inativo (`ENABLED=no`); a unidade systemd habilitada/active-exited não significava regras ativas. Timers do APT e do Certbot reapareceram agendados após o reboot.

Backup pós-manutenção: `/root/backups/ferramad-seguranca-20261229T140153Z`, com os oito arquivos verificados e conclusão confirmada. A transferência dessa última cópia para o computador e sua validação local com os oito hashes OK foram confirmadas pelo usuário. A manutenção da infraestrutura e o fechamento dessa cópia estão concluídos. As verificações de infraestrutura não substituem a aceitação funcional de operações com dados reais.

## Aceitação funcional — concluída e aprovada

O usuário confirmou que realizou e aprovou a aceitação funcional em produção. Esta aprovação encerra os testes de catálogo, contato pelo WhatsApp, nomes e origens nos indicadores, consulta de pedidos, Área do Cliente e Cortecloud descritos no roteiro de homologação. A confirmação é do usuário; não foram usados ou solicitados documentos, senhas ou dados de clientes pelo assistente para esse registro.

Publicação, ativação das orientações, manutenção do Ubuntu/Docker, renovação simulada dos certificados Ferramad e cópias externas dos backups estão concluídas nos limites das evidências registradas. Os itens seguintes são verificações complementares e manutenção futura, sem reabrir a aceitação funcional aprovada.

## Verificações ainda sem confirmação ou auditoria completa

1. Conferir detalhadamente as quatro regras do firewall Hostinger e o conjunto de protocolos TLS permitidos. O firewall ativo, as portas locais e a negociação TLS 1.3 foram observados, mas isso não equivale à leitura integral dessas políticas.
2. Avaliar os domínios/certificados antigos antes de qualquer remoção, preservando integrações e redirecionamentos necessários.
3. Confirmar procedimentos de retenção e atendimento a solicitações de dados com a empresa. A política foi aprovada; a operação desses procedimentos não foi auditada.

Não foi identificada uma nova falha operacional nas verificações realizadas. Os itens acima são limites de aceitação e auditoria, e não afirmações de defeito.

Melhorias editoriais futuras dependem de conteúdo aprovado: fotos de detalhes do acabamento, antes/depois, formatos aceitos, restrições e condições de retirada/entrega. Não foram inventadas informações para preencher lacunas. Safari real, aparelhos físicos e desempenho em rede móvel permanecem sem validação específica nesta rodada.

## Evidências de testes e arquivos locais

A base da revisão passou 202 testes. A rodada de serviços passou 24 testes do site, oito cenários Chromium, quatro larguras reais, builds estático/Docker e ensaio Nginx da imagem construída. O commit publicado passou na validação automática do GitHub.

`deploy/testar-renovacao-https.sh` foi criado localmente, transferido pelo usuário e executado com sucesso na VPS. O roteiro e este resumo seguem para versionamento na branch de preparação, sem alteração das imagens publicadas. Os arquivos de logo e o script de aplicação de logo que já estavam fora do Git foram preservados e não foram publicados por esta revisão. Os relatórios anteriores registram etapas históricas; este arquivo consolida as confirmações posteriores.
