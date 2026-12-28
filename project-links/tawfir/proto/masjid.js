/* Mosque silhouettes for the prayer sky. Local box 300x140, base on y=140. ".sil" = silhouette, ".w" = lit windows. */
(function(){
const f=n=>+n.toFixed(2);
/* ogee-tipped dome: base from x-r to x+r at y, height h, small point on top */
const dome=(x,y,r,h,tip=.12)=>`M${f(x-r)} ${y}C${f(x-r)} ${f(y-h*.62)} ${f(x-r*.55)} ${f(y-h*.9)} ${f(x-r*.12)} ${f(y-h*(1-tip*.4))}Q${x} ${f(y-h*(1+tip*.2))} ${f(x)} ${f(y-h-h*tip)}Q${x} ${f(y-h*(1+tip*.2))} ${f(x+r*.12)} ${f(y-h*(1-tip*.4))}C${f(x+r*.55)} ${f(y-h*.9)} ${f(x+r)} ${f(y-h*.62)} ${f(x+r)} ${y}Z`;
const half=(x,y,r,h)=>`M${f(x-r)} ${y}C${f(x-r)} ${f(y-h*.7)} ${f(x-r*.5)} ${f(y-h)} ${x} ${f(y-h)}C${f(x+r*.5)} ${f(y-h)} ${f(x+r)} ${f(y-h*.7)} ${f(x+r)} ${y}Z`;
const finial=(x,y,len,s=1)=>`<rect x="${f(x-.55*s)}" y="${f(y-len)}" width="${f(1.1*s)}" height="${len}"/><circle cx="${x}" cy="${f(y-len*.35)}" r="${f(1.6*s)}"/><circle cx="${x}" cy="${f(y-len*.62)}" r="${f(1.2*s)}"/><path d="M${f(x+.6*s)} ${f(y-len-4.2*s)}a${f(2.6*s)} ${f(2.6*s)} 0 1 0 0 ${f(5.2*s)}a${f(2*s)} ${f(2*s)} 0 1 1 0-${f(5.2*s)}z"/>`;
/* Ottoman minaret: tapered shaft, corbelled balconies, needle cap */
function minaret(x,top,w=7,n=3){const b=140,t=w*.78;let s=`<path d="M${f(x-w/2)} ${b}L${f(x-t/2)} ${top}H${f(x+t/2)}L${f(x+w/2)} ${b}Z"/>`;
 for(let i=0;i<n;i++){const y=top+(b-top)*(.12+i*.2),bw=w*1.7,ww=w*(1-.04*i);s+=`<path d="M${f(x-ww/2)} ${f(y+5)}Q${f(x-bw/2)} ${f(y+3)} ${f(x-bw/2)} ${y}H${f(x+bw/2)}Q${f(x+bw/2)} ${f(y+3)} ${f(x+ww/2)} ${f(y+5)}Z"/><rect x="${f(x-bw/2-.4)}" y="${f(y-2.4)}" width="${f(bw+.8)}" height="2.4" rx=".6"/>`}
 s+=`<path d="M${f(x-t/2-.6)} ${top}C${f(x-t/2)} ${f(top-10)} ${f(x-.4)} ${f(top-24)} ${x} ${f(top-30)}C${f(x+.4)} ${f(top-24)} ${f(x+t/2)} ${f(top-10)} ${f(x+t/2+.6)} ${top}Z"/>${finial(x,top-30,7,.7)}`;return s}
const arch=(x,y,w,h)=>`M${f(x)} ${y}V${f(y-h+w/2)}A${f(w/2)} ${f(w/2)} 0 0 1 ${f(x+w)} ${f(y-h+w/2)}V${y}Z`;
const pointed=(x,y,w,h)=>`M${f(x)} ${y}V${f(y-h+w*.75)}Q${f(x)} ${f(y-h+w*.2)} ${f(x+w/2)} ${f(y-h)}Q${f(x+w)} ${f(y-h+w*.2)} ${f(x+w)} ${f(y-h+w*.75)}V${y}Z`;
const M={
/* A: Sultan Ahmed style — central dome, buttress turrets, four half-domes, cascading small domes, four minarets */
A:()=>{let s=`<g class="sil">`;
 s+=minaret(22,40,6.5,3)+minaret(278,40,6.5,3)+minaret(58,30,7.5,3)+minaret(242,30,7.5,3);
 s+=`<rect x="44" y="104" width="212" height="36"/>`;
 for(let x=46;x<256;x+=6)s+=`<path d="M${x} 104q3-3.5 6 0z"/>`;
 s+=`<rect x="4" y="118" width="40" height="22"/><rect x="256" y="118" width="40" height="22"/>`;
 [12,24,36].forEach(x=>{s+=`<path d="${dome(x,118,5,5,.08)}"/>`;s+=`<path d="${dome(300-x,118,5,5,.08)}"/>`});
 [74,94,206,226].forEach(x=>s+=`<path d="${dome(x,104,10,9,.1)}"/>${finial(x,95,4,.5)}`);
 s+=`<path d="${half(118,92,22,17)}"/><path d="${half(182,92,22,17)}"/><rect x="96" y="90" width="108" height="16"/>`;
 s+=`<path d="${half(150,94,30,12)}"/>`;
 s+=`<rect x="113" y="66" width="74" height="26"/>`;
 [114,186].forEach(x=>s+=`<rect x="${x-3.5}" y="58" width="7" height="34"/><path d="${dome(x,58,4.6,6,.2)}"/>${finial(x,52,4,.45)}`);
 s+=`<path d="${dome(150,68,38,40,.06)}"/>${finial(150,26,11,1)}</g><g class="w">`;
 for(let x=120;x<=176;x+=8)s+=`<path d="${arch(x,84,3.2,9)}"/>`;
 for(let x=54;x<=242;x+=10)if(x<134||x>162)s+=`<path d="${arch(x,132,4,12)}"/>`;
 s+=`<path d="${arch(141,136,18,22)}"/>`;
 [10,22,34,260,272,284].forEach(x=>s+=`<path d="${arch(x,136,3.4,7)}"/>`);
 return s+`</g>`},
/* B: Malaysian — tall ogee dome on a drum, side domes, arcaded hall, one tiered minaret */
B:()=>{let s=`<g class="sil">`;
 const mx=250;let y=140,w=15;[[30,15],[24,13],[20,11],[16,9.5]].forEach(([h,ww],i)=>{s+=`<rect x="${f(mx-ww/2)}" y="${y-h}" width="${ww}" height="${h}"/><path d="M${f(mx-ww/2-3)} ${y-h}h${ww+6}l-2-3.5h-${ww+2}z"/>`;y-=h+3.5});
 s+=`<path d="${dome(mx,y,7,10,.18)}"/>${finial(mx,y-12,8,.7)}`;
 s+=`<rect x="34" y="100" width="190" height="40"/><path d="M30 100h198l-4-5H34z"/>`;
 s+=`<rect x="80" y="76" width="74" height="22"/><path d="M76 78h82l-3-4H79z"/>`;
 s+=`<path d="${dome(117,76,40,44,.14)}"/>${finial(117,26,10,1)}`;
 [[48,95],[186,95]].forEach(([x,yy])=>s+=`<rect x="${x-9}" y="${yy-8}" width="18" height="10"/><path d="${dome(x,yy-8,11,15,.18)}"/>${finial(x,yy-25,5,.55)}`);
 [[30,100],[228,100]].forEach(([x,yy])=>s+=`<rect x="${x-4}" y="${yy-14}" width="8" height="14"/><path d="${dome(x,yy-14,5.2,8,.2)}"/>${finial(x,yy-23,4,.4)}`);
 s+=`</g><g class="w">`;
 for(let x=42;x<=208;x+=14)s+=`<path d="${pointed(x,136,8,22)}"/>`;
 for(let x=88;x<=142;x+=9)s+=`<path d="${pointed(x,95,4.5,11)}"/>`;
 [0,1,2].forEach(i=>s+=`<path d="${pointed(mx-2,134-i*34,4,10)}"/>`);
 return s+`</g>`},
/* C: Kampung Laut style — Malay timber mosque with three tiered roofs and upturned eaves */
C:()=>{let s=`<g class="sil">`;
 const roof=(y1,y2,x1,x2,i1,i2)=>`M${x1-6} ${y1-4}Q${x1} ${y1+1} ${x1+6} ${y1}H${x2-6}Q${x2} ${y1+1} ${x2+6} ${y1-4}Q${x2-2} ${y1-1} ${i2} ${y2}H${i1}Q${x1+2} ${y1-1} ${x1-6} ${y1-4}Z`;
 s+=`<rect x="70" y="112" width="160" height="22"/>`;
 for(let x=74;x<=226;x+=12)s+=`<rect x="${x}" y="132" width="3" height="8"/>`;
 s+=`<path d="${roof(114,92,58,242,96,204)}"/><rect x="98" y="86" width="104" height="8"/>`;
 s+=`<path d="${roof(88,68,86,214,116,184)}"/><rect x="118" y="62" width="64" height="8"/>`;
 s+=`<path d="M104 66Q114 66 120 61L150 22L180 61Q186 66 196 66Z"/>`;
 s+=`<rect x="148.6" y="10" width="2.8" height="14"/><circle cx="150" cy="18" r="2.6"/><circle cx="150" cy="12" r="1.8"/><path d="M150 2c-2 3-2 5 0 7c2-2 2-4 0-7z"/>`;
 s+=`<rect x="258" y="58" width="12" height="82"/><path d="M252 62h24l-3-5h-18z"/><path d="M252 59Q258 59 260 55L264 34L268 55Q270 59 276 59Z"/><rect x="263.3" y="28" width="1.4" height="7"/>`;
 s+=`<rect x="250" y="92" width="28" height="3"/>`;
 s+=`</g><g class="w">`;
 for(let x=80;x<=214;x+=17)s+=`<rect x="${x}" y="118" width="7" height="11" rx="1"/>`;
 [126,140,154,168].forEach(x=>s+=`<rect x="${x}" y="72" width="5" height="7" rx="1"/>`);
 s+=`<rect x="262" y="70" width="4" height="9" rx="1"/>`;
 return s+`</g>`}};
window.MASJID=M;
})();
