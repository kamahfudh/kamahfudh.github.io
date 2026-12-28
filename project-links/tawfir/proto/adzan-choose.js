/* Tawfir · Full-screen adzan chooser.
   Shared by Prayer settings (prayer.html) and Settings (settings.html).
   AZC.open(onClose) slides a full screen over #app; choice saved in localStorage:
   wan-adzan-v (design number used by adzan.html), wan-adzan-on ("1"/"0"). */
(function(){
const LIST=[
 [4,'Ring','A large clock inside a ring that fills as the adzan plays.'],
 [5,'Kaligrafi','The prayer name in large Arabic script with a slow shimmer.'],
 [9,'Lafaz','Each line of the adzan in Arabic, Rumi and English as it plays.'],
 [11,'Monolith','The prayer name set huge across the prayer’s colour.'],
 [12,'Portal','A rounded window onto the sky, the sun or moon moving inside.'],
 [20,'Stencil','The clock fills the screen, its digits cut out of the sky.'],
 [27,'Dot','The prayer name with a glowing dot and one clear Stop button.'],
 [28,'Watermark','A live “Adzan is playing” chip over a drifting Tawfir mark.'],
 [16,'Eclipse','The clock sits in a dark disc ringed by a turning corona.']];
const PR=['Subuh','Zohor','Asar','Maghrib','Isyak'];
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const cur=()=>{const v=+get('wan-adzan-v',4);return LIST.some(d=>d[0]===v)?v:4};
const nameOf=v=>(LIST.find(d=>d[0]===v)||LIST[0])[1];
const isOn=()=>get('wan-adzan-on','1')==='1';
const summary=()=>isOn()?nameOf(cur()):'Off · banner only';

const css=`
.azc{position:absolute;inset:0;z-index:72;background:radial-gradient(90% 40% at 85% 0%,var(--glowA,rgba(211,60,142,.2)),transparent 70%),var(--bg,#07060D);color:var(--tx);overflow-y:auto;scrollbar-width:none;transform:translateX(100%);transition:transform .38s cubic-bezier(.32,.72,0,1);font-family:var(--disp,Urbanist,system-ui,sans-serif)}
.azc::-webkit-scrollbar{display:none}.azc.on{transform:none}
.azc *{box-sizing:border-box}
.azc button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.azc .ah{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:12px;padding:calc(14px + env(safe-area-inset-top)) 16px 12px;background:transparent;transition:background .3s,box-shadow .3s,-webkit-backdrop-filter .3s,backdrop-filter .3s}
.azc .ah.frost{background:color-mix(in srgb,var(--bg,#07060D) 62%,transparent);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);box-shadow:0 1px 0 var(--g-edge,var(--edge))}
.azc .ah>span{width:42px;flex:none}
.azc .ah h1{flex:1;text-align:center;font-family:var(--disp);font-size:18px;font-weight:800;letter-spacing:-.01em}
.azc .bk{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--g-fill,var(--glass));box-shadow:inset 0 1px 0 var(--g-spec,transparent),inset 0 0 0 1px var(--g-edge,var(--edge));-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);transition:transform .18s cubic-bezier(.16,1,.3,1)}.azc .bk:active{transform:scale(.94)}
.azc .bk svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.azc .in{padding:0 16px 120px}
.azc .stage{position:relative;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;padding:8px 0 4px}
.azc .stage::before{content:"";position:absolute;top:10%;left:50%;width:300px;height:300px;margin-left:-150px;border-radius:50%;background:radial-gradient(circle,var(--azg,rgba(160,143,255,.35)),transparent 65%);filter:blur(10px);pointer-events:none;transition:background .4s}
.azc .hero{position:relative;width:184px;height:398px;border-radius:34px;overflow:hidden;background:#000;box-shadow:0 0 0 5px #0B0A10,0 0 0 6px rgba(255,255,255,.14),0 30px 60px -24px rgba(0,0,0,.7)}
.azc .hero iframe,.azc .th iframe,.azc .fs iframe{position:absolute;left:0;top:0;width:390px;height:844px;border:0;transform-origin:0 0;pointer-events:none}
.azc .hero .isl{position:absolute;z-index:2;top:7px;left:50%;width:56px;height:16px;margin-left:-28px;border-radius:10px;background:#000}
.azc .pvh{display:flex;align-items:center;justify-content:space-between;margin:22px 4px 10px}
.azc .pvh>b{font-size:13px;font-weight:800;color:var(--tx-3)}
.azc .md{position:relative;display:flex;padding:3px;border-radius:999px;background:var(--glass);box-shadow:inset 0 0 0 1px var(--edge)}
.azc .md::before{content:"";position:absolute;top:3px;left:3px;width:36px;height:30px;border-radius:999px;background:var(--tx);transition:transform .35s cubic-bezier(.34,1.3,.64,1)}
.azc .md[data-m=dark]::before{transform:translateX(36px)}
.azc .md button{position:relative;z-index:1;width:36px;height:30px;display:grid;place-items:center;color:var(--tx-2);transition:color .25s}
.azc .md button svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.azc .md[data-m=light] [data-m=light],.azc .md[data-m=dark] [data-m=dark]{color:var(--bg,#07060D)}
.azc .pt{position:relative;display:grid;grid-template-columns:repeat(5,1fr);padding:5px;border-radius:24px;background:var(--glass);box-shadow:inset 0 0 0 1px var(--edge)}
.azc .pt .ind{position:absolute;top:5px;bottom:5px;left:5px;width:calc((100% - 10px)/5);border-radius:19px;background:linear-gradient(160deg,var(--o1),var(--o2));box-shadow:0 10px 22px -10px var(--o2),inset 0 1px 0 rgba(255,255,255,.35);transform:translateX(calc(var(--i,0)*100%));transition:transform .45s cubic-bezier(.34,1.25,.64,1),background .3s}
.azc .pt button{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 0 9px;font-size:11.5px;font-weight:800;color:var(--tx-2);transition:color .25s}
.azc .pt button:focus:not(:focus-visible){outline:none}
.azc .pt button:focus-visible{outline:2px solid var(--tx);outline-offset:-3px;border-radius:19px}
.azc .pt .pe{display:block;width:34px;height:32px;transition:transform .35s cubic-bezier(.34,1.4,.64,1)}
.azc .pt .pe svg{display:block;width:100%;height:100%;overflow:visible}
.azc .pt .pe svg,.azc .pt .pe svg *{animation:none!important}
.azc .pt button[aria-pressed=true] .pe{transform:scale(1.14) translateY(-1px);filter:drop-shadow(0 4px 8px rgba(0,0,0,.25))}
.azc .pt button{gap:4px!important;padding:8px 0 9px!important}
.azc .pt button i{width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.75),transparent 45%),linear-gradient(160deg,var(--a),var(--b));box-shadow:0 0 0 1.5px rgba(255,255,255,.18),0 4px 10px -3px var(--b);transition:transform .3s}
.azc .pt button[aria-pressed=true]{color:#fff}.azc .pt button[aria-pressed=true] i{transform:scale(1.12);box-shadow:0 0 0 2px rgba(255,255,255,.85)}
.azc .car.drag{scroll-snap-type:none;cursor:grabbing}.azc .car{cursor:grab}
.azc .car{position:relative;min-width:0;justify-self:stretch;display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:0 -16px;padding:18px calc(50% - 92px) 10px;-webkit-overflow-scrolling:touch}
.azc .car::-webkit-scrollbar{display:none}
.azc .sl{position:relative;flex:none;width:184px;height:398px;border-radius:34px;overflow:hidden;background:#000;scroll-snap-align:center;box-shadow:0 0 0 5px #0B0A10,0 0 0 6px rgba(255,255,255,.14),0 30px 60px -24px rgba(0,0,0,.7);transform:scale(.86);opacity:.45;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .35s}
.azc .sl.c{transform:none;opacity:1}
.azc .sl iframe{position:absolute;left:0;top:0;width:390px;height:844px;border:0;transform-origin:0 0;transform:scale(.4718);pointer-events:none}
.azc .sl .isl{position:absolute;z-index:2;top:7px;left:50%;width:56px;height:16px;margin-left:-28px;border-radius:10px;background:#000}
.azc .sl .ck{display:none}.azc .sl .ck svg{width:15px;height:15px}
.azc .sl.sel .ck{transform:scale(1)}
.azc .dots{display:flex;justify-content:center;gap:6px;margin-top:10px}
.azc .dots i{width:6px;height:6px;border-radius:3px;background:var(--tx-3);opacity:.5;transition:width .3s,opacity .3s,background .3s}
.azc .dots i.c{width:20px;opacity:1;background:var(--tx)}
.azc .dots i.sel:not(.c){background:#D33C8E;opacity:1}
.azc .acts{display:flex;justify-content:center;gap:10px;margin-top:16px}
.azc .use{height:48px;padding:0 24px;border-radius:999px;display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:800;background:#F6F4FF;color:#14111F;box-shadow:0 14px 30px -16px rgba(0,0,0,.6);transition:background .2s,color .2s}
.azc .use svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.azc .use.is{background:var(--glass);color:var(--tx);box-shadow:inset 0 0 0 1px var(--edge)}
.azc .pv2{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:var(--glass);box-shadow:inset 0 0 0 1px var(--edge)}
.azc .pv2 svg{width:18px;height:18px;fill:currentColor}
.device[data-mode=light] .azc .sl{box-shadow:0 0 0 5px #fff,0 0 0 6px rgba(16,21,47,.1),0 30px 60px -24px rgba(16,21,47,.45)}
.device[data-mode=light] .azc .use:not(.is){background:#14111F;color:#fff}
.azc .hn{margin-top:14px;text-align:center}
.azc .hn small{display:block;font-size:12px;font-weight:800;color:var(--tx-3);letter-spacing:.02em}
.azc .hn b{display:block;margin-top:4px;font-size:30px;font-weight:900;letter-spacing:-.035em;line-height:1}
.azc .hn p{margin:8px auto 0;max-width:280px;font-size:14px;font-weight:600;line-height:1.45;color:var(--tx-2)}
.azc .pv{margin-top:16px;height:46px;padding:0 22px;border-radius:999px;display:inline-flex;align-items:center;gap:8px;font-size:15px;font-weight:800;background:#F6F4FF;color:#14111F;box-shadow:0 14px 30px -16px rgba(0,0,0,.6)}
.azc .pv svg{width:16px;height:16px;fill:currentColor}
.azc .sh{display:flex;justify-content:space-between;align-items:baseline;margin:26px 4px 12px}
.azc .sh h2{font-size:18px;font-weight:900;letter-spacing:-.02em}
.azc .sh span{font-size:12.5px;font-weight:700;color:var(--tx-3)}
.azc .gr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 12px}
.azc .op{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}
.azc .th{position:relative;width:100%;aspect-ratio:390/844;border-radius:18px;overflow:hidden;background:#111;box-shadow:inset 0 0 0 1px var(--edge),0 12px 24px -16px rgba(0,0,0,.6);transition:transform .2s cubic-bezier(.22,1,.36,1)}
.azc .op:active .th{transform:scale(.96)}
.azc .th::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);transition:box-shadow .2s}
.azc .op[aria-checked=true] .th::after{box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px rgba(0,0,0,.35)}
.azc .ck{position:absolute;z-index:2;right:6px;bottom:6px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#FF3B57,#D33C8E 55%,#A08FFF);box-shadow:0 0 0 2px #fff;transform:scale(0);transition:transform .25s cubic-bezier(.34,1.56,.64,1)}
.azc .ck svg{width:13px;height:13px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.azc .op[aria-checked=true] .ck{transform:scale(1)}
.azc .op b{margin-top:8px;font-size:13.5px;font-weight:800;letter-spacing:-.01em}
.azc .op small{font-size:11px;font-weight:700;color:var(--tx-3)}
.azc .cardr{display:flex;align-items:center;gap:12px;margin-top:6px;padding:14px 16px;border-radius:22px;background:var(--glass);box-shadow:inset 0 0 0 1px var(--edge)}
.azc .cardr>span{flex:1}.azc .cardr b{display:block;font-size:15.5px;font-weight:800}.azc .cardr small{display:block;margin-top:2px;font-size:12.5px;font-weight:600;color:var(--tx-3)}
.azc .tg{position:relative;width:50px;height:30px;border-radius:999px;background:rgba(255,255,255,.16);flex:none;transition:background .25s}
.azc .tg::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3);transition:transform .25s cubic-bezier(.34,1.4,.64,1)}
.azc .tg[aria-checked=true]{background:linear-gradient(90deg,#FF3B57,#D33C8E 55%,#A08FFF)}.azc .tg[aria-checked=true]::after{transform:translateX(20px)}
.azc .dim{opacity:.38;pointer-events:none;filter:saturate(.4);transition:opacity .3s}
.azc .note{margin:18px 4px 0;font-size:12.5px;font-weight:600;line-height:1.5;color:var(--tx-3)}
.azc .fs{position:absolute;inset:0;z-index:5;background:#000;opacity:0;pointer-events:none;transition:opacity .3s}
.azc .fs.on{opacity:1;pointer-events:auto}.azc .fs.on iframe{pointer-events:auto}
.azc .fsb{position:absolute;z-index:2;top:calc(env(safe-area-inset-top) + 8px);left:16px;right:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;pointer-events:none}
.azc .fsb>*{pointer-events:auto;height:36px;padding:0 14px;border-radius:999px;display:inline-flex;align-items:center;font-size:13px;font-weight:800;color:#fff;background:rgba(14,12,22,.62);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
.azc .fsb button{background:#fff;color:#14111F;box-shadow:0 8px 20px -10px rgba(0,0,0,.6)}
.device[data-mode=light] .azc .hero{box-shadow:0 0 0 5px #fff,0 0 0 6px rgba(16,21,47,.1),0 30px 60px -24px rgba(16,21,47,.45)}
.device[data-mode=light] .azc .pv{background:#14111F;color:#fff}
.device[data-mode=light] .azc .tg{background:rgba(16,21,47,.14)}
.device[data-mode=light] .azc .op[aria-checked=true] .th::after{box-shadow:inset 0 0 0 3px #14111F,inset 0 0 0 5px rgba(255,255,255,.6)}
@media (prefers-reduced-motion:reduce){.azc,.azc .fs{transition:none}}`;
const GLOW={Subuh:'rgba(255,150,170,.38)',Zohor:'rgba(90,170,255,.4)',Asar:'rgba(255,170,80,.38)',Maghrib:'rgba(255,100,120,.38)',Isyak:'rgba(110,139,255,.36)'};
const ORB={"Subuh": ["#F0A0B4", "#6A4C9C"], "Zohor": ["#6FB2FF", "#1F4FC2"], "Asar": ["#F2B45C", "#B4552E"], "Maghrib": ["#F58A78", "#B23A73"], "Isyak": ["#7C8CF0", "#1E2A6E"]};
const CK='<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
let el,P,M,onClose;
const app=()=>document.getElementById('app');
const light=()=>app()&&app().dataset.mode==='light';
const src=v=>`adzan.html?v=${v}&p=${P}${M==='light'?'&m=light':''}`;
let ci=0;
function fit(){if(!el)return;const f=el.querySelector('.fs');if(f.clientWidth)f.querySelector('iframe').style.transform=`scale(${f.clientWidth/390})`}
function info(){const d=LIST[ci],v=cur(),sel=d[0]===v;
  el.style.setProperty('--azg',GLOW[P]);
  el.querySelectorAll('.sl').forEach((x,i)=>{x.classList.toggle('c',i===ci);x.classList.toggle('sel',+x.dataset.v===v);x.setAttribute('aria-checked',+x.dataset.v===v)});
  el.querySelectorAll('.dots i').forEach((x,i)=>{x.classList.toggle('c',i===ci);x.classList.toggle('sel',LIST[i][0]===v)});
  el.querySelector('.hn small').textContent=sel?'Your adzan screen':`${ci+1} of ${LIST.length}`;
  el.querySelector('.hn b').textContent=d[1];el.querySelector('.hn p').textContent=d[2];
  const u=el.querySelector('.use');u.classList.toggle('is',sel);u.innerHTML=sel?CK.replace('<svg','<svg')+'Selected':'Use '+d[1];
  const on=isOn();el.querySelector('.tg').setAttribute('aria-checked',on);el.querySelectorAll('.dz').forEach(x=>x.classList.toggle('dim',!on));
  el.querySelector('.cardr small').textContent=on?'Opens over your lock screen at adzan time':'Only a notification banner at adzan time'}
const paint=info;
function goTo(i,smooth){const c=el.querySelector('.car'),sl=c.children[i];c.scrollTo({left:sl.offsetLeft-(c.clientWidth-sl.offsetWidth)/2,behavior:smooth?'smooth':'auto'});ci=i;info()}
function thumbs(){el.querySelectorAll('.sl').forEach(o=>{o.querySelector('iframe').src=src(o.dataset.v)});
  el.querySelectorAll('.pt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===P));
  const pt=el.querySelector('.pt');pt.style.setProperty('--i',PR.indexOf(P));pt.style.setProperty('--o1',ORB[P][0]);pt.style.setProperty('--o2',ORB[P][1]);
  el.querySelector('.md').dataset.m=M}
function build(){
  if(!document.getElementById('azc-css')){const s=document.createElement('style');s.id='azc-css';s.textContent=css;document.head.appendChild(s)}
  el=document.createElement('section');el.className='azc';el.setAttribute('role','dialog');el.setAttribute('aria-label','Full-screen adzan');
  el.innerHTML=`<header class="ah"><button class="bk" data-az="back" aria-label="Back"><svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button><h1>Full-screen adzan</h1><span></span></header>
  <div class="in">
   <div class="cardr"><span><b>Show full-screen adzan</b><small></small></span><button class="tg" role="switch" data-az="on" aria-label="Show full-screen adzan"></button></div>
   <div class="dz">
    <div class="pvh"><b>Preview</b><div class="md" role="group" aria-label="Preview theme"><button data-m="light" aria-label="Light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><button data-m="dark" aria-label="Dark"><svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></button></div></div>
    <div class="pt" role="group" aria-label="Preview prayer"><span class="ind"></span>${PR.map(p=>`<button data-p="${p}" style="--a:${ORB[p][0]};--b:${ORB[p][1]}"><span class="pe">${window.prayerEmblem?prayerEmblem(p,'azc'+p):'<i></i>'}</span>${p}</button>`).join('')}</div>
    <div class="stage" style="margin-top:4px"><div class="car" role="radiogroup" aria-label="Adzan screen designs">${LIST.map(([v,n])=>`<div class="sl" data-v="${v}" role="radio" aria-label="${n}"><span class="isl"></span><iframe loading="lazy" title="${n}" tabindex="-1"></iframe><span class="ck">${CK}</span></div>`).join('')}</div>
     <div class="dots">${LIST.map(()=>'<i></i>').join('')}</div>
     <div class="hn"><small></small><b></b><p></p></div>
     <div class="acts"><button class="use" data-az="use"></button><button class="pv2" data-az="full" aria-label="Preview full screen"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></div></div>
<p class="note">The screen follows each prayer’s colours and your light or dark theme. Stop and snooze always work from the lock screen.</p>
   </div>
  </div>
  <div class="fs" aria-hidden="true"><iframe title="Adzan full screen preview"></iframe><div class="fsb"><span>Preview · try Stop and Snooze</span><button data-az="fsx">Close</button></div></div>`;
  app().appendChild(el);
  el.addEventListener('click',e=>{const t=e.target.closest('[data-az],.sl,.pt button,.md button,.dots i');if(!t)return;
    if(t.classList.contains('sl')){const i=[...t.parentNode.children].indexOf(t);if(i!==ci)return goTo(i,true)}
    if(t.matches('.dots i'))return goTo([...t.parentNode.children].indexOf(t),true);
    if(t.dataset.p){if(P!==t.dataset.p){P=t.dataset.p;thumbs();paint()}return}
    if(t.dataset.m){if(M!==t.dataset.m){M=t.dataset.m;thumbs()}return}
    if(t.dataset.az==='use'){const v=LIST[ci][0];if(v===cur())return;set('wan-adzan-v',v);info();window.toast&&toast(LIST[ci][1]+' is your adzan screen');return}
    const a=t.dataset.az;
    if(a==='back')return close();
    if(a==='on'){set('wan-adzan-on',isOn()?'0':'1');paint();return}
    if(a==='full'){const fs=el.querySelector('.fs');fs.querySelector('iframe').src=src(LIST[ci][0]);fs.classList.add('on');fs.setAttribute('aria-hidden','false');requestAnimationFrame(fit);return}
    if(a==='fsx'){const fs=el.querySelector('.fs');fs.classList.remove('on');fs.setAttribute('aria-hidden','true');setTimeout(()=>{fs.querySelector('iframe').src='about:blank'},300)}});
  const ah=el.querySelector('.ah');el.addEventListener('scroll',()=>ah.classList.toggle('frost',el.scrollTop>6),{passive:true});
  const car=el.querySelector('.car');let st;car.addEventListener('scroll',()=>{const mid=car.scrollLeft+car.clientWidth/2;let b=0,bd=1e9;[...car.children].forEach((x,i)=>{const d=Math.abs(x.offsetLeft+x.offsetWidth/2-mid);if(d<bd){bd=d;b=i}});if(b!==ci){ci=b;info()}},{passive:true});
  let dx=null,sx=0,moved=false,c0=0;
  car.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dx=e.clientX;sx=car.scrollLeft;moved=false;c0=ci;car.classList.add('drag');car.setPointerCapture(e.pointerId)});
  car.addEventListener('pointermove',e=>{if(dx===null)return;const d=e.clientX-dx;if(Math.abs(d)>4)moved=true;car.scrollLeft=sx-d});
  const end=e=>{if(dx===null)return;const d=e.clientX-dx;dx=null;car.classList.remove('drag');
    let i=ci;if(i===c0&&Math.abs(d)>40)i=Math.max(0,Math.min(LIST.length-1,c0+(d<0?1:-1)));goTo(i,true)};
  car.addEventListener('pointerup',end);car.addEventListener('pointercancel',end);
  car.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  window.addEventListener('resize',fit)}
function open(cb){onClose=cb;M=light()?'light':'dark';P=PR.includes(app().dataset.prayer)?app().dataset.prayer:'Maghrib';
  if(!el)build();thumbs();el.scrollTop=0;el.querySelector('.ah').classList.remove('frost');
  requestAnimationFrame(()=>{goTo(Math.max(0,LIST.findIndex(d=>d[0]===cur())),false);requestAnimationFrame(()=>el.classList.add('on'))})}
function close(){el.classList.remove('on');setTimeout(()=>{el.querySelectorAll('iframe').forEach(f=>f.src='about:blank')},400);onClose&&onClose()}
window.AZC={open,close,summary,current:cur,isOn,LIST};
})();
