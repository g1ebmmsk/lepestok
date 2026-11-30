'use strict';
(()=>{
  const form=$('#order-form'),dateInput=$('#order-date'),timeInput=$('#order-time');
  const dateTrigger=$('#date-trigger'),timeTrigger=$('#time-trigger');
  const datePanel=$('#date-panel'),timePanel=$('#time-panel'),grid=$('#calendar-grid');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const parse=value=>{const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d);};
  const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());};
  const longDate=d=>new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric'}).format(d).replace(' г.','');
  let month=parse(dateInput.value),active=null;
  const transitions=new WeakMap();
  function animate(el,frames,options){
    const old=transitions.get(el);if(old){old.onfinish=null;old.cancel();transitions.delete(el);}
    if(motion.matches||!el.animate)return null;
    const a=el.animate(frames,options);transitions.set(el,a);return a;
  }
  function positionPanel(){
    if(!active)return;
    const {panel,trigger}=active,r=trigger.getBoundingClientRect();
    const vw=document.documentElement.clientWidth,vh=window.innerHeight;
    if(r.bottom<0||r.top>vh){closePanel(false);return;}
    panel.style.maxHeight=Math.max(150,vh-32)+'px';
    const width=Math.min(active.panel===datePanel?342:Math.max(260,r.width),vw-32);
    panel.style.width=width+'px';
    panel.style.left=Math.max(16,Math.min(r.left,vw-width-16))+'px';
    const h=panel.getBoundingClientRect().height,below=vh-r.bottom-26,above=r.top-26;
    const up=below<h&&above>below;
    const maxHeight=Math.max(150,Math.min(vh-32,up?above:below));
    panel.style.maxHeight=maxHeight+'px';
    const visibleHeight=Math.min(h,maxHeight);
    panel.dataset.placement=up?'above':'below';
    panel.style.top=Math.max(16,Math.min(up?r.top-visibleHeight-10:r.bottom+10,vh-visibleHeight-16))+'px';
  }
  function closePanel(restore=false){
    if(!active)return;
    const {panel,trigger}=active;active=null;
    trigger.setAttribute('aria-expanded','false');
    panel.style.pointerEvents='none';
    const opacity=getComputedStyle(panel).opacity;
    const a=animate(panel,[{opacity,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'}],{duration:170,easing:'ease-out'});
    if(a)a.onfinish=()=>{panel.hidden=true;transitions.delete(panel);};else panel.hidden=true;
    if(restore)trigger.focus({preventScroll:true});
  }
  function openPanel(panel,trigger){
    if(active?.panel===panel){closePanel(true);return;}
    closePanel(false);
    panel.hidden=false;panel.style.removeProperty('pointer-events');active={panel,trigger};trigger.setAttribute('aria-expanded','true');positionPanel();
    const a=animate(panel,[{opacity:0,transform:'translateY(-8px) scale(.985)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
    if(a)a.onfinish=()=>transitions.delete(panel);
    const focusTarget=panel===datePanel?panel.querySelector('[data-day][tabindex="0"]'):panel.querySelector('[aria-selected="true"]');
    focusTarget?.focus({preventScroll:true});
  }
  function refreshDate(){
    dateInput.min=iso(today());
    if(!dateInput.value||dateInput.value<dateInput.min)dateInput.value=dateInput.min;
    $('#date-display').textContent=longDate(parse(dateInput.value));
  }
  function renderCalendar(focusDay){
    const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1);
    const leading=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),min=iso(today());
    const focus=focusDay||((parse(dateInput.value).getMonth()===m&&parse(dateInput.value).getFullYear()===y)?dateInput.value:iso(new Date(y,m,1)));
    const title=new Intl.DateTimeFormat('ru-RU',{month:'long',year:'numeric'}).format(first).replace(' г.','');
    $('#calendar-month').textContent=title[0].toUpperCase()+title.slice(1);
    $('#month-prev').disabled=y*12+m<=today().getFullYear()*12+today().getMonth();
    const weekdays=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
    let html='<div class="calendar-weekdays" role="row">'+weekdays.map(d=>'<span role="columnheader">'+d+'</span>').join('')+'</div>';
    for(let row=0;row<6;row++){
      html+='<div class="calendar-week" role="row">';
      for(let col=0;col<7;col++){
        const day=row*7+col-leading+1;
        if(day<1||day>days){html+='<span class="calendar-blank" role="gridcell"></span>';continue;}
        const value=iso(new Date(y,m,day)),past=value<min,chosen=value===dateInput.value;
        html+=`<div role="gridcell" aria-selected="${chosen}"><button type="button" class="calendar-day${value===min?' is-today':''}" data-day="${value}" aria-label="${longDate(new Date(y,m,day))}" aria-pressed="${chosen}" tabindex="${!past&&value===focus?'0':'-1'}" ${past?'disabled':''}>${day}</button></div>`;
      }
      html+='</div>';
    }
    grid.innerHTML=html;
    if(!grid.querySelector('[data-day][tabindex="0"]'))grid.querySelector('[data-day]:not(:disabled)')?.setAttribute('tabindex','0');
  }
  function selectDate(value){
    if(value<iso(today()))return;
    dateInput.value=value;dateInput.setCustomValidity('');
    dateInput.dispatchEvent(new Event('input',{bubbles:true}));dateInput.dispatchEvent(new Event('change',{bubbles:true}));
    refreshDate();renderCalendar();closePanel(true);
  }
  dateTrigger.addEventListener('click',()=>{refreshDate();month=parse(dateInput.value);renderCalendar();openPanel(datePanel,dateTrigger);});
  dateInput.addEventListener('change',refreshDate);
  dateInput.addEventListener('invalid',e=>{e.preventDefault();refreshDate();month=parse(dateInput.value);renderCalendar();if(active?.panel!==datePanel)openPanel(datePanel,dateTrigger);});
  grid.addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b&&!b.disabled)selectDate(b.dataset.day);});
  function changeMonth(delta){
    month=new Date(month.getFullYear(),month.getMonth()+delta,1);renderCalendar();positionPanel();
    animate(grid,[{opacity:.35,transform:`translateX(${delta*8}px)`},{opacity:1,transform:'translateX(0)'}],{duration:220,easing:'ease-out'});
  }
  $('#month-prev').addEventListener('click',()=>changeMonth(-1));$('#month-next').addEventListener('click',()=>changeMonth(1));
  datePanel.querySelectorAll('[data-date-shortcut]').forEach(b=>b.addEventListener('click',()=>{const d=today();d.setDate(d.getDate()+Number(b.dataset.dateShortcut));selectDate(iso(d));}));
  grid.addEventListener('keydown',e=>{
    const b=e.target.closest('[data-day]');if(!b)return;
    const d=parse(b.dataset.day),key=e.key;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(key))return;
    e.preventDefault();
    if(key==='PageUp'||key==='PageDown'){
      const delta=key==='PageUp'?-1:1,day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+delta);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));
    }else{
      const weekday=(d.getDay()+6)%7;
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday}[key];d.setDate(d.getDate()+delta);
    }
    const target=d<today()?today():d;month=new Date(target.getFullYear(),target.getMonth(),1);renderCalendar(iso(target));
    positionPanel();grid.querySelector(`[data-day="${iso(target)}"]`)?.focus();
  });
  function renderTimes(){
    $('#time-display').textContent=timeInput.value;
    timePanel.innerHTML=Array.from(timeInput.options).map(o=>`<button type="button" role="option" class="time-option" data-time="${o.value}" aria-selected="${o.value===timeInput.value}" tabindex="${o.value===timeInput.value?'0':'-1'}"><span>${o.textContent}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8"/></svg></button>`).join('');
  }
  timeTrigger.addEventListener('click',()=>{renderTimes();openPanel(timePanel,timeTrigger);});
  timeInput.addEventListener('change',renderTimes);
  timePanel.addEventListener('click',e=>{
    const b=e.target.closest('[data-time]');if(!b)return;
    timeInput.value=b.dataset.time;$('#time-display').textContent=timeInput.value;
    timePanel.querySelectorAll('[data-time]').forEach(o=>o.setAttribute('aria-selected',String(o===b)));
    timeInput.dispatchEvent(new Event('change',{bubbles:true}));closePanel(true);
  });
  timePanel.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;e.preventDefault();
    const options=Array.from(timePanel.querySelectorAll('[data-time]')),index=options.indexOf(document.activeElement);
    const next=e.key==='Home'?0:e.key==='End'?options.length-1:(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
    options.forEach((b,i)=>b.tabIndex=i===next?0:-1);options[next].focus({preventScroll:true});
  });
  document.addEventListener('pointerdown',e=>{if(active&&!active.panel.contains(e.target)&&!active.trigger.contains(e.target))closePanel(false);});
  document.addEventListener('keydown',e=>{
    if(!active)return;
    if(e.key==='Escape'){e.preventDefault();closePanel(true);}
    if(e.key==='Tab')setTimeout(()=>{if(active&&!active.panel.contains(document.activeElement)&&active.trigger!==document.activeElement)closePanel(false);},0);
  });
  document.addEventListener('focusin',e=>{if(active&&!active.panel.contains(e.target)&&!active.trigger.contains(e.target))closePanel(false);});
  window.addEventListener('resize',positionPanel);document.addEventListener('scroll',e=>{if(active&&active.panel.contains(e.target))return;positionPanel();},true);
  // Measure before the existing method-change handler updates the address field.
  form.addEventListener('change',e=>{
    if(e.target.name!=='method')return;
    closePanel(false);const group=form.querySelector('.receiving-details'),from=group.getBoundingClientRect().height;
    requestAnimationFrame(()=>{
      const to=group.getBoundingClientRect().height;
      if(from!==to)animate(group,[{height:from+'px'},{height:to+'px'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
      if(!$('#address-label').hidden)animate($('#address-label'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});
    });
  },true);
  refreshDate();renderTimes();
  dateInput.classList.add('native-picker-value');timeInput.classList.add('native-picker-value');
  dateInput.tabIndex=-1;timeInput.tabIndex=-1;dateInput.setAttribute('aria-hidden','true');timeInput.setAttribute('aria-hidden','true');
  dateTrigger.hidden=false;timeTrigger.hidden=false;
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>document.body.classList.toggle('checkout-active',entries.some(e=>e.isIntersecting)),{threshold:0});observer.observe(form);
  }
  motion.addEventListener('change',()=>{if(motion.matches&&active)positionPanel();});
})();
