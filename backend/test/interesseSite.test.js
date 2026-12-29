import test from 'node:test';
import assert from 'node:assert/strict';
import {validarInteresse,nomeInteresse} from '../src/utils/interesseSite.js';
import {sitemapSite,metadadosSite} from '../src/utils/seoSite.js';
import {secoesSite} from '../../site/config.js';

test('indicadores aceitam apenas tipos, origens e IDs limitados',()=>{
 assert.deepEqual(validarInteresse({tipo:'PRODUTO',origem:'catalogo',itemId:'abc-123',email:'não persistir'}),{tipo:'PRODUTO',origem:'catalogo',itemId:'abc-123'});
 for(const v of [null,{}, {tipo:'VENDA',origem:'pagina',itemId:''},{tipo:'PAGINA',origem:'url-com-dados-pessoais',itemId:''},{tipo:'PRODUTO',origem:'catalogo',itemId:'a'.repeat(101)}])assert.throws(()=>validarInteresse(v));
});
test('cada seção administrável pode identificar sua origem nos cliques do WhatsApp',()=>{
 for(const [origem] of secoesSite)assert.deepEqual(validarInteresse({tipo:'PAGINA',origem,itemId:''}),{tipo:'PAGINA',origem,itemId:''});
});
test('nome e publicação do indicador são conferidos no cadastro',async()=>{
 let where;const prisma={produtoSite:{findFirst:async q=>{where=q.where;return {nome:'Produto cadastrado'}}}};
 assert.equal(await nomeInteresse(prisma,{tipo:'PRODUTO',itemId:'abc'}),'Produto cadastrado');assert.equal(where.ativo,true);assert.ok(where.OR);
 assert.equal(await nomeInteresse(prisma,{tipo:'LISTA',itemId:'nao-permitido'}),null);
 assert.equal(await nomeInteresse(prisma,{tipo:'PAGINA',itemId:''}),'');
 assert.equal(await nomeInteresse({configuracaoSite:{findUnique:async()=>({conteudo:{servico2Titulo:'Serviço cadastrado'}})}},{tipo:'SERVICO',itemId:'servico2'}),'Serviço cadastrado');
});
test('sitemap usa domínio configurado, rotas públicas e escape XML',()=>{
 const xml=sitemapSite('https://empresa.example/',[{id:'1',slug:'mdf'}],[{id:'2',slug:'corte',tipo:'SERVICO'}],[{id:'3',tipo:'PROMOCAO'}]);
 assert.match(xml,/https:\/\/empresa.example\//);assert.match(xml,/tipo=PRODUTO&amp;slug=mdf/);assert.match(xml,/tipo=SERVICO&amp;slug=corte/);assert.match(xml,/tipo=PROMOCAO&amp;slug=3/);assert.doesNotMatch(xml,/cliente|orcamento|protocolo/);
 assert.throws(()=>sitemapSite('javascript:alert(1)'));
});

test('metadados disponíveis no HTML escapam conteúdo e não expõem dados privados',()=>{
 const html=metadadosSite({siteUrl:'https://empresa.example/',nome:'Empresa',corPrimaria:'#084f2b',conteudo:{}},{id:'abc',slug:'produto',nome:'Produto <teste>',descricao:'Texto "seguro"',imagemPrincipalUrl:'/api/uploads/site/teste.webp'},{tipo:'PRODUTO',slug:'produto'});
 assert.match(html,/<title>Produto &lt;teste&gt; — Empresa<\/title>/);assert.match(html,/name="theme-color"/);assert.match(html,/tipo=PRODUTO&amp;slug=produto/);assert.match(html,/content="Texto &quot;seguro&quot;"/);assert.match(html,/https:\/\/empresa.example\/api\/uploads/);assert.doesNotMatch(html,/<teste>/);
});
