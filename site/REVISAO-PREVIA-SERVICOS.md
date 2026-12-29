# Prévia local — serviços, envio do projeto e privacidade

Esta rodada foi aprovada pelo usuário após revisão da prévia. O código segue para a branch de preparação, sem aplicação automática na VPS. O procedimento de publicação está em [PUBLICAR-SERVICOS-PRIVACIDADE.md](../deploy/PUBLICAR-SERVICOS-PRIVACIDADE.md).

## Conferir na prévia

- Serviços: http://127.0.0.1:5180/#servicos — seis serviços cadastrados, fotos e títulos clicáveis, ações separadas da descrição.
- Ficha: http://127.0.0.1:5180/pagina.html?tipo=SERVICO&slug=servico-1 — foto ampliável, descrição cadastrada, contato pelo WhatsApp, orientações recolhíveis e outros serviços publicados.
- Orientações: http://127.0.0.1:5180/#preparar-projeto — os três textos existentes, com Enviar projeto no WhatsApp e Ver materiais.
- Documentos: http://127.0.0.1:5180/#consultar-pedido e http://127.0.0.1:5180/#area-cliente — acesso à política aprovada ao lado do campo de documento. A política abre na própria página, tem fechamento visível, funciona com Escape e preserva campos/foco. A tela de ativação usa a mesma apresentação quando a configuração pública está disponível.

## Conteúdo e administração

Fotos, nomes, descrições e enquadramentos vêm das páginas de serviço existentes. Não foram criadas fotos macro, cenas de antes/depois, aplicações, formatos aceitos, restrições, preços, tolerâncias ou prazos. Campo vazio não gera promessa ou informação técnica nova. Orientações de retirada só aparecem se preenchidas; no cadastro local atual estão vazias.

Os textos e a visibilidade das orientações são administrados em `/empresa/conteudo?secao=preparar-projeto`; a política em `/empresa/conteudo?secao=privacidade`; os serviços em `/empresa/paginas?tipo=SERVICO`; retirada em `/empresa/conteudo?secao=contato`.

Somente na base local foi removido `preparar-projeto` da lista de seções desativadas. A alteração teve cópia anterior em `backups/orientacoes-previa-*.json`, validação de endereço local e transação. A ordem da home, as outras seções desativadas e todos os textos foram preservados. Na publicação futura, a ativação dessa seção na produção precisa ser apresentada junto da atualização; não copiar o banco local nem substituir a configuração inteira.

O atendimento continua pelo WhatsApp oficial, com contexto do serviço/orientação e os indicadores existentes. Não há novo formulário comercial, upload, pedido, fila ou recompra automática. Abertura e fechamento da privacidade não enviam os campos; não foi adicionada uma caixa de consentimento obrigatório para acessar a conta.

## Arquivos e validação

- Apresentação: `app.js`, `marketing.js`, `pagina.js`, `modernizacao.css`.
- Orientações compartilhadas: `projeto.js` e `projeto.test.js`.
- Privacidade: `comercial.js`, `ativar-acesso.js`, `styles.css`.
- Distribuição e regressão: `build.mjs`, `server.mjs`, `browser-check.mjs`, `nginx-check.mjs`.

Passaram 24 testes do site e oito cenários Chromium com API fictícia isolada. A prévia com os cadastros reais locais foi conferida em larguras reais de 1440, 768, 390 e 320 px, permitindo somente leituras e bloqueando envios/destinos externos: seis serviços, três orientações, ficha, privacidade, Escape, foco restaurado, campos preservados e ausência de rolagem horizontal. As capturas e resultados ficam em `backups/servicos-previa-*`.

Build estático e Docker local, incluindo o novo módulo e a correção permanente de permissões. O ensaio Nginx usa a imagem construída para conferir home, HTML, CSS, JS, SSI, fallback, robots e sitemap. Não foram repetidas migrações nem alterados banco, volumes ou configurações da VPS. Safari e aparelhos físicos não foram validados nesta rodada.
