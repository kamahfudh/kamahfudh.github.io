/* Tawfir dark mode "Night glass" (user pick, Nov 2026): every large bright gradient card (heroes,
   quest card, member card, campaign/event art, ways-to-give…) becomes dark glass carrying only a SOFT
   tint of its own colours. Light mode is untouched. Works on cards drawn later by JS too.
   Reads each card's real gradient, mixes every stop into the Tawfir ink, and serves the result
   through --ngbg so switching to light mode instantly restores the original. */
(function(){
  const st=document.createElement('style');st.textContent=`
/* ===== Light mode "Day glass" v2 (user: make everything visibly glass): translucent frosted panels with
   a bright specular rim, over a colour field that runs the whole length of the page (background scrolls with
   the content, so every card has colour behind it). Selected chips stay solid. */
.device[data-mode=light] .screen{background:radial-gradient(90% 22% at 50% 0%,rgba(211,60,142,.07),transparent 70%),#F6F5FA!important;background-attachment:local!important}
.device[data-mode=light] :is(.glass:not(.fx),.search,.ibtn,.back,.hbtn,.fbtn,.tpick,.kseg,.allrc,.seg,.chip:not([aria-pressed=true]),.bell,.sec:has(>.grid)){background:linear-gradient(160deg,rgba(255,255,255,.64),rgba(255,255,255,.26) 52%,rgba(255,255,255,.42))!important;-webkit-backdrop-filter:blur(24px) saturate(2)!important;backdrop-filter:blur(24px) saturate(2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.95),inset 1px 0 0 rgba(255,255,255,.55),inset 0 -1px 0 rgba(255,255,255,.3),0 0 0 1px rgba(255,255,255,.7),0 0 0 1.5px rgba(28,21,101,.05),0 18px 38px -24px rgba(28,21,101,.32)!important}
.device[data-mode=light] :is(.chip,.ibtn,.back,.hbtn,.fbtn,.bell):not([aria-pressed=true]){box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 0 0 1px rgba(255,255,255,.7),0 0 0 1.5px rgba(28,21,101,.06),0 8px 18px -12px rgba(28,21,101,.32)!important}
.device[data-mode=light] .glass .glass:not(.fx){background:rgba(255,255,255,.4)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 0 0 1px rgba(255,255,255,.6)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
.device[data-mode=light] .bs{background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(248,247,252,.9))!important;-webkit-backdrop-filter:blur(30px) saturate(1.9)!important;backdrop-filter:blur(30px) saturate(1.9)!important;box-shadow:inset 0 1px 0 #fff,0 -20px 50px -24px rgba(28,21,101,.3)!important}
.device[data-mode=light] .bs .glass{background:rgba(255,255,255,.62)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(28,21,101,.07)!important}
.device[data-mode=light] .seg .ind{background:#fff!important;box-shadow:0 1px 2px rgba(16,21,47,.1),0 4px 10px -3px rgba(16,21,47,.16)!important}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.device[data-mode=light] :is(.glass,.search,.sec:has(>.grid)){background:#fff!important}}
.device:not([data-mode=light]) .ng{background:var(--ngbg)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 0 0 1px rgba(255,255,255,.07),0 30px 60px -34px rgba(0,0,0,.8)!important}`;
  document.head.appendChild(st);
  const INK=[20,18,28],INK2=[13,11,20];
  const mix=(c,k,b)=>`rgb(${c.map((v,i)=>Math.round(v*k+b[i]*(1-k))).join(',')})`;
  const sat=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;return{s:d===0?0:d/(1-Math.abs(2*l-1)),l}};
  function soften(el){
    const dev=el.closest('.device,#app');if(!dev||dev.dataset.mode==='light')return;
    if(el.classList.contains('ng')||el.closest('.tabs,.ng,[data-ng-skip]'))return; // data-ng-skip: real scenes (e.g. the prayer sky) keep their colour
    const cs=getComputedStyle(el),bg=cs.backgroundImage;
    if(!bg||bg==='none'||bg.includes('url(')||!bg.includes('linear-gradient'))return;
    if(cs.webkitBackgroundClip==='text'||cs.backgroundClip==='text')return; // gradient-filled text (e.g. surah calligraphy), not a card
    const r=el.getBoundingClientRect();if(r.width<90||r.height<50)return;
    const lin=bg.slice(bg.indexOf('linear-gradient'));
    const cols=[...lin.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/g)].filter(m=>m[4]===undefined||+m[4]>.6).map(m=>[+m[1],+m[2],+m[3]]);
    if(cols.length<2)return;
    if(!cols.some(c=>{const h=sat(c);return h.s>.35&&h.l>.22}))return; // already dark/neutral
    const ang=(lin.match(/linear-gradient\(\s*([\d.]+deg)/)||[])[1]||'165deg';
    const a=cols[0],b=cols[cols.length-1];
    el.style.setProperty('--ngbg',`radial-gradient(90% 60% at 12% 0%,${mix(a,.34,INK).replace('rgb','rgba').replace(')',',.9)')},transparent 70%),linear-gradient(${ang},${mix(a,.26,INK)},${mix(b,.15,INK2)})`);
    el.classList.add('ng')}
  function run(){document.querySelectorAll('.device *, #app *').forEach(el=>{if(el.children.length>200)return;const t=el.tagName;if(t==='svg'||t==='path'||t==='I'||t==='B'||t==='SPAN'&&!el.className)return;soften(el)})}
  /* a mode switch to dark (settings toggle) re-runs it */
  const go=()=>{run();let q=0;const again=()=>{if(q)return;q=setTimeout(()=>{q=0;run()},120)};
    new MutationObserver(again).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-mode']});
    /* prayer colours glide in over ~1.2s on load: re-read every card once they've settled */
    setTimeout(()=>{document.querySelectorAll('.ng').forEach(e=>e.classList.remove('ng'));run()},1500)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* ===== Success pop-ups, app-wide (Dec 2026): gradient ring + gradient tick, white pill main action, glass secondary ===== */
(function(){
  const css=`
.okmark{position:relative;background:radial-gradient(circle,rgba(211,60,142,.16),transparent 72%)!important;box-shadow:0 0 44px -8px rgba(211,60,142,.5)!important}
.okmark::before{content:"";position:absolute;inset:0;border-radius:50%;padding:3px;background:linear-gradient(0deg,#FF3B57,#D33C8E 55%,#A08FFF);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.okmark svg{position:relative;stroke:url(#tfOkG)!important;stroke-width:3.4!important;overflow:visible;width:52%!important;height:52%!important}
.device[data-mode=light] .okmark{background:radial-gradient(circle,rgba(211,60,142,.1),transparent 72%)!important;box-shadow:0 0 36px -10px rgba(211,60,142,.35)!important}
.bs:has(.okmark) .cta:not([data-close]):not(.ghostb){height:54px;border-radius:999px;background:#F4F2F8!important;color:#0E0D1A!important;box-shadow:0 14px 28px -16px rgba(0,0,0,.7)!important;font-size:15.5px}
.device[data-mode=light] .bs:has(.okmark) .cta:not([data-close]):not(.ghostb){background:#10152F!important;color:#fff!important}
.bs:has(.okmark) .cta[data-close],.bs:has(.okmark) .ghostb{height:52px;border-radius:999px;background:rgba(255,255,255,.07)!important;color:var(--tx)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)!important}
.device[data-mode=light] .bs:has(.okmark) .cta[data-close],.device[data-mode=light] .bs:has(.okmark) .ghostb{background:#fff!important;box-shadow:inset 0 0 0 1px rgba(16,21,47,.1)!important}
.done-panel h3{letter-spacing:-.02em}
.bs:has(.okmark) button.cta:only-of-type{height:54px;border-radius:999px;background:#F4F2F8!important;color:#0E0D1A!important;box-shadow:0 14px 28px -16px rgba(0,0,0,.7)!important}
.device[data-mode=light] .bs:has(.okmark) button.cta:only-of-type{background:#10152F!important;color:#fff!important}
`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const put=()=>{if(document.getElementById('tfOkDefs'))return;const d=document.createElement('div');d.id='tfOkDefs';d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML='<svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="tfOkG" gradientUnits="userSpaceOnUse" x1="4" y1="12" x2="20" y2="12"><stop offset="0" stop-color="#FF3B57"/><stop offset=".5" stop-color="#D33C8E"/><stop offset="1" stop-color="#A08FFF"/></linearGradient></defs></svg>';document.body.appendChild(d)};
  if(document.body)put();else document.addEventListener('DOMContentLoaded',put);
})();

/* ===== Success tick animation, same sequence as the login success screen:
   the gradient ring draws itself, then the tick draws, then a small burst of sparks. Replays every time a pop-up opens. ===== */
(function(){
  const css=`
.okmark{animation:none!important}
.okmark::before{display:none!important}
.okmark::after{display:none!important;content:none!important}
.okmark .okr{position:absolute;inset:0;width:100%!important;height:100%!important;transform:rotate(-90deg);overflow:visible}
.okmark .okr circle{fill:none;stroke:url(#tfOkR);stroke-width:3;stroke-linecap:round;stroke-dasharray:302;stroke-dashoffset:302}
.bs .okmark>svg:not(.okr) path,.okmark>svg:not(.okr) path{stroke-dasharray:40;stroke-dashoffset:40;animation:none}
.okmark .okb{position:absolute;inset:0;pointer-events:none}
.okmark .okb i{position:absolute;left:50%;top:50%;width:6px;height:6px;border-radius:50%;opacity:0}
.okmark.okplay .okr circle{animation:okRing .75s .1s cubic-bezier(.16,1,.3,1) forwards}
.bs .okmark.okplay>svg:not(.okr) path,.okmark.okplay>svg:not(.okr) path{animation:okTick .45s .7s cubic-bezier(.16,1,.3,1) forwards}
.okmark.okplay .okb i{animation:okBurst .9s 1s cubic-bezier(.16,1,.3,1) forwards}
.okmark.okplay{animation:okGlow .6s .9s ease-out both!important}
@keyframes okRing{to{stroke-dashoffset:0}}
@keyframes okTick{to{stroke-dashoffset:0}}
@keyframes okBurst{0%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(.4)}}
@keyframes okGlow{0%{box-shadow:0 0 0 0 rgba(211,60,142,.0)}50%{box-shadow:0 0 50px -4px rgba(211,60,142,.6)}100%{box-shadow:0 0 44px -8px rgba(211,60,142,.45)}}
@media (prefers-reduced-motion:reduce){.okmark .okr circle,.okmark>svg:not(.okr) path{animation:none!important;stroke-dashoffset:0!important}.okmark .okb{display:none}}
`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const COL=['#FF3B57','#D33C8E','#A08FFF','#FFB3CC','#FF7FA8','#C9BEFF'];
  function defs(){if(document.getElementById('tfOkR'))return;const d=document.getElementById('tfOkDefs');if(!d)return;
    d.querySelector('defs').insertAdjacentHTML('beforeend','<linearGradient id="tfOkR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#A08FFF"/><stop offset=".45" stop-color="#D33C8E"/><stop offset="1" stop-color="#FF3B57"/></linearGradient>')}
  function upgrade(m){if(m.dataset.okUp)return;m.dataset.okUp=1;defs();
    m.insertAdjacentHTML('afterbegin','<svg class="okr" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/></svg>');
    const b=document.createElement('span');b.className='okb';b.setAttribute('aria-hidden','true');
    b.innerHTML=Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2,r=58+(i%3)*10;return `<i style="--x:${(Math.cos(a)*r).toFixed(0)}px;--y:${(Math.sin(a)*r).toFixed(0)}px;background:${COL[i%COL.length]}"></i>`}).join('');m.appendChild(b)}
  function play(m){upgrade(m);m.classList.remove('okplay');void m.offsetWidth;m.classList.add('okplay')}
  function visible(m){const bs=m.closest('.bs');return !bs||bs.classList.contains('on')}
  function scan(root){(root.querySelectorAll?root:document).querySelectorAll('.okmark').forEach(m=>{upgrade(m);if(visible(m)&&!m.classList.contains('okplay'))play(m)})}
  const go=()=>{scan(document);new MutationObserver(ms=>{ms.forEach(x=>{
      if(x.type==='attributes'&&x.target.classList&&x.target.classList.contains('bs')){const on=x.target.classList.contains('on');x.target.querySelectorAll('.okmark').forEach(m=>{if(on)play(m);else m.classList.remove('okplay')})}
      x.addedNodes&&x.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.classList.contains('okmark'))scan(n.parentNode);else if(n.querySelector&&n.querySelector('.okmark'))scan(n)})})})
    .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

