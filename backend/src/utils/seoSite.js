export const xmlEscape=value=>String(value).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
export function sitemapSite(base,produtos=[],paginas=[],promocoes=[]) {
  const url=new URL(base);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw new Error('Endereço público inválido.');
  const urls=[new URL('./',url).href];
  for(const [tipo,itens]of [['PRODUTO',produtos],['SERVICO',paginas],['PROMOCAO',promocoes]])for(const item of itens){const u=new URL('pagina.html',url);u.searchParams.set('tipo',item.tipo||tipo);u.searchParams.set('slug',item.slug||item.id);urls.push(u.href)}
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(urls)].map(u=>'<url><loc>'+xmlEscape(u)+'</loc></url>').join('')+'</urlset>';
}

// Fragmento usado pelo SSI do Nginx para buscadores e compartilhadores sem JavaScript.
export function metadadosSite(config,item=null,{tipo,slug,naoEncontrado=false}={}) {
  const base=new URL(config.siteUrl),canonical=new URL(tipo?'pagina.html':'./',base);
  if(tipo)canonical.searchParams.set('tipo',item?.tipo||tipo);
  if(slug)canonical.searchParams.set('slug',item?.slug||item?.id||slug);
  const titulo=item?`${item.nome||item.titulo} — ${config.nome}`:(tipo?`${({PRODUTO:'Produtos',SERVICO:'Central de serviços',PROMOCAO:'Promoções',PUBLICACAO:'Novidades',HISTORIA:'Nossa história',CONTATO:'Contato',LOCALIZACAO:'Localização',MARCA:'Marcas'}[tipo]||'Conheça nossas soluções')} — ${config.nome}`:(config.conteudo?.seoTitulo||config.nome));
  const descricao=String(item?.descricaoCurta||item?.descricao||config.conteudo?.seoDescricao||'').slice(0,160);
  const imagem=item?.arte?.capaSiteUrl||item?.imagemPrincipalUrl||item?.imagemUrl||config.imagemHomeUrl||config.logoUrl;
  let image='';try{const u=new URL(imagem,base);if(imagem&&['https:','http:'].includes(u.protocol))image=u.href}catch{}
  return `<meta name="theme-color" content="${xmlEscape(config.corPrimaria||'#084f2b')}"><title>${xmlEscape(titulo)}</title><meta name="description" content="${xmlEscape(descricao)}"><link rel="canonical" href="${xmlEscape(canonical.href)}">`+
   Object.entries({'og:title':titulo,'og:description':descricao,'og:type':'website','og:url':canonical.href,...(image?{'og:image':image}:{})}).map(([key,value])=>`<meta property="${key}" content="${xmlEscape(value)}">`).join('')+
   '<meta name="twitter:card" content="summary_large_image">'+(naoEncontrado?'<meta name="robots" content="noindex">':'');
}
