import {sitemapSite,metadadosSite} from '../utils/seoSite.js';
import {validarInteresse,nomeInteresse} from '../utils/interesseSite.js';
import {criarLimitadorConsulta} from '../utils/acompanhamento.js';
import {acessoRotaSite} from '../utils/siteMarketing.js';
import { Router, json, raw } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { roleMiddleware } from '../middlewares/role.middleware.js';
import { bloquearAgenda } from '../utils/limitesDiarios.js';
import { criarHandlersConfiguracaoSite, configuracaoPublica, empresaPublicaSelect } from '../utils/configuracaoSite.js';
import { criarHandlersConteudoSite, selectsSite } from '../utils/siteConteudo.js';
import { salvarImagemSite, limitarUpload, uploadRoot } from '../utils/siteUpload.js';
import { obterArmazenamento, salvarCota } from '../utils/siteArmazenamento.js';

const handlers = criarHandlersConfiguracaoSite(prisma, bloquearAgenda);
export const siteAdminRoutes = Router();
siteAdminRoutes.use(authMiddleware, (req,res,next)=>{if(acessoRotaSite(req.user,req.path))return next();res.status(403).json({error:'Sem permissão para gerenciar esta área do site.'});});
siteAdminRoutes.use((req,res,next)=>{res.setHeader('Cache-Control','private, no-store');next()});
siteAdminRoutes.get('/previa',async(req,res,next)=>{
  res.setHeader('Cache-Control','private, no-store');
  try {
    const [empresa,config,produtos,categorias,paginas] = await Promise.all([
      prisma.configuracaoEmpresa.findFirst({select:empresaPublicaSelect}),
      prisma.configuracaoSite.findUnique({where:{id:'principal'}}),
      prisma.produtoSite.findMany({where:{ativo:true,OR:[{categoriaId:null},{categoria:{ativo:true}}]},select:selectsSite.produtos,take:500,orderBy:[{ordem:'asc'},{id:'asc'}]}),
      prisma.categoriaSite.findMany({where:{ativo:true},select:selectsSite.categorias,take:500,orderBy:[{ordem:'asc'},{id:'asc'}]}),
      prisma.paginaSite.findMany({where:{ativo:true},take:100,orderBy:[{ordem:'asc'},{titulo:'asc'},{id:'asc'}]})
    ]);
    res.json({configuracao:configuracaoPublica(empresa,config),produtos,categorias,paginas});
  }catch(error){next(error)}
});
siteAdminRoutes.get('/armazenamento', async (req,res,next) => {
  try { res.json(await obterArmazenamento(uploadRoot())); } catch(e) { next(e); }
});
siteAdminRoutes.put('/armazenamento', roleMiddleware('ADMIN'), json({limit:'1kb'}), async (req,res,next) => {
  try { res.json(await salvarCota(uploadRoot(), req.body?.cotaMB)); }
  catch(e) { if(e.status) return res.status(e.status).json({error:e.message}); next(e); }
});
siteAdminRoutes.get('/configuracao', handlers.obter);
siteAdminRoutes.put('/configuracao', json({ limit: '3mb' }), handlers.salvar);
const cms = criarHandlersConteudoSite(prisma);
siteAdminRoutes.get('/conteudo', cms.obter);
siteAdminRoutes.put('/conteudo', json({limit:'100kb'}), cms.salvar);
for (const tipo of ['produtos','categorias','banners']) {
  siteAdminRoutes.get(`/${tipo}`, cms.listar(tipo));
  siteAdminRoutes.post(`/${tipo}`, json({limit:'30kb'}), cms.salvarRegistro(tipo));
  siteAdminRoutes.put(`/${tipo}/:id`, json({limit:'30kb'}), cms.salvarRegistro(tipo));
  siteAdminRoutes.patch(`/${tipo}/:id/desativar`, async (req,res,next)=>{
    try { const model={produtos:'produtoSite',categorias:'categoriaSite',banners:'bannerSite'}[tipo];res.json(await prisma[model].update({where:{id:req.params.id},data:{ativo:false}})); }
    catch(e){if(e.code==='P2025')return res.status(404).json({error:'Registro não encontrado.'});next(e);}
  });
}
siteAdminRoutes.post('/imagens/:grupo', limitarUpload, raw({type:['image/png','image/jpeg','image/webp'],limit:'5mb'}), async (req,res,next) => {
  try {
    if (!['configuracao','conteudo','produtos','categorias','banners'].includes(req.params.grupo)) return res.status(400).json({error:'Destino da imagem inválido.'});
    let result;
    try { result = await salvarImagemSite(req.body, req.get('Content-Type')?.split(';')[0].trim().toLowerCase(), req.params.grupo==='conteudo'?'configuracao':req.params.grupo); }
    catch(error) { if (error.code) throw error; return res.status(error.status || 400).json({error:error.message}); }
    res.status(201).json(result);
  } catch(error) { next(error); }
});
siteAdminRoutes.use((error, req, res, next) => {
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Arquivo ou conteúdo maior que o limite permitido.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
  next(error);
});
export const sitePublicRoutes = Router();
sitePublicRoutes.get('/configuracao', handlers.publico);
for (const tipo of ['produtos','categorias','banners']) sitePublicRoutes.get(`/${tipo}`, cms.publico(tipo));

