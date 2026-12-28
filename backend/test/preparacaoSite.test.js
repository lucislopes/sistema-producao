import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarConfiguracaoSite} from '../src/utils/preparacaoSite.js';
const atual={id:'principal',siteUrl:'https://ferramad.com/',sistemaUrl:'https://sistema.ferramad.com/',whatsapp:'5511999999999',conteudo:{medirInteresse:true,listaInteresseAtiva:true,tituloHome:'Texto existente'}};
test('proposta altera só o domínio autorizado e preenche privacidade vazia',()=>{
  const antes=structuredClone(atual),plano=planejarConfiguracaoSite(atual,'https://ferramad.com.br/','Texto aprovado');
  assert.deepEqual(Object.keys(plano.data).sort(),['conteudo','siteUrl']);
  assert.deepEqual(plano.data.conteudo,{...atual.conteudo,politicaPrivacidade:'Texto aprovado'});
  assert.equal(plano.data.sistemaUrl,undefined);assert.equal(plano.data.whatsapp,undefined);assert.deepEqual(atual,antes);
});
test('política existente e configurações da empresa são preservadas',()=>{
  const plano=planejarConfiguracaoSite({...atual,siteUrl:'https://ferramad.com.br/',conteudo:{...atual.conteudo,politicaPrivacidade:'Política da empresa'}},'https://ferramad.com.br/','Outro texto');
  assert.deepEqual(plano.data,{});assert.equal(plano.politicaExistentePreservada,true);
});
test('configuração ausente ou conteúdo inválido não são substituídos',()=>{
  for(const config of [null,{...atual,id:'outra'},{...atual,conteudo:null},{...atual,conteudo:[]}])assert.throws(()=>planejarConfiguracaoSite(config,'https://ferramad.com.br/','Texto'));
});
test('endereços inseguros e texto acima do limite são rejeitados',()=>{
  for(const url of ['http://ferramad.com.br/','https://user:pass@ferramad.com.br/','https://ferramad.com.br/?token=x','https://ferramad.com.br/caminho','javascript:alert(1)'])assert.throws(()=>planejarConfiguracaoSite(atual,url,'Texto'));
  assert.throws(()=>planejarConfiguracaoSite(atual,'https://ferramad.com.br/','x'.repeat(5001)));
});
