import test from 'node:test';
import assert from 'node:assert/strict';
import {card,galeriaPromocao,imagensPromocao,montarPromocaoBanner,montarCarrossel} from './marketing.js';
class Element{
 constructor(tag){this.tag=tag;this.style={};this.dataset={};this.children=[];this.attributes={};this.events={};this.classList={add:()=>{}}}
 append(...items){this.children.push(...items)}
 setAttribute(key,value){this.attributes[key]=value}
 getAttribute(key){return this.attributes[key]}
 before(item){this.previous=item}
 addEventListener(key,fn){this.events[key]=fn}
 removeAttribute(key){delete this.attributes[key]}
 matches(){return false}
 contains(){return false}
}
test('promoções começam estáticas, setas não ativam rotação e play/pause controlam o temporizador',()=>{
 const orig={document:global.document,setInterval:global.setInterval,clearInterval:global.clearInterval,matchMedia:global.matchMedia};let callback,intervalo,criadas=0;
 const banner=new Element('section');global.document={hidden:false,createElement:tag=>new Element(tag),querySelector:()=>banner,addEventListener(){}};global.matchMedia=()=>({matches:false});global.setInterval=(fn,ms)=>{callback=fn;intervalo=ms;criadas++;return 1};global.clearInterval=()=>{callback=null};
 try{
  const box=montarPromocaoBanner([{id:'a',titulo:'MDF',imagemUrl:'a.jpg',preco:100,precoAnterior:150,condicaoPagamento:'À vista'},{id:'b',titulo:'Máquina',imagemUrl:'b.jpg',preco:null}]);
  const [,img,title,old,price,terms,link,controls]=box.children,[prev,count,next,pause]=controls.children;
  assert.equal(terms.textContent,'À vista');assert.equal(criadas,0);assert.equal(callback,null);assert.equal(pause.textContent,'▶');assert.equal(pause.attributes['aria-pressed'],'false');assert.equal(title.textContent,'MDF');assert.equal(link.href,'#oferta-a');
  next.onclick();assert.equal(criadas,0);assert.equal(title.textContent,'Máquina');assert.equal(old.hidden,true);assert.equal(price.textContent,'Consulte as condições');assert.equal(count.textContent,'2 / 2');assert.equal(img.src,'b.jpg');prev.onclick();assert.equal(title.textContent,'MDF');
  pause.onclick();assert.equal(intervalo,10000);assert.equal(pause.attributes['aria-pressed'],'true');callback();assert.equal(title.textContent,'Máquina');pause.onclick();assert.equal(callback,null);assert.equal(pause.attributes['aria-pressed'],'false');prev.onclick();assert.equal(title.textContent,'MDF');assert.equal(callback,null);pause.onclick();assert.equal(typeof callback,'function');
  global.document.hidden=true;callback();assert.equal(title.textContent,'MDF');global.document.hidden=false;next.onclick();assert.equal(title.textContent,'Máquina');
  const independente=montarPromocaoBanner([{id:'x',titulo:'Independente',preco:50}],{conteudo:{secoesDesativadas:['promocoes']}});assert.ok(independente);assert.equal(independente.children[6].href,'./pagina.html?tipo=PROMOCAO#oferta-x');
  const antes=criadas,unica=montarPromocaoBanner([{titulo:'Única',preco:50}]);assert.equal(criadas,antes);assert.equal(unica.children[7].hidden,true);
  assert.equal(montarPromocaoBanner([{titulo:'Oculta'}],{conteudo:{promocoesNoBanner:false}}),undefined);
 }finally{Object.assign(global,orig)}
});