sitePublicRoutes.post('/interesses',criarLimitadorConsulta({limite:60}),json({limit:'1kb'}),async(req,res,next)=>{
 try {
  const config=await prisma.configuracaoSite.findUnique({where:{id:'principal'},select:{ativo:true,conteudo:true}});
  if(!config?.ativo||config.conteudo?.medirInteresse!==true||req.get('DNT')==='1'||req.get('Sec-GPC')==='1')return res.status(204).end();
  const indicador=validarInteresse(req.body),nome=await nomeInteresse(prisma,indicador);
  if(nome===null)return res.status(404).end();
  const {origem,tipo,itemId}=indicador;
  await prisma.$executeRaw`INSERT INTO "InteresseWhatsappSite" (dia,origem,tipo,"itemId",nome,cliques) VALUES ((CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')::date,${origem},${tipo},${itemId},${nome},1) ON CONFLICT (dia,origem,tipo,"itemId") DO UPDATE SET cliques="InteresseWhatsappSite".cliques+1,nome=EXCLUDED.nome`;
  res.status(204).end();
 }catch(e){if(e.status)return res.status(e.status).json({error:e.message});next(e)}
});

sitePublicRoutes.get('/sitemap.xml',async(req,res,next)=>{
 try {
  const config=await prisma.configuracaoSite.findUnique({where:{id:'principal'}});
  if(!config?.ativo||!config.siteUrl)return res.status(503).type('text').send('Configure e ative o endereço público do site.');
  const agora=new Date();
  const [produtos,paginas,promocoes]=await Promise.all([
   prisma.produtoSite.findMany({where:{ativo:true,OR:[{categoriaId:null},{categoria:{ativo:true}}]},select:{id:true,slug:true},take:500}),
   prisma.paginaSite.findMany({where:{ativo:true},select:{id:true,slug:true,tipo:true},take:100}),
   prisma.publicacaoSite.findMany({where:{status:'PUBLICADO',AND:[{OR:[{inicio:null},{inicio:{lte:agora}}]},{OR:[{fim:null},{fim:{gt:agora}}]}]},select:{id:true,tipo:true},take:100})
  ]);
  res.type('application/xml').send(sitemapSite(config.siteUrl,produtos,paginas,promocoes));
 }catch(e){next(e)}
});
sitePublicRoutes.get('/robots.txt',async(req,res,next)=>{
 try{const config=await prisma.configuracaoSite.findUnique({where:{id:'principal'}});res.type('text').send(config?.ativo&&config.siteUrl?'User-agent: *\nAllow: /\nDisallow: /empresa\nDisallow: /admin.html\nDisallow: /estudio.html\nDisallow: /ativar-acesso.html\nDisallow: /api/\nSitemap: '+new URL('sitemap.xml',config.siteUrl).href+'\n':'User-agent: *\nDisallow: /\n')}catch(e){next(e)}
});

sitePublicRoutes.get('/metadados',async(req,res,next)=>{
 try{
  res.setHeader('Cache-Control','no-store');
  const [site,empresa]=await Promise.all([prisma.configuracaoSite.findUnique({where:{id:'principal'}}),prisma.configuracaoEmpresa.findFirst({select:empresaPublicaSelect})]);
  if(!site?.ativo||!site.siteUrl)return res.type('html').send('<meta name="robots" content="noindex"><title>Site indisponível</title><meta name="description" content=""><meta name="theme-color" content="#084f2b"><meta property="og:title" content=""><meta property="og:description" content="">');
  const config=configuracaoPublica(empresa,site),slug=typeof req.query.slug==='string'?req.query.slug.slice(0,150):undefined;
  const tipo=typeof req.query.tipo==='string'?req.query.tipo:slug?'SERVICO':undefined;
  if(tipo&&!['PRODUTO','SERVICO','PROMOCAO','PUBLICACAO','HISTORIA','CONTATO','LOCALIZACAO','MARCA'].includes(tipo))return res.type('html').send('<meta name="robots" content="noindex">');
  let item=null;
  if(slug){
   const agora=new Date();
   if(tipo==='PRODUTO')item=await prisma.produtoSite.findFirst({where:{ativo:true,AND:[{OR:[{slug},{id:slug}]},{OR:[{categoriaId:null},{categoria:{ativo:true}}]}]}});
   else if(['PROMOCAO','PUBLICACAO'].includes(tipo))item=await prisma.publicacaoSite.findFirst({where:{id:slug,status:'PUBLICADO',AND:[{OR:[{inicio:null},{inicio:{lte:agora}}]},{OR:[{fim:null},{fim:{gt:agora}}]}]}});
   else item=await prisma.paginaSite.findFirst({where:{ativo:true,OR:[{slug},{id:slug}]}});
  }
  res.type('html').send(metadadosSite(config,item,{tipo,slug,naoEncontrado:!!slug&&!item}));
 }catch(e){next(e)}
});
