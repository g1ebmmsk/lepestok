'use strict';
const SiteNavigation=(()=>{
  const root=document.documentElement;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('managed-navigation');
  let frame=0,generation=0,expectedY=0;
  function stop(){generation++;if(frame)cancelAnimationFrame(frame);frame=0;root.classList.remove('is-navigating');}
  function destination(target){
    const offset=parseFloat(getComputedStyle(root).scrollPaddingTop)||0;
    return Math.max(0,Math.min(target.getBoundingClientRect().top+window.scrollY-offset,document.documentElement.scrollHeight-window.innerHeight));
  }
  function focusSection(target){
    const heading=target.querySelector('h1,h2')||target;
    if(!heading.hasAttribute('tabindex')){
      heading.setAttribute('tabindex','-1');heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true});
    }
    heading.focus({preventScroll:true});
  }
  function go(hash,{updateHistory=true}={}){
    const id=String(hash).replace(/^#/,'');
    let target;try{target=document.getElementById(decodeURIComponent(id));}catch{return false;}
    if(!target)return false;
    stop();const token=generation;
    if(updateHistory&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
    const from=window.scrollY,to=destination(target),distance=Math.abs(to-from);
    expectedY=from;
    if(motion.matches||distance<2){window.scrollTo(0,to);focusSection(target);return true;}
    const duration=Math.min(1900,Math.max(800,650+Math.sqrt(distance)*15));
    const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    let started;
    root.classList.add('is-navigating');
    function step(now){
      if(token!==generation)return;
      if(started===undefined)started=now;
      const progress=Math.min(1,(now-started)/duration);
      expectedY=from+(to-from)*ease(progress);
      window.scrollTo(0,expectedY);
      if(progress<1){frame=requestAnimationFrame(step);return;}
      frame=0;root.classList.remove('is-navigating');
      // Account for font or image layout changes without a second navigation.
      window.scrollTo(0,destination(target));focusSection(target);
    }
    frame=requestAnimationFrame(step);return true;
  }
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href]');if(!link||link.hasAttribute('download')||link.target&&link.target!=='_self')return;
    const url=new URL(link.href,location.href);
    if(url.origin!==location.origin||url.pathname!==location.pathname||url.search!==location.search||!url.hash)return;
    let target;try{target=document.getElementById(decodeURIComponent(url.hash.slice(1)));}catch{return;}
    if(target){event.preventDefault();go(url.hash);}
  });
  // Only link-driven scrolling is animated. A touch or wheel always wins.
  window.addEventListener('touchstart',stop,{passive:true});
  window.addEventListener('touchmove',stop,{passive:true});
  window.addEventListener('scroll',()=>{if(frame&&Math.abs(window.scrollY-expectedY)>3)stop();},{passive:true});
  window.addEventListener('wheel',stop,{passive:true});
  window.addEventListener('pointerdown',stop,{passive:true});
  document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(e.key))stop();});
  window.addEventListener('pagehide',stop);window.addEventListener('popstate',stop);
  motion.addEventListener('change',stop);
  return {go,stop};
})();
