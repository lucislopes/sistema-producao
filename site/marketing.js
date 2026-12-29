import {aplicarAjusteImagem} from './config.js';
import {contatoOferta} from './ofertas.js';
import {botaoWhatsApp,paginaItem} from './comercial.js';
import {botaoInteresse} from './interesses.js';
export function imagensPromocao(item){return [...new Set([item.imagemUrl,...(Array.isArray(item.galeria)?item.galeria:[])].filter(Boolean))]}
export function galeriaPromocao(item){
 const urls=imagensPromocao(item),box=document.createElement('div');box.className='offer-gallery';box.setAttribute('aria-label','Fotos de '+item.titulo);box.setAttribute('aria-roledescription','carrossel');
 const image=document.createElement('img');image.loading='lazy';image.decoding='async';box.append(image);
 const controls=document.createElement('div');controls.className='offer-gallery-controls';const prev=document.createElement('button'),next=document.createElement('button'),count=document.createElement('span');prev.type=next.type='button';prev.textContent='‹';next.textContent='›';prev.setAttribute('aria-label','Foto anterior de '+item.titulo);next.setAttribute('aria-label','Próxima foto de '+item.titulo);count.setAttribute('aria-live','polite');controls.append(prev,count,next);box.append(controls);
 let index=0;const show=()=>{aplicarAjusteImagem(image,item.ajustesGaleria?.[urls[index]]||item.ajusteImagem);image.src=urls[index];image.alt=`${item.titulo} · imagem ${index+1} de ${urls.length}`;count.textContent=`${index+1} / ${urls.length}`};const move=delta=>{index=(index+delta+urls.length)%urls.length;show()};prev.onclick=()=>move(-1);next.onclick=()=>move(1);box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}});
 let start=null;image.addEventListener('touchstart',e=>{start=e.touches[0].clientX},{passive:true});image.addEventListener('touchend',e=>{if(start!=null&&Math.abs(e.changedTouches[0].clientX-start)>45)move(e.changedTouches[0].clientX<start?1:-1);start=null},{passive:true});controls.hidden=urls.length<2;show();return box;
}
export function ajustarImagemServico(img){img.addEventListener('load',()=>{if(!img.dataset.ajusteImagem&&img.naturalWidth<=600){img.classList.add('service-illustration');img.style.setProperty('--image-width',`${img.naturalWidth}px`)}},{once:true})}
export function montarCarrossel(banners,config={}){
  if(!banners.length)return;const section=document.createElement('section');section.className='home-carousel';section.setAttribute('aria-label','Destaques');section.setAttribute('aria-roledescription','carrossel');
  const slides=banners.map((b,index)=>{const article=document.createElement('article');article.className='carousel-slide';article.hidden=index!==0;
    if(b.imagemUrl){const image=document.createElement('img');aplicarAjusteImagem(image,b.ajusteImagem,'cover');image.src=b.imagemUrl;image.alt=b.titulo;image.loading=index?'lazy':'eager';image.decoding='async';article.append(image)}
    const copy=document.createElement('div');copy.className='carousel-copy';const title=document.createElement('h2');title.textContent=b.titulo;copy.append(title);if(b.subtitulo){const p=document.createElement('p');p.textContent=b.subtitulo;copy.append(p)}{const a=document.createElement('a');const zap=botaoWhatsApp(config,{tipo:'BANNER',id:b.id,nome:b.titulo,origem:'banner'});const comercial=!b.link||/or[cç]amento|consult|interesse|compr|solicit|pedido|fale|contato|whatsapp/i.test(b.textoBotao||'Solicitar orçamento')||/^https?:\/\/(?:wa\.me|(?:api|web)\.whatsapp\.com)\//i.test(b.link);a.href=comercial?(zap.getAttribute('href')||'#contato'):b.link;if(comercial){a.dataset.comercial=zap.dataset.comercial;a.target='_blank';}a.className='button yellow';a.textContent=b.textoBotao||'Solicitar orçamento';a.rel='noopener';copy.append(a)}article.append(copy);section.append(article);return article;});
  const controls=document.createElement('div');controls.className='carousel-controls';let current=0,paused=false,timer;
  const button=(label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',action);controls.append(b);return b};const status=document.createElement('span');status.textContent=`1 / ${slides.length}`;
  function mostrar(i){slides[current].hidden=true;current=(i+slides.length)%slides.length;slides[current].hidden=false;status.textContent=`${current+1} / ${slides.length}`;indicadores.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===current)))}
  const prev=button('‹',()=>mostrar(current-1));prev.className='carousel-arrow';prev.setAttribute('aria-label','Destaque anterior');const dots=document.createElement('div');dots.className='carousel-dots';const indicadores=slides.map((slide,index)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Mostrar destaque '+(index+1)+': '+banners[index].titulo);b.setAttribute('aria-pressed',String(index===0));b.addEventListener('click',()=>mostrar(index));dots.append(b);return b});controls.append(dots,status);status.className='carousel-counter';const next=button('›',()=>mostrar(current+1));next.className='carousel-arrow';next.setAttribute('aria-label','Próximo destaque');const pause=button('Ⅱ',()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Continuar apresentação':'Pausar apresentação');pause.setAttribute('aria-pressed',String(paused))});pause.className='carousel-pause';pause.setAttribute('aria-label','Pausar apresentação');pause.setAttribute('aria-pressed','false');if(slides.length===1)controls.hidden=true;
  function iniciar(){clearInterval(timer);if(slides.length>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{if(!paused&&!document.hidden&&!section.matches(':hover')&&!section.contains(document.activeElement))mostrar(current+1)},6500)}
  document.addEventListener('visibilitychange',iniciar);iniciar();section.append(controls);document.querySelector('.hero').before(section);
}
function card(i,config={}){
 const produto=Boolean(i.tipoVenda),tipo=produto?'PRODUTO':i.tipo||'PROMOCAO',nome=i.titulo||i.nome;
 const article=document.createElement('article');article.className='marketing-card';if(i.id&&!produto)article.id='oferta-'+i.id;
 const url=paginaItem(i,tipo),photo=document.createElement('a');photo.href=url;photo.setAttribute('aria-label','Ver detalhes de '+nome);
 if(i.galeria?.length){article.append(galeriaPromocao(i))}else if(i.imagemUrl||i.imagemPrincipalUrl){const img=document.createElement('img');if(tipo==='SERVICO')ajustarImagemServico(img);aplicarAjusteImagem(img,i.ajusteImagem);img.src=i.imagemUrl||i.imagemPrincipalUrl;img.alt=nome;img.loading='lazy';img.decoding='async';photo.append(img);article.append(photo)}
 const h=document.createElement('h3'),link=document.createElement('a');link.href=url;link.textContent=nome;h.append(link);article.append(h);
 const p=document.createElement('p');p.textContent=i.descricaoCurta||i.descricao||'';article.append(p);
 if(i.precoAnterior&&i.preco!=null&&Number(i.precoAnterior)>Number(i.preco)){const old=document.createElement('del');old.textContent=Number(i.precoAnterior).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});article.append(old)}
 if(i.preco!=null){const price=document.createElement('strong');price.className='marketing-price';price.textContent=Number(i.preco).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});article.append(price);if(i.condicaoPagamento){const terms=document.createElement('span');terms.className='offer-payment';terms.textContent=i.condicaoPagamento;article.append(terms)}}
 if(i.fim){const validade=document.createElement('small');validade.textContent='Válido até '+new Date(i.fim).toLocaleDateString('pt-BR');article.append(validade)}
 const actions=document.createElement('div');actions.className='offer-actions';actions.append(botaoWhatsApp(config,{tipo:['PRODUTO','SERVICO','PROMOCAO'].includes(tipo)?tipo:'PAGINA',id:i.id,nome,origem:'pagina'}));
 if(['PRODUTO','SERVICO','PROMOCAO'].includes(tipo))actions.append(botaoInteresse({id:i.id,nome,tipo},config));article.append(actions);return article;
}
export function montarPromocaoBanner(itens,config={}){
 const banner=document.querySelector('.home-carousel'),ofertas=(Array.isArray(itens)?itens:[itens]).filter(Boolean);if(!banner||!ofertas.length||config.conteudo?.promocoesNoBanner===false)return;
 const box=document.createElement('aside');box.className='banner-offer';box.setAttribute('aria-label','Promoções em destaque');box.setAttribute('aria-roledescription','carrossel');
 const badge=document.createElement('span');badge.className='banner-offer-badge';badge.textContent='OFERTA EM DESTAQUE';
 const img=document.createElement('img');img.decoding='async';const title=document.createElement('h3'),old=document.createElement('del'),price=document.createElement('strong');price.className='banner-offer-price';const terms=document.createElement('span');terms.className='offer-payment';
 const a=document.createElement('a');a.className='button yellow';a.textContent='Ver promoção ↗';
 const controls=document.createElement('div');controls.className='banner-offer-controls';controls.hidden=ofertas.length<2;
 const prev=document.createElement('button'),next=document.createElement('button'),pause=document.createElement('button'),count=document.createElement('span');prev.type=next.type=pause.type='button';prev.textContent='‹';next.textContent='›';pause.textContent='Ⅱ';prev.setAttribute('aria-label','Promoção anterior');next.setAttribute('aria-label','Próxima promoção');pause.setAttribute('aria-label','Pausar promoções');pause.setAttribute('aria-pressed','false');controls.append(prev,count,next,pause);
 box.append(badge,img,title,old,price,terms,a,controls);banner.classList.add('has-banner-offer');banner.append(box);
 {const zap=contatoOferta(ofertas[0],config.whatsapp);if(zap){const telefone=document.createElement('a');telefone.className='banner-offer-phone';telefone.href=zap;telefone.target='_blank';telefone.rel='noopener noreferrer';telefone.textContent='Conversar no WhatsApp ↗';telefone.setAttribute('aria-label','Conversar sobre a promoção no WhatsApp');box.append(telefone)}}
 let index=0,paused=false,timer;
 const mostrar=()=>{const item=ofertas[index];img.hidden=!item.imagemUrl;aplicarAjusteImagem(img,item.ajusteImagem);if(item.imagemUrl)img.src=item.imagemUrl;else img.removeAttribute('src');img.alt=item.titulo;title.textContent=item.titulo;old.hidden=!(item.preco!=null&&item.precoAnterior&&Number(item.precoAnterior)>Number(item.preco));old.textContent=old.hidden?'':Number(item.precoAnterior).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});price.textContent=item.preco!=null?Number(item.preco).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):'Consulte as condições';terms.textContent=item.preco!=null?(item.condicaoPagamento||''):'';terms.hidden=!terms.textContent;a.href=config.conteudo?.secoesDesativadas?.includes('promocoes')?'./pagina.html?tipo=PROMOCAO'+(item.id?'#oferta-'+item.id:''):(item.id?'#oferta-'+item.id:'#promocoes');a.setAttribute('aria-label','Ver promoção: '+item.titulo);count.textContent=`${index+1} / ${ofertas.length}`;const zap=box.querySelector?.('.banner-offer-phone');if(zap){zap.href=contatoOferta(item,config.whatsapp);zap.dataset.comercial=JSON.stringify({tipo:'PROMOCAO',id:item.id,nome:item.titulo,origem:'banner'});}};
 const iniciar=()=>{clearInterval(timer);if(ofertas.length>1&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{if(!document.hidden&&!box.matches(':hover')&&!box.contains(document.activeElement)){index=(index+1)%ofertas.length;mostrar()}},10000)};
 prev.onclick=()=>{index=(index-1+ofertas.length)%ofertas.length;mostrar();iniciar()};next.onclick=()=>{index=(index+1)%ofertas.length;mostrar();iniciar()};pause.onclick=()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',paused?'Continuar promoções':'Pausar promoções');pause.setAttribute('aria-pressed',String(paused));iniciar()};
 document.addEventListener('visibilitychange',iniciar);mostrar();iniciar();return box;
}
export async function carregarMarketing(config={},paginasCarregadas){const results=await Promise.allSettled(['paginas','publicacoes'].map(async t=>{if(t==='paginas'&&paginasCarregadas)return paginasCarregadas;const r=await fetch(`/api/public/${t}`,{cache:'no-store',signal:AbortSignal.timeout(6000)});if(!r.ok)throw 0;return r.json()}));const paginas=results[0].status==='fulfilled'?results[0].value:[],publicacoes=results[1].status==='fulfilled'?results[1].value:[];
  montarPromocaoBanner(publicacoes.filter(p=>p.tipo==='PROMOCAO'),config);
  for(const [titulo,itens]of [['Promoções e novidades',publicacoes],['Conheça nossas marcas',paginas.filter(i=>i.tipo==='MARCA').slice(0,12)]]){if(!itens.length)continue;const section=document.createElement('section');section.className='section marketing-section';if(titulo==='Promoções e novidades')section.id='promocoes';const h=document.createElement('h2');h.textContent=titulo;const grid=document.createElement('div');grid.className='marketing-grid';itens.forEach(i=>grid.append(card(i,config)));section.append(h,grid);document.querySelector(titulo==='Promoções e novidades'?'#publicos':'#catalogo').before(section)}
  const servicos=paginas.filter(i=>i.tipo==='SERVICO'&&i.ativo!==false);
  if(servicos.length){
    const list=document.querySelector('.service-list');list.replaceChildren();list.classList.add('service-photos');
    for(const i of servicos){
      const article=document.createElement('article');article.dataset.serviceId=i.id;article.className='service-card';
      const url=paginaItem(i,'SERVICO');
      if(i.galeria?.length){article.append(galeriaPromocao(i));}
      else if(i.imagemUrl){
        const foto=document.createElement('a');foto.href=url;foto.className='service-card-photo';foto.setAttribute('aria-label','Conhecer '+i.titulo);
        const img=document.createElement('img');ajustarImagemServico(img);aplicarAjusteImagem(img,i.ajusteImagem);img.src=i.imagemUrl;img.alt=i.titulo;img.loading='lazy';img.decoding='async';foto.append(img);article.append(foto);
      }
      const div=document.createElement('div');div.className='service-card-copy';
      const h=document.createElement('h3'),titulo=document.createElement('a');titulo.href=url;titulo.textContent=i.titulo;h.append(titulo);
      const p=document.createElement('p');p.textContent=i.descricao;p.className='service-card-description';
      const actions=document.createElement('div');actions.className='service-card-actions';
      const a=document.createElement('a');a.href=url;a.textContent='Conheça o serviço →';a.className='text-link';actions.append(a);
      div.append(h,p,actions);article.append(div);list.append(article);
    }
  }
}
export {card};
