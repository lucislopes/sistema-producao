export const migracaoPermitida='20261228010000_interesse_whatsapp';

export function conexaoAdministrativaVps(original,senha){
  const url=new URL(original);
  if(url.username!=='ferramad_app'||url.hostname!=='postgres'||url.pathname!=='/sistema_producao'||!['postgresql:','postgres:'].includes(url.protocol)||typeof senha!=='string'||!senha||/[\r\n]/.test(senha))throw new Error('Conexão administrativa inválida.');
  url.username='postgres';url.password=encodeURIComponent(senha);
  return url.href;
}

// Apenas confere o histórico; não resolve nem altera migrações automaticamente.
export function conferirMigracoesVps(arquivos,historico){
  if(!Array.isArray(historico)||!historico.length)throw new Error('Histórico existente obrigatório.');
  const aplicadas=new Set();
  for(const linha of historico){
    if(linha.rolled_back_at)continue;
    if(!linha.finished_at)throw new Error('Há migração incompleta; revisão manual necessária.');
    if(!arquivos.has(linha.migration_name)||arquivos.get(linha.migration_name)!==linha.checksum)throw new Error('Arquivo antigo ausente ou checksum diferente.');
    if(aplicadas.has(linha.migration_name))throw new Error('Histórico duplicado; revisão manual necessária.');
    aplicadas.add(linha.migration_name);
  }
  if(!aplicadas.size)throw new Error('Banco existente obrigatório.');
  const pendentes=[...arquivos.keys()].filter(nome=>!aplicadas.has(nome)).sort();
  if(pendentes.some(nome=>nome!==migracaoPermitida))throw new Error('Há migração pendente fora da proposta aprovada.');
  if(!arquivos.has(migracaoPermitida))throw new Error('Migração nova não encontrada na imagem.');
  return {aplicadas:aplicadas.size,pendentes};
}
