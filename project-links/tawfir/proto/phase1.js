/* Tawfir App Phase 1: only the Phase 1 features are reachable.
   Injected into every page by tools/stage_phase1.py. Links, tiles and rows that lead to a
   page outside Phase 1 are removed; a section left empty is hidden too. */
(()=>{
const OFF=new Set(['activities','announcements','apps','article','badges','bizlist','centre','channel','community','event','events','games','gear','halal','health','khairat','khutbah','levels','membership','mualim','news','rewards','socio','tasmik','niaga']);
const page=u=>{const m=String(u||'').match(/([a-z0-9-]+)\.html/i);return m?m[1].toLowerCase():null};
const off=u=>OFF.has(page(u));
const ATTR=['data-go','data-href','href','data-back'];
const css=document.createElement('style');
css.textContent='.p1-off,[data-cat=khairat]{display:none!important}.lv svg .fg{display:none}'; // no level ring in Phase 1
document.head.appendChild(css);
function sweep(){
  document.querySelectorAll('[data-go],[data-href],a[href]').forEach(el=>{
    if(el.classList.contains('p1-off'))return;
    if(ATTR.some(a=>el.hasAttribute(a)&&off(el.getAttribute(a))))el.classList.add('p1-off');
  });
  // profile: tier card and badges belong to the rewards system (not in Phase 1)
  // dashboard: the Badges rail (includes Kariah Hero) goes too
  ['h-b','h-q','h-k'].forEach(id=>{const x=document.querySelector('section[aria-labelledby="'+id+'"]');if(x)x.classList.add('p1-off')}); // h-q: Daily quests, h-k: Kariah challenge
  document.querySelectorAll('.mile').forEach(m=>{if(/badge/i.test(m.textContent))m.classList.add('p1-off')});
  ['#bdg','.tierc'].forEach(s=>{const e=document.querySelector(s);if(e){const sec=e.closest('.sec');if(sec)sec.classList.add('p1-off')}});
  // a grid or list whose items are all hidden takes its section with it
  document.querySelectorAll('.grid,.group').forEach(g=>{
    const kids=[...g.children];
    if(kids.length&&kids.every(k=>k.classList.contains('p1-off'))){const sec=g.closest('.sec');if(sec)sec.classList.add('p1-off')}
  });
}
// any scripted navigation to a hidden page is ignored
document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('[data-go],[data-href],a[href]');
  if(el&&ATTR.some(a=>el.hasAttribute(a)&&off(el.getAttribute(a)))){e.preventDefault();e.stopImmediatePropagation()}
},true);
const wrap=()=>{if(typeof window.goTo==='function'&&!window.goTo.p1){const g=window.goTo;window.goTo=function(u){if(off(u))return;return g.apply(this,arguments)};window.goTo.p1=1}};
let t=0;const run=()=>{clearTimeout(t);t=setTimeout(()=>{sweep();wrap()},30)};
sweep();wrap();
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
})();
