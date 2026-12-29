# Prévia — SEO local, desempenho e acessibilidade

Alterações somente locais, para revisão antes de publicar. Nada foi enviado ao GitHub ou aplicado à VPS nesta rodada; as imagens publicadas permanecem `site:122126a50603`, `backend:f1f4052ff40c` e `frontend:f1f4052ff40c`. Não houve migração, edição de cadastros, substituição de fotos ou mudança de URLs.

## Conferir na prévia

- Home: http://127.0.0.1:5180/
- Serviços: http://127.0.0.1:5180/pagina.html?tipo=SERVICO
- Corte sob medida: http://127.0.0.1:5180/pagina.html?tipo=SERVICO&slug=servico-1
- Usinagem: http://127.0.0.1:5180/pagina.html?tipo=SERVICO&slug=usinagem
- Catálogo: http://127.0.0.1:5180/pagina.html?tipo=PRODUTO
- Painel: http://localhost:5173/empresa/login

Nas fichas de serviço e de produto, conferir o bloco de endereço, horários e telefone abaixo dos serviços relacionados. No celular, testar abrir o menu por Enter e fechar por Escape; o foco volta ao botão. Usar o primeiro link “Pular para o conteúdo” para ir ao conteúdo principal. Os botões comerciais continuam abrindo o WhatsApp com o mesmo produto/serviço/origem.

Após a conferência do usuário, o bloco institucional existente dos serviços foi estendido às fichas individuais de produtos. Banner principal e promoções sobre o banner agora começam estáticos: setas/indicadores mudam manualmente; ▶ ativa a troca automática, Ⅱ pausa. A ação manual não liga a rotação. O estado é independente em cada carrossel e reinicia parado ao recarregar. Com um único item os controles ficam ocultos. A preferência de movimento reduzido mantém a troca automática indisponível, preservando as setas. Nenhum cadastro foi alterado.

## Melhorias implementadas

- Serviços mantêm `pagina.html?tipo=SERVICO&slug=...`. Títulos SEO incluem a linha literal de cidade/UF do endereço cadastrado, quando identificável. Exemplo local: “Corte sob medida — Ferramad | Brasília — DF”. Não foi presumida área atendida, prazo, tolerância ou característica técnica.
- Fichas e listagem de serviços mostram os dados institucionais existentes. Link de localização cadastrado tem prioridade; quando vazio, a ação identifica explicitamente uma busca pelo endereço no Google Maps, sem afirmar que é um Perfil da Empresa verificado.
- Dados estruturados de empresa e serviço são emitidos no HTML por SSI e atualizados de forma consistente no navegador, com endereço cadastrado e relação de prestador. Não incluem avaliações, preços ou horários convertidos para um formato não cadastrado. JSON-LD protege contra fechamento de script por conteúdo inserido.
- Canonical único: retirada a geração duplicada na home. Metadados sociais usam imagens absolutas e o título SEO da home continua respeitando o painel.
- Endereço, horários e link vêm dos campos atuais de Contato. O editor identifica o campo existente como link do Perfil da Empresa/localização; a conferência do painel avisa quando está vazio. Não foi criado novo cadastro ou campo de banco.
- Retirados os downloads iniciais de logos e foto de exemplo que eram substituídos pela identidade cadastrada. Original e imagens cadastradas preservados. Primeiro banner com prioridade alta; os demais com prioridade baixa. Fontes existentes descobertas diretamente pelo HTML, sem `@import` encadeado.
- Gzip para HTML e recursos textuais no Nginx do site; prévia local também comprime HTML/CSS/JS/SVG. Não comprime novamente fotos WebP/PNG.
- Navegação compartilhada preserva links nativos, fecha por Escape/clique externo/saída de foco e restaura o foco quando apropriado. Atalho de conteúdo foca o elemento principal; campos móveis têm pelo menos 16 px. Melhoria de legibilidade, alvos de toque e preferência por movimento reduzido.
- Removida a repetição dos mesmos ícones sociais no cabeçalho das páginas internas; permanecem no topo e no rodapé. Reserva de espaço na foto e no conteúdo da ficha reduz deslocamentos durante a carga. O conteúdo inteiro da ficha não é mais uma região de anúncio automático para leitores de tela; os estados dos filtros continuam anunciados.

## Evidências

