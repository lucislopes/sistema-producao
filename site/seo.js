// Usa apenas a linha de cidade/UF já registrada; não presume área atendida.
export function localidadeCadastrada(config){
  return String(config.conteudo?.enderecoContato||'').split(/\r?\n/).map(l=>l.trim()).find(l=>/^.+\s[—–-]\s*[A-Z]{2}$/.test(l))||'';
}
export function aplicarSEO(config,{titulo=document.title,descricao='',imagem='',tipo,slug,item}={}) {
  if(!tipo)titulo=config.conteudo?.seoTitulo||titulo;
  if(tipo==='SERVICO'&&localidadeCadastrada(config))titulo+=' | '+localidadeCadastrada(config);
  document.title=titulo;
  const base=new URL(config.siteUrl||location.origin);
  // Uma representação estável, sem parâmetros de campanhas nem fragmentos privados.
  const canonical=new URL(tipo?'pagina.html':'./',base);
  if(tipo)canonical.searchParams.set('tipo',tipo);
  if(slug)canonical.searchParams.set('slug',slug);
  let link=document.querySelector('link[rel="canonical"]');if(!link){link=document.createElement('link');link.rel='canonical';document.head.append(link)}link.href=canonical.href;
  document.querySelectorAll('link[rel="canonical"]').forEach(l=>{if(l!==link)l.remove()});
  let socialImage='';const imageSource=imagem||config.imagemHomeUrl||config.logoUrl;try{const u=new URL(imageSource,base);if(imageSource&&['https:','http:'].includes(u.protocol))socialImage=u.href}catch{}
  for(const [key,value] of Object.entries({'description':descricao,'og:title':titulo,'og:description':descricao,'og:url':canonical.href,'og:type':'website','og:image':socialImage,'twitter:card':'summary_large_image'})){
    const attr=key.startsWith('og:')?'property':'name';let meta=document.querySelector(`meta[${attr}="${key}"]`);if(!meta){meta=document.createElement('meta');meta.setAttribute(attr,key);document.head.append(meta)}meta.content=value;
  }
  const empresa={'@type':'LocalBusiness','@id':new URL('#empresa',base).href,name:config.nome,url:base.href};
  let logo='';try{const u=new URL(config.logoUrl,base);if(config.logoUrl&&['https:','http:'].includes(u.protocol))logo=u.href}catch{}
  for(const [key,value]of [['telephone',config.telefone],['email',config.email],['image',logo||socialImage]])if(value)empresa[key]=value;
  if(config.conteudo?.enderecoContato)empresa.address={'@type':'PostalAddress',streetAddress:config.conteudo.enderecoContato};
  try{const u=new URL(config.conteudo?.localizacaoUrl);if(['https:','http:'].includes(u.protocol))empresa.hasMap=u.href}catch{}
  const graph=[empresa];
  if(tipo==='SERVICO'&&item)graph.push({'@type':'Service','@id':canonical.href,name:item.titulo||item.nome,description:item.descricao||'',url:canonical.href,provider:{'@id':empresa['@id']}});
  let schema=document.querySelector('#seo-local');if(!schema){schema=document.createElement('script');schema.id='seo-local';schema.type='application/ld+json';document.head.append(schema)}
  schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph});
}
