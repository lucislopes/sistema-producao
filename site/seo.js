export function aplicarSEO(config,{titulo=document.title,descricao='',imagem='',tipo,slug}={}) {
  document.title=titulo;
  const base=new URL(config.siteUrl||location.origin);
  // Uma representação estável, sem parâmetros de campanhas nem fragmentos privados.
  const canonical=new URL(tipo?'pagina.html':'./',base);
  if(tipo)canonical.searchParams.set('tipo',tipo);
  if(slug)canonical.searchParams.set('slug',slug);
  let link=document.querySelector('link[rel="canonical"]');if(!link){link=document.createElement('link');link.rel='canonical';document.head.append(link)}link.href=canonical.href;
  for(const [key,value] of Object.entries({'description':descricao,'og:title':titulo,'og:description':descricao,'og:url':canonical.href,'og:type':'website','og:image':imagem||config.logoUrl||'','twitter:card':'summary_large_image'})){
    const attr=key.startsWith('og:')?'property':'name';let meta=document.querySelector(`meta[${attr}="${key}"]`);if(!meta){meta=document.createElement('meta');meta.setAttribute(attr,key);document.head.append(meta)}meta.content=value;
  }
}
