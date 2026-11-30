'use strict';
(()=>{
  const dialog=$('#builder-dialog');
  const palette=$('#flower-palette');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let stems=BouquetStudio.stemsFrom({rose:3,peony:2,tulip:3,green:3});
  let serial=100,wrap='pink';
  const flights=new Map();
  const counts=()=>Object.fromEntries(BouquetStudio.flowers.map(f=>[f.id,stems.filter(s=>s.type===f.id).length]));
  const stemLabel=n=>n%10===1&&n%100!==11?'стебель':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'стебля':'стеблей';
  palette.innerHTML=BouquetStudio.flowers.map(f=>`<article class="flower-option" data-flower="${f.id}"><button type="button" class="flower-sample" data-add-flower="${f.id}" aria-label="Добавить цветок: ${f.name}">${BouquetStudio.icon(f.id)}<span>${f.mood}</span></button><h4>${f.name}</h4><p>${money(f.price)} / стебель</p><div class="flower-counter"><button type="button" data-remove-flower="${f.id}" aria-label="Убрать: ${f.name}">${uiIcon('minus')}</button><output aria-label="Количество: ${f.name}" data-count="${f.id}">0</output><button type="button" data-add-flower="${f.id}" aria-label="Добавить: ${f.name}">${uiIcon('plus')}</button></div></article>`).join('');
  function render(){
    const composition=counts(),n=stems.length;
    $('#bouquet-preview').innerHTML=BouquetStudio.svg(stems,wrap);
    flights.forEach((value,id)=>{const head=dialog.querySelector(`[data-stem-id="${id}"]`);if(head)head.style.opacity='0';});
    $('#stem-total').textContent=n+' '+stemLabel(n);
    $('#bouquet-empty').hidden=!!n;
    $('#builder-price').textContent=money(n?BouquetStudio.price(composition):0);
    $('#builder-add-cart').disabled=!stems.some(s=>s.type!=='green');
    $('#builder-clear').disabled=!n;
    BouquetStudio.flowers.forEach(f=>{
      palette.querySelector(`[data-count="${f.id}"]`).textContent=composition[f.id];
      palette.querySelector(`[data-remove-flower="${f.id}"]`).disabled=composition[f.id]===0;
      palette.querySelectorAll(`[data-add-flower="${f.id}"]`).forEach(b=>b.disabled=n>=35);
    });
    dialog.querySelectorAll('[data-wrap]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.wrap===wrap)));
  }
  function finishFlight(id){
    const flight=flights.get(id);
    if(flight){flight.animation.onfinish=null;flight.animation.cancel();flight.node.remove();flights.delete(id);}
    const target=dialog.querySelector(`[data-stem-id="${id}"]`);
    if(target)target.style.removeProperty('opacity');
  }
  function flyFlower(type,id,sourceRect){
    if(motion.matches||!Element.prototype.animate)return;
    const target=dialog.querySelector(`[data-stem-id="${id}"]`);
    if(!target)return;
    const end=target.getBoundingClientRect();
    if(!end.width||!sourceRect.width)return;
    const node=document.createElement('div');node.className='flying-flower';node.setAttribute('aria-hidden','true');node.innerHTML=BouquetStudio.icon(type);
    const size=86,sx=sourceRect.left+sourceRect.width/2-size/2,sy=sourceRect.top+sourceRect.height/2-size/2;
    const dx=end.left+end.width/2-size/2-sx,dy=end.top+end.height/2-size/2-sy;
    node.style.left=sx+'px';node.style.top=sy+'px';dialog.append(node);target.style.opacity='0';
    const scale=Math.max(.4,Math.min(1.05,end.width/52));
    const animation=node.animate([
      {transform:'translate(0,0) rotate(-12deg) scale(1)',opacity:1},
      {transform:`translate(${dx*.48}px,${dy*.6-52}px) rotate(9deg) scale(1.12)`,opacity:1,offset:.55},
      {transform:`translate(${dx}px,${dy}px) rotate(0deg) scale(${scale})`,opacity:1}
    ],{duration:760,easing:'cubic-bezier(.3,.02,.2,1)',fill:'forwards'});
    flights.set(id,{node,animation});
    animation.onfinish=()=>{
      finishFlight(id);
      const head=dialog.querySelector(`[data-stem-id="${id}"]`);
      if(head&&!motion.matches)head.animate([{opacity:.3},{opacity:1}],{duration:180});
    };
  }
  function announce(text){$('#builder-status').textContent=text+' В букете '+stems.length+' '+stemLabel(stems.length)+'. '+$('#builder-price').textContent;}
  function openBuilder(){
    menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Открыть меню');$('#mobile-nav').hidden=true;
    render();openDialog(dialog);
  }
  document.querySelectorAll('[data-open-builder],#custom-bouquet').forEach(b=>b.addEventListener('click',openBuilder));
  palette.addEventListener('click',e=>{
    const add=e.target.closest('[data-add-flower]'),remove=e.target.closest('[data-remove-flower]');
    const type=add?.dataset.addFlower||remove?.dataset.removeFlower;if(!type)return;
    if(add){
      if(stems.length>=35)return;
      const source=palette.querySelector(`[data-flower="${type}"] .flower-sample svg`).getBoundingClientRect();
      const id=type+'-'+serial++;
      stems.push({id,type});render();flyFlower(type,id,source);
      announce(BouquetStudio.flowers.find(f=>f.id===type).name+' — добавлено.');
    }else{
      const index=stems.findLastIndex(s=>s.type===type);if(index<0)return;
      finishFlight(stems[index].id);stems.splice(index,1);render();announce('Один стебель убран.');
    }
  });
  dialog.querySelectorAll('[data-wrap]').forEach(b=>b.addEventListener('click',()=>{wrap=b.dataset.wrap;render();announce('Упаковка: '+BouquetStudio.wraps[wrap].name+'.');}));
  $('#builder-clear').addEventListener('click',()=>{[...flights.keys()].forEach(finishFlight);stems=[];render();$('#builder-status').textContent='Букет очищен. Выберите первый цветок.';});
  $('#builder-add-cart').addEventListener('click',()=>{
    const composition=counts();if(!BouquetStudio.validCounts(composition)||!stems.some(s=>s.type!=='green'))return;
    const same=cart.find(c=>c.id==='custom'&&c.wrap===wrap&&BouquetStudio.flowers.every(f=>c.composition[f.id]===composition[f.id]));
    if(same){if(same.qty>=20){announce('В корзине уже 20 таких букетов.');return;}same.qty++;}
    else{if(cart.length>=30){announce('В корзине уже 30 позиций. Уберите одну, чтобы добавить новый букет.');return;}cart.push({id:'custom',size:'custom',qty:1,message:'',composition,wrap});}
    saveCart();closeDialog(dialog);openDialog($('#cart-dialog'));toast('Ваш авторский букет добавлен в корзину');
    const floating=$('.floating-cart');if(!motion.matches)floating.animate([{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:420});
  });
  dialog.addEventListener('close',()=>{[...flights.keys()].forEach(finishFlight);});
  motion.addEventListener('change',()=>{if(motion.matches)[...flights.keys()].forEach(finishFlight);});
  window.addEventListener('resize',()=>{[...flights.keys()].forEach(finishFlight);});
  render();
})();
