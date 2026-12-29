import {linkOrcamentoWhatsApp} from './whatsapp.js';

export function paginaItem(item, tipo='PRODUTO') {
  return `./pagina.html?tipo=${tipo}&slug=${encodeURIComponent(item.slug || item.id)}`;
}
export function mensagemComercial({tipo='PAGINA', nome='', origem='site', url=''}={}) {
  const assunto={PRODUTO:'produto',SERVICO:'serviço',PROMOCAO:'promoção',BANNER:'destaque',LISTA:'lista de interesse',PAGINA:'atendimento'}[tipo]||'atendimento';
  return `Olá! Tenho interesse em ${assunto}${nome?': '+nome:'.'}\nPode me orientar e confirmar as condições?\nOrigem: ${origem}${url?'\n'+url:''}`;
}
export function botaoWhatsApp(config, contexto={}, texto='Conversar no WhatsApp ↗') {
  const a=document.createElement('a');
  const url=linkOrcamentoWhatsApp(config.whatsapp,mensagemComercial({...contexto,url:contexto.url||(globalThis.location?location.origin+location.pathname+location.search:'')}));
  a.className='button product-whatsapp';a.textContent=texto;
  if(url){a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.dataset.comercial=JSON.stringify(contexto);}
  else {a.textContent='WhatsApp indisponível no momento';a.setAttribute('aria-disabled','true');}
  return a;
}
export function iniciarComercial(config) {
  mostrarPrivacidade(config);
  // Nenhum dado do cliente, texto de mensagem, URL com parâmetros ou identificador persistente é enviado.
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href]');if(!a)return;
    let url;try{url=new URL(a.href)}catch{return}
    if(!['wa.me','api.whatsapp.com','web.whatsapp.com','www.whatsapp.com','whatsapp.com'].includes(url.hostname))return;
    const oficial=linkOrcamentoWhatsApp(config.whatsapp,url.searchParams.get('text')||'');if(!oficial){event.preventDefault();return;}url=new URL(oficial);
    const contexto=a.dataset.comercial?JSON.parse(a.dataset.comercial):{tipo:'PAGINA',origem:a.closest('section')?.id||'navegacao'};
    if(!url.searchParams.get('text'))url.searchParams.set('text',mensagemComercial({...contexto,nome:contexto.nome||document.title}));
    a.href=url.href;
    if(config.conteudo?.medirInteresse!==true||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
    fetch('/api/public/interesses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo:contexto.tipo||'PAGINA',origem:contexto.origem||'pagina',itemId:contexto.id||''}),keepalive:true}).catch(()=>{});
  });
}
export function direcionarChamadas(config, raiz=document) {
  for(const a of raiz.querySelectorAll('a[href]')) {
    const href=a.getAttribute('href');
    if(!/^(?:\.\/index\.html)?#orcamento$/.test(href))continue;
    const contexto={tipo:'PAGINA',nome:/cortecloud/i.test(a.textContent)?'Solicitar acesso ao Cortecloud':document.title,origem:a.closest('section')?.id||'navegacao'};
    const chamada=a.classList.contains('header-cta')?'Iniciar Meu Projeto':/cortecloud/i.test(a.textContent)?'Pedir acesso ao Cortecloud ↗':a.closest('.mobile-actions')?'Falar no WhatsApp ↗':'Falar com a equipe no WhatsApp ↗';
    const novo=botaoWhatsApp(config,contexto,chamada);
    a.href=novo.getAttribute('href')||'#contato';a.textContent=novo.textContent;a.dataset.comercial=JSON.stringify(contexto);a.target='_blank';a.rel='noopener noreferrer';
    if(!novo.hasAttribute('href')){a.removeAttribute('href');a.setAttribute('aria-disabled','true');}
  }
}

export function mostrarPrivacidade(config){
 const details=document.createElement('details');details.className='privacy-note';
 const summary=document.createElement('summary');summary.textContent='Privacidade e uso do site';
 const p=document.createElement('p');p.className='configured-text';p.textContent=config.conteudo?.politicaPrivacidade||'As consultas comerciais são encaminhadas ao WhatsApp. A Área do Cliente utiliza os dados informados para autenticar o acesso e consultar os pedidos. Para informações sobre seus dados, fale com a equipe pelos canais oficiais.';
 const uso=document.createElement('p');uso.textContent=[config.conteudo?.listaInteresseAtiva?'A lista de interesse é opcional e fica salva neste navegador até a remoção dos itens.':'',config.conteudo?.medirInteresse?'Contamos cliques no WhatsApp por origem e item, sem cookies, dados de clientes ou identificadores persistentes. A contagem respeita Não Rastrear e Controle Global de Privacidade.':'','Ao abrir o WhatsApp, você passa a utilizar um serviço externo.'].filter(Boolean).join(' ');
 details.append(summary,p,uso);document.querySelector('footer')?.append(details);
}
