import {conteudoEfetivo} from './siteTextos.js';
const origens=['catalogo','equipamentos','servicos','banner','banners','pagina','detalhe','lista','cortecloud','area-cliente','consultar-pedido','navegacao','contato','orcamento','solucoes','softwares','sobre','promocoes','publicos','beneficios','marcas','como-funciona','preparar-projeto'];
export function validarInteresse(body={}) {
  if(!body||!['PRODUTO','SERVICO','PROMOCAO','BANNER','PAGINA','LISTA'].includes(body.tipo)||!origens.includes(body.origem)||typeof body.itemId!=='string'||body.itemId.length>100||!/^[\w-]*$/.test(body.itemId))throw Object.assign(new Error('Indicador inválido.'),{status:400});
  return {tipo:body.tipo,origem:body.origem,itemId:body.itemId};
}
export async function nomeInteresse(prisma,{tipo,itemId}) {
  if(!itemId)return '';
  if(tipo==='SERVICO'&&/^servico[1-5]$/.test(itemId)){const config=await prisma.configuracaoSite.findUnique({where:{id:'principal'},select:{conteudo:true}});return conteudoEfetivo(config?.conteudo)[itemId+'Titulo']||null;}
  const model={PRODUTO:'produtoSite',SERVICO:'paginaSite',PAGINA:'paginaSite',PROMOCAO:'publicacaoSite',BANNER:'bannerSite'}[tipo];
  if(!model)return null;
  const now=new Date();
  const where=tipo==='PROMOCAO'?{id:itemId,status:'PUBLICADO',AND:[{OR:[{inicio:null},{inicio:{lte:now}}]},{OR:[{fim:null},{fim:{gt:now}}]}]}:{id:itemId,ativo:true,...(tipo==='SERVICO'?{tipo:'SERVICO'}:{}),...(tipo==='PRODUTO'?{OR:[{categoriaId:null},{categoria:{ativo:true}}]}:{})};
  const item=await prisma[model].findFirst({where});return item?(item.nome||item.titulo):null;
}
