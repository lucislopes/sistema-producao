import test from 'node:test';
import assert from 'node:assert/strict';
import {dadosOrientacoes,montarOrientacoesProjeto} from './projeto.js';

test('orientações exibem somente os textos cadastrados, sem inferir condições técnicas',()=>{
  const config={conteudo:{tituloPreparacao:'  Prepare seu projeto  ',preparacao1Titulo:'Medidas',preparacao1Texto:'Texto da oficina',preparacao2Titulo:'',preparacao2Texto:'',preparacao3Texto:'Referências aprovadas',orientacoesRetirada:''}};
  const antes=structuredClone(config);
  assert.deepEqual(dadosOrientacoes(config),{titulo:'Prepare seu projeto',passos:[{titulo:'Medidas',texto:'Texto da oficina'},{titulo:'',texto:'Referências aprovadas'}],retirada:''});
  assert.deepEqual(config,antes);
});

test('sem conteúdo não cria orientação, prazo, formato ou condição de retirada',()=>{
  assert.deepEqual(dadosOrientacoes(),{titulo:'',passos:[],retirada:''});
  assert.equal(montarOrientacoesProjeto({conteudo:{tituloPreparacao:'Título sem orientações'}}),null);
  assert.equal(dadosOrientacoes({conteudo:{orientacoesRetirada:'  Texto confirmado  '}}).retirada,'Texto confirmado');
});