- 29 testes unitários do site aprovados, incluindo quatro de SEO e controles dos carrosséis: URL preservada, ausência de dados inventados, proteção JSON-LD, concordância entre HTML e navegador, início estático, troca manual, play/pause e ausência de temporizador com um único item.
- 11 testes direcionados do backend aprovados: SEO, indicadores, contatos e validação de conteúdo.
- 11 cenários Chromium aprovados com API fictícia isolada: home e serviços em 1440/768/390/320 px, produto, catálogo e ativação. Conferem menu/Escape, canonical/schema únicos, ausência de overflow, privacidade, catálogo, lista, WhatsApp e Cortecloud. A rodada posterior incluiu dois banners e duas promoções exclusivos do teste para conferir os dois controles independentes e o endereço/horário na ficha de produto.
- Dados reais públicos locais usados em auditoria de home/ficha com operações somente GET; nenhum cliente, senha ou sessão foi usado. Enter/Escape e atalho de conteúdo foram testados com eventos reais de teclado no Chromium.
- Builds do site e painel aprovados. ESLint do painel: zero erros, 93 avisos no conjunto do repositório; nenhum no componente alterado.
- Ensaio isolado em Nginx `1.30.8-trixie`, sem banco/volumes da empresa: gzip, SSI, fallback, parâmetros, módulo novo, sitemap e robots aprovados. A imagem final do site não foi reconstruída/publicada nesta rodada.
- Prévia recarregada na porta 5180; home, ficha, CSS e novo módulo retornam 200, com gzip; HTML da ficha já inclui o título local e JSON-LD.

### Comparação controlada de carregamento

Referência de código: commit publicado `122126a50603`. Chromium, 390 × 844, CPU 4×, latência 150 ms, download 200 KiB/s, cache desabilitado, terceiros/fontes externas bloqueados nos dois cenários. Cadastros públicos locais mantidos iguais. Uma amostra por página e versão; não é medição em aparelho/rede móvel real nem nota Lighthouse.

Esta amostra antecede o ajuste posterior que deixou os carrosséis estáticos por padrão e acrescentou endereço às fichas de produto. Não foi repetida uma medição de desempenho após esse ajuste; os testes funcionais e o build foram repetidos.

| Página | Recursos transferidos antes → depois | LCP antes → depois | CLS antes → depois |
|---|---|---|---|
| Home | 2.812.227 → 2.030.552 bytes (−27,8%) | 15,412 → 11,424 s | 0 → 0 |
| Corte sob medida | 1.989.452 → 1.235.189 bytes (−37,9%) | 6,020 → 4,464 s | 0,687 → 0,1123 |

Evidência final: `backups/seo-local-2026-12-29T15-10-45-112Z/resultado.json` e capturas `depois-home-390.png` / `depois-servico-390.png`. Os valores são uma observação de laboratório, não garantia de ganho em produção. LCP ainda alto sob essa limitação de rede e CLS residual da ficha exigem acompanhamento; não declarar desempenho ideal ou auditoria completa de acessibilidade.

Reprodução: `npm run audit:local` dentro de `site` com a prévia/API locais disponíveis e Chrome instalado. O script permite somente origem local e bloqueia métodos diferentes de GET e navegação HTTPS externa. Os resultados ficam em `backups/seo-local-*`. `BASELINE_REF` permite trocar explicitamente a referência; o padrão permanece o commit publicado acima.

## Pendências e limites

1. `conteudo.localizacaoUrl` está vazio no cadastro local. Informar somente o link oficial aprovado em Contato; não foi inventado um Perfil da Empresa nem alterado o cadastro. Comparar nome, endereço, telefone e horários com o perfil exige acesso/identificação do perfil correto.
2. Logo cadastrada: PNG 1774 × 887, 663.155 bytes. O download duplicado foi eliminado, mas o original continua pesado para exibição móvel. Avaliar nova versão otimizada pelo editor existente, preservando transparência/nitidez; não foi substituída automaticamente.
3. Textos dos seis serviços ainda são curtos. Expansão editorial útil depende de aplicações e condições confirmadas pela empresa. Não foram acrescentadas promessas para preencher lacunas.
4. Safari real, iPhone/Android físicos, leitores de tela e rede móvel real não foram validados. Tamanho de fonte e simulação Chromium não substituem esses testes.
5. Inspeção de indexação/Search Console e validação externa no Google ficam após aprovação/publicação e dependem do acesso apropriado. Presença em resultados e classificação não são garantidas por metadados.
6. A matriz completa de versões TLS por IPv6 e outros acompanhamentos da manutenção anterior permanecem separados desta rodada de site.

## Arquivos e publicação futura

SEO: `backend/src/utils/seoSite.js`, `site/seo.js`, `site/seo.test.js`. Administração: `backend/src/utils/siteConteudo.js`, `frontend/src/components/PreviaSite.jsx`. Interface: `site/app.js`, `pagina.js`, `acessibilidade.js`, `redes.js`, `marketing.js`, `styles.css`, `modernizacao.css`, `index.html`, `pagina.html`, `ativar-acesso.html`. Entrega/verificação: `server.mjs`, `build.mjs`, `nginx.conf`, `nginx-check.mjs`, `browser-check.mjs`, `seo-browser-check.mjs`, `package.json`.

Se esta proposta for aprovada, a publicação completa envolve site, backend (metadados HTML/rótulo) e frontend (aviso), com as configurações Compose seguras existentes. Não há migração de banco nem motivo para recriar o PostgreSQL ou substituir volumes. Nenhuma publicação foi autorizada/executada nesta etapa; apresentar o procedimento concreto antes de aplicar.

Referências consultadas: [Google — LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business), [web.dev — carregamento de imagens](https://web.dev/articles/browser-level-image-lazy-loading), [W3C — navegação por disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/).
