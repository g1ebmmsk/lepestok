'use strict';
document.documentElement.classList.add('js');
const $ = s => document.querySelector(s);
const money = v => new Intl.NumberFormat('ru-RU').format(v) + ' ₽';
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const products = [
 {id:'morning',name:'Тихое утро',price:3900,image:'bouquet.jpg',alt:'Светлый букет с розами, нежными соцветиями и эвкалиптом',category:['author','season'],tag:'НЕЖНОСТЬ',short:'Светлые оттенки, розы и эвкалипт',description:'Нежная композиция в молочных и пудровых оттенках. Розы, воздушные соцветия и мягкая зелень — для слов, которые хочется сказать тихо.'},
 {id:'pink',name:'Розовый день',price:2900,image:'hero.jpg',alt:'Букет розовых тюльпанов в прозрачной вазе',category:['mono','season'],tag:'ЛЁГКОСТЬ',short:'Розовые тюльпаны и весеннее настроение',description:'Тюльпаны без лишних деталей. Живые линии, нежный розовый цвет и ощущение нового дня. Ваза на фотографии служит декором и не входит в примерную стоимость.'},
 {id:'bold',name:'Чуть смелее',price:4900,image:'florist.jpg',alt:'Объёмный авторский букет с розами, ягодами и эвкалиптом',category:['author'],tag:'ХАРАКТЕР',short:'Сложные оттенки и неожиданные детали',description:'Выразительный авторский букет с розами, сезонными соцветиями и зеленью. Для тех, кто любит, когда цветы рассказывают историю.'},
 {id:'sun',name:'Солнечный жест',price:3500,image:'studio.jpg',alt:'Светлые тюльпаны с розовыми штрихами в солнечном свете',category:['mono','season'],tag:'ТЕПЛО',short:'Пёстрые тюльпаны и солнечные акценты',description:'Тюльпаны со светлыми лепестками и яркими штрихами. Пример настроения сезонного монобукета — лёгкого, живого и солнечного.'},
 {id:'love',name:'Слова любви',price:4200,image:'bouquet2.jpg',alt:'Нежная цветочная композиция для особого случая',category:['author'],tag:'ЧУВСТВА',short:'Нежные цветы для самых важных слов',description:'Мягкая палитра и романтичное настроение. Пример композиции для признания, благодарности или маленького счастливого повода.'},
 {id:'wild',name:'Без правил',price:4500,image:'garden.jpg',alt:'Букет с красными розами, протеей и фактурной зеленью',category:['author'],tag:'СМЕЛОСТЬ',short:'Протея, розы и немного дикой красоты',description:'Глубокие оттенки, выразительная протея и природная фактура. Непредсказуемый, живой и очень запоминающийся букет.'}
];
let cart=[];
try {const saved=JSON.parse(localStorage.getItem('lepestok-cart-v1')||'[]');if(Array.isArray(saved))cart=saved.filter(x=>((products.some(p=>p.id===x.id)&&['S','M','L'].includes(x.size))||(x.id==='custom'&&x.size==='custom'&&BouquetStudio.validCounts(x.composition)&&Object.hasOwn(BouquetStudio.wraps,x.wrap)))&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=20&&typeof x.message==='string'&&x.message.length<=240).slice(0,30);}catch{}
const factors={S:.75,M:1,L:1.4};
function priceFor(p,size){return Math.round(p.price*factors[size]/50)*50;}
function cartProduct(c){return c.id==='custom'?{name:'Ваш авторский букет',imageSrc:BouquetStudio.image(c.composition,c.wrap),detail:BouquetStudio.description(c.composition)+' · '+BouquetStudio.wraps[c.wrap].name+' упаковка'}:products.find(p=>p.id===c.id);}
function cartUnitPrice(c){return c.id==='custom'?BouquetStudio.price(c.composition):priceFor(cartProduct(c),c.size);}
function cartDetail(c){return c.id==='custom'?cartProduct(c).detail:'Размер '+c.size;}
function total(){return cart.reduce((sum,c)=>sum+cartUnitPrice(c)*c.qty,0);}
let selected=null,qty=1,toastTimer;
const dialogOrigins=new WeakMap();
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function openDialog(dialog){
  SiteNavigation.stop();
  const origin={focus:document.activeElement,x:window.scrollX,y:window.scrollY};
  dialogOrigins.set(dialog,origin);dialog.showModal();dialog.scrollTop=0;
  document.body.classList.add('modal-open');window.scrollTo(origin.x,origin.y);
}
function syncModalState(){document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));}
function closeDialog(dialog){
  const origin=dialogOrigins.get(dialog)||{x:window.scrollX,y:window.scrollY};
  dialog.close();syncModalState();window.scrollTo(origin.x,origin.y);
  if(origin.focus?.isConnected)origin.focus.focus({preventScroll:true});
}
document.querySelectorAll('dialog').forEach(d=>{d.addEventListener('close',syncModalState);d.addEventListener('cancel',e=>{e.preventDefault();closeDialog(d);});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d);}});d.querySelectorAll('.close-dialog,.close-success').forEach(b=>b.addEventListener('click',()=>closeDialog(d)));});
function renderProducts(filter='all'){$('#product-grid').innerHTML=products.filter(p=>filter==='all'||p.category.includes(filter)).map(p=>`<article class="product-card"><button class="product-open" data-product="${p.id}" aria-label="Выбрать букет ${p.name}"><div class="product-image"><img src="assets/${p.image}" alt="${p.alt}" loading="lazy"><span class="product-tag">${p.tag}</span><span class="product-choose" aria-hidden="true">${uiIcon('plus')}</span></div><div class="product-meta"><h3>${p.name}</h3><strong>от ${money(priceFor(p,'S'))}</strong></div></button><p>${p.short}</p></article>`).join('');}
renderProducts();
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(other=>{other.classList.toggle('active',other===b);other.setAttribute('aria-pressed',String(other===b));});renderProducts(b.dataset.filter);}));
$('#product-grid').addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(!b)return;selected=products.find(p=>p.id===b.dataset.product);qty=1;$('#product-form').reset();$('#modal-image').src='assets/'+selected.image;$('#modal-image').alt=selected.alt;$('#modal-title').textContent=selected.name;$('#modal-description').textContent=selected.description;$('#product-dialog').setAttribute('aria-labelledby','modal-title');updateModalPrice();openDialog($('#product-dialog'));});
function updateModalPrice(){if(!selected)return;$('#product-qty').textContent=qty;$('#qty-minus').disabled=qty<=1;$('#qty-plus').disabled=qty>=20;$('#modal-price').textContent=money(priceFor(selected,$('#product-form input[name="size"]:checked').value)*qty);}
$('#qty-minus').addEventListener('click',()=>{qty=Math.max(1,qty-1);updateModalPrice();});$('#qty-plus').addEventListener('click',()=>{qty=Math.min(20,qty+1);updateModalPrice();});$('#product-form').addEventListener('change',updateModalPrice);
$('#product-form').addEventListener('submit',e=>{e.preventDefault();const size=$('#product-form input[name="size"]:checked').value,message=$('#card-message').value.trim();const same=cart.find(x=>x.id===selected.id&&x.size===size&&x.message===message);if(same){if(same.qty+qty>20){toast('Для одной позиции доступно до 20 букетов');return;}same.qty+=qty;}else{if(cart.length>=30){toast('В демо можно выбрать до 30 позиций');return;}cart.push({id:selected.id,size,qty,message});}saveCart();closeDialog($('#product-dialog'));toast('«'+selected.name+'» добавлен в ваш выбор');});
function saveCart(){try{localStorage.setItem('lepestok-cart-v1',JSON.stringify(cart));}catch{}renderCart();}
function renderCart(){const count=cart.reduce((s,c)=>s+c.qty,0);document.querySelectorAll('.cart-count').forEach(x=>x.textContent=count);document.querySelectorAll('.cart-trigger').forEach(b=>b.setAttribute('aria-label','Открыть корзину: '+count+' букетов'));$('#cart-items').innerHTML=cart.length?cart.map((c,i)=>{const p=cartProduct(c);return `<article class="cart-item"><img src="${p.imageSrc||'assets/'+p.image}" alt="${p.alt||'Ваш авторский букет'}"><div><h3 class="cart-item-title">${p.name}</h3><small>${escapeHTML(cartDetail(c))} · ${money(cartUnitPrice(c))}</small>${c.message?`<p class="cart-item-message">Открытка: ${escapeHTML(c.message)}</p>`:''}<div class="cart-item-controls"><div class="quantity-picker"><button data-action="minus" data-index="${i}" aria-label="Уменьшить количество ${p.name}" ${c.qty<=1?'disabled':''}>${uiIcon('minus')}</button><output>${c.qty}</output><button data-action="plus" data-index="${i}" aria-label="Увеличить количество ${p.name}" ${c.qty>=20?'disabled':''}>${uiIcon('plus')}</button></div><button class="remove-item" data-action="remove" data-index="${i}" aria-label="Удалить ${p.name}">Убрать</button></div></div></article>`;}).join(''):'<div class="empty-cart"><h3>Здесь расцветёт ваш выбор.</h3><p>Найдите букет по настроению — и добавьте к нему немного своих слов.</p><button class="button button-green" id="empty-catalog">Познакомиться с букетами</button></div>';
$('#cart-bottom').innerHTML=cart.length?`<div class="cart-total"><span>Итого за букеты</span><strong>${money(total())}</strong></div><p class="cart-delivery-note">Самовывоз — 0 ₽. Условия и стоимость доставки уточняются в настоящем магазине.</p><button class="button button-green" id="checkout">Перейти к оформлению</button><p class="form-caption">Демонстрационный заказ. Оплата не подключена.</p>`:'';
$('#order-summary').innerHTML=cart.length?cart.map(c=>{const p=cartProduct(c);return `<div class="summary-item"><span>${p.name}${c.id==='custom'?'':' · '+c.size} × ${c.qty}${c.id==='custom'?'<small class="custom-summary-detail">'+escapeHTML(p.detail)+'</small>':''}</span><span>${money(cartUnitPrice(c)*c.qty)}</span></div>`;}).join('')+`<div class="summary-total"><span>Букеты</span><strong>${money(total())}</strong></div><p class="summary-delivery">${$('#order-form input[name="method"]:checked').value==='delivery'?'Доставка: стоимость в демо не рассчитывается.':'Самовывоз: без дополнительной платы.'}</p>`:'<div class="summary-empty"><span>Сначала выберите ваши цветы.</span><a class="text-link" href="#catalog">К букетам</a></div>';
$('#empty-catalog')?.addEventListener('click',()=>{closeDialog($('#cart-dialog'));SiteNavigation.go('#catalog');});$('#checkout')?.addEventListener('click',()=>{closeDialog($('#cart-dialog'));SiteNavigation.go('#order');});}
renderCart();document.querySelectorAll('.cart-trigger').forEach(b=>b.addEventListener('click',()=>{renderCart();openDialog($('#cart-dialog'));}));
$('#cart-items').addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const i=Number(b.dataset.index);if(b.dataset.action==='remove')cart.splice(i,1);else if(b.dataset.action==='plus')cart[i].qty=Math.min(20,cart[i].qty+1);else cart[i].qty=Math.max(1,cart[i].qty-1);saveCart();});
const date=$('#order-form input[name="date"]');const localDate=new Date();const yyyyMmDd=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');date.min=yyyyMmDd(localDate);const tomorrow=new Date(localDate);tomorrow.setDate(tomorrow.getDate()+1);date.value=yyyyMmDd(tomorrow);
$('#order-form').addEventListener('change',e=>{if(e.target.name==='method'){const delivery=e.target.value==='delivery';$('#address-label').hidden=!delivery;$('#address-label input').required=delivery;renderCart();}});

