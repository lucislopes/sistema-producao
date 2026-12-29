# Conferência da produção antes da atualização

> Registro histórico anterior à publicação. As confirmações posteriores, o teste de renovação e as pendências atuais estão em [ESTADO-ATUAL-FERRAMAD.md](ESTADO-ATUAL-FERRAMAD.md).

Leitura externa realizada em 28/12/2026, às 21:03 UTC, no domínio oficial **https://ferramad.com.br/**. Nenhum login, envio de formulário, alteração de dados ou publicação foi executado. A conferência não substitui a leitura interna da VPS.

## Proteções observadas e que precisam ser preservadas

| Conferência | Resultado observado |
|---|---|
| HTTPS do domínio principal | Certificado aceito pelo cliente, emitido pela Let's Encrypt, válido até 17/02/2027; negociação TLS 1.3 |
| Entrada HTTP | Redirecionamento 301 para `https://ferramad.com.br/` |
| Cabeçalhos do site | `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` |
| Cabeçalhos das APIs consultadas | `X-Frame-Options: DENY`, `nosniff`, política de referência, `Permissions-Policy` e `Cross-Origin-Resource-Policy: same-site` |
| APIs de sessão, configurações, conteúdo, relatórios e comercial sem autenticação | HTTP 401 |
| Pedidos da Área do Cliente sem autenticação | HTTP 401 e `Cache-Control: no-store` |
| Consultas HEAD a `/.env` e `/.git/config` | HTTP 404; nenhum conteúdo privado foi solicitado ou exibido |

Esses resultados valem para as rotas e respostas consultadas. Não comprovam, por si só, a proteção de todas as rotas, do banco, do firewall ou dos arquivos do servidor.

## Pontos para reconciliar com a atualização

- O domínio oficial `.com.br` funciona, mas `siteUrl` ainda informa `.com`. O sistema publicado responde tanto em `sistema.ferramad.com` quanto em `sistema.ferramad.com.br`, ambos apontando à mesma VPS e apresentando a aplicação Sistema Produção. A política de aliases e os links existentes precisam ser conferidos antes de decidir redirecionamentos ou substituições.
- A lista de CORS aceita as origens `.com` consultadas e rejeita as equivalentes `.com.br`. O ajuste deve autorizar explicitamente os endereços oficiais necessários, mantendo a validação e a compatibilidade confirmada; não liberar qualquer origem como correção.
- A entrada `www.ferramad.com.br` responde 200, sem redirecionamento observado. A escolha de canonical/redirecionamento deve ser coerente com o endereço oficial e com as regras reais do proxy.
- `robots.txt` e `sitemap.xml` retornam 404 no ambiente publicado. A versão preparada possui essas rotas, mas sua publicação precisa manter os cabeçalhos e o encaminhamento atuais.
- O HTML publicado ainda contém o formulário comercial antigo; a revisão preparada substitui esse fluxo pelo WhatsApp e mantém os registros históricos. A retirada desse formulário não autoriza apagar orçamentos ou pedidos anteriores.
- Não foram observados HSTS ou CSP na resposta consultada da página inicial. Isso não autoriza inserir políticas genéricas: qualquer mudança exige verificar o proxy atual, os recursos usados pelo site e os efeitos no painel, nas imagens e nas integrações.

## Evidências internas e manutenção posterior

As saídas fornecidas pelo usuário confirmaram a instalação `/opt/sistema-producao`, o projeto `sistema-producao`, as imagens publicadas e os volumes `sistema-producao_postgres_data` e `sistema-producao_uploads_data`. A conta original do backend usava senha comum e privilégios de superusuário. O usuário executou a manutenção orientada e compartilhou a confirmação de:

- conexão `ferramad_app` sem superusuário, criação de banco ou criação de papéis;
- senha administrativa nova aceita e armazenada em arquivo privado;
- backend, frontend e site publicados somente em loopback; PostgreSQL sem porta publicada;
- volumes originais preservados, backend e PostgreSQL saudáveis e API respondendo 200;
- firewall da Hostinger ativo na captura enviada e testes IPv4 sem conexão às portas 3333, 5173 e 5432;
- backup completo copiado ao computador e teste de restauração concluído, conforme confirmação do usuário. O assistente não executou nem observou diretamente esse último teste.

O contexto atual usa cinco arquivos Compose e dois arquivos de ambiente; a correção de CORS acrescentará um sexto override. Os certificados públicos estavam válidos na coleta de 29/12/2026, as chaves tinham modo 600 e o timer do Certbot estava habilitado/ativo, com última execução bem-sucedida. O leitor anterior não conseguiu interpretar os arquivos de renovação; isso não demonstra falha no Certbot nem comprova uma renovação futura.

## Login nos domínios oficiais

Conferência externa anterior à correção, sem credenciais ou tentativa de login: `OPTIONS /api/auth/login` com origem `.com` retornou 204 com `Access-Control-Allow-Origin`; com raiz `.com.br` e sistema `.com.br`, retornou 500 sem o cabeçalho. O usuário aplicou o override CORS preservando a imagem e as demais variáveis, compartilhou respostas 204 com as origens correspondentes para `.com`, raiz `.com.br`, `www` e sistema `.com.br`, e confirmou os dois logins. Manter a lista explícita e o sexto override em todas as operações seguintes; não houve publicação da revisão do site nessa correção.

## Conferências ainda necessárias

A comparação visual posterior confirmou uma diferença entre a ordem cadastrada e a efetivamente apresentada pelo JavaScript antigo. O usuário confirmou a sequência publicada como correta. A proposta de publicação agora inclui um alinhamento explícito e idempotente desse cadastro, com interrupção se a ordem tiver sido editada desde a captura. Não altera a visibilidade das seções e não foi aplicada na VPS. A prévia local já foi alinhada e comparada em Chromium.

Antes de fechar os comandos operacionais, conferir: arquivos e includes reais do Nginx, regras de cabeçalhos e cache, certificados e renovação, portas e firewall, projeto e arquivos Compose, imagens em execução, volumes, permissões de uploads, migrações, cópias de segurança e alterações de código que possam existir apenas na VPS. Segredos e dados de clientes não devem ser incluídos no relatório.

A inspeção interna disponível foi executada pelo usuário e analisada pelas saídas compartilhadas; não houve autenticação automática do assistente na VPS. Ainda é necessário conferir os detalhes das quatro regras da Hostinger, o contexto efetivo dos protocolos TLS e os parâmetros de renovação, além dos testes funcionais finais e dos checksums de migrações. Preservar as proteções novas durante a publicação, sem substituir configurações da VPS por exemplos de desenvolvimento.

Evidência externa detalhada, mantida apenas no computador: `backups/auditoria-seguranca-producao-1798491784834/leitura-publica.json`.
