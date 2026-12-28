import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mensagemComercial,paginaItem,iniciarComercial} from './comercial.js';
import {lerInteresses} from './interesses.js';
import {conteudoEfetivo} from '../backend/src/utils/siteTextos.js';
import {validarConteudo} from '../backend/src/utils/siteConteudo.js';

test('mensagem identifica assunto e origem sem inventar preço ou disponibilidade',()=>{
 for(const tipo of ['PRODUTO','SERVICO','PROMOCAO','BANNER','PAGINA','LISTA']){
  const text=mensagemComercial({tipo,nome:'Item & teste',origem:'catalogo',url:'https://empresa.example/pagina.html?tipo=PRODUTO&slug=teste'});
  assert.match(text,/Item & teste/);assert.match(text,/Origem: catalogo/);assert.match(text,/confirmar as condições/);assert.doesNotMatch(text,/R\$|em estoque|protocolo/i);
 }
 assert.equal(paginaItem({id:'123',slug:'nome com &'}),'./pagina.html?tipo=PRODUTO&slug=nome%20com%20%26');
});
test('lista tolera armazenamento bloqueado e corrompido e limita itens',()=>{
 assert.deepEqual(lerInteresses({getItem(){throw Error()}}),[]);
 assert.deepEqual(lerInteresses({getItem:()=>'{inválido'}),[]);
 assert.deepEqual(lerInteresses({getItem:()=>'{}'}),[]);
 const dados=Array.from({length:30},(_,n)=>({id:String(n),nome:'Item',tipo:'PRODUTO'}));dados.push({id:'invalido',nome:'Invalido',tipo:'VENDA'});
 assert.equal(lerInteresses({getItem:()=>JSON.stringify(dados)}).length,20);
});
test('opções comerciais são validadas e preservadas pela configuração pública',()=>{
 const salvo=validarConteudo({conteudo:{listaInteresseAtiva:true,medirInteresse:true,politicaPrivacidade:'Texto aprovado pela empresa'}});
 const publico=conteudoEfetivo(salvo.conteudo,'Empresa');assert.equal(publico.listaInteresseAtiva,true);assert.equal(publico.medirInteresse,true);assert.equal(publico.politicaPrivacidade,'Texto aprovado pela empresa');
 assert.equal(conteudoEfetivo({},'Empresa').medirInteresse,false);assert.equal(conteudoEfetivo({},'Empresa').listaInteresseAtiva,false);
 assert.throws(()=>validarConteudo({conteudo:{medirInteresse:'true'}}));
});
test('home não coleta dados comerciais nem registra orçamentos ou anexos',async()=>{
 const html=await readFile(new URL('index.html',import.meta.url),'utf8'),app=await readFile(new URL('app.js',import.meta.url),'utf8');
 assert.doesNotMatch(html,/id="quote-form"|Adicionar ao orçamento/);assert.doesNotMatch(app,/\/orcamentos|\/recomprar|tokenAnexos|Registrando solicitação/);
 assert.match(html,/id="tracking-form"/);assert.match(html,/id="client-login"/);assert.match(app,/Solicitar acesso ao Cortecloud/);
});

test('links antigos de WhatsApp são normalizados para o número oficial e recebem contexto',()=>{
 const original=global.document;let click;
 global.document={title:'Contato da empresa',createElement:()=>({append(){}}),querySelector:()=>null,addEventListener:(tipo,fn)=>{if(tipo==='click')click=fn}};
 try{
  iniciarComercial({whatsapp:'5511999999999'});
  const a={href:'https://wa.me/5522999999999',dataset:{},closest:()=>({id:'contato'})};
  click({target:{closest:()=>a}});const u=new URL(a.href);assert.equal(u.pathname,'/5511999999999');assert.match(u.searchParams.get('text'),/Origem: contato/);assert.match(u.searchParams.get('text'),/Contato da empresa/);
 }finally{global.document=original}
});
