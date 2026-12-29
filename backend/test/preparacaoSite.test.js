import test from 'node:test';
import assert from 'node:assert/strict';
import {planejarConfiguracaoSite} from '../src/utils/preparacaoSite.js';
import {readFileSync} from 'node:fs';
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
test('modo somente URL preserva inclusive privacidade vazia e todas as opções',()=>{
  for(const politicaPrivacidade of ['', 'Texto da empresa']){
    const antes={...atual,conteudo:{...atual.conteudo,politicaPrivacidade}};
    const plano=planejarConfiguracaoSite(antes,'https://ferramad.com.br/','Proposta ainda não aprovada',{somenteUrl:true});
    assert.deepEqual(plano.data,{siteUrl:'https://ferramad.com.br/'});
    assert.deepEqual(plano.alteracoes.map(i=>i.campo),['siteUrl']);
    assert.equal(antes.conteudo.politicaPrivacidade,politicaPrivacidade);
  }
});
test('alinhamento explícito preserva a ordem visual publicada sem fixar a ordem na home',()=>{
  const proposta=JSON.parse(readFileSync(new URL('../../deploy/ferramad-proposta.json',import.meta.url),'utf8')).configuracaoProposta.ordemSecoesPublicada;
  const conteudo={...atual.conteudo,politicaPrivacidade:'',ordemSecoes:proposta.antes,secoesDesativadas:['solucoes','promocoes']};
  const fixture={...atual,conteudo};
  const plano=planejarConfiguracaoSite(fixture,'https://ferramad.com.br/','Texto ainda não aprovado',{somenteUrl:true,alinharOrdemPublicada:proposta});
  assert.deepEqual(plano.data.conteudo,{...conteudo,ordemSecoes:proposta.depois});
  assert.deepEqual(fixture.conteudo,conteudo);
  const repeticao=planejarConfiguracaoSite({...fixture,siteUrl:'https://ferramad.com.br/',conteudo:plano.data.conteudo},'https://ferramad.com.br/','Texto',{somenteUrl:true,alinharOrdemPublicada:proposta});
  assert.deepEqual(repeticao.data,{});
  assert.deepEqual(planejarConfiguracaoSite(fixture,'https://ferramad.com.br/','Texto',{somenteUrl:true}).data,{siteUrl:'https://ferramad.com.br/'});
  const alterada={...fixture,conteudo:{...conteudo,ordemSecoes:[...proposta.antes].reverse()}};
  assert.throws(()=>planejarConfiguracaoSite(alterada,'https://ferramad.com.br/','Texto',{somenteUrl:true,alinharOrdemPublicada:proposta}),/ordem cadastrada mudou/);
  assert.throws(()=>planejarConfiguracaoSite(fixture,'https://ferramad.com.br/','Texto',{alinharOrdemPublicada:{antes:[],depois:proposta.depois}}));
});
test('configuração ausente ou conteúdo inválido não são substituídos',()=>{
  for(const config of [null,{...atual,id:'outra'},{...atual,conteudo:null},{...atual,conteudo:[]}])assert.throws(()=>planejarConfiguracaoSite(config,'https://ferramad.com.br/','Texto'));
});
test('endereços inseguros e texto acima do limite são rejeitados',()=>{
  for(const url of ['http://ferramad.com.br/','https://user:pass@ferramad.com.br/','https://ferramad.com.br/?token=x','https://ferramad.com.br/caminho','javascript:alert(1)'])assert.throws(()=>planejarConfiguracaoSite(atual,url,'Texto'));
  assert.throws(()=>planejarConfiguracaoSite(atual,'https://ferramad.com.br/','x'.repeat(5001)));
});
