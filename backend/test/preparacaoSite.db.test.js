import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prisma} from '../src/lib/prisma.js';
import {planejarConfiguracaoSite} from '../src/utils/preparacaoSite.js';
import {readFileSync} from 'node:fs';

test('PostgreSQL: proposta preserva opções existentes e o ensaio termina com rollback',{skip:process.env.RUN_SITE_DB_TESTS!=='1'},async()=>{
  assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(process.env.DATABASE_URL).hostname));
  const antes=await prisma.configuracaoSite.findUnique({where:{id:'principal'}});assert.ok(antes);
  const rollback=new Error('ROLLBACK_TESTE_PREPARACAO');
  try{
    await assert.rejects(prisma.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM "ConfiguracaoSite" WHERE id='principal' FOR UPDATE`;
      const fixture=await tx.configuracaoSite.update({where:{id:'principal'},data:{siteUrl:'https://ferramad.com/',conteudo:{...antes.conteudo,politicaPrivacidade:''}}});
      const plano=planejarConfiguracaoSite(fixture,'https://ferramad.com.br/','Texto de teste');
      const depois=await tx.configuracaoSite.update({where:{id:'principal'},data:plano.data});
      assert.equal(depois.siteUrl,'https://ferramad.com.br/');assert.equal(depois.sistemaUrl,antes.sistemaUrl);assert.equal(depois.whatsapp,antes.whatsapp);
      assert.deepEqual(depois.conteudo,{...antes.conteudo,politicaPrivacidade:'Texto de teste'});
      throw rollback;
    }),e=>e===rollback);
    assert.deepEqual(await prisma.configuracaoSite.findUnique({where:{id:'principal'}}),antes);
    const ordem=JSON.parse(readFileSync(new URL('../../deploy/ferramad-proposta.json',import.meta.url),'utf8')).configuracaoProposta.ordemSecoesPublicada;
    await assert.rejects(prisma.$transaction(async tx=>{
      const fixture=await tx.configuracaoSite.update({where:{id:'principal'},data:{conteudo:{...antes.conteudo,ordemSecoes:ordem.antes}}});
      const plano=planejarConfiguracaoSite(fixture,'https://ferramad.com.br/','Texto não aprovado',{somenteUrl:true,alinharOrdemPublicada:ordem});
      const depois=await tx.configuracaoSite.update({where:{id:'principal'},data:plano.data});
      assert.deepEqual(depois.conteudo,{...fixture.conteudo,ordemSecoes:ordem.depois});
      assert.equal(depois.sistemaUrl,antes.sistemaUrl);assert.equal(depois.whatsapp,antes.whatsapp);
      throw rollback;
    }),e=>e===rollback);
    assert.deepEqual(await prisma.configuracaoSite.findUnique({where:{id:'principal'}}),antes);
  }finally{await prisma.$disconnect()}
});
