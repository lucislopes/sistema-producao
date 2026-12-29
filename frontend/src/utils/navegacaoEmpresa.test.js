import test from 'node:test';
import assert from 'node:assert/strict';
import {areasEmpresa,atalhosEmpresa,podeAcessarArea,filtrarCatalogoSite,sugerirSlugSite} from './navegacaoEmpresa.js';

test('gerenciamento mostra somente tarefas autorizadas e reserva administração ao ADMIN',()=>{
  const editor={funcao:'VENDEDOR',permissoesSite:['CONTEUDO']};
  assert.equal(podeAcessarArea(editor,'CONTEUDO'),true);
  assert.equal(podeAcessarArea(editor,'PROMOCOES'),false);
  assert.equal(podeAcessarArea({...editor,permissoesSite:['ADMIN']},'ADMIN'),false);
  assert.equal(podeAcessarArea({funcao:'ADMIN'},'ADMIN'),true);
  assert.ok(!areasEmpresa.filter(a=>podeAcessarArea(editor,a.permissao)).some(a=>['comercial','permissoes'].includes(a.path)));
  assert.ok(atalhosEmpresa.filter(a=>podeAcessarArea(editor,a.permissao)).some(a=>a.path==='conteudo?secao=privacidade'));
  assert.equal(new Set(areasEmpresa.map(a=>a.path)).size,areasEmpresa.length);
});

test('catálogo combina busca sem acentos, situação e vitrine sem modificar cadastros',()=>{
  const lista=[{id:'1',nome:'Máquina de furação',marca:'Marca cadastrada',especificacao:'18 mm',ativo:true,tipoVenda:'MAQUINA'},{id:'2',nome:'Material de teste',ativo:false,tipoVenda:'MATERIAL'}];
  const antes=structuredClone(lista);
  assert.deepEqual(filtrarCatalogoSite(lista,{busca:'furacao 18',status:'ativo',vitrine:'MAQUINA'}).map(i=>i.id),['1']);
  assert.deepEqual(filtrarCatalogoSite(lista,{status:'inativo'}).map(i=>i.id),['2']);
  assert.deepEqual(filtrarCatalogoSite(lista,{busca:'inexistente'}),[]);
  assert.equal(filtrarCatalogoSite(lista).length,2);
  assert.deepEqual(lista,antes);
});

test('sugestão de slug remove acentos e símbolos e respeita o limite da URL',()=>{
  assert.equal(sugerirSlugSite('  Furação & corte / exemplo  '),'furacao-corte-exemplo');
  assert.match(sugerirSlugSite('á '.repeat(200)),/^[a-z0-9]+(-[a-z0-9]+)*$/);
  assert.ok(sugerirSlugSite('á '.repeat(200)).length<=150);
});
