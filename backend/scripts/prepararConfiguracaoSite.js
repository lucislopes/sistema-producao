// Sem --aplicar, apenas apresenta as mudanças. Não inicializa nem importa tabelas.
import 'dotenv/config';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {prisma} from '../src/lib/prisma.js';
import {planejarConfiguracaoSite} from '../src/utils/preparacaoSite.js';
const arquivo=path.resolve(process.argv.find((arg,index)=>index>1&&!arg.startsWith('--'))||fileURLToPath(new URL('../../deploy/ferramad-proposta.json',import.meta.url)));
const aplicar=process.argv.includes('--aplicar');
const somenteUrl=process.argv.includes('--somente-url');
try{
  const proposta=JSON.parse(await readFile(arquivo,'utf8'));
  if(proposta.versao!==1||proposta.configuracaoProposta?.siteUrl!==proposta.dominioOficial)throw new Error('Proposta inválida.');
  const relativo=proposta.configuracaoProposta.politicaPrivacidadeArquivo;
  if(typeof relativo!=='string'||path.basename(relativo)!==relativo)throw new Error('Arquivo de privacidade deve estar na mesma pasta da proposta.');
  const politica=await readFile(path.join(path.dirname(arquivo),relativo),'utf8');
  const alinharOrdem=process.argv.includes('--alinhar-ordem-publicada');
  if(alinharOrdem&&!proposta.configuracaoProposta.ordemSecoesPublicada)throw new Error('Proposta da ordem publicada não encontrada.');
  const executar=async tx=>{
    if(aplicar)await tx.$queryRaw`SELECT id FROM "ConfiguracaoSite" WHERE id='principal' FOR UPDATE`;
    const atual=await tx.configuracaoSite.findUnique({where:{id:'principal'}});
    const plano=planejarConfiguracaoSite(atual,proposta.dominioOficial,politica,{somenteUrl,...(alinharOrdem?{alinharOrdemPublicada:proposta.configuracaoProposta.ordemSecoesPublicada}:{})});
    console.log(JSON.stringify({modo:aplicar?'APLICAÇÃO EXPLÍCITA':'CONFERÊNCIA SEM GRAVAÇÃO',alteracoes:plano.alteracoes,politicaExistentePreservada:plano.politicaExistentePreservada,privacidadeSemAlteracao:somenteUrl||plano.politicaExistentePreservada,sistemaUrlPreservado:atual.sistemaUrl||'',listaInteressePreservada:atual.conteudo.listaInteresseAtiva??null,indicadoresPreservados:atual.conteudo.medirInteresse??null,outrosCadastros:'sem alteração'},null,2));
    if(aplicar&&Object.keys(plano.data).length)await tx.configuracaoSite.update({where:{id:'principal'},data:plano.data});
  };
  if(aplicar)await prisma.$transaction(executar);else await executar(prisma);
}catch(e){console.error(e.message);process.exitCode=1;}finally{await prisma.$disconnect();}
