// Auditoria local com cadastros públicos: somente GET, sem sessões nem envios.
// Requer Node 20 com --experimental-websocket (ou WebSocket nativo) e Chrome.
import http from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {spawn,execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {extname,join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {metadadosSite} from '../backend/src/utils/seoSite.js';

const root=new URL('./',import.meta.url),repo=new URL('../',root);
const baselineRef=process.env.BASELINE_REF||'122126a50603fcea8c0fa4bc861640cf1d487e43';
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5180';
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Somente prévia local');
const output=new URL('../backups/seo-local-'+new Date().toISOString().replace(/[:.]/g,'-')+'/',root);
await mkdir(output,{recursive:true});
const data={};
for(const name of ['configuracao','paginas','produtos','categorias','banners','publicacoes']){
 const r=await fetch(base+'/api/public/'+name,{signal:AbortSignal.timeout(15000)});
 assert.ok(r.ok,'API local '+name);data[name]=await r.json();
}
const config=data.configuracao;
const servico=data.paginas.find(p=>p.tipo==='SERVICO'&&p.ativo!==false);
assert.ok(servico,'Serviço cadastrado necessário');
const oldSource=execFileSync('git',['show',baselineRef+':backend/src/utils/seoSite.js'],{cwd:repo,encoding:'utf8'});
const oldSEO=await import('data:text/javascript;base64,'+Buffer.from(oldSource).toString('base64'));
const allowed=new Set(['index.html','pagina.html','styles.css','modernizacao.css','app.js','pagina.js','config.js','seo.js','comercial.js','cliente.js','interesses.js','marketing.js','ofertas.js','imagensCatalogo.js','whatsapp.js','redes.js','projeto.js','acessibilidade.js']);
let baseline=false;
const server=http.createServer(async(req,res)=>{
 try{
  if(req.method!=='GET'){res.writeHead(405);res.end();return}
  const u=new URL(req.url,'http://localhost');
  if(u.pathname.startsWith('/api/public/')){
   const value=data[u.pathname.split('/').at(-1)];if(value===undefined)throw Error();
   res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));return;
  }
  if(/^\/api\/uploads\/site\/(?:configuracao|produtos|categorias|banners)\/[a-f0-9-]{36}\.(?:png|jpg|webp)$/.test(u.pathname)){
   const r=await fetch(base+u.pathname,{signal:AbortSignal.timeout(15000)});
   res.writeHead(r.status,{'Content-Type':r.headers.get('content-type')||'application/octet-stream'});res.end(Buffer.from(await r.arrayBuffer()));return;
  }
  const name=u.pathname==='/'?'index.html':u.pathname.slice(1);
  if(!allowed.has(name)&&!/^assets\/[\w.-]+$/.test(name))throw Error();
  let content;
  if(baseline&&allowed.has(name))content=execFileSync('git',['show',baselineRef+':site/'+name],{cwd:repo});
  else content=await readFile(new URL(name,root));
  const ext=extname(name),mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'}[ext]||'application/octet-stream';
  if(ext==='.html'){
   const tipo=u.searchParams.get('tipo'),slug=u.searchParams.get('slug');
   const item=slug?(tipo==='PRODUTO'?data.produtos:data.paginas).find(p=>(p.slug||p.id)===slug):null;
   const seo=(baseline?oldSEO.metadadosSite:metadadosSite)(config,item,{tipo,slug});
   content=Buffer.from(content.toString().replace(/<!--# block name="seo-fallback" -->[\s\S]*?<!--# endblock -->\s*<!--# include virtual="[^"]+" stub="seo-fallback" -->/,seo));
  }
  const headers={'Content-Type':mime};
  if(!baseline&&content.length>=1024&&/text\/|javascript|svg/.test(mime)&&req.headers['accept-encoding']?.includes('gzip')){content=gzipSync(content);headers['Content-Encoding']='gzip';headers.Vary='Accept-Encoding'}
  res.writeHead(200,headers);res.end(content);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));

const profile=join(tmpdir(),'ferramad-seo-'+Date.now());await mkdir(profile,{recursive:true});
const chrome=spawn(process.env.CHROME_BIN||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',[
 '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--no-proxy-server','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'
],{windowsHide:true,stdio:'ignore'});
let cdp;
try{
 let port;
 for(let n=0;n<100&&!port;n++){
  try{port=Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0])}catch{await new Promise(r=>setTimeout(r,100))}
 }
 assert.ok(port,'Chrome não iniciou');
 const tabs=await fetch('http://127.0.0.1:'+port+'/json/list').then(r=>r.json());
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 let id=0;const pending=new Map();
 ws.onmessage=e=>{const r=JSON.parse(e.data);if(r.id&&pending.has(r.id)){const p=pending.get(r.id);pending.delete(r.id);clearTimeout(p.timer);r.error?p.reject(Error(r.error.message)):p.resolve(r.result)}};
 cdp=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;const timer=setTimeout(()=>{pending.delete(key);reject(Error('CDP timeout '+method))},30000);pending.set(key,{resolve,reject,timer});ws.send(JSON.stringify({id:key,method,params}))});
 const evaluate=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
 await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setCacheDisabled',{cacheDisabled:true});
 await cdp('Page.bringToFront');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
 await cdp('Network.setBlockedURLs',{urls:['https://*']});
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__audit={lcp:0,cls:0};new PerformanceObserver(l=>{for(const e of l.getEntries())__audit.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__audit.cls+=e.value}).observe({type:'layout-shift',buffered:true});`});
 const results=[];
 const paths=[['home','/'],['servico','/pagina.html?tipo=SERVICO&slug='+encodeURIComponent(servico.slug||servico.id)]];
 for(const version of (process.env.AUDIT_AFTER_ONLY?['depois']:['antes','depois']))for(const [name,path]of paths){
  baseline=version==='antes';
  await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cdp('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200*1024,uploadThroughput:100*1024});
  await cdp('Emulation.setCPUThrottlingRate',{rate:4});
  const target='http://127.0.0.1:'+server.address().port+path;
  await cdp('Page.navigate',{url:target});
  for(let n=0;n<200;n++){
   if(await evaluate(`location.href===${JSON.stringify(target)}&&document.readyState==='complete'&&!document.body.classList.contains('identity-loading')&&!document.querySelector('#page-body[aria-busy="true"]')&&document.querySelector('#page-body')?.textContent!=='Carregando conteúdo…'`))break;
   await new Promise(r=>setTimeout(r,150));
  }
  // Recursos inseridos depois do load precisam terminar antes da amostragem.
  for(let n=0;n<300;n++){
   if(await evaluate(`[...document.images].filter(i=>i.getAttribute('src')&&i.loading!=='lazy'&&i.getClientRects().length).every(i=>i.complete)`))break;
   await new Promise(r=>setTimeout(r,150));
  }
  await new Promise(r=>setTimeout(r,1500));
  const metrics=await evaluate(`(()=>{const entries=performance.getEntriesByType('resource');return {title:document.title,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(l=>l.href),schemas:document.querySelectorAll('script[type="application/ld+json"]').length,overflow:document.documentElement.scrollWidth>innerWidth,bytes:entries.reduce((n,e)=>n+e.encodedBodySize,0),images:entries.filter(e=>e.initiatorType==='img').map(e=>({url:new URL(e.name).pathname,bytes:e.encodedBodySize})),lcpMs:Math.round(__audit.lcp),cls:Number(__audit.cls.toFixed(4)),fontMin:Math.min(...[...document.querySelectorAll('input,select,textarea')].map(e=>parseFloat(getComputedStyle(e).fontSize))),serviceLocation:document.querySelector('.service-location')?.textContent||null}})()`);
  if(version==='depois'){
   assert.equal(metrics.overflow,false,name+' overflow');assert.equal(metrics.canonical.length,1,name+' canonical');assert.equal(metrics.schemas,1,name+' schema');
   if(name==='servico'){assert.ok(metrics.serviceLocation.includes(config.conteudo.enderecoContato));assert.ok(metrics.title.includes('Brasília')||!config.conteudo.enderecoContato.includes('Brasília'))}
   if(name==='home')assert.ok(metrics.fontMin>=16,'Campos móveis com fonte mínima de 16px');
   const toggle=name==='home'?'#menu-toggle':'#page-menu-toggle';
   await evaluate(`document.querySelector('${toggle}').focus()`);
   await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
   assert.equal(await evaluate(`document.querySelector('${toggle}').getAttribute('aria-expanded')`),'true');
   await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
   assert.equal(await evaluate(`document.querySelector('${toggle}').getAttribute('aria-expanded')==='false'&&document.activeElement===document.querySelector('${toggle}')`),true,'Escape restaura foco');
   await evaluate(`document.querySelector('a.skip').focus()`);
   await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
   assert.equal(await evaluate(`document.activeElement.tagName`),'MAIN','Pular para conteúdo');
   await evaluate(`document.activeElement.blur();window.scrollTo(0,0)`);
   const image=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(new URL(version+'-'+name+'-390.png',output),Buffer.from(image.data,'base64'));
   metrics.keyboard='Enter/Escape/atalho aprovados';
  }
  results.push({version,page:name,...metrics});await writeFile(new URL('amostras.json',output),JSON.stringify(results,null,2));console.log(JSON.stringify({version,page:name,bytes:metrics.bytes,lcpMs:metrics.lcpMs,cls:metrics.cls,canonical:metrics.canonical.length,keyboard:metrics.keyboard}));
 }
 await writeFile(new URL('resultado.json',output),JSON.stringify({baselineRef,conditions:'Chromium, 390x844, CPU 4x, 150ms, 200 KiB/s, cache desabilitado, terceiros bloqueados; uma amostra por página/versão, não mede rede móvel real',results},null,2));
 console.log('Relatório e capturas: '+output.pathname);
 ws.close();
}finally{
 chrome.kill();server.closeAllConnections();await new Promise(r=>server.close(r));
}