test('banners começam estáticos, setas e indicadores funcionam, e rotação depende de play',()=>{
 const orig={document:global.document,setInterval:global.setInterval,clearInterval:global.clearInterval,matchMedia:global.matchMedia};let callback,intervalo,criadas=0;const events={};
 const hero=new Element('div');global.document={hidden:false,createElement:tag=>new Element(tag),querySelector:()=>hero,addEventListener(k,fn){events[k]=fn}};global.matchMedia=()=>({matches:false});global.setInterval=(fn,ms)=>{callback=fn;intervalo=ms;criadas++;return 1};global.clearInterval=()=>{callback=null};
 try{
  montarCarrossel([{id:'1',titulo:'Primeiro cadastrado'},{id:'2',titulo:'Segundo cadastrado'}],{whatsapp:'5561999999999'});
  const section=hero.previous,[primeiro,segundo,controls]=section.children,[prev,dots,count,next,play]=controls.children;
  assert.equal(criadas,0);assert.equal(primeiro.hidden,false);assert.equal(segundo.hidden,true);assert.equal(play.textContent,'▶');assert.equal(play.attributes['aria-pressed'],'false');
  next.events.click();assert.equal(segundo.hidden,false);assert.equal(count.textContent,'2 / 2');assert.equal(criadas,0);prev.events.click();assert.equal(primeiro.hidden,false);dots.children[1].events.click();assert.equal(segundo.hidden,false);assert.equal(criadas,0);
  play.events.click();assert.equal(intervalo,6500);assert.equal(play.attributes['aria-pressed'],'true');callback();assert.equal(primeiro.hidden,false);play.events.click();assert.equal(callback,null);assert.equal(play.attributes['aria-pressed'],'false');events.visibilitychange();assert.equal(callback,null);
  const antes=criadas;montarCarrossel([{id:'1',titulo:'Único'}]);assert.equal(criadas,antes);assert.equal(hero.previous.children[1].hidden,true);
 }finally{Object.assign(global,orig)}
});
test('galeria navega por setas, teclado e gesto sem alterar outras promoções',()=>{
 const original=global.document;global.document={createElement:tag=>new Element(tag)};
 try{const item={titulo:'MDF',imagemUrl:'capa.jpg',galeria:['foto1.jpg','foto2.jpg','capa.jpg']};assert.deepEqual(imagensPromocao(item),['capa.jpg','foto1.jpg','foto2.jpg']);const gallery=galeriaPromocao(item),[image,controls]=gallery.children,[prev,count,next]=controls.children;assert.equal(image.src,'capa.jpg');next.onclick();assert.equal(image.src,'foto1.jpg');assert.equal(count.textContent,'2 / 3');gallery.events.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(image.src,'foto2.jpg');next.onclick();assert.equal(image.src,'capa.jpg');prev.onclick();assert.equal(image.src,'foto2.jpg');image.events.touchstart({touches:[{clientX:200}]});image.events.touchend({changedTouches:[{clientX:100}]});assert.equal(image.src,'capa.jpg');assert.equal(galeriaPromocao({titulo:'Outro',imagemUrl:'outro.jpg'}).children[0].src,'outro.jpg')}finally{global.document=original}
});
test('produto com slug abre ficha e WhatsApp contextualizado, sem formulário comercial',()=>{
 const original=global.document;global.document={createElement:tag=>new Element(tag),createTextNode:text=>({textContent:text})};
 try{
  const item={id:'material-123',slug:'mdf-branco',tipoVenda:'MATERIAL',titulo:'MDF Branco',descricao:'18 mm',preco:null};
  const result=card(item,{whatsapp:'5561999999999'}),actions=result.children.find(c=>c.className==='offer-actions');assert.ok(actions);
  const zap=new URL(actions.children[0].href);assert.equal(zap.hostname,'wa.me');assert.match(zap.searchParams.get('text'),/produto: MDF Branco/);assert.ok(!zap.searchParams.get('text').includes('R$'));
  const title=result.children.find(c=>c.tag==='h3');assert.equal(title.children[0].href,'./pagina.html?tipo=PRODUTO&slug=mdf-branco');
  assert.ok(!JSON.stringify(result).includes('Adicionar ao orçamento'));
 }finally{global.document=original}
});
test('sem WhatsApp cadastrado a vitrine não gera destino comercial fictício',()=>{
 const original=global.document;global.document={createElement:tag=>new Element(tag),createTextNode:text=>({textContent:text})};
 try{const result=card({id:'material',tipoVenda:'MATERIAL',slug:'material',titulo:'MDF',descricao:'Painel'});const actions=result.children.find(c=>c.className==='offer-actions');assert.equal(actions.children[0].href,undefined);assert.equal(actions.children[0].attributes['aria-disabled'],'true')}finally{global.document=original}
});
