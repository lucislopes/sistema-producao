// Regressão em Chromium real, com API isolada e dados fictícios exclusivos do teste.
// CHROME_BIN pode apontar para Chrome/Edge em outros ambientes.
import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,extname} from 'node:path';
import assert from 'node:assert/strict';
import {metadadosSite} from '../backend/src/utils/seoSite.js';
import {textosPadrao} from '../backend/src/utils/siteTextos.js';
const chrome=process.env.CHROME_BIN||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const root=new URL('./',import.meta.url),results=[];
const config={ativo:true,nome:'Empresa de teste',whatsapp:'5511999999999',telefone:'',email:'',logoUrl:'',corPrimaria:'#084f2b',corDestaque:'#ffbd16',imagemHomeUrl:'',conteudo:{...textosPadrao('Empresa de teste'),listaInteresseAtiva:true,medirInteresse:true,politicaPrivacidade:'Política cadastrada exclusiva do teste'},ajustesImagens:{}};
const produto={id:'produto-teste',slug:'produto-teste',tipoVenda:'MATERIAL',nome:'Produto de teste',descricaoCurta:'Descrição cadastrada de teste',descricao:'Descrição técnica cadastrada no teste',especificacao:'Especificação de teste',marca:'Marca de teste',preco:null,categoriaId:'categoria-teste'};
const servico={id:'servico-teste',slug:'servico-teste',imagemUrl:'/assets/logo-ferramad-original.png',tipo:'SERVICO',titulo:'Serviço de teste',descricao:'Aplicações e orientações cadastradas no teste',ativo:true};
const clientCheck=`<script>
window.__errors=[];addEventListener('error',e=>__errors.push(e.message));addEventListener('unhandledrejection',e=>__errors.push(String(e.reason)));
addEventListener('DOMContentLoaded',()=>{let tries=0;const timer=setInterval(()=>{if(++tries>60){clearInterval(timer);const fail=document.createElement('pre');fail.id='browser-check';fail.textContent=JSON.stringify({timeout:true,erros:__errors,body:document.body.className,notice:document.querySelector('.configuration-notice')?.textContent});document.body.append(fail);return}if(document.body.classList.contains('identity-loading')||document.querySelector('#page-body')?.textContent==='Carregando conteúdo…')return;clearInterval(timer);
const tests={erros:__errors,semFormulario:!document.querySelector('#quote-form'),semOrcamento:!document.body.textContent.includes('Adicionar ao orçamento'),whatsapp:location.pathname==='/ativar-acesso.html'||!!document.querySelector('a[href^="https://wa.me/"]'),canonical:location.pathname==='/ativar-acesso.html'||!!document.querySelector('link[rel=canonical]'),lista:location.pathname==='/ativar-acesso.html'||!!document.querySelector('#interesses'),semOverflow:document.documentElement.scrollWidth<=innerWidth+1};
if(location.pathname!=='/ativar-acesso.html'){const cta=document.querySelector('.header-cta');tests.chamadaProjeto=cta?.textContent==='Iniciar Meu Projeto';const destino=new URL(cta.href);tests.projetoWhatsApp=destino.hostname==='wa.me'&&destino.pathname==='/5511999999999'&&destino.searchParams.get('text').includes('Origem: navegacao')&&cta.target==='_blank';}
const doc=document.querySelector('form input[name=documento]');
if(doc){
 const form=doc.closest('form'),link=form.querySelector('.field-privacy a');tests.privacidadePertoDocumento=!!link&&doc.getAttribute('aria-describedby').includes(link.parentElement.id);
 if(link){const anterior=doc.value;doc.value='DADO-DE-TESTE';link.click();const dialog=document.querySelector('.privacy-dialog');tests.politicaAbre=dialog.open&&dialog.textContent.includes('Política cadastrada exclusiva do teste');tests.focoNaPolitica=document.activeElement.id==='privacy-dialog-title';dialog.querySelector('button').click();tests.politicaFechaSemLimpar=!dialog.open&&doc.value==='DADO-DE-TESTE';doc.value=anterior;}
}
if(location.pathname==='/'){
 tests.servicoFotoClicavel=!!document.querySelector('.service-card-photo[href*="tipo=SERVICO"]');tests.servicoTituloClicavel=!!document.querySelector('.service-card h3 a[href*="slug=servico-teste"]');
 const guia=document.querySelector('#preparar-projeto .project-guide');tests.orientacoesCadastradas=!!guia&&guia.textContent.includes('Medidas');tests.guiaWhatsApp=!!guia?.querySelector('a[href^="https://wa.me/"]');
}
if(location.search.includes('SERVICO')&&location.search.includes('slug=')){
 tests.fichaServico=!!document.querySelector('.service-detail .page-description');const guia=document.querySelector('#orientacoes-projeto');tests.guiaServicoRecolhido=!!guia&&!guia.open;document.querySelector('.service-detail-actions a[href="#orientacoes-projeto"]')?.click();tests.guiaServicoAbre=guia?.open===true;const zap=document.querySelector('.service-detail-actions a[data-comercial]');tests.contextoServico=JSON.parse(zap.dataset.comercial).id==='servico-teste'&&new URL(zap.href).searchParams.get('text').includes('Serviço de teste');
}
if(location.pathname==='/'){tests.produtoClicavel=!!document.querySelector('#products h3 a[href*="tipo=PRODUTO"]');tests.cortecloud=!![...document.querySelectorAll('#cortecloud-contact a')].find(a=>new URL(a.href).searchParams.get('text').includes('Cortecloud'));const add=document.querySelector('#products .interest-add');add?.click();tests.adicionaInteresse=!!document.querySelector('#interesses li');const zap=document.querySelector('#interesses a');if(zap){tests.mensagemLista=new URL(zap.href).searchParams.get('text').includes('Produto de teste');zap.addEventListener('click',e=>e.preventDefault());zap.click();}const search=document.querySelector('#catalog-search');search.value='inexistente';search.dispatchEvent(new Event('input'));tests.buscaVazia=!document.querySelector('#products .product');search.value='';search.dispatchEvent(new Event('input'));tests.buscaRestaura=!!document.querySelector('#products .product');}
else if(location.search.includes('PRODUTO')&&location.search.includes('slug=')){tests.fichaTecnica=document.querySelector('.product-specs')?.textContent.includes('Especificação de teste');tests.servicosComplementares=document.querySelector('#page-body').textContent.includes('Serviço de teste');}
if(location.pathname==='/pagina.html'&&location.search==='?tipo=PRODUTO'){tests.filtros=!!document.querySelector('.catalog-page-filters select');const search=document.querySelector('.catalog-page-filters input');if(search){search.value='inexistente';search.dispatchEvent(new Event('input'));tests.filtroVazio=!document.querySelector('.marketing-card');search.value='';search.dispatchEvent(new Event('input'));tests.filtroRestaura=!!document.querySelector('.marketing-card')}}
setTimeout(()=>{const pre=document.createElement('pre');pre.id='browser-check';pre.textContent=JSON.stringify(tests);document.body.append(pre)},300);
},100)});
</script>`;
const server=http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/public/interesses'){results.push('metrica');res.writeHead(204);res.end();return}
  const data={'/api/public/configuracao':{...config,siteUrl:`http://127.0.0.1:${server.address().port}/`},'/api/public/produtos':[produto],'/api/public/categorias':[{id:'categoria-teste',nome:'Categoria de teste'}],'/api/public/paginas':[servico],'/api/public/publicacoes':[],'/api/public/banners':[]}[url.pathname];
  if(data){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));return}
  const path=url.pathname==='/'?'index.html':url.pathname.slice(1);if(path.includes('..'))throw Error();let content=await readFile(new URL(path,root));const ext=extname(path);res.setHeader('Content-Type',{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[ext]||'application/octet-stream');if(ext==='.html'){const tipo=url.searchParams.get('tipo'),slug=url.searchParams.get('slug');content=content.toString().replace(/<!--# block name="seo-fallback" -->[\s\S]*?<!--# endblock -->\s*<!--# include virtual="[^"]+" stub="seo-fallback" -->/,metadadosSite({...config,siteUrl:`http://127.0.0.1:${server.address().port}/`},slug?(tipo==='PRODUTO'?produto:servico):null,{tipo,slug})).replace('</head>',clientCheck+'</head>');}res.end(content);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 for(const [name,width,path]of [['home-desktop',1440,'/'],['home-mobile',390,'/'],['home-estreita',320,'/'],['home-tablet',768,'/'],['produto-mobile',390,'/pagina.html?tipo=PRODUTO&slug=produto-teste'],['servico-desktop',1440,'/pagina.html?tipo=SERVICO&slug=servico-teste'],['catalogo-mobile',390,'/pagina.html?tipo=PRODUTO'],['ativacao-mobile',390,'/ativar-acesso.html#'+'a'.repeat(64)]]){
  const profile=join(tmpdir(),'ferramad-browser-'+Date.now()+'-'+name);await mkdir(profile,{recursive:true});
  const child=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--no-proxy-server','--user-data-dir='+profile,'--window-size='+width+',1000','--virtual-time-budget=12000','--dump-dom',`http://127.0.0.1:${server.address().port}${path}`],{windowsHide:true});
  let output='',errors='';child.stdout.on('data',c=>output+=c);child.stderr.on('data',c=>errors+=c);const timeout=setTimeout(()=>child.kill(),30000);await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',resolve)});clearTimeout(timeout);
  const raw=output.match(/<pre id="browser-check">([^<]*)<\/pre>/)?.[1];assert.ok(raw,name+': relatório não encontrado '+errors.slice(-1500)+' DOM: '+output.slice(-1000));const checks=JSON.parse(raw.replaceAll('&amp;','&').replaceAll('&quot;','"'));assert.deepEqual(checks.erros,[],name);for(const [key,value]of Object.entries(checks))if(key!=='erros')assert.equal(value,true,name+': '+key);console.log(name+': '+JSON.stringify(checks));
 }
 assert.ok(results.length>=2,'Cliques da lista devem registrar métricas na API isolada');
}finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
