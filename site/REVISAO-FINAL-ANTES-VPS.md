# Revisão antes da publicação — vitrine e gerenciamento

> Registro da preparação. A publicação e os testes posteriores estão consolidados em [ESTADO-ATUAL-FERRAMAD.md](../ESTADO-ATUAL-FERRAMAD.md).

Nada desta rodada foi aplicado na VPS. As configurações de segurança que o usuário já implantou permanecem no roteiro de publicação: conta `ferramad_app`, senha administrativa separada, CORS explícito, portas locais, PostgreSQL sem porta publicada e volumes existentes.

## Conferência das solicitações iniciais

| Solicitação | Estado e cuidado mantido |
|---|---|
| Atendimento comercial | Site público encaminha ao WhatsApp oficial; endpoints antigos de novos orçamentos, anexos e recompra encerrados. Consulta de pedidos e autenticação continuam disponíveis. |
| Mensagens por contexto | Produto, serviço, promoção, página, Cortecloud e lista identificados nas mensagens. Não representa envio confirmado nem venda. |
| Chamadas comerciais | Ações de orçamento substituídas por contato; avisos antigos de copiar orçamento também retirados da prévia administrativa. |
| Catálogo e fichas | Fotos e nomes clicáveis, especificações cadastradas, busca/filtros e complementos. Novas melhorias administrativas incluem busca, situação, vitrine, acesso à ficha e indicação de categoria inativa. |
| Lista opcional | Até 20 itens no navegador, sem reserva ou pedido. Ativação permanece administrável e não é copiada da prévia para produção. |
| Página inicial | Sequência visual da produção preservada por alinhamento explícito do cadastro, sem prefixo fixo no tema novo. Menu em 15/16 px e adaptação responsiva conferidos na rodada anterior. |
| Serviços | Edição dos conteúdos publicados e suas fotos pela área existente, com atalhos diretos. Aplicações, benefícios e características só entram quando fornecidos pela empresa. |
| Cortecloud e Área do Cliente | Acesso, orientação e consulta preservados. Convites e operações históricas continuam na área administrativa, sem nova fila pública de pedidos. |
| Informações institucionais | Identidade, contatos e redes no cadastro existente; endereço e horários no editor com acesso direto. Removida a orientação antiga para usar domínio Biomadeira. |
| SEO, privacidade e segurança | Canonical/sitemap/metadados usam o endereço cadastrado; a configuração final corrige `.com.br`. Privacidade tem editor direto e aviso quando vazia. Retirado o registro completo de erros de login/API no console, que podia incluir dados enviados. |
| Indicadores | Cliques por item, tipo e origem; vendas e conversões apenas no histórico. Corrigida a lista de origens: todas as seções administráveis da home são aceitas, mantendo validação, limitação e ausência de dados pessoais nos contadores. |
| Gestão pelo painel | Navegação agrupada, atalhos respeitando permissões, organização da home, filtros do catálogo e barras de salvamento. Mantidos os endpoints e cadastros atuais; nenhuma migração extra foi criada para essas melhorias. |

## Melhorias da Área da Empresa

- Login com marca e nome obtidos da configuração, rótulos visíveis, mostrar/ocultar senha e indicação de Caps Lock. Indisponibilidade da identidade pública não impede o acesso.
- O processo de autenticação e o armazenamento de sessão existentes foram preservados. O painel continua exigindo autorização do servidor.
- Menu lateral no computador e menu recolhível no celular; tarefas de conteúdo separadas de administração e histórico.
- Visão geral com atalhos para home, catálogo, serviços, promoções, contatos e privacidade. Indicadores de WhatsApp continuam destacados e o histórico fechado inicialmente.
- Links de visualização abrem outra aba, preservando o editor. Corrigidos atalhos que saíam do contexto `/empresa`.
- Catálogo com busca sem acentos por nome, marca e especificação, filtros combinados, contagem dos registros carregados e limpeza de filtros. Categoria inativa não é apresentada como publicação visível.
- Sugestão de URL para cadastros novos com campo vazio; URLs existentes não são alteradas automaticamente.
- Edição direta da política de privacidade, sem acrescentar uma seção fictícia à ordem pública da home.
- Configuração com barra de salvamento, indicação de alterações pendentes e confirmação sem alertas bloqueantes. Ajustes de armazenamento/tamanhos ficam em áreas recolhíveis.

## O que ainda exige decisão ou informação da empresa

1. Texto de privacidade aprovado pelo usuário. O roteiro foi atualizado para preencher somente o campo vazio com `deploy/privacidade-ferramad.txt`; preserva qualquer texto já cadastrado e não declara conformidade legal automaticamente.
2. Completar somente os preços, fotos, especificações, aplicações, benefícios e condições efetivamente aprovados. Campo ausente não autoriza deduzir disponibilidade ou prazo.
3. Definir no painel se a medição e a lista devem ficar ativas em produção. As opções locais de teste continuam separadas.
4. Após a publicação, conferir login, imagens, catálogo, Área do Cliente, mensagens de WhatsApp, canonical/sitemap e contadores reais, mantendo as restrições de portas e os mesmos volumes.
5. A auditoria de infraestrutura registrou certificados válidos e agendamento do Certbot ativo, mas a leitura detalhada dos parâmetros de renovação e do contexto TLS não foi concluída. Não alterar essas regras por tentativa durante esta publicação.

## Validação desta rodada

Os testes de interface usam um bundle real com API e autenticação fictícias em servidor local isolado, bloqueando requisições externas. Não usam a senha nem a sessão do usuário e não gravam em cadastros reais. As telas são verificadas em larguras reais de 1440, 1024, 390 e 320 px; o teste inclui falha/sucesso de login, ausência de senha nos logs, menu, filtros, sugestão de URL, edição de privacidade, salvamento e limites de permissão.

O build de validação do painel usa `VITE_API_URL=/api`, como no Docker. O `.env.local` de desenvolvimento permanece intacto. Nesta máquina, a prévia deste projeto é **http://localhost:5173/empresa**; `127.0.0.1:5173` pertence a outro projeto e não foi modificado.

Resultados finais e totais estão registrados no plano de publicação. O roteiro operacional continua em [ATUALIZAR-VPS-FERRAMAD.md](../deploy/ATUALIZAR-VPS-FERRAMAD.md).

## Arquivos desta rodada

- Interface: `frontend/src/layouts/EmpresaLayout.jsx`; páginas `Login.jsx`, `SiteDashboard.jsx`, `CatalogoSite.jsx`, `ConteudoSite.jsx`, `ConfiguracaoSite.jsx` e `ComercialSite.jsx`; componente `PreviaSite.jsx`.
- Reaproveitamento: `frontend/src/hooks/useConfiguracaoPublicaSite.js`, `frontend/src/utils/navegacaoEmpresa.js`, `frontend/src/utils/edicaoSecoesSite.js` e `frontend/src/services/api.js`.
- Indicadores: `backend/src/utils/interesseSite.js`, sem mudança de schema ou migração extra.
- Testes: `frontend/src/utils/navegacaoEmpresa.test.js`, `edicaoSecoesSite.test.js` e `backend/test/interesseSite.test.js`.
- Documentação: este relatório, `PLANO-PUBLICACAO-FERRAMAD.md` e `deploy/ATUALIZAR-VPS-FERRAMAD.md`.

Total atual: **202 testes aprovados**, build nativo e Docker do painel, lint dos componentes revisados sem erros, quatro cenários administrativos em Chromium e sete cenários públicos. Evidências de interface são mantidas apenas em `backups/painel-browser-*`; contêm dados fictícios do ensaio, não cadastros reais.
