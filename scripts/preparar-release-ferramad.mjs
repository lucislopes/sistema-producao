// Pacote local de código a partir dos arquivos rastreados/adicionados ao Git.
// Não conecta à VPS, não lê .env e não inclui banco, uploads ou cliques locais.
import {spawnSync} from 'node:child_process';
import {mkdir,readFile,writeFile,lstat,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url));
const git=args=>{const r=spawnSync('git',args,{cwd:raiz,encoding:'utf8',windowsHide:true,maxBuffer:64*1024*1024});if(r.status!==0)throw new Error(r.error?.message||r.stderr||'Falha no Git.');return r.stdout;};
const arquivos=git(['ls-files','--cached','-z']).split('\0').filter(Boolean).filter(p=>!p.startsWith('apresentacao/'));
const proibido=p=>/(?:^|\/)(?:node_modules|uploads|backups|\.git|dist|tmp)(?:\/|$)/.test(p)||/(?:^|\/)\.env(?:\.|$)/.test(p)&&!p.endsWith('.env.example')||/\.(?:log|zip|dump)$/.test(p)||p.includes(' - Copia.');
for(const arquivo of arquivos)if(proibido(arquivo))throw new Error('Arquivo impróprio no índice: '+arquivo);
const pasta=path.join(raiz,'backups','release-ferramad-'+new Date().toISOString().replace(/[:.]/g,'-'));
await mkdir(path.dirname(pasta),{recursive:true});await mkdir(pasta);const codigo=path.join(pasta,'codigo');await mkdir(codigo);
const manifesto=[];
for(const arquivo of arquivos.sort()){
  const origem=path.resolve(raiz,arquivo),destino=path.resolve(codigo,arquivo);
  if(path.relative(raiz,origem).startsWith('..')||path.relative(codigo,destino).startsWith('..')||!(await lstat(origem)).isFile())throw new Error('Caminho inválido: '+arquivo);
  const bytes=await readFile(origem);await mkdir(path.dirname(destino),{recursive:true});await copyFile(origem,destino);
  manifesto.push({arquivo,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});
}
const meta={repositorio:git(['remote','get-url','origin']).trim(),branch:git(['branch','--show-current']).trim(),commit:git(['rev-parse','HEAD']).trim(),baseMain:git(['rev-parse','origin/main']).trim(),indiceComAlteracoes:!!git(['diff','--cached','--name-only']).trim(),destinoOficial:'https://ferramad.com.br/',arquivos:manifesto};
await writeFile(path.join(pasta,'manifesto.json'),JSON.stringify(meta,null,2));
await writeFile(path.join(pasta,'alteracoes.patch'),git(['diff','--binary','origin/main','--','.',':(exclude)apresentacao']));
const pacote=path.join(pasta,'ferramad-codigo.tar.gz');
const tar=spawnSync('tar',['-czf',pacote,'-C',codigo,'.'],{encoding:'utf8',windowsHide:true});if(tar.status!==0)throw new Error(tar.stderr||'Falha ao empacotar.');
const bytes=await readFile(pacote);await writeFile(path.join(pasta,'ferramad-codigo.tar.gz.sha256'),createHash('sha256').update(bytes).digest('hex')+'  ferramad-codigo.tar.gz\n');
console.log(JSON.stringify({pasta,pacote,arquivos:manifesto.length,commit:meta.commit,indiceComAlteracoes:meta.indiceComAlteracoes,bancoIncluido:false,configuracoesPrivadasIncluidas:false,publicado:false},null,2));
