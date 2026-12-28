/* Prayer emblems from the dashboard (home-v6), plus Subuh dawn, Syuruk and Dhuha. emb(name,uid) returns an <svg>. */
(function(){
const TH={
 Subuh:{acc:'#FFD2B8',acc2:'#FF8FA3',c:['#2E2F7E','#6A4C9C','#D9849A']},
 Syuruk:{acc:'#FFE0B0',acc2:'#FFA36B',c:['#4B3F96','#B4637F','#F2A272']},
 Dhuha:{acc:'#FFEFA8',acc2:'#FFC24D',c:['#6FB0F7','#3D80E2','#2156C4']},
 Zohor:{acc:'#FFE27A',acc2:'#FFC233',c:['#3A86F0','#1F4FC2','#0F2A78']},
 Asar:{acc:'#FFE3A3',acc2:'#FFB547',c:['#E39A3F','#B4552E','#4A1E3A']},
 Maghrib:{acc:'#FFC9A8',acc2:'#FF7F6E',c:['#F0756A','#B23A73','#3A1960']},
 Isyak:{acc:'#D6DEFF',acc2:'#8FA3FF',c:['#1E2A6E','#121A4A','#080C26']}};
const rays=(cx,cy,r1,r2,from,to,n)=>Array.from({length:n},(_,i)=>{const a=(from+(to-from)*i/(n-1))*Math.PI/180;return `<line x1="${(cx+Math.cos(a)*r1).toFixed(1)}" y1="${(cy+Math.sin(a)*r1).toFixed(1)}" x2="${(cx+Math.cos(a)*r2).toFixed(1)}" y2="${(cy+Math.sin(a)*r2).toFixed(1)}"/>`}).join('');
const HZ='<g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M8 66h68"/><path d="M24 73h36" opacity=".6"/></g>';
const SPK=(x,y,s,o)=>`<path class="tw" transform="translate(${x} ${y}) scale(${s})" d="M0-6l1.8 4.2L6 0l-4.2 1.8L0 6l-1.8-4.2L-6 0l4.2-1.8z" fill="#fff" opacity="${o}"/>`;
const EMB={
 Subuh:`<circle cx="42" cy="60" r="40" fill="url(#eglow)"/><g class="rise"><path d="M22 60a20 20 0 0 1 40 0z" fill="url(#eg)" opacity=".55"/><g stroke="url(#egs)" stroke-width="3" stroke-linecap="round" opacity=".6">${rays(42,60,26,32,-150,-30,4)}</g></g>${SPK(62,16,1,.95)}<circle class="tw" cx="24" cy="22" r="1.8" fill="#fff"/><circle class="tw" cx="70" cy="36" r="1.4" fill="#fff" opacity=".8"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M8 62h68"/><path d="M24 70h36" opacity=".6"/></g>`,
 Syuruk:`<circle cx="42" cy="52" r="38" fill="url(#eglow)"/><g class="rise"><path d="M20 54a22 22 0 0 1 44 0z" fill="url(#eg)"/><g stroke="url(#egs)" stroke-width="3.2" stroke-linecap="round">${rays(42,54,28,36,-160,-20,5)}</g></g><path class="arrow" style="--dy:-4px" d="M36 14l6-6 6 6M42 8v12" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M10 56h64"/><path d="M22 64h40" opacity=".7"/><path d="M32 71h20" opacity=".5"/></g>`,
 Dhuha:`<circle cx="30" cy="42" r="30" fill="url(#eglow)"/><path class="trail" d="M42 30 A40 40 0 0 1 74 50" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round" opacity=".75"/><g class="rise"><g class="spin3" stroke="url(#egs)" stroke-width="3.2" stroke-linecap="round">${rays(28,42,17,24,0,315,8)}</g><circle cx="28" cy="42" r="12" fill="url(#eg)"/><circle cx="24" cy="38" r="3.4" fill="#fff" opacity=".45"/></g>${HZ}`,
 Zohor:`<circle cx="42" cy="28" r="34" fill="url(#eglow)"/><g class="spin2" stroke="url(#egs)" stroke-width="3.4" stroke-linecap="round">${rays(42,28,20,28,0,315,8)}</g><circle cx="42" cy="28" r="14" fill="url(#eg)"/><circle cx="37.5" cy="23.5" r="4" fill="#fff" opacity=".45"/><path d="M42 50v9" stroke="#fff" stroke-width="2.4" stroke-dasharray="2 4" stroke-linecap="round" opacity=".7"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M8 66h68"/><path d="M24 73h36" opacity=".6"/></g>`,
 Asar:`<circle cx="60" cy="40" r="30" fill="url(#eglow)"/><path class="trail" d="M14 54 A40 40 0 0 1 48 18" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round" opacity=".75"/><g class="set" stroke="url(#egs)" stroke-width="3.2" stroke-linecap="round">${rays(60,40,17,24,0,315,8)}</g><circle class="set" cx="60" cy="40" r="12" fill="url(#eg)"/><circle cx="56" cy="36" r="3.4" fill="#fff" opacity=".45"/>${HZ}`,
 Maghrib:`<circle cx="42" cy="56" r="38" fill="url(#eglow)"/><g class="set"><path d="M18 56a24 24 0 0 1 48 0z" fill="url(#eg)"/><g stroke="url(#egs)" stroke-width="3.2" stroke-linecap="round">${rays(42,56,30,37,-150,-30,4)}</g></g><path class="arrow" style="--dy:4px" d="M36 10l6 6 6-6M42 16V4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M8 58h68"/><path d="M24 66h36" opacity=".6"/></g>`,
 Isyak:`<circle cx="40" cy="42" r="38" fill="url(#eglow)"/><path d="M58 52A24 24 0 1 1 34 18a19 19 0 0 0 24 34z" fill="url(#eg)"/>${SPK(64,20,1,1)}${SPK(72,44,.65,.8)}<circle class="tw" cx="52" cy="8" r="1.8" fill="#fff"/>`};
function emb(name,uid){const T=TH[name],u='e'+uid;
 const defs=`<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.acc}"/><stop offset="1" stop-color="${T.acc2}"/></linearGradient><linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="80"><stop offset="0" stop-color="${T.acc}"/><stop offset="1" stop-color="${T.acc2}"/></linearGradient><radialGradient id="${u}w"><stop offset="0" stop-color="${T.acc}" stop-opacity=".45"/><stop offset="1" stop-color="${T.acc}" stop-opacity="0"/></radialGradient></defs>`;
 return `<svg class="emb" viewBox="0 0 84 80" aria-hidden="true">${defs}<g class="in">${EMB[name].replace(/url\(#eg\)/g,`url(#${u}g)`).replace(/url\(#egs\)/g,`url(#${u}s)`).replace(/url\(#eglow\)/g,`url(#${u}w)`)}</g></svg>`}
const EMB_CSS=`.emb{overflow:visible;animation:embFloat 5s ease-in-out infinite}
.emb .in{animation:embIn .9s cubic-bezier(.16,1,.3,1) both}
@keyframes embIn{from{opacity:0;transform:translateY(10px) scale(.9)}}
@keyframes embFloat{50%{transform:translateY(-3px)}}
.emb .rise{animation:embRise 1.4s .1s cubic-bezier(.16,1,.3,1) both}@keyframes embRise{from{transform:translateY(14px)}}
.emb .set{animation:embSet 1.4s .1s cubic-bezier(.16,1,.3,1) both}@keyframes embSet{from{transform:translateY(-12px)}}
.emb .spin2{transform-box:view-box;transform-origin:42px 28px;animation:embSpin 40s linear infinite}
.emb .spin3{transform-box:view-box;transform-origin:28px 42px;animation:embSpin 40s linear infinite}
@keyframes embSpin{to{transform:rotate(360deg)}}
.emb .trail{animation:embTrail 1.6s .2s ease-out both}@keyframes embTrail{from{opacity:0}}
.emb .tw{animation:embTw 2.6s ease-in-out infinite}.emb .tw:nth-of-type(2n){animation-delay:-1s}.emb .tw:nth-of-type(3n){animation-delay:-1.8s}@keyframes embTw{50%{opacity:.15}}
.emb .arrow{animation:embNudge 2.2s ease-in-out infinite}@keyframes embNudge{50%{transform:translateY(var(--dy,-3px))}}
@media (prefers-reduced-motion:reduce){.emb,.emb *{animation:none!important}}`;
window.PRAYER_TH=TH;window.prayerEmblem=emb;window.PRAYER_EMB_CSS=EMB_CSS;
})();
