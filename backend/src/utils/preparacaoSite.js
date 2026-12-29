export function planejarConfiguracaoSite(atual,siteUrl,politicaPrivacidade,{somenteUrl=false}={}){
  if(!atual||atual.id!=='principal')throw new Error('Configuração existente não encontrada; inicialização automática bloqueada.');
  const url=new URL(siteUrl);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw new Error('Informe o domínio HTTPS oficial, sem credenciais, caminho ou parâmetros.');
  if(typeof politicaPrivacidade!=='string'||!politicaPrivacidade.trim()||politicaPrivacidade.length>5000)throw new Error('Texto de privacidade inválido.');
  if(!atual.conteudo||typeof atual.conteudo!=='object'||Array.isArray(atual.conteudo))throw new Error('Conteúdo existente inválido; revisão manual necessária.');
  const data={},alteracoes=[];
  if(atual.siteUrl!==url.href){data.siteUrl=url.href;alteracoes.push({campo:'siteUrl',antes:atual.siteUrl||'',depois:url.href});}
  const preservarPolitica=typeof atual.conteudo.politicaPrivacidade==='string'&&!!atual.conteudo.politicaPrivacidade.trim();
  if(!preservarPolitica&&!somenteUrl){data.conteudo={...atual.conteudo,politicaPrivacidade:politicaPrivacidade.trim()};alteracoes.push({campo:'conteudo.politicaPrivacidade',antes:'vazio',depois:`Texto proposto (${politicaPrivacidade.trim().length} caracteres)`});}
  return {data,alteracoes,politicaExistentePreservada:preservarPolitica};
}
