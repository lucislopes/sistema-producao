// Navegação compartilhada: sem capturar Tab nem transformar links em menus ARIA.
export function iniciarNavegacao(botao,menu){
  if(!botao||!menu)return;
  const aberto=()=>menu.classList.contains('open');
  const fechar=(voltar=false)=>{
    menu.classList.remove('open');
    botao.setAttribute('aria-expanded','false');
    botao.setAttribute('aria-label','Abrir menu');
    if(voltar)botao.focus();
  };
  botao.addEventListener('click',()=>{
    if(aberto()){fechar();return}
    menu.classList.add('open');botao.setAttribute('aria-expanded','true');botao.setAttribute('aria-label','Fechar menu');
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&aberto()){e.preventDefault();fechar(true)}
  });
  document.addEventListener('click',e=>{
    if(aberto()&&!menu.contains(e.target)&&!botao.contains(e.target))fechar();
  });
  menu.addEventListener('focusout',()=>{
    queueMicrotask(()=>{if(!menu.contains(document.activeElement)&&document.activeElement!==botao)fechar()});
  });
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>fechar()));
  document.querySelectorAll('a.skip').forEach(a=>a.addEventListener('click',()=>{
    const alvo=document.getElementById(a.hash.slice(1));
    if(alvo){alvo.tabIndex=-1;alvo.focus({preventScroll:true})}
  }));
}
