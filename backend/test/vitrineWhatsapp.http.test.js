import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {prisma} from '../src/lib/prisma.js';
import {comercialPublicRoutes} from '../src/routes/comercialSite.routes.js';
import {sitePublicRoutes} from '../src/routes/site.routes.js';

test('HTTP: novos orçamentos, anexos e recompra não gravam; métricas respeitam ativação e privacidade',async()=>{
 const original={config:prisma.configuracaoSite.findUnique,write:prisma.$executeRaw,product:prisma.produtoSite.findFirst,create:prisma.orcamentoSite.upsert};
 let ativo=true,gravacoes=0,orcamentos=0;
 prisma.configuracaoSite.findUnique=async()=>({ativo:true,whatsapp:'5511999999999',conteudo:{medirInteresse:ativo}});
 prisma.produtoSite.findFirst=async()=>({nome:'Produto de teste'});
 prisma.$executeRaw=async()=>{gravacoes++;return 1};prisma.orcamentoSite.upsert=async()=>{orcamentos++;throw Error('Não deve registrar')};
 const app=express();app.use('/atendimento',comercialPublicRoutes);app.use('/public',sitePublicRoutes);const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base='http://127.0.0.1:'+server.address().port;
 const post=(url,body={},headers={})=>fetch(base+url,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
 try{
  for(const path of ['/orcamentos','/orcamentos/antigo/anexos','/cliente/pedidos/antigo/recomprar']){const r=await post('/atendimento'+path);assert.equal(r.status,410);assert.match((await r.json()).error,/WhatsApp/)}assert.equal(orcamentos,0);
  const indicador={tipo:'PRODUTO',origem:'catalogo',itemId:'abc'};
  assert.equal((await post('/public/interesses',indicador)).status,204);assert.equal(gravacoes,1);
  assert.equal((await post('/public/interesses',indicador,{DNT:'1'})).status,204);assert.equal(gravacoes,1);
  assert.equal((await post('/public/interesses',indicador,{'Sec-GPC':'1'})).status,204);assert.equal(gravacoes,1);
  ativo=false;assert.equal((await post('/public/interesses',indicador)).status,204);assert.equal(gravacoes,1);
  ativo=true;assert.equal((await post('/public/interesses',{...indicador,tipo:'VENDA'})).status,400);assert.equal(gravacoes,1);
 }finally{prisma.configuracaoSite.findUnique=original.config;prisma.$executeRaw=original.write;prisma.produtoSite.findFirst=original.product;prisma.orcamentoSite.upsert=original.create;await new Promise(r=>server.close(r));}
});
