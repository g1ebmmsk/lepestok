'use strict';
const BouquetStudio=(()=>{
  const flowers=[
    {id:'rose',name:'Роза',genitive:'розы',price:280,mood:'Нежности'},
    {id:'peony',name:'Пион',genitive:'пионы',price:450,mood:'Воздушности'},
    {id:'tulip',name:'Тюльпан',genitive:'тюльпаны',price:190,mood:'Лёгкости'},
    {id:'daisy',name:'Ромашка',genitive:'ромашки',price:220,mood:'Солнца'},
    {id:'green',name:'Эвкалипт',genitive:'эвкалипт',price:150,mood:'Зелени'}
  ];
  const wraps={pink:{name:'пудровая',back:'#efd7dd',front:'#dfb4c0',edge:'#f7e5e9'},cream:{name:'молочная',back:'#f5eddb',front:'#e5d7b8',edge:'#fff9eb'},sage:{name:'шалфейная',back:'#d3dfca',front:'#a9bea4',edge:'#e4eddd'}};
  const validCounts=c=>c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).every(k=>flowers.some(f=>f.id===k))&&flowers.every(f=>Number.isInteger(c[f.id]??0)&&(c[f.id]??0)>=0&&(c[f.id]??0)<=35)&&Object.values(c).reduce((a,b)=>a+b,0)>0&&Object.values(c).reduce((a,b)=>a+b,0)<=35;
  const price=c=>300+flowers.reduce((s,f)=>s+f.price*(c[f.id]||0),0);
  const description=c=>flowers.filter(f=>c[f.id]).map(f=>f.name+' × '+c[f.id]).join(', ');
  function head(type){
    if(type==='rose')return `<circle r="31" fill="#b6647d"/>${[0,1,2].map(layer=>Array.from({length:7},(_,i)=>`<ellipse cx="0" cy="${-18+layer*5}" rx="${15-layer*3}" ry="${17-layer*3}" transform="rotate(${i*360/7+layer*27})" fill="${['#e6a1b4','#efbdca','#d888a1'][layer]}" stroke="#b8637d" stroke-opacity=".2" stroke-width=".8"/>`).join('')).join('')}<path d="M-12 0C-12-17 15-15 13 0S-10 14-9 1 7-9 6 1-3 6-2 0" fill="none" stroke="#a95573" stroke-width="2" stroke-linecap="round"/>`;
    if(type==='peony')return Array.from({length:4},(_,layer)=>Array.from({length:11},(_,i)=>`<ellipse cx="0" cy="${-20+layer*5}" rx="${13-layer*1.6}" ry="${20-layer*3}" transform="rotate(${i*360/11+layer*19})" fill="${['#cf7894','#e29bb2','#f1bed0','#f8d5df'][layer]}" stroke="#b86989" stroke-opacity=".17" stroke-width=".8"/>`).join('')).join('')+'<circle r="5" fill="#c58360"/><circle cx="-2" cy="-2" r="2" fill="#f5deb0"/>';
    if(type==='tulip')return '<path d="M-24-20Q-29 17 0 32Q28 17 25-20L13-10 1-30-13-10Z" fill="#e9b181"/><path d="M-24-20Q-29 20 0 32Q9 4-13-10Z" fill="#f1c89d"/><path d="M25-20Q29 19 0 32Q-4 0 13-10Z" fill="#dc966f"/><path d="M1-30Q-15-9 0 32Q16 0 1-30" fill="#f5d9b1"/><path d="M0 29 1-19" stroke="#c88a66" stroke-opacity=".32" fill="none"/>';
    if(type==='daisy')return `${Array.from({length:13},(_,i)=>`<ellipse cx="0" cy="-19" rx="6" ry="17" transform="rotate(${i*360/13})" fill="${i%2?'#fffdf4':'#f1ecd9'}" stroke="#d7d2bb" stroke-width=".6"/>`).join('')}<circle r="11" fill="#d5a44c"/><circle r="7" fill="#e7bc65"/>${Array.from({length:7},(_,i)=>`<circle cx="${Math.cos(i)*6}" cy="${Math.sin(i)*6}" r="1" fill="#b88a35"/>`).join('')}`;
    return '<path d="M0 52Q-4 0 0-58" stroke="#678775" stroke-width="2" fill="none"/>'+[-40,-20,0,20,40].map((y,i)=>`<ellipse cx="-11" cy="${y}" rx="13" ry="9" transform="rotate(28 -11 ${y})" fill="${i%2?'#8aa794':'#729882'}"/><ellipse cx="11" cy="${y-8}" rx="12" ry="9" transform="rotate(-28 11 ${y-8})" fill="${i%2?'#6c8c79':'#9db5a0'}"/>`).join('');
  }
  const icon=type=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -65 116 130" aria-hidden="true">${head(type)}</svg>`;
  function stemsFrom(counts){let n=0;return flowers.flatMap(f=>Array.from({length:counts[f.id]||0},(_,i)=>({id:f.id+'-'+i,type:f.id,slot:n++})));}
  function svg(stems,wrap='pink'){
    const w=wraps[wrap]||wraps.pink;
    const positioned=stems.map((s,i)=>{
      const a=i*2.399963, r=stems.length===1?0:Math.min(126,27*Math.sqrt(i+.6));
      return {...s,x:260+Math.cos(a)*r,y:148+Math.sin(a)*r*.64,angle:Math.cos(a)*16};
    });
    const greenery=positioned.filter(s=>s.type==='green'),blooms=positioned.filter(s=>s.type!=='green').sort((a,b)=>a.y-b.y);
    const blossoms=[...greenery,...blooms].map(s=>`<g transform="translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${s.angle.toFixed(2)})"><g data-stem-id="${s.id}" class="bouquet-head">${head(s.type)}</g></g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 420" role="img" aria-label="Ваш букет: ${stems.length} стеблей"><defs><filter id="bouquet-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs><ellipse cx="268" cy="390" rx="94" ry="10" fill="#384c3c" opacity=".1" filter="url(#bouquet-shadow)"/><g class="bouquet-art"><path d="M130 198 220 363 316 369 400 193 289 223 249 182 212 219Z" fill="${w.back}"/><path d="M130 198 220 363 250 297Z" fill="${w.edge}"/><path d="M400 193 316 369 286 295Z" fill="${w.edge}"/>${positioned.map(s=>`<path d="M${s.x.toFixed(1)} ${s.y.toFixed(1)}Q${(s.x*.6+106).toFixed(1)} 242 267 342" stroke="#6e8b5a" stroke-width="3" fill="none"/>`).join('')}${positioned.filter(s=>s.type!=='green').map((s,i)=>`<path d="M${s.x*.6+107} 245q${i%2?34:-34} -28 ${i%2?32:-32} -50q${i%2?-28:28} 9 ${i%2?-32:32} 50" fill="${i%2?'#6b8a58':'#849963'}"/>`).join('')}${blossoms}<path d="M159 224 220 364 271 382 253 289Z" fill="${w.front}"/><path d="M370 224 316 369 271 382 253 289Z" fill="${w.back}"/><path d="M159 224 253 289 271 382" fill="none" stroke="${w.edge}" stroke-width="1.7"/><path d="M220 310Q266 327 326 307L322 319Q270 338 225 321Z" fill="#45604b"/><path d="M271 325Q218 287 220 316T271 325Q317 286 317 314T271 325M271 325 253 366M271 325 293 363" fill="none" stroke="#56715a" stroke-width="6" stroke-linecap="round"/></g></svg>`;
  }
  const image=(counts,wrap)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(stemsFrom(counts),wrap));
  return {flowers,wraps,validCounts,price,description,head,icon,svg,stemsFrom,image};
})();
