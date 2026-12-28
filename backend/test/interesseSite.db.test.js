import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
import {randomUUID} from 'node:crypto';
import {prisma} from '../src/lib/prisma.js';
import {sitePublicRoutes} from '../src/routes/site.routes.js';
import relatorios from '../src/routes/siteRelatorios.routes.js';

test('PostgreSQL: contagem agregada por origem e item, relatório autenticado e nenhum orçamento criado',{skip:process.env.RUN_SITE_DB_TESTS!=='1'},async()=>{
 assert.ok(['localhost','127.0.0.1','[::1]'].includes(new URL(process.env.DATABASE_URL).hostname));
 const id=randomUUID(),configOriginal=prisma.configuracaoSite.findUnique;
 const admin=await prisma.usuario.findFirst({where:{funcionario:{funcao:'ADMIN',ativo:true}}});assert.ok(admin);
 const token=jwt.sign({id:admin.id},process.env.JWT_SECRET,{expiresIn:'5m'});
 const app=express();app.use('/public',sitePublicRoutes);app.use('/relatorios',relatorios);const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const url='http://127.0.0.1:'+server.address().port;
 try {
  await prisma.produtoSite.create({data:{id,nome:'Teste descartável de interesse',slug:'teste-'+id,ativo:true}});
  // Isola ativação, sem alterar configurações reais da empresa.
  prisma.configuracaoSite.findUnique=async()=>({ativo:true,conteudo:{medirInteresse:true}});
  for(const origem of ['catalogo','catalogo','detalhe']){
   const r=await fetch(url+'/public/interesses',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tipo:'PRODUTO',origem,itemId:id})});assert.equal(r.status,204);
  }
  const rows=await prisma.$queryRaw`SELECT origem,cliques,nome FROM "InteresseWhatsappSite" WHERE "itemId"=${id} ORDER BY origem`;
  assert.deepEqual(rows.map(r=>[r.origem,r.cliques]),[['catalogo',2],['detalhe',1]]);
  assert.equal(rows[0].nome,'Teste descartável de interesse');
  const hoje=new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}),query='?inicio='+hoje+'&fim='+hoje;
  assert.equal((await fetch(url+'/relatorios/interesses'+query)).status,401);
  const r=await fetch(url+'/relatorios/interesses'+query,{headers:{Authorization:'Bearer '+token}});assert.equal(r.status,200);const report=await r.json();assert.equal(report.items.filter(i=>i.itemId===id).reduce((n,i)=>n+i.cliques,0),3);
  assert.equal(await prisma.orcamentoSite.count({where:{nome:'Teste descartável de interesse'}}),0);
 }finally{prisma.configuracaoSite.findUnique=configOriginal;await prisma.$executeRaw`DELETE FROM "InteresseWhatsappSite" WHERE "itemId"=${id}`;await prisma.produtoSite.deleteMany({where:{id}});await new Promise(r=>server.close(r));await prisma.$disconnect();}
});
