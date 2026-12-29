import test from 'node:test';
import assert from 'node:assert/strict';
import {metadadosSite,sitemapSite} from '../backend/src/utils/seoSite.js';
import {aplicarSEO,localidadeCadastrada} from './seo.js';

const config={nome:'Empresa cadastrada',siteUrl:'https://empresa.example/',telefone:'(61) 0000-0000',logoUrl:'/marca.webp',conteudo:{enderecoContato:'Endereço cadastrado\nBrasília — DF\nCEP 00000-000',horarioContato:'Horário aprovado',seoTitulo:'Título cadastrado',seoDescricao:'Descrição cadastrada'}};
const item={tipo:'SERVICO',slug:'slug-preservado',titulo:'Serviço cadastrado',descricao:'Descrição aprovada',imagemUrl:'/foto.webp'};
const lerSchema=html=>JSON.parse(html.match(/<script id="seo-local" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

test('SEO do serviço usa localidade cadastrada, preserva URL e não inventa promessas',()=>{
 const antes=structuredClone(config),html=metadadosSite(config,item,{tipo:'SERVICO',slug:item.slug});
 assert.match(html,/<title>Serviço cadastrado — Empresa cadastrada \| Brasília — DF<\/title>/);
 assert.match(html,/pagina.html\?tipo=SERVICO&amp;slug=slug-preservado/);
 const graph=lerSchema(html)['@graph'];assert.equal(graph[1]['@type'],'Service');
 assert.equal(graph[0].address.streetAddress,config.conteudo.enderecoContato);
 assert.equal(graph[1].provider['@id'],graph[0]['@id']);
 assert.equal(graph[0].hasMap,undefined);assert.equal(graph[1].areaServed,undefined);
 assert.doesNotMatch(html,/prazo|tolerância|avaliações|aggregateRating|openingHours/);
 assert.deepEqual(config,antes);
 assert.match(sitemapSite(config.siteUrl,[],[item]),/slug=slug-preservado/);
});

test('cadastro vazio não presume cidade nem cria mapa, preço ou serviço inexistente',()=>{
 assert.equal(localidadeCadastrada({conteudo:{enderecoContato:'Endereço sem cidade'}}),'');
 const html=metadadosSite({nome:'Empresa',siteUrl:config.siteUrl,conteudo:{}},null,{tipo:'SERVICO'});
 assert.doesNotMatch(html,/Brasília|undefined|hasMap|"@type":"Service"/);
 assert.equal(lerSchema(html)['@graph'][0].address,undefined);
});

test('JSON-LD não permite fechar script por conteúdo cadastrado',()=>{
 const html=metadadosSite(config,{...item,titulo:'</script><script>alert(1)</script>'},{tipo:'SERVICO',slug:item.slug});
 assert.doesNotMatch(html,/<script>alert/);assert.equal((html.match(/<\/script>/g)||[]).length,1);
 assert.equal(lerSchema(html)['@graph'][1].name,'</script><script>alert(1)</script>');
});

test('metadados do cliente e do HTML concordam sem duplicar canonical ou schema',()=>{
 const orig={document:global.document,location:global.location};const elements=[];
 const matches=(e,q)=>q==='#seo-local'?e.id==='seo-local':q==='link[rel="canonical"]'?e.rel==='canonical':q.startsWith('meta[')?q.includes('="'+(e.name||e.property)+'"'):false;
 global.document={title:'Inicial',createElement:tag=>({tag,setAttribute(k,v){this[k]=v},remove(){elements.splice(elements.indexOf(this),1)}}),querySelector:q=>elements.find(e=>matches(e,q)),querySelectorAll:q=>elements.filter(e=>matches(e,q)),head:{append:e=>elements.push(e)}};
 global.location={origin:'http://localhost'};
 try{
  aplicarSEO(config,{titulo:'Serviço cadastrado — Empresa cadastrada',descricao:item.descricao,imagem:item.imagemUrl,tipo:'SERVICO',slug:item.slug,item});
  const html=metadadosSite(config,item,{tipo:'SERVICO',slug:item.slug});
  assert.equal(document.title,html.match(/<title>(.*?)<\/title>/)[1]);
  assert.deepEqual(JSON.parse(document.querySelector('#seo-local').textContent),lerSchema(html));
  aplicarSEO(config,{titulo:'Outro título'});aplicarSEO(config,{titulo:'Outro título'});
  assert.equal(document.title,config.conteudo.seoTitulo);
  assert.equal(document.querySelectorAll('link[rel="canonical"]').length,1);
  assert.equal(elements.filter(e=>e.id==='seo-local').length,1);
 }finally{Object.assign(global,orig)}
});
