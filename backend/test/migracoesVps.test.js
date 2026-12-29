import test from 'node:test';
import assert from 'node:assert/strict';
import {conferirMigracoesVps,migracaoPermitida,conexaoAdministrativaVps} from '../src/utils/migracoesVps.js';
const arquivos=new Map([['antiga','hash-antigo'],[migracaoPermitida,'hash-novo']]);
const antiga={migration_name:'antiga',checksum:'hash-antigo',finished_at:new Date(),rolled_back_at:null};
test('VPS só permite a migração adicional apresentada',()=>{
  assert.deepEqual(conferirMigracoesVps(arquivos,[antiga]),{aplicadas:1,pendentes:[migracaoPermitida]});
  assert.deepEqual(conferirMigracoesVps(arquivos,[antiga,{...antiga,migration_name:migracaoPermitida,checksum:'hash-novo'}]),{aplicadas:2,pendentes:[]});
});
test('VPS bloqueia banco vazio, falha, duplicata e divergência de checksum',()=>{
  for(const historico of [[],[{...antiga,finished_at:null}],[{...antiga,checksum:'alterado'}],[{...antiga,migration_name:'desconhecida'}],[antiga,antiga]])assert.throws(()=>conferirMigracoesVps(arquivos,historico));
  assert.throws(()=>conferirMigracoesVps(arquivos,[{...antiga,rolled_back_at:new Date()}]));
});
test('VPS bloqueia migrações extras e ignora apenas tentativa explicitamente revertida',()=>{
  assert.throws(()=>conferirMigracoesVps(new Map([...arquivos,['outra','hash']]),[antiga]));
  assert.throws(()=>conferirMigracoesVps(new Map([['antiga','hash-antigo']]),[antiga]));
  assert.deepEqual(conferirMigracoesVps(arquivos,[{...antiga,finished_at:null,rolled_back_at:new Date()},antiga]).pendentes,[migracaoPermitida]);
});
test('conexão temporária preserva banco e parâmetros e codifica senha sem ambiguidade',()=>{
  const original='postgresql://ferramad_app:antiga@postgres:5432/sistema_producao?schema=public';
  const senha="%23:a@b/ c'\\d";
  const url=new URL(conexaoAdministrativaVps(original,senha));
  assert.equal(url.username,'postgres');assert.equal(decodeURIComponent(url.password),senha);
  assert.equal(url.host,'postgres:5432');assert.equal(url.pathname,'/sistema_producao');assert.equal(url.search,'?schema=public');
  for(const valor of ['', 'x\ny', 'x\ry', null])assert.throws(()=>conexaoAdministrativaVps(original,valor));
  for(const valor of ['postgresql://postgres:x@postgres/sistema_producao','postgresql://ferramad_app:x@outro/sistema_producao','postgresql://ferramad_app:x@postgres/outro'])assert.throws(()=>conexaoAdministrativaVps(valor,'senha'));
});