/* tab bar, light mode: the active tab wears the Tawfir gradient (was theme blue), the lens a soft brand tint */
(function(){
  const css=`.device[data-mode=light] .tab[aria-current=page]:not(:has(svg.wm)){color:#C2307F!important}
.device[data-mode=light] .tab[aria-current=page] svg:not(.wm){stroke:url(#tfTabG)!important}
.device[data-mode=light] .tab[aria-current=page] svg:not(.wm) .fillon{fill:url(#tfTabG)!important}
.device[data-mode=light] .tabs .lens::before{background:linear-gradient(180deg,rgba(211,60,142,.07),rgba(160,143,255,.14))!important}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const put=()=>{if(document.getElementById('tfTabDefs'))return;const d=document.createElement('div');d.id='tfTabDefs';d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML='<svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="tfTabG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF3B57"/><stop offset=".5" stop-color="#D33C8E"/><stop offset="1" stop-color="#A08FFF"/></linearGradient></defs></svg>';
    document.body.appendChild(d)};
  document.body?put():document.addEventListener('DOMContentLoaded',put);
})();

/* Tawfir controls everywhere (user: "check everything that is still not Tawfir style"):
   switches wear the brand gradient (were green), main buttons are the Tawfir pill (white in dark, navy in light; were red) */
(function(){
  const css=`.sw[aria-checked=true]{background:linear-gradient(135deg,#FF3B57,#D33C8E 50%,#A08FFF)!important;box-shadow:0 6px 14px -6px rgba(211,60,142,.6)!important}
.device[data-mode=light] .sw[aria-checked=true]{background:linear-gradient(135deg,#FF3B57,#D33C8E 50%,#A08FFF)!important}
.cta:not(.stm):not(.ghost):not([data-keep]){border-radius:999px!important;background:#F4F2F8!important;color:#0E0D1A!important;box-shadow:0 14px 28px -16px rgba(0,0,0,.7)!important}
.cta:not(.stm):not(.ghost):not([data-keep]) svg{stroke:currentColor}
.device[data-mode=light] .cta:not(.stm):not(.ghost):not([data-keep]){background:#10152F!important;color:#fff!important;box-shadow:0 14px 28px -16px rgba(16,21,47,.55)!important}
.cta .spin{border-color:currentColor!important;border-right-color:transparent!important;opacity:.7}
.cta::before{background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.18) 50%,transparent 65%)!important}
.device:not([data-mode=light]) .cta::before{background:linear-gradient(105deg,transparent 35%,rgba(211,60,142,.14) 50%,transparent 65%)!important}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();

/* accent lock: outside Prayer and Home (which follow the prayer time on purpose), accents use the Tawfir brand, not the prayer theme's gold/orange */
(function(){if(/(prayer|home-v6)\.html/.test(location.pathname))return;
  const st=document.createElement('style');st.textContent=`.device{--acc:#F07AB0!important;--acc2:#B9A6FF!important;--accInk:#C2307F!important;--card1:#E8475E!important;--card2:#B23A8E!important;--card3:#4B2E9E!important}`;document.head.appendChild(st)})();

/* hero cards = the Prism card (user pick, as on Profile/Notifications): deep prism + light beams in dark, pale prism + ink in light.
   Not on Home/Prayer (those follow the prayer time). */
(function(){if(/(prayer|home-v6)\.html/.test(location.pathname))return;
  const B='linear-gradient(118deg,transparent 4%,rgba(255,59,87,.42) 12%,transparent 28%),linear-gradient(118deg,transparent 50%,rgba(255,255,255,.10) 54%,transparent 58%),linear-gradient(118deg,transparent 62%,rgba(255,180,210,.10) 64%,transparent 66%),linear-gradient(118deg,transparent 70%,rgba(160,143,255,.46) 84%,transparent 98%)';
  const BL='linear-gradient(118deg,transparent 4%,rgba(255,59,87,.24) 12%,transparent 28%),linear-gradient(118deg,transparent 50%,rgba(255,255,255,.85) 54%,transparent 58%),linear-gradient(118deg,transparent 70%,rgba(160,143,255,.32) 84%,transparent 98%)';
  const css=`.device .hero.hero:not(.prof):not(.td-hero){background:linear-gradient(135deg,#3A1230,#24123C 55%,#141030)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),0 30px 60px -30px rgba(211,60,142,.55)!important}
.device .hero.hero:not(.prof):not(.td-hero)::before{background:${B}!important;-webkit-mask:none!important;mask:none!important;opacity:1!important;filter:blur(5px)}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero){--tx:#10152F;--tx-2:rgba(16,21,47,.72);--tx-3:rgba(16,21,47,.5);color:#10152F!important;background:linear-gradient(135deg,#FFE6EC,#F6EAFB 50%,#E9E8FF)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 1px 2px rgba(16,21,47,.05),0 28px 50px -30px rgba(211,60,142,.45)!important}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero)::before{background:${BL}!important;filter:blur(4px)}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero) :is(h1,h2,h3,b,strong,p,small,span:not(.k):not(.chip):not(.pill)):not([class*="go"]){color:inherit}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero) *{color:#10152F!important;-webkit-text-fill-color:currentColor}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero) :is(p,small){color:rgba(16,21,47,.68)!important}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero) .k{color:#A3307A!important}
.device[data-mode=light] .hero.hero:not(.prof):not(.td-hero) .k i{background:#D33C8E!important}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)})();