$('#order-form').addEventListener('submit',e=>{e.preventDefault();if(!cart.length){toast('Сначала добавьте букет в ваш выбор');SiteNavigation.go('#catalog');return;}if(date.value<date.min){date.setCustomValidity('Выберите сегодняшнюю или будущую дату');date.reportValidity();return;}const form=new FormData(e.target);const [year,month,day]=String(form.get('date')).split('-');const method=form.get('method')==='delivery'?'Доставка':'Самовывоз';$('#success-copy').innerHTML=`<p><strong>${escapeHTML(String(form.get('name')).trim()||'Ваш выбор')}</strong>, так выглядит результат пробного оформления.</p><p>${day}.${month}.${year} · ${escapeHTML(form.get('time'))}<br>${method} · букеты на ${money(total())}</p><p>Это только демонстрация. Заказ не отправлен, цветы не забронированы. Данные формы никуда не передаются.</p>`;openDialog($('#success-dialog'));});
date.addEventListener('input',()=>date.setCustomValidity(''));
const menuToggle=$('.menu-toggle');menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');$('#mobile-nav').hidden=!open;});$('#mobile-nav').addEventListener('click',e=>{if(e.target.closest('a')){menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Открыть меню');$('#mobile-nav').hidden=true;}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#mobile-nav').hidden=true;menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Открыть меню');}});
$('#year').textContent=new Date().getFullYear();
// Keep native details semantics, and animate from the current height on reversal.
const faqMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('#delivery .faq details').forEach(details=>{
  const summary=details.querySelector('summary');
  let animation=null,expanded=details.open;
  const settle=()=>{
    if(animation){animation.cancel();animation=null;}
    details.open=expanded;
    details.style.removeProperty('height');
    details.removeAttribute('data-animating');
    details.toggleAttribute('data-expanded',expanded);
  };
  details.toggleAttribute('data-expanded',expanded);
  summary.addEventListener('click',event=>{
    if(faqMotion.matches||!details.animate)return;
    event.preventDefault();
    const from=details.getBoundingClientRect().height;
    expanded=animation?!expanded:!details.open;
    if(animation){animation.cancel();animation=null;}
    details.style.removeProperty('height');
    details.open=true;
    details.toggleAttribute('data-expanded',expanded);
    const border=parseFloat(getComputedStyle(details).borderBottomWidth)||0;
    const to=expanded?details.getBoundingClientRect().height:summary.getBoundingClientRect().height+border;
    details.setAttribute('data-animating','');
    animation=details.animate([{height:from+'px'},{height:to+'px'}],{
      duration:440,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'
    });
    animation.onfinish=settle;
  });
  // Keep the indicator in sync with native toggles and reduced-motion mode.
  details.addEventListener('toggle',()=>{
    if(!animation){expanded=details.open;details.toggleAttribute('data-expanded',expanded);}
  });
  faqMotion.addEventListener('change',()=>{if(animation)settle();});
});
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(x=>observer.observe(x));}else document.querySelectorAll('.reveal').forEach(x=>x.classList.add('visible'));
