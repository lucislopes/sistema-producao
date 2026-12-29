import {botaoWhatsApp} from './comercial.js';

// Textos e condições vêm exclusivamente dos campos existentes no painel.
export function dadosOrientacoes(config={}) {
  const c=config.conteudo||{};
  const passos=[1,2,3].map(n=>({titulo:c[`preparacao${n}Titulo`]?.trim()||'',texto:c[`preparacao${n}Texto`]?.trim()||''})).filter(p=>p.titulo||p.texto);
  return {titulo:c.tituloPreparacao?.trim()||'',passos,retirada:c.orientacoesRetirada?.trim()||''};
}

export function montarOrientacoesProjeto(config,contexto={tipo:'PAGINA',origem:'preparar-projeto'},nivel=2) {
  const dados=dadosOrientacoes(config);
  if(!dados.passos.length&&!dados.retirada)return null;
  const box=document.createElement('div');box.className='project-guide';
  if(dados.titulo){const h=document.createElement(`h${nivel}`);h.textContent=dados.titulo;box.append(h);}
  if(dados.passos.length){
    const lista=document.createElement('ol');lista.className='project-guide-steps';
    for(const [index,p] of dados.passos.entries()){
      const li=document.createElement('li'),numero=document.createElement('span');numero.className='project-guide-number';numero.textContent=String(index+1).padStart(2,'0');numero.setAttribute('aria-hidden','true');li.append(numero);
      const texto=document.createElement('div');
      if(p.titulo){const h=document.createElement(`h${nivel+1}`);h.textContent=p.titulo;texto.append(h);}
      if(p.texto){const descricao=document.createElement('p');descricao.textContent=p.texto;texto.append(descricao);}
      li.append(texto);lista.append(li);
    }
    box.append(lista);
  }
  if(dados.retirada){const bloco=document.createElement('div');bloco.className='project-guide-logistics';const h=document.createElement(`h${nivel+1}`);h.textContent='Retirada';const p=document.createElement('p');p.textContent=dados.retirada;bloco.append(h,p);box.append(bloco);}
  const acoes=document.createElement('div');acoes.className='project-guide-actions';
  acoes.append(botaoWhatsApp(config,{nome:dados.titulo,...contexto},'Enviar projeto no WhatsApp ↗'));
  const materiais=document.createElement('a');materiais.className='text-link';materiais.href='./pagina.html?tipo=PRODUTO';materiais.textContent='Ver materiais →';acoes.append(materiais);box.append(acoes);
  return box;
}
