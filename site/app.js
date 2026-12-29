import {aplicarSEO} from './seo.js';
import {imagemCatalogo} from './imagensCatalogo.js';
import {resolverConteudo,aplicarAjusteImagem,aplicarTamanhosSite} from './config.js';
import {aplicarOrdemSecoes,aplicarVisibilidadeSecoes} from './config.js';
import {botaoWhatsApp,direcionarChamadas,iniciarComercial,paginaItem} from './comercial.js';
import {botaoInteresse,iniciarInteresses} from './interesses.js';
import {mostrarRedes} from './redes.js';
import {montarOrientacoesProjeto} from './projeto.js';
import {montarCarrossel,carregarMarketing} from './marketing.js';
import { company, products as produtosDemonstracao, configurationUrl } from './config.js';

import { iniciarAreaCliente } from './cliente.js';
let products = produtosDemonstracao;
let liveSettings = null;
let livePages;
let liveCategories = [];
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
async function carregarIdentidade() {
  let settings;
  let disabled = false;
  try {
    const response = await fetch(configurationUrl, { signal: AbortSignal.timeout(6000), cache: 'no-store' });
    if (!response.ok) {
      disabled = response.status === 404 && (await response.json()).code === 'SITE_DISABLED';
      throw new Error('Configuração indisponível');
    }
    settings = await response.json();
    if (!settings.ativo || !settings.nome) throw new Error('Configuração incompleta');
  } catch {
    const notice = document.createElement('p'); notice.className = 'configuration-notice'; notice.setAttribute('role', 'status');
    if (localPreview) {
      notice.textContent = disabled
        ? 'Prévia local ilustrativa: ative a configuração do site no Sistema-Produção para carregar a identidade cadastrada.'
        : 'Prévia local ilustrativa: a configuração do sistema está indisponível. As alterações cadastradas aparecerão ao conectar a API e recarregar.';
      document.body.prepend(notice);
      return;
    }
    document.querySelector('main').hidden = true; document.querySelector('.header').hidden = true;
    document.querySelector('.topbar').hidden = true; document.querySelector('footer').hidden = true;
    document.querySelector('.mobile-actions').hidden = true;
    document.title = 'Site indisponível';
    notice.textContent = disabled ? 'O site está temporariamente desativado.' : 'O site está temporariamente indisponível. Tente novamente mais tarde.';
    document.body.prepend(notice);
    return;
  }
  try {
    const response = await fetch('/api/public/paginas', {cache:'no-store',signal:AbortSignal.timeout(6000)});
    if (response.ok) livePages = await response.json();
  } catch { /* Os textos institucionais continuam disponíveis durante falha da API de páginas. */ }
  settings = resolverConteudo(settings, livePages);
  company.name = settings.nome;
  liveSettings = settings;
  aplicarTamanhosSite(settings.ajustesImagens?.tamanhosSite);
  if(settings.telefone){
    const telefone=document.createElement('a');telefone.className='header-phone';telefone.href='tel:'+settings.telefone.replace(/[^\d+]/g,'');telefone.setAttribute('aria-label','Ligar para '+settings.telefone);
    const label=document.createElement('span');label.textContent='Fale com a equipe';const numero=document.createElement('strong');numero.textContent=settings.telefone;telefone.append(label,numero);
    document.querySelector('.header-cta').before(telefone);
  }
  mostrarRedes(settings);
  company.logo = settings.logoUrl;
  company.whatsapp = settings.whatsapp;
  company.colors = { primary: settings.corPrimaria, accent: settings.corDestaque };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!['SCRIPT', 'STYLE'].includes(node.parentElement?.tagName)) node.textContent = node.textContent.replace(/Ferramad/gi, company.name);
  }
  document.title = `${company.name} — Seu projeto começa com o corte certo`;
  document.querySelector('[name="description"]').content = `MDF, corte sob medida e acabamentos para marceneiros. Conheça ${company.name} e prepare sua solicitação de orçamento.`;
  document.querySelector('[property="og:title"]').content = `${company.name} — Do painel ao seu próximo projeto`;
  document.querySelector('[name="theme-color"]').content = company.colors.primary;
  document.querySelectorAll('img[src="./assets/logo-ferramad-original.png"]').forEach(image => {
    image.alt = company.name; aplicarAjusteImagem(image,settings.ajustesImagens?.logoUrl);
    if (company.logo) image.src = company.logo;
    else { const name = document.createElement('strong'); name.textContent = company.name; image.replaceWith(name); }
  });
  document.querySelector('.header .brand').setAttribute('aria-label', `${company.name}, início`);
  const links = document.createElement('div'); links.className = 'configured-links';
  function adicionarLink(label, href) {
    if (!href) return;
    const link = document.createElement('a'); link.textContent = label; link.href = href;
    link.rel = 'noopener noreferrer'; links.append(link);
  }
  if (settings.telefone) adicionarLink(`Telefone: ${settings.telefone}`, `tel:${settings.telefone.replace(/[^\d+]/g, '')}`);
  if (settings.email) adicionarLink(settings.email, `mailto:${settings.email}`);
  if (settings.whatsapp) adicionarLink(`Fale pelo WhatsApp: ${settings.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')}`, `https://wa.me/${settings.whatsapp}`);

  adicionarLink('Acesso ao sistema', settings.sistemaUrl);
  document.querySelector('footer').prepend(links);
  if (settings.siteUrl) {
    const canonical = document.createElement('link'); canonical.rel = 'canonical'; canonical.href = settings.siteUrl; document.head.append(canonical);
  }
  const schema=document.createElement('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'LocalBusiness',name:settings.nome,telephone:settings.telefone,email:settings.email,image:settings.logoUrl,url:settings.siteUrl||location.origin,address:settings.conteudo?.enderecoContato});document.head.append(schema);
  const bindings = {
    beneficio1: ".value-strip>div:nth-child(1) strong",
    beneficio2: ".value-strip>div:nth-child(2) strong",
    beneficio3: ".value-strip>div:nth-child(3) strong",
    beneficio4: ".value-strip>div:nth-child(4) strong",
    tituloEquipamentos: "#equipamentos h2",
    descricaoEquipamentos: "#equipamentos .section-heading>p",
    tituloPreparacao: "#preparar-projeto h2",
    preparacao1Titulo: "#preparar-projeto article:nth-child(1) h3",
    preparacao1Texto: "#preparar-projeto article:nth-child(1) p",
    preparacao2Titulo: "#preparar-projeto article:nth-child(2) h3",
    preparacao2Texto: "#preparar-projeto article:nth-child(2) p",
    preparacao3Titulo: "#preparar-projeto article:nth-child(3) h3",
    preparacao3Texto: "#preparar-projeto article:nth-child(3) p",
    tituloConsulta: "#consultar-pedido h2",
    descricaoConsulta: "#consultar-pedido .quote-copy>p:not(.eyebrow)",
    tituloAreaCliente: "#area-cliente .quote-copy h2",
    descricaoAreaCliente: "#area-cliente .quote-copy>p:nth-of-type(2)",
    orientacaoAreaCliente: "#area-cliente .quote-copy>p:nth-of-type(3)",

    chamadaTopo: '.topbar>span', chamadaHome: '.hero-copy>.eyebrow',
    descricaoHome: '.hero-description', botaoHome: '.hero-actions>.button',
    chamadaCatalogo: '#catalogo .eyebrow', tituloCatalogo: '#catalogo h2', descricaoCatalogo: '#catalogo .section-heading>p',
    tituloServicos: '.service-intro h2', descricaoServicos: '.service-intro>p:not(.eyebrow)',
    servico1Titulo: '.service-list article:nth-child(1) h3', servico1Texto: '.service-list article:nth-child(1) p',
    servico2Titulo: '.service-list article:nth-child(2) h3', servico2Texto: '.service-list article:nth-child(2) p',
    servico3Titulo: '.service-list article:nth-child(3) h3', servico3Texto: '.service-list article:nth-child(3) p',
    tituloComoFunciona: '#como-funciona h2',
    passo1Titulo: '#como-funciona .steps article:nth-child(1) h3', passo1Texto: '#como-funciona .steps article:nth-child(1) p',
    passo2Titulo: '#como-funciona .steps article:nth-child(2) h3', passo2Texto: '#como-funciona .steps article:nth-child(2) p',
    passo3Titulo: '#como-funciona .steps article:nth-child(3) h3', passo3Texto: '#como-funciona .steps article:nth-child(3) p',
    tituloSobre: '#sobre h2', textoSobre: '#sobre>div:nth-child(2)>p:nth-of-type(2)', textoSobreComplemento: '#sobre>div:nth-child(2)>p:nth-of-type(3)',
    tituloContato: '#contato h2', textoContato: '#contato .contact-intro',
    publicoTitulo: '#publicos h2', publicoTexto: '.audience-description', softwareTitulo: '#softwares h2', softwareTexto: '.software-description',
    tituloProjetoSite: '#orcamento .quote-copy h2', descricaoProjetoSite: '#orcamento .quote-copy>p:not(.eyebrow)', textoRodape: '.footer-main>p'
  };
  const content = settings.conteudo || {};
  for (const [field, selector] of Object.entries(bindings)) {
    if (content[field] !== undefined) { const element = document.querySelector(selector); if(element){element.textContent = content[field]; element.classList.add('configured-text');} }
  }
  for (const n of [1,2]) {
    const logo=document.querySelector(`[data-software-logo="${n}"]`);
    const url=content[`software${n}LogoUrl`];
    if(url){aplicarAjusteImagem(logo,settings.ajustesImagens?.[`software${n}LogoUrl`]);logo.src=url;logo.alt=content[`software${n}Nome`] || `Software ${n}`;logo.hidden=false;}
  }
  document.querySelector('.hero-tools').hidden=!(content.software1LogoUrl || content.software2LogoUrl);
  document.querySelector('#publicos').hidden = !content.publicoTitulo;
  for (const n of [4,5]) {
    const article=document.querySelector(`[data-optional-service="${n}"]`);
    article.hidden=!content[`servico${n}Titulo`];
    article.querySelector('h3').textContent=content[`servico${n}Titulo`] || '';
    article.querySelector('p').textContent=content[`servico${n}Texto`] || '';
  }
  for (const n of [1,2]) {
    const label=document.querySelector(`[data-software="${n}"]`);
    const name=content[`software${n}Nome`] || '';
    const url=content[`software${n}LogoUrl`];
    label.replaceChildren();label.hidden=!(name || url);
    if(url){const logo=document.createElement('img');logo.src=url;logo.alt=name || `Software ${n}`;logo.loading='lazy';aplicarAjusteImagem(logo,settings.ajustesImagens?.[`software${n}LogoUrl`]);label.append(logo);}
    else label.textContent=name;
  }
  document.querySelector('#softwares').hidden=!(content.software1Nome || content.software2Nome || content.software1LogoUrl || content.software2LogoUrl);
  document.querySelectorAll('[data-site-image]').forEach(image=>{
    const url=content[image.dataset.siteImage];
    if(!url) return;
    image.src=url; image.hidden=false; aplicarAjusteImagem(image,settings.ajustesImagens?.[image.dataset.siteImage],'cover');
    if(image.parentElement.tagName==='FIGURE') image.parentElement.hidden=false;
    if(image.parentElement.classList.contains('about-mark')) {
      image.parentElement.classList.add('has-photo');
      [...image.parentElement.children].filter(child=>child!==image).forEach(child=>child.hidden=true);
    }
  });
  const contact = document.querySelector('#contact-details');
  // Os dados já têm seus próprios cartões; a apresentação mantém só o texto editorial.
  const intro=document.querySelector('#contato .contact-intro');
  const normalizarContato=valor=>String(valor||'').replace(/\s+/g,' ').trim().toLocaleLowerCase('pt-BR');
  const dadosContato=[content.enderecoContato,content.horarioContato,content.orientacoesRetirada,settings.telefone,settings.email,settings.whatsapp,settings.whatsapp?.replace(/^55(\d{2})(\d{4,5})(\d{4})$/,'($1) $2-$3')].map(normalizarContato).filter(Boolean);
  intro.textContent=String(content.textoContato||'').split(/\n\s*\n/).filter(parte=>!dadosContato.includes(normalizarContato(parte))).join('\n\n');
  intro.hidden=!intro.textContent.trim();
  for (const [label,value] of [['Endereço',content.enderecoContato],['Horário de atendimento',content.horarioContato],['Retirada',content.orientacoesRetirada]]) {
    if(!value) continue;
    const block=document.createElement('div'); const title=document.createElement('h3'); title.textContent=label; const description=document.createElement('p'); description.textContent=value; description.className='configured-text';block.append(title,description);contact.append(block);
  }
  for (const [label,value,href] of [
    ['Telefone',settings.telefone,settings.telefone?`tel:${settings.telefone.replace(/[^\d+]/g,'')}`:''],
    ['E-mail',settings.email,settings.email?`mailto:${settings.email}`:''],

  ]){
    if(!value)continue;
    const block=document.createElement('div');const heading=document.createElement('h3');heading.textContent=label;
    const link=document.createElement('a');link.textContent=value;link.href=href;link.className='contact-link';
    if(label==='WhatsApp'){link.target='_blank';link.rel='noopener noreferrer';}
    block.append(heading,link);contact.append(block);
  }
  const mapAddress = content.enderecoContato?.trim();
  const mapQuery = content.localizacaoMapa?.trim() || (mapAddress ? company.name : '');
  const locationUrl = content.localizacaoUrl || (mapAddress ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}` : '');
  for(const [label,url] of [[`Fale pelo WhatsApp: ${String(settings.whatsapp || '').replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3')}`,settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : ''],['Abrir no Google Maps',mapAddress ? '' : locationUrl]]) {
    if(!url)continue;
    try { const parsed=new URL(url); if(!['https:','http:'].includes(parsed.protocol))continue; const link=document.createElement('a');link.className='button';link.textContent=label;link.href=parsed.href;link.target='_blank';link.rel='noopener noreferrer';contact.append(link); } catch {}
  }
  if (mapAddress) {
    const map = document.createElement('div'); map.className='contact-map';
    const heading=document.createElement('h3');heading.textContent='Como chegar';
    const hint=document.createElement('p');hint.textContent='Veja nossa localização e planeje sua visita ou retirada.';
    const frame=document.createElement('iframe');frame.title=`Mapa: ${mapAddress.replace(/\s+/g,' ')}`;
    frame.hidden=true;const carregarMapa=document.createElement('button');carregarMapa.type='button';carregarMapa.className='button';carregarMapa.textContent='Carregar mapa do Google (serviço externo)';carregarMapa.onclick=()=>{frame.src=`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;frame.hidden=false;carregarMapa.remove()};
    frame.loading='lazy';frame.referrerPolicy='no-referrer';frame.allowFullscreen=true;
    const route=document.createElement('a');route.className='button';route.textContent='Traçar rota';
    route.href=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;
    route.target='_blank';route.rel='noopener noreferrer';
    map.append(heading,hint,carregarMapa,frame,route);document.querySelector('#contato').append(map);
  }
  document.querySelector('#contato').hidden=!contact.childElementCount;
  if (content.tituloHome || content.destaqueHome) {
    const title = document.querySelector('h1');
    const mainTitle = content.tituloHome || 'Você imagina.\nA gente corta.';
    const highlight = document.createElement('em'); highlight.textContent = content.destaqueHome || 'Seu projeto ganha forma.';
    title.replaceChildren(document.createTextNode(`${mainTitle}\n`), highlight); title.classList.add('configured-text');
  }
  const homeImage=document.querySelector('.hero-visual>img');
  homeImage.parentElement.hidden=!settings.imagemHomeUrl;
  if (settings.imagemHomeUrl) { aplicarAjusteImagem(homeImage,settings.ajustesImagens?.imagemHomeUrl,'cover'); homeImage.src = settings.imagemHomeUrl; homeImage.alt = `Materiais e marcenaria — ${company.name}`; document.querySelector('.hero').classList.add('has-home-photo'); }
  if (content.seoTitulo) { document.title = content.seoTitulo; document.querySelector('[property="og:title"]').content = content.seoTitulo; }
  if (content.seoDescricao) { document.querySelector('[name="description"]').content = content.seoDescricao; document.querySelector('[property="og:description"]').content = content.seoDescricao; }
}
await carregarIdentidade();
const secaoOrientacoes=document.querySelector('#preparar-projeto');
const orientacoes=liveSettings&&montarOrientacoesProjeto(liveSettings);
if(orientacoes){secaoOrientacoes.replaceChildren(orientacoes);secaoOrientacoes.classList.add('project-preparation');}
else secaoOrientacoes.hidden=true;
if(liveSettings)aplicarSEO(liveSettings,{descricao:liveSettings.conteudo?.seoDescricao||document.querySelector('[name=description]').content,imagem:liveSettings.imagemHomeUrl});
async function carregarCatalogo() {
  if (!liveSettings) return;
  const toolbar = document.querySelector('.filters'); toolbar.replaceChildren();
  const results = await Promise.allSettled(['produtos','categorias','banners'].map(async type => {
    const response = await fetch(`/api/public/${type}`, {cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!response.ok) throw new Error('Catálogo indisponível');
    return response.json();
  }));
  const [items,categories,banners] = results;
  if(categories.status==='fulfilled')liveCategories=categories.value;
  const catalogReady = items.status === 'fulfilled' && categories.status === 'fulfilled';
  products = catalogReady ? items.value.map(item=>({type:item.tipoVenda||'MATERIAL',price:item.preco==null?null:Number(item.preco),oldPrice:item.precoAnterior==null?null:Number(item.precoAnterior),brand:item.marca,condition:item.condicao,id:item.id,slug:item.slug,name:item.nome,category:item.categoriaId || '',finish:item.descricaoCurta,description:item.descricao,image:imagemCatalogo(item),ajusteImagem:item.ajusteImagem,illustrative:imagemCatalogo(item)!==item.imagemPrincipalUrl,tag:item.destaque?'DESTAQUE':'',thickness:item.especificacao})) : [];
  const all = document.createElement('button'); all.type='button'; all.dataset.filter='todos'; all.className='active'; all.textContent='Todos os materiais'; all.setAttribute('aria-pressed','true'); toolbar.append(all);
  if(categories.status === 'fulfilled') for(const category of categories.value) {
    const button=document.createElement('button');button.type='button';button.dataset.filter=category.id;button.textContent=category.nome;button.setAttribute('aria-pressed','false');toolbar.append(button);
  }
  document.querySelector('.catalog-note').textContent = catalogReady ? 'Consulte disponibilidade, padrões e condições no atendimento.' : 'Não foi possível carregar o catálogo. Recarregue a página ou fale com a equipe.';
  if(banners.status==='fulfilled') montarCarrossel(banners.value,liveSettings);
}
await carregarCatalogo();
await carregarMarketing(liveSettings||company, livePages);
// Com um banner de abertura, a próxima seção apresenta escolhas concretas.
if(document.querySelector('.home-carousel')){
  const hero=document.querySelector('.hero');
  hero.id='solucoes';
  hero.classList.add('service-overview');
  const links=document.createElement('nav');links.className='service-overview-links';links.setAttribute('aria-label','Conheça os serviços');
  for(const article of document.querySelectorAll('.service-list article:not([hidden])')){
    const title=article.querySelector('h3'),detail=article.querySelector('a');
    if(!title)continue;
    const link=document.createElement('a');link.href=detail?.getAttribute('href')||'#servicos';
    const name=document.createElement('span');name.textContent=title.textContent;
    const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    link.append(name,arrow);links.append(link);
  }
  hero.append(links);
}
document.querySelector('.hero').id='solucoes';
const faixaBeneficios=document.querySelector('.value-strip');if(faixaBeneficios)faixaBeneficios.id='beneficios';
const destaques=document.querySelector('.home-carousel');if(destaques)destaques.id='banners';
const marcas=document.querySelector('.marketing-section:not(#promocoes)');if(marcas)marcas.id='marcas';
// A ordem publicada pelo painel tem prioridade sobre o tema.
aplicarOrdemSecoes(document.querySelector('main'),liveSettings?.conteudo?.ordemSecoes||[]);
// A visibilidade é controlada pelo painel; nenhum cadastro é ocultado à força.
aplicarVisibilidadeSecoes(document.querySelector('main'),(liveSettings?.conteudo?.secoesDesativadas||[]),document.querySelectorAll('a[href]'));
const acessosCliente=document.createElement('div');
acessosCliente.className='customer-access';
const acompanhamento=document.querySelector('#consultar-pedido');
acompanhamento.before(acessosCliente);
acessosCliente.append(acompanhamento,document.querySelector('#area-cliente'));

document.body.classList.remove('identity-loading');
document.documentElement.style.setProperty('--primary', company.colors.primary);
document.documentElement.style.setProperty('--accent', company.colors.accent);
document.querySelector('#year').textContent = new Date().getFullYear();

let toastTimer;
const toast = message => {
  const element = document.querySelector('#toast');
  element.textContent = message; element.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.hidden = true, 2800);
};
let materialFilter='todos',equipmentFilter='TODOS';
function renderProducts(filter = materialFilter, equipment = false) {
  if(!equipment)materialFilter=filter;
  if(!equipment){
    let details=document.querySelector('#category-details');
    if(!details){details=document.createElement('section');details.id='category-details';details.className='category-details';document.querySelector('#products').before(details);}
    details.replaceChildren();
    const category=liveCategories.find(c=>c.id===filter);
    details.hidden=!category;
    if(category){if(category.imagemUrl){const img=document.createElement('img');img.src=category.imagemUrl;img.alt=category.nome;aplicarAjusteImagem(img,category.ajusteImagem);img.loading='lazy';details.append(img);}const title=document.createElement('h3');title.textContent=category.nome;details.append(title);if(category.descricao){const text=document.createElement('p');text.textContent=category.descricao;details.append(text);}}
  }
  const query=document.querySelector(equipment?'#equipment-search':'#catalog-search').value.trim().toLocaleLowerCase('pt-BR');
  const visible = products.filter(p => (equipment?p.type==='MAQUINA'||p.type==='FERRAMENTA':!p.type||p.type==='MATERIAL') && (equipment?equipmentFilter==='TODOS'||p.type===equipmentFilter:filter==='todos'||p.category===filter) && `${p.name} ${p.brand||''} ${p.thickness||''}`.toLocaleLowerCase('pt-BR').includes(query));
  const container = document.querySelector(equipment?'#equipment-products':'#products'); container.replaceChildren();
  for (const product of visible) {
    const article = document.createElement('article'); article.className = 'product';article.dataset.productId=product.id;
    const swatch = document.createElement('div'); swatch.className = `swatch ${liveSettings ? 'published' : product.surface}`;
    const image = document.createElement('img'); if(!liveSettings || product.image) image.src = liveSettings ? product.image : './assets/marcenaria.png'; image.alt = liveSettings ? product.name : ''; image.loading = 'lazy'; aplicarAjusteImagem(image,product.ajusteImagem);
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = product.tag;
    if (!liveSettings || product.image) swatch.append(image);
    else { const placeholder=document.createElement('span');placeholder.className='no-product-image';placeholder.textContent='Imagem em breve';swatch.append(placeholder); }
    if(product.tag)swatch.append(tag);if(product.illustrative){const caption=document.createElement('span');caption.className='illustrative-caption';caption.textContent='Imagem ilustrativa · confirme o padrão';swatch.append(caption);}
    const details = document.createElement('div'); details.className = 'product-details';
    const title = document.createElement('div'); title.className = 'product-title';
    const heading = document.createElement('h3'); heading.textContent = product.name;
    const detailLink=document.createElement('a');detailLink.href=paginaItem(product);detailLink.textContent=product.name;heading.replaceChildren(detailLink);
    const photoLink=document.createElement('a');photoLink.href=detailLink.href;photoLink.setAttribute('aria-label','Ver detalhes de '+product.name);photoLink.append(swatch);
    title.append(heading);
    const description = document.createElement('p'); description.textContent = product.finish;
    const thickness = document.createElement('small'); thickness.textContent = product.thickness;
    details.append(title, description, thickness);
    const price=document.createElement('div');price.className='product-price';
    if(product.price!=null&&product.oldPrice!=null&&product.oldPrice>product.price){const old=document.createElement('del');old.textContent=product.oldPrice.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});price.append(old);}
    const amount=document.createElement('strong');amount.textContent=product.price==null?'Preço sob consulta':product.price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});price.append(amount);if(product.price==null){price.classList.add('on-request');const note=document.createElement('small');note.textContent='Fale com a equipe para confirmar o valor.';price.append(note);}
    if(product.brand||product.condition){const specs=document.createElement('p');specs.className='product-brand';specs.textContent=[product.brand,product.condition].filter(Boolean).join(' · ');details.append(specs);}
    details.append(price);article.append(photoLink, details); container.append(article);
    if(product.description) {
      const disclosure=document.createElement('details');disclosure.className='product-description';
      const summary=document.createElement('summary');summary.textContent='Mais informações';
      const text=document.createElement('p');text.textContent=product.description;text.className='configured-text';disclosure.append(summary,text);details.append(disclosure);
    }
    const actions=document.createElement('div');actions.className='product-actions';actions.append(botaoWhatsApp(liveSettings||company,{tipo:'PRODUTO',id:product.id,nome:product.name,origem:equipment?'equipamentos':'catalogo'}),botaoInteresse({id:product.id,nome:product.name,tipo:'PRODUTO'},liveSettings||company));details.append(actions);
  }
  if(equipment&&!visible.length&&!query&&equipmentFilter==='TODOS'){
    for(const [name,description,symbol] of [['Máquinas para produção','Consulte equipamentos e especificações para sua operação.','⚙'],['Ferramentas profissionais','Converse sobre as ferramentas para sua rotina de trabalho.','⌁'],['Acessórios e consumíveis','Encontre orientação para escolher os itens do seu projeto.','✧']]){
      const card=document.createElement('article');card.className='equipment-family';const icon=document.createElement('span');icon.className='equipment-symbol';icon.textContent=symbol;const h=document.createElement('h3');h.textContent=name;const text=document.createElement('p');text.textContent=description;const link=document.createElement('a');link.href='#orcamento';link.className='button';link.textContent='Consultar a equipe';card.append(icon,h,text,link);container.append(card);
    }
  }
  if(!visible.length){const empty=document.createElement('p');empty.className='empty-catalog';empty.textContent=equipment?'Catálogo de equipamentos em preparação. Consulte máquinas, ferramentas e condições com nossa equipe. ':'Quer encontrar o material certo? ';const link=document.createElement('a');link.className='text-link';link.href='#orcamento';link.textContent='Conte seu projeto e consulte a equipe.';empty.append(link);container.append(empty);}
  if(!equipment)document.querySelector('#product-count').textContent = `${visible.length} opções`;
  direcionarChamadas(liveSettings||company,container);
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(other => { const active = other === button; other.classList.toggle('active', active); other.setAttribute('aria-pressed', String(active)); });
  renderProducts(button.dataset.filter);
}));
const menu = document.querySelector('#menu-toggle');
menu.addEventListener('click', () => { const open = document.querySelector('#navigation').classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); });
document.querySelectorAll('#navigation a').forEach(link => link.addEventListener('click', () => { document.querySelector('#navigation').classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); }));
for(const [indice,article] of [...document.querySelectorAll('.service-list article')].entries()){
 if(article.hidden)continue;
 const nome=article.querySelector('h3')?.textContent;
 if(nome)(article.querySelector('.service-card-actions')||article.querySelector('div'))?.append(botaoWhatsApp(liveSettings||company,{tipo:'SERVICO',id:article.dataset.serviceId||`servico${indice+1}`,nome,origem:'servicos'}));
}
iniciarAreaCliente(data=>{
 const a=botaoWhatsApp(liveSettings||company,{tipo:'PAGINA',nome:`Consultar novamente o pedido ${data.numero}`,origem:'area-cliente'},'Conversar sobre este pedido no WhatsApp ↗');
 const box=document.querySelector('#client-message');box.replaceChildren(a);a.focus();
});
renderProducts();renderProducts(materialFilter,true);
document.querySelector('#catalog-search').addEventListener('input',()=>renderProducts());
document.querySelector('#equipment-search').addEventListener('input',()=>renderProducts(materialFilter,true));
document.querySelectorAll('[data-equipment]').forEach(button=>button.addEventListener('click',()=>{equipmentFilter=button.dataset.equipment;document.querySelectorAll('[data-equipment]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderProducts(materialFilter,true)}));
iniciarComercial(liveSettings||company);iniciarInteresses(liveSettings||company);direcionarChamadas(liveSettings||company);
const corte=document.querySelector('#cortecloud-contact');
if(corte)corte.append(botaoWhatsApp(liveSettings||company,{tipo:'PAGINA',nome:'Solicitar acesso ao Cortecloud',origem:'cortecloud'},'Pedir acesso ao Cortecloud no WhatsApp ↗'),botaoWhatsApp(liveSettings||company,{tipo:'PAGINA',nome:'Conferir meu projeto pronto no Cortecloud',origem:'cortecloud'},'Conversar sobre meu projeto pronto ↗'));

if(orientacoes&&!liveSettings?.conteudo?.secoesDesativadas?.includes('preparar-projeto')){
 const link=document.createElement('a');link.href='#preparar-projeto';link.className='text-link project-guidance-link';link.textContent='Como preparar e enviar meu projeto →';
 document.querySelector('#cortecloud-contact').append(link);
}

const trackingForm = document.querySelector('#tracking-form');
const trackingResult = document.querySelector('#tracking-result');
const trackingError = document.querySelector('#tracking-error');
trackingForm.addEventListener('input', () => { trackingResult.hidden = true; trackingResult.replaceChildren(); trackingError.hidden = true; });
trackingForm.addEventListener('submit', async event => {
  event.preventDefault(); trackingResult.hidden = true; trackingResult.replaceChildren(); trackingError.hidden = true;
  const documento = trackingForm.elements.documento.value.replace(/\D/g, '');
  if (![11,14].includes(documento.length)) { trackingError.textContent = 'Informe o CPF com 11 dígitos ou CNPJ com 14 dígitos.'; trackingError.hidden = false; return; }
  const button = trackingForm.querySelector('button'); button.disabled = true; button.textContent = 'Consultando...'; trackingForm.setAttribute('aria-busy','true');
  try {
    const response = await fetch('/api/acompanhamento/consultar-site', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({numero:trackingForm.elements.numero.value.trim(),documento}),cache:'no-store',signal:AbortSignal.timeout(20000)});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Não foi possível consultar agora.');
    trackingForm.elements.documento.value = '';
    function date(value, time=false) { if(!value) return 'Ainda não informada'; const d=new Date(value); return Number.isNaN(d.getTime()) ? 'Ainda não informada' : d.toLocaleString('pt-BR', time ? {dateStyle:'short',timeStyle:'short'} : {dateStyle:'short'}); }
    function node(tag, value, className) { const element=document.createElement(tag); if(value) element.textContent=value; if(className) element.className=className; return element; }
    const summary=node('div',null,'tracking-summary');
    const statusStyles = {
      'Pedido recebido': 'received', 'Em separação': 'preparing', 'Em produção': 'producing',
      'Produção concluída': 'finished', 'Pronto para entrega ou retirada': 'ready',
      'Saiu para entrega': 'shipping', 'Entregue': 'delivered', 'Cancelado': 'cancelled'
    };
    const statusClass = statusStyles[data.status] || 'received';
    summary.classList.add(`tracking-summary-${statusClass}`);
    summary.append(node('p','SEU PEDIDO','tracking-kicker'),node('h3',`Pedido ${data.numero}`),node('p',data.status,`tracking-status tracking-status-${statusClass}`));
    if (statusClass === 'ready') summary.append(node('p',data.tipoEntrega === 'Retirada pelo cliente'
      ? 'Suas peças estão prontas! Combine a retirada com a equipe.'
      : 'Seu pedido está pronto! Fale com a equipe para confirmar a entrega.', 'tracking-ready-message'));
    const details=node('dl',null,'tracking-details');
    for(const [label,value] of [['Previsão de entrega / retirada',date(data.dataEntrega)],['Forma de recebimento',data.tipoEntrega]]) { const block=node('div'); block.append(node('dt',label),node('dd',value)); details.append(block); }
    summary.append(details); trackingResult.append(summary);
    const history=node('div',null,'tracking-history'); history.append(node('h3','Cada etapa do seu projeto'),node('p','Atualizações mais recentes primeiro.','tracking-intro'));
    const timeline=node('ol',null,'tracking-timeline');
    for(const item of data.historico || []) { const row=node('li'); const time=node('time',date(item.data,true)); if(item.data) time.setAttribute('datetime',item.data); row.append(time,node('p',item.descricao)); timeline.append(row); }
    history.append(timeline);
    if (!data.historico?.length) history.append(node('p','Assim que houver uma atualização, ela aparecerá aqui.','tracking-empty'));
    history.append(node('p','Para atualizar, confirme novamente o documento e consulte.','form-note')); trackingResult.append(history); trackingResult.hidden=false;
    trackingResult.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'nearest'});
  } catch(error) { trackingError.textContent = error.name === 'TimeoutError' ? 'A consulta demorou. Tente novamente.' : error.message === 'Failed to fetch' ? 'Não foi possível conectar. Tente novamente.' : error.message; trackingError.hidden = false; }
  finally { button.disabled = false; button.textContent = 'Consultar pedido'; trackingForm.setAttribute('aria-busy','false'); }
});
