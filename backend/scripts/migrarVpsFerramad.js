// Executar em contêiner temporário com o segredo administrativo montado como ro.
// Sem --aplicar: somente leitura. Não recebe senhas por argumentos.
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {PrismaClient} from '@prisma/client';
import {conferirMigracoesVps,conexaoAdministrativaVps} from '../src/utils/migracoesVps.js';

let admin,app;
try{
  const argumentos=process.argv.slice(2);
  if(argumentos.some(a=>!['--conferir','--aplicar'].includes(a))||argumentos.includes('--conferir')&&argumentos.includes('--aplicar'))throw new Error();
  const aplicar=argumentos.includes('--aplicar');
  const original=process.env.DATABASE_URL;
  const senha=await readFile('/run/secrets/ferramad_postgres_admin','utf8');
  const administrativa=conexaoAdministrativaVps(original,senha);
  admin=new PrismaClient({datasources:{db:{url:administrativa}},log:[]});
  app=new PrismaClient({datasources:{db:{url:original}},log:[]});
  const [papel]=await app.$queryRaw`SELECT current_user AS nome,rolsuper,rolcreatedb,rolcreaterole,rolreplication,rolbypassrls FROM pg_roles WHERE rolname=current_user`;
  if(papel?.nome!=='ferramad_app'||['rolsuper','rolcreatedb','rolcreaterole','rolreplication','rolbypassrls'].some(k=>papel[k]))throw new Error();
  const pasta=fileURLToPath(new URL('../prisma/migrations/',import.meta.url));
  const arquivos=new Map();
  for(const item of await readdir(pasta,{withFileTypes:true})){
    if(item.isDirectory())arquivos.set(item.name,createHash('sha256').update(await readFile(path.join(pasta,item.name,'migration.sql'))).digest('hex'));
  }
  const historico=await admin.$queryRaw`SELECT migration_name,checksum,finished_at,rolled_back_at FROM "_prisma_migrations" ORDER BY started_at`;
  const plano=conferirMigracoesVps(arquivos,historico);
  console.log(JSON.stringify({modo:aplicar?'APLICAÇÃO EXPLÍCITA':'CONFERÊNCIA SEM GRAVAÇÃO',checksumsConferidos:plano.aplicadas,pendentes:plano.pendentes,conexaoNormal:'ferramad_app sem privilégios administrativos'},null,2));
  if(aplicar){
    await admin.$disconnect();
    const cli=fileURLToPath(new URL('../node_modules/prisma/build/index.js',import.meta.url));
    const resultado=spawnSync(process.execPath,[cli,'migrate','deploy','--schema','prisma/schema.prisma'],{
      cwd:fileURLToPath(new URL('../',import.meta.url)),
      env:{...process.env,DATABASE_URL:administrativa},encoding:'utf8',timeout:180000,maxBuffer:1024*1024
    });
    if(resultado.status!==0)throw new Error();
    const depois=await admin.$queryRaw`SELECT migration_name,checksum,finished_at,rolled_back_at FROM "_prisma_migrations" ORDER BY started_at`;
    if(conferirMigracoesVps(arquivos,depois).pendentes.length)throw new Error();
    await admin.$executeRawUnsafe('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."InteresseWhatsappSite" TO ferramad_app');
    const [acesso]=await app.$queryRaw`SELECT bool_and(has_table_privilege(current_user,'public."InteresseWhatsappSite"',p)) AS permitido FROM unnest(ARRAY['SELECT','INSERT','UPDATE','DELETE']) AS p`;
    if(!acesso?.permitido)throw new Error();
    console.log('OK: migrações concluídas e acesso da aplicação à tabela de indicadores conferido.');
  }
}catch{
  console.error('PARE: migração ou conferência não concluída. Detalhes omitidos para proteger credenciais. Nenhum reset, resolve ou importação foi executado.');
  process.exitCode=1;
}finally{
  for(const cliente of [admin,app])if(cliente)try{await cliente.$disconnect()}catch{process.exitCode=1}
}
