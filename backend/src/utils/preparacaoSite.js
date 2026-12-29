import {validarConteudo} from './siteConteudo.js';

export function planejarConfiguracaoSite(atual,siteUrl,politicaPrivacidade,{somenteUrl=false,alinharOrdemPublicada}={}){
  if(!atual||atual.id!=='principal')throw new Error('Configuração existente não encontrada; inicialização automática bloqueada.');
  const url=new URL(siteUrl);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw new Error('Informe o domínio HTTPS oficial, sem credenciais, caminho ou parâmetros.');
  if(typeof politicaPrivacidade!=='string'||!politicaPrivacidade.trim()||politicaPrivacidade.length>5000)throw new Error('Texto de privacidade inválido.');
  if(!atual.conteudo||typeof atual.conteudo!=='object'||Array.isArray(atual.conteudo))throw new Error('Conteúdo existente inválido; revisão manual necessária.');
  const data={},alteracoes=[];
  if(atual.siteUrl!==url.href){data.siteUrl=url.href;alteracoes.push({campo:'siteUrl',antes:atual.siteUrl||'',depois:url.href});}
  const preservarPolitica=typeof atual.conteudo.politicaPrivacidade==='string'&&!!atual.conteudo.politicaPrivacidade.trim();
  if(!preservarPolitica&&!somenteUrl){data.conteudo={...atual.conteudo,politicaPrivacidade:politicaPrivacidade.trim()};alteracoes.push({campo:'conteudo.politicaPrivacidade',antes:'vazio',depois:`Texto proposto (${politicaPrivacidade.trim().length} caracteres)`});}
  if(alinharOrdemPublicada!==undefined){
    const {antes,depois}=alinharOrdemPublicada||{};
    for(const ordem of [antes,depois]){
      if(!Array.isArray(ordem))throw new Error('Proposta da ordem publicada inválida.');
      validarConteudo({conteudo:{ordemSecoes:ordem}});
    }
    const ordemAtual=JSON.stringify(atual.conteudo.ordemSecoes);
    if(ordemAtual!==JSON.stringify(depois)){
      if(ordemAtual!==JSON.stringify(antes))throw new Error('A ordem cadastrada mudou desde a conferência; revisão manual necessária.');
      data.conteudo={...(data.conteudo||atual.conteudo),ordemSecoes:[...depois]};
      alteracoes.push({campo:'conteudo.ordemSecoes',antes:[...antes],depois:[...depois]});
    }
  }
  return {data,alteracoes,politicaExistentePreservada:preservarPolitica};
}
