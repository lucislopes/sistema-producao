// Verifica SSI, metadados sem JavaScript e proxies em contêiner temporário.
// Não baixa imagens, não publica o site e não usa a API/banco da empresa.
import http from 'node:http';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const siteImage=process.env.SITE_IMAGE;
const image=siteImage||process.env.NGINX_IMAGE||'nginx:alpine',name='ferramad-check-'+Date.now();
const root=fileURLToPath(new URL('./',import.meta.url)),dir=await mkdtemp(join(tmpdir(),'ferramad-nginx-'));
let fallback=false;const consultas=[];
const api=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://teste');consultas.push(url);
 if(url.pathname==='/public/metadados'){res.writeHead(fallback?503:200,{'Content-Type':'text/html'});res.end(fallback?'':'<title>Ficha de teste</title><meta property="og:title" content="Ficha de teste">');return}
 res.writeHead(200,{'Content-Type':'text/plain'});res.end(url.pathname);
});
await new Promise(r=>api.listen(0,r));
const docker=args=>{const r=spawnSync('docker',args,{encoding:'utf8',windowsHide:true});if(r.error||r.status!==0)throw Error(r.stderr||r.error?.message);return r.stdout.trim()};
try{
 const conf=(await readFile(new URL('nginx.conf',import.meta.url),'utf8')).replaceAll('backend:3333','host.docker.internal:'+api.address().port).replaceAll('frontend:80','host.docker.internal:'+api.address().port);
 const path=join(dir,'default.conf');await writeFile(path,conf);
 docker(['run','-d','--rm','--pull=never','--name',name,'-p','127.0.0.1::80','--mount',`type=bind,source=${path},target=/etc/nginx/conf.d/default.conf,readonly`,...(siteImage?[]:['--mount',`type=bind,source=${root},target=/usr/share/nginx/html,readonly`]),image]);
 const port=docker(['port',name,'80/tcp']).split(':').pop(),base='http://127.0.0.1:'+port;
 let r;for(let attempt=0;attempt<30;attempt++){try{r=await fetch(base+'/pagina.html?tipo=PRODUTO&slug=teste');break}catch{await new Promise(resolve=>setTimeout(resolve,100))}}
 assert.ok(r);assert.equal(r.status,200);const html=await r.text();assert.match(html,/<title>Ficha de teste<\/title>/);assert.equal((html.match(/<title>/g)||[]).length,1);
 for(const caminho of ['/','/index.html','/styles.css','/app.js','/projeto.js','/acessibilidade.js'])assert.equal((await fetch(base+caminho)).status,200,caminho);
 const compressed=await fetch(base+'/styles.css',{headers:{'Accept-Encoding':'gzip'}});assert.equal(compressed.headers.get('content-encoding'),'gzip');assert.match(await compressed.text(),/:root/);
 const chamada=consultas.find(u=>u.pathname==='/public/metadados');assert.equal(chamada.searchParams.get('tipo'),'PRODUTO');assert.equal(chamada.searchParams.get('slug'),'teste');
 assert.equal(await (await fetch(base+'/robots.txt')).text(),'/public/robots.txt');assert.equal(await (await fetch(base+'/sitemap.xml')).text(),'/public/sitemap.xml');
 fallback=true;const offline=await (await fetch(base+'/index.html')).text();assert.match(offline,/<title>Ferramad/);assert.equal((offline.match(/<title>/g)||[]).length,1);
 console.log('Nginx: SSI preserva parâmetros, entrega um título no HTML, usa fallback, encaminha robots/sitemap, entrega acessibilidade.js e comprime CSS com gzip.');
}finally{try{docker(['stop',name])}catch{}api.closeAllConnections();await new Promise(r=>api.close(r));const target=resolve(dir);if(dirname(target)!==resolve(tmpdir())||!basename(target).startsWith('ferramad-nginx-'))throw Error('Diretório temporário inválido.');await rm(target,{recursive:true,force:true});}
