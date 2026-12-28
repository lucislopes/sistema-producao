import {botaoWhatsApp} from './comercial.js';
const chave='ferramad-interesses-v1';
export function lerInteresses(storage) {
  try {const lista=JSON.parse(storage.getItem(chave)||'[]');return Array.isArray(lista)?lista.filter(i=>i&&typeof i.id==='string'&&typeof i.nome==='string'&&['PRODUTO','SERVICO','PROMOCAO'].includes(i.tipo)).slice(0,20).map(i=>({id:i.id.slice(0,100),nome:i.nome.slice(0,150),tipo:i.tipo})):[];}catch{return [];}
}
export function iniciarInteresses(config) {
  if(config.conteudo?.listaInteresseAtiva!==true)return;
  const section=document.createElement('details');section.className='interest-list section';section.id='interesses';
  const summary=document.createElement('summary');section.append(summary);
  const note=document.createElement('p');note.textContent='Lista opcional salva neste navegador. Não reserva itens nem registra orçamento ou pedido. Confirme valores e disponibilidade com a equipe.';section.append(note);
  const list=document.createElement('ul'),actions=document.createElement('div'),status=document.createElement('p');status.setAttribute('role','status');section.append(list,actions,status);document.querySelector('main').append(section);
  let storage;try{storage=localStorage}catch{status.textContent='O armazenamento local está indisponível.'}
  let itens=lerInteresses(storage);
  function render(){
    summary.textContent=`Minha lista de interesse (${itens.length}/20)`;list.replaceChildren();actions.replaceChildren();
    for(const item of itens){const li=document.createElement('li'),name=document.createElement('span'),remove=document.createElement('button');name.textContent=item.nome;remove.type='button';remove.textContent='Remover';remove.setAttribute('aria-label','Remover '+item.nome);remove.onclick=()=>{itens=itens.filter(i=>i.id!==item.id||i.tipo!==item.tipo);save()};li.append(name,remove);list.append(li)}
    if(itens.length)actions.append(botaoWhatsApp(config,{tipo:'LISTA',origem:'lista',nome:itens.map(i=>i.nome).join('\n• ')},'Consultar lista no WhatsApp ↗'));
  }
  function save(){try{storage.setItem(chave,JSON.stringify(itens))}catch{status.textContent='Não foi possível salvar. A lista ficará disponível apenas nesta página.'}render()}
  document.addEventListener('adicionar-interesse',e=>{const item=e.detail;if(itens.some(i=>i.id===item.id&&i.tipo===item.tipo)){status.textContent='Este item já está na lista.'}else if(itens.length===20){status.textContent='Limite de 20 itens. Encaminhe ou remova itens para continuar.'}else{itens.push({id:String(item.id),nome:String(item.nome).slice(0,150),tipo:item.tipo});save();status.textContent=item.nome+' incluído na lista.'}section.open=true;section.scrollIntoView({block:'nearest'})});
  render();
}
export function botaoInteresse(item,config) {
  if(config.conteudo?.listaInteresseAtiva!==true||!['PRODUTO','SERVICO','PROMOCAO'].includes(item.tipo))return document.createTextNode('');
  const b=document.createElement('button');b.type='button';b.className='interest-add';b.textContent='Salvar na lista de interesse +';b.onclick=()=>document.dispatchEvent(new CustomEvent('adicionar-interesse',{detail:item}));return b;
}
