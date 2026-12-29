export const areasEmpresa = [
  {path:'',label:'Visão geral',grupo:'Acompanhar'},
  {path:'conteudo',label:'Página inicial e textos',grupo:'Conteúdo',permissao:'CONTEUDO'},
  {path:'produtos',label:'Produtos e equipamentos',grupo:'Conteúdo',permissao:'CONTEUDO'},
  {path:'categorias',label:'Categorias',grupo:'Conteúdo',permissao:'CONTEUDO'},
  {path:'paginas',label:'Páginas e serviços',grupo:'Conteúdo',permissao:'CONTEUDO'},
  {path:'banners',label:'Banners',grupo:'Conteúdo',permissao:'CONTEUDO'},
  {path:'publicacoes',label:'Promoções e anúncios',grupo:'Conteúdo',permissao:'PROMOCOES'},
  {path:'configuracao',label:'Identidade e contatos',grupo:'Configurações',permissao:'CONFIGURACAO_SITE'},
  {path:'comercial',label:'Histórico e clientes',grupo:'Administração',permissao:'ADMIN'},
  {path:'permissoes',label:'Usuários e permissões',grupo:'Administração',permissao:'ADMIN'}
];

export function podeAcessarArea(usuario,permissao){
  if(!permissao)return true;
  return usuario?.funcao==='ADMIN'||permissao!=='ADMIN'&&usuario?.permissoesSite?.includes(permissao)===true;
}

export const atalhosEmpresa = [
  {path:'conteudo?organizar=1',label:'Organizar a página inicial',descricao:'Ordem, visibilidade, textos e fotos.',permissao:'CONTEUDO'},
  {path:'produtos',label:'Gerenciar o catálogo',descricao:'Produtos, máquinas, fotos e informações técnicas.',permissao:'CONTEUDO'},
  {path:'paginas?tipo=SERVICO',label:'Editar serviços',descricao:'Fotos, aplicações e orientações cadastradas.',permissao:'CONTEUDO'},
  {path:'publicacoes',label:'Preparar uma promoção',descricao:'Ofertas, datas e artes para divulgação.',permissao:'PROMOCOES'},
  {path:'configuracao',label:'Atualizar contatos e identidade',descricao:'WhatsApp oficial, telefone, marca e redes.',permissao:'CONFIGURACAO_SITE'},
  {path:'conteudo?secao=privacidade',label:'WhatsApp e privacidade',descricao:'Lista de interesse, medição e texto de privacidade.',permissao:'CONTEUDO'}
];

export function filtrarCatalogoSite(lista,{busca='',status='',vitrine=''}={}){
  const normalizar=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const termos=normalizar(busca).trim().split(/\s+/).filter(Boolean);
  return lista.filter(item=>(!status||(status==='ativo'?item.ativo:!item.ativo))&&
    (!vitrine||item.tipoVenda===vitrine)&&
    termos.every(termo=>normalizar([item.nome,item.titulo,item.slug,item.marca,item.especificacao,item.descricaoCurta].filter(Boolean).join(' ')).includes(termo)));
}

export function sugerirSlugSite(nome){
  return String(nome||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,150).replace(/-$/,'');
}
