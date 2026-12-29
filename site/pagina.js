import {botaoWhatsApp,direcionarChamadas,iniciarComercial} from './comercial.js';
import {iniciarInteresses,botaoInteresse} from './interesses.js';
import {aplicarSEO,localidadeCadastrada} from './seo.js';
import {iniciarNavegacao} from './acessibilidade.js';
import {paginasPublicadas,aplicarAjusteImagem,aplicarTamanhosSite} from './config.js';
import {mostrarRedes} from './redes.js';
import {card,galeriaPromocao,ajustarImagemServico} from './marketing.js';
import {montarOrientacoesProjeto} from './projeto.js';
async function listarProdutos(itens,config){
 const controles=document.createElement('div');controles.className='catalog-page-filters';
 const label=document.createElement('label');label.textContent='Buscar produtos';const busca=document.createElement('input');busca.type='search';busca.placeholder='Nome, marca ou especificação';label.append(busca);controles.append(label);
 const selecionar=(titulo,opcoes)=>{const l=document.createElement('label');l.textContent=titulo;const select=document.createElement('select');for(const [value,text]of opcoes){const o=document.createElement('option');o.value=value;o.textContent=text;select.append(o)}l.append(select);controles.append(l);return select};
 const tipo=selecionar('Tipo',[['','Todos'],['MATERIAL','Materiais'],['MAQUINA','Máquinas'],['FERRAMENTA','Ferramentas']]);
 const marca=selecionar('Marca',[['','Todas'],...[...new Set(itens.map(i=>i.marca).filter(Boolean))].sort().map(m=>[m,m])]);
 let categorias=[];try{const r=await fetch('/api/public/categorias',{signal:AbortSignal.timeout(3000)});if(r.ok)categorias=await r.json()}catch{}
 const categoria=selecionar('Categoria',[['','Todas'],...categorias.map(c=>[c.id,c.nome])]);
 const count=document.createElement('p');count.setAttribute('role','status');const grid=document.createElement('div');grid.className='marketing-grid';body.append(controles,count,grid);
 const normalizar=t=>String(t||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('pt-BR');
 function render(){const q=normalizar(busca.value.trim());const visiveis=itens.filter(i=>(!tipo.value||i.tipoVenda===tipo.value)&&(!marca.value||i.marca===marca.value)&&(!categoria.value||i.categoriaId===categoria.value)&&normalizar([i.nome,i.marca,i.especificacao,i.descricaoCurta].join(' ')).includes(q));grid.replaceChildren();visiveis.forEach(i=>grid.append(card(i,config)));count.textContent=visiveis.length+' produtos encontrados';if(!visiveis.length)grid.append(botaoWhatsApp(config,{tipo:'PAGINA',origem:'catalogo',nome:'Orientação para encontrar um produto'},'Pedir orientação no WhatsApp ↗'));}
 busca.addEventListener('input',render);for(const select of [tipo,marca,categoria])select.addEventListener('change',render);render();
}
const params=new URLSearchParams(location.search),tipo=params.get('tipo')||'SERVICO',slug=params.get('slug'),body=document.querySelector('#page-body'),titulo=document.querySelector('#page-title');
const menu=document.querySelector('#page-menu-toggle'),navigation=document.querySelector('#page-navigation');iniciarNavegacao(menu,navigation);for(const link of navigation.querySelectorAll('a')){if(link.getAttribute('href')==='?tipo='+tipo&&!slug)link.setAttribute('aria-current','page');}
body.setAttribute('aria-busy','true');
try{const config=await fetch('/api/public/configuracao',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()});mostrarRedes(config);if(config.conteudo?.chamadaTopo)document.querySelector('.topbar>span').textContent=config.conteudo.chamadaTopo;if(config.conteudo?.textoRodape)document.querySelector('.footer-main>p').textContent=config.conteudo.textoRodape;aplicarTamanhosSite(config.ajustesImagens?.tamanhosSite);document.querySelector('#page-company').textContent=config.nome;if(!config.logoUrl){document.querySelector('#page-logo').hidden=true;document.querySelector('#page-footer-logo').hidden=true;}if(config.logoUrl){document.querySelector('#page-logo').src=config.logoUrl;document.querySelector('#page-footer-logo').src=config.logoUrl;}for(const img of document.querySelectorAll('#page-logo,#page-footer-logo')){img.alt=config.nome;aplicarAjusteImagem(img,config.ajustesImagens?.logoUrl);}document.documentElement.style.setProperty('--primary',config.corPrimaria);document.documentElement.style.setProperty('--accent',config.corDestaque);
 const fonte=tipo==='PRODUTO'?'produtos':['PROMOCAO','PUBLICACAO'].includes(tipo)?'publicacoes':'paginas';const response=await fetch(`/api/public/${fonte}`,{cache:'no-store'});if(!response.ok)throw 0;const resposta=await response.json();const dados=fonte==='paginas'?paginasPublicadas(resposta):resposta;let itens=fonte==='paginas'?dados.filter(i=>slug?(i.slug||i.id)===slug:i.tipo===tipo):dados.map(i=>({...i,titulo:i.titulo||i.nome,descricao:i.descricao||i.descricaoCurta||'',imagemUrl:i.imagemUrl||i.imagemPrincipalUrl}));
 if(slug&&fonte!=='paginas')itens=itens.filter(i=>(i.slug||i.id)===slug);
 titulo.textContent=(slug||(['HISTORIA','CONTATO','LOCALIZACAO'].includes(tipo)&&itens.length===1))&&itens[0]?itens[0].titulo:({PRODUTO:'Produtos',SERVICO:'Central de serviços',MARCA:'Marcas',HISTORIA:'Nossa história',CONTATO:'Contato',LOCALIZACAO:'Localização',PROMOCAO:'Promoções e novidades'}[tipo]||'Conheça nossas soluções');document.querySelector('#page-breadcrumb-current').textContent=titulo.textContent;document.title=`${titulo.textContent} — ${config.nome}`;body.replaceChildren();
 if(fonte==='produtos'&&!slug&&itens.length){await listarProdutos(itens,config)}
 else if(slug&&itens[0]?.tipo==='SERVICO'){
   const i=itens[0],ficha=document.createElement('article');ficha.className='service-detail';
   if(i.galeria?.length)ficha.append(galeriaPromocao(i));
   else if(i.imagemUrl){
     const foto=document.createElement('a');foto.href=i.imagemUrl;foto.target='_blank';foto.rel='noopener noreferrer';foto.className='service-detail-photo';foto.setAttribute('aria-label','Ampliar foto de '+i.titulo+' (abre em nova aba)');
     const img=document.createElement('img');img.className='page-photo';ajustarImagemServico(img);aplicarAjusteImagem(img,i.ajusteImagem);img.src=i.imagemUrl;img.alt=i.titulo;img.decoding='async';foto.append(img);ficha.append(foto);
   }
   const copy=document.createElement('div');copy.className='service-detail-copy';
   if(i.descricao){const p=document.createElement('p');p.className='page-description';p.textContent=i.descricao;copy.append(p);}
   const actions=document.createElement('div');actions.className='service-detail-actions';copy.append(actions);ficha.append(copy);body.append(ficha);
 }
 else if((slug||(['HISTORIA','CONTATO','LOCALIZACAO'].includes(tipo)&&itens.length===1))&&itens[0]){const i=itens[0];if(i.imagemUrl){const img=document.createElement('img');img.className='page-photo';if(i.tipo==='SERVICO')ajustarImagemServico(img);aplicarAjusteImagem(img,i.ajusteImagem);img.src=i.imagemUrl;img.alt=i.titulo;body.append(img)}const p=document.createElement('p');p.className='page-description';p.textContent=i.descricao;body.append(p);if(i.link&&/^https?:\/\//i.test(i.link)){const a=document.createElement('a');a.href=i.link;const externo=new URL(i.link,location.href).origin!==location.origin;a.textContent=externo?'Visitar site oficial ↗':'Saiba mais';a.className='button';a.rel='noopener noreferrer';if(externo){a.target='_blank';a.setAttribute('aria-label','Visitar site oficial de '+i.titulo+' (abre em nova aba)')}body.append(a)}document.querySelector('[name="description"]').content=i.descricao.slice(0,160)}
 else if(itens.length){const grid=document.createElement('div');grid.className='marketing-grid';itens.forEach(i=>grid.append(card(i,config)));body.append(grid)}
 else{const c=config.conteudo||{},text={HISTORIA:c.textoSobre,CONTATO:[config.telefone,config.email,c.enderecoContato,c.horarioContato].filter(Boolean).join('\n'),LOCALIZACAO:c.enderecoContato}[tipo];const p=document.createElement('p');p.className='page-description';p.textContent=text||'Converse com nossa equipe para conhecer as opções disponíveis.';body.append(p)}
 if((tipo==='LOCALIZACAO'||itens[0]?.tipo==='LOCALIZACAO')&&config.conteudo?.localizacaoMapa){const mapa=document.createElement('iframe');mapa.hidden=true;const carregar=document.createElement('button');carregar.type='button';carregar.className='button';carregar.textContent='Carregar mapa do Google (serviço externo)';carregar.onclick=()=>{mapa.src=`https://maps.google.com/maps?q=${encodeURIComponent(config.conteudo.localizacaoMapa)}&output=embed`;mapa.hidden=false;carregar.remove()};body.append(carregar);mapa.title='Localização da empresa';mapa.loading='lazy';mapa.referrerPolicy='no-referrer';mapa.className='page-map';body.append(mapa)}
 const item=slug?itens[0]:null;
 if(slug&&!item){const meta=document.createElement('meta');meta.name='robots';meta.content='noindex';document.head.append(meta);titulo.textContent='Conteúdo não encontrado';body.textContent='Este item não está disponível no catálogo publicado.';}
 if(item&&fonte==='produtos'){
   const specs=document.createElement('dl');specs.className='product-specs';
   for(const [label,value]of [['Marca',item.marca],['Condição',item.condicao],['Especificações técnicas',item.especificacao],['Preço anunciado',item.preco!=null?Number(item.preco).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):null]]){if(value){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;specs.append(dt,dd)}}body.append(specs);
   const note=document.createElement('p');note.textContent='Consulte disponibilidade e condições com a equipe.';body.append(note);
 }
 if(item){const tipoItem=item.tipo||tipo;(body.querySelector('.service-detail-actions')||body).append(botaoWhatsApp(config,{tipo:['PRODUTO','SERVICO','PROMOCAO'].includes(tipoItem)?tipoItem:'PAGINA',id:tipoItem==='PUBLICACAO'?undefined:item.id,nome:item.titulo,origem:'detalhe'}),botaoInteresse({id:item.id,nome:item.titulo,tipo:tipoItem},config));}
 if(item&&fonte==='produtos'){
   const relacionados=dados.filter(p=>p.id!==item.id&&p.categoriaId&&p.categoriaId===item.categoriaId).slice(0,3);
   if(relacionados.length){const h=document.createElement('h2');h.textContent='Explore também nesta categoria';body.append(h);const grid=document.createElement('div');grid.className='marketing-grid';relacionados.forEach(p=>grid.append(card({...p,titulo:p.nome},config)));body.append(grid)}
   const resp=await fetch('/api/public/paginas',{cache:'no-store'});if(resp.ok){const servicos=(await resp.json()).filter(p=>p.tipo==='SERVICO').slice(0,3);if(servicos.length){const h=document.createElement('h2');h.textContent='Conheça os serviços e consulte a compatibilidade';body.append(h);const grid=document.createElement('div');grid.className='marketing-grid';servicos.forEach(p=>grid.append(card(p,config)));body.append(grid)}}
 }
 if(item?.tipo==='SERVICO'){
   const guia=montarOrientacoesProjeto(config,{tipo:'SERVICO',id:item.id,nome:item.titulo,origem:'detalhe'},3);
   if(guia){
     const detalhes=document.createElement('details');detalhes.className='service-project-guide';detalhes.id='orientacoes-projeto';
     const resumo=document.createElement('summary');resumo.textContent='Como preparar e enviar seu projeto';detalhes.append(resumo,guia);body.append(detalhes);
     const atalho=document.createElement('a');atalho.href='#orientacoes-projeto';atalho.className='text-link';atalho.textContent=resumo.textContent+' →';
     atalho.addEventListener('click',()=>{detalhes.open=true;});body.querySelector('.service-detail-actions').append(atalho);
     if(location.hash==='#orientacoes-projeto')detalhes.open=true;
   }
   const outros=dados.filter(p=>p.tipo==='SERVICO'&&p.id!==item.id).slice(0,3);
   if(outros.length){const h=document.createElement('h2');h.textContent='Conheça também';const grid=document.createElement('div');grid.className='marketing-grid';outros.forEach(p=>grid.append(card(p,config)));body.append(h,grid);}
 }
 if(tipo==='CONTATO'){const p=document.createElement('p');p.className='configured-text';p.textContent=[config.telefone,config.email,config.conteudo?.enderecoContato,config.conteudo?.horarioContato].filter(Boolean).join('\n');body.append(p)}
 if((tipo==='SERVICO'||(tipo==='PRODUTO'&&item))&&(config.conteudo?.enderecoContato||config.conteudo?.horarioContato||config.telefone)){
   const local=document.createElement('section');local.className='service-location';local.setAttribute('aria-labelledby','service-location-title');
   const h=document.createElement('h2');h.id='service-location-title';h.textContent=localidadeCadastrada(config)?`${config.nome} — ${localidadeCadastrada(config)}`:config.nome;local.append(h);
   if(config.conteudo?.enderecoContato){const endereco=document.createElement('address');endereco.textContent=config.conteudo.enderecoContato;local.append(endereco)}
   if(config.conteudo?.horarioContato){const horario=document.createElement('p');horario.className='configured-text';horario.textContent=config.conteudo.horarioContato;local.append(horario)}
   const links=document.createElement('div');links.className='service-location-links';
   if(config.telefone){const a=document.createElement('a');a.href='tel:'+config.telefone.replace(/[^\d+]/g,'');a.textContent=config.telefone;links.append(a)}
   const mapa=config.conteudo?.localizacaoUrl|| (config.conteudo?.enderecoContato?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(config.conteudo.enderecoContato):'');
   try{const u=new URL(mapa);if(['https:','http:'].includes(u.protocol)){const a=document.createElement('a');a.href=u.href;a.textContent=config.conteudo?.localizacaoUrl?'Abrir localização cadastrada ↗':'Ver endereço no Google Maps ↗';a.target='_blank';a.rel='noopener noreferrer';links.append(a)}}catch{}
   local.append(links);body.append(local);
 }
 aplicarSEO(config,{titulo:document.title,descricao:(item?.descricaoCurta||item?.descricao||config.conteudo?.seoDescricao||'').slice(0,160),imagem:item?.imagemUrl,tipo:item?.tipo||tipo,slug:item?(item.slug||item.id):undefined,item});
 iniciarComercial(config);iniciarInteresses(config);direcionarChamadas(config);
}catch{body.textContent='Não foi possível carregar. Recarregue ou fale com a equipe pelo site.'}finally{body.setAttribute('aria-busy','false')}
