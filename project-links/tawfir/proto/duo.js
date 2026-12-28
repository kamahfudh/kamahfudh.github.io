/* Tawfir "Duo" icon system for every page outside Home (same look as Home's .vt icons):
   no coloured tile, ink line icon (#E4E0FF dark / #231C5C light) + a small badge filled with the
   check-mark gradient #FF3B57 -> #D33C8E -> #A08FFF, cut out from what's behind it by a thin ring.
   Finds the old tiles automatically (a span with a --c tint holding one 24px line svg), including
   ones pages render later from JS, so page markup stays untouched. */
(function(){
  if(!document.querySelector('script[src*="phicons"]')){const s=document.createElement('script');s.src='phicons.js';document.head.appendChild(s)}
  const css=`
.duo{--duoInk:#E4E0FF;--ring:#07060D;position:relative;background:none!important;box-shadow:none!important;border:0!important;color:var(--duoInk)!important;overflow:visible!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
/* snapping rails keep the 16px gutter, so the first card lines up with the cards below */
.rail,.newsr{scroll-padding-inline:16px}
/* Badge sits on top of the line icon with a clean gap around it, like Home. On glass panels a coloured ring
   shows as a dark halo, so instead the line icon is cut away under the badge (works on any surface). */
.duo>.acc{filter:none!important}
.duo>i.ph,.duo>svg{--hx:calc(var(--dl,34px)*1.15 - var(--db,19px)*.5);--hy:calc(var(--dl,34px)*1.12 - var(--db,19px)*.5);
  -webkit-mask:radial-gradient(circle calc(var(--db,19px)*.57) at var(--hx) var(--hy),transparent 96%,#000 100%);mask:radial-gradient(circle calc(var(--db,19px)*.57) at var(--hx) var(--hy),transparent 96%,#000 100%)}
.duo>svg.bead{--hx:calc(var(--dl,34px)*1.05 - var(--db,19px)*.5);--hy:calc(var(--dl,34px)*1.02 - var(--db,19px)*.5)}
/* Match Home's shortcut icons exactly (user: "should look like the Home ones"):
   34px line + 19px gradient badge in grids; 29px + 16px in list rows (same as Home's quest rows). */
.duo{--dl:34px;--db:19px}
.row .duo,.tx .duo,.topt .duo,.li .duo,.n .duo,.swrow .duo,.list .duo{--dl:29px;--db:16px}
.duo>i.ph{font-size:var(--dl)!important}
.duo>svg:not(.bead){width:var(--dl)!important;height:var(--dl)!important}
.duo>svg.bead{width:calc(var(--dl)*.91)!important;height:calc(var(--dl)*.91)!important}
.duo>.acc{right:calc(50% - var(--dl)*.65)!important;bottom:calc(50% - var(--dl)*.62)!important}
.duo>.acc i{font-size:var(--db)!important}
.device[data-mode=light] .duo{--duoInk:#231C5C;--ring:#F6F5FA}
.device[data-mode=light] .glass .duo,.device[data-mode=light] .row .duo,.device[data-mode=light] .bs .duo{--ring:#fff}
.duo>svg{width:var(--dl,34px)!important;height:var(--dl,34px)!important;stroke:var(--duoInk)!important;color:var(--duoInk)!important;stroke-width:1.6}
.duo>svg [fill]:not([fill=none]){fill:var(--duoInk)}
.duo>i.ph{font-size:var(--dl,34px)!important;line-height:1!important;color:var(--duoInk)!important;position:static!important;display:block!important;width:1em!important;height:1em!important;margin:0!important;padding:0!important;background:none!important;box-shadow:none!important;border-radius:0!important}
.duo>svg.bead{fill:var(--duoInk)!important;stroke:none!important;width:calc(var(--dl,34px)*.91)!important;height:calc(var(--dl,34px)*.91)!important}
.duo>.acc{position:absolute;right:calc(50% - var(--s,44px)*.42);bottom:calc(50% - var(--s,44px)*.4);line-height:0;pointer-events:none;
  filter:drop-shadow(1.6px 0 0 var(--ring)) drop-shadow(-1.6px 0 0 var(--ring)) drop-shadow(0 1.6px 0 var(--ring)) drop-shadow(0 -1.6px 0 var(--ring))}
.duo>.acc i{display:block;font-size:var(--db,19px);line-height:1;background:linear-gradient(135deg,#FF3B57,#D33C8E 55%,#A08FFF);-webkit-background-clip:text;background-clip:text;color:transparent!important}`;
  const css2=`.vt.canon>svg.bead{width:31px;height:31px;fill:var(--ink);stroke:none}
.qi .vt.canon>svg.bead{width:27px;height:27px}`;
  const st=document.createElement('style');st.textContent=css+css2;document.head.appendChild(st);
  /* badge = what the feature is about (same idea as Home: prayer→moon-stars, Quran→star, giving→coins…) */
  const MAP=[
    [/receipt|transaction|history|statement/,'receipt'],
    [/propert|rent|office|hall|house/,'key'],
    [/business|niaga|halal|market|bizlist|store|product|larkin|shop/,'seal-check'],
    [/zakat|donat|waqaf|infaq|sadaqah|tabung|gold|wallet|pay|fund|khairat|hibah|rm\s?\d|give|giving|price|fee|budget|saving/,'coins'],
    [/prayer|solat|zone|adhan|azan|subuh|zohor|asar|maghrib|isyak|jumaat/,'moon-stars'],
    [/tasmik|hafaz|recite|verified|complete|done|badge|level|achiev/,'check-circle'],
    [/quran|ayah|tadabbur|surah|juz|mushaf|read|tafsir|reader/,'star'],
    [/notif|alert|remind|announce|notice|nudge|bell|news/,'bell-ringing'],
    [/qiblah|direction|map|location|centre|center|masjid|mosque|near/,'map-pin'],
    [/event|class|kuliah|calendar|activit|schedule|booking|book a|slot|date/,'calendar-check'],
    [/klinik|clinic|health|doctor|medic|care/,'heart'],
    [/secur|privacy|password|lock|pin|biometric|face id/,'lock'],
    [/profile|member|account|kariah|family|user|people|community|friend|socio/,'user-circle'],
    [/khutbah|sermon|talk|mualim|ustaz|teacher|learn|fiqh|question|ask/,'question'],
    [/reward|khair|point|quest|streak|game|play/,'lightning'],
    [/theme|appear|dark|light|language|bahasa|setting/,'sparkle']];
  /* ONE icon per feature, everywhere: the All features page is the source of truth.
     Any tile that opens a feature page gets that feature's line icon + badge (badge from the feature's own name). */
  const FEAT={"mushaf.html":{"t":"Mushaf","i":"book-bookmark","b":"star"},"prayer.html": {"t": "Prayer Times", "i": "clock", "b": "moon-stars"}, "quran.html": {"t": "Al-Quran", "i": "book-open-text", "b": "star"}, "tadabbur.html": {"t": "Tadabbur", "i": "lightbulb-filament", "b": "heart"}, "qiblah.html": {"t": "Qiblah & Mosques", "i": "compass", "b": "map-pin"}, "player.html": {"t": "Surah Player", "i": "headphones", "b": "play"}, "tasbih.html": {"t": "Tasbih & Dhikir", "i": "beads", "b": "sparkle"}, "infaq.html": {"t": "Waqaf & Donation", "i": "hand-heart", "b": "infinity"}, "niaga.html": {"t": "Waqaf Niaga", "i": "storefront", "b": "tag"}, "gold.html": {"t": "An-Nur Gold", "i": "coins", "b": "trend-up"}, "larkin.html": {"t": "Larkin Tickets", "i": "bus", "b": "ticket"}, "klinik.html": {"t": "Klinik Waqaf", "i": "first-aid-kit", "b": "clock-countdown"}, "properties.html": {"t": "Waqaf Properties", "i": "buildings", "b": "key"}, "khutbah.html": {"t": "Khutbah", "i": "microphone-stage", "b": "broadcast"}, "announcements.html": {"t": "Announcements", "i": "megaphone", "b": "bell-ringing"}, "events.html": {"t": "Events", "i": "calendar-dots", "b": "check-circle"}, "activities.html": {"t": "Activities", "i": "users-three", "b": "plus-circle"}, "membership.html": {"t": "Memberships", "i": "identification-card", "b": "seal-check"}, "khairat.html": {"t": "Death Khairat", "i": "umbrella-simple", "b": "users"}, "centre.html": {"t": "Community Centre", "i": "door-open", "b": "calendar-check"}, "news.html": {"t": "News & Blog", "i": "newspaper", "b": "pencil-simple"}, "donate.html": {"t": "Donations", "i": "hand-coins", "b": "mosque"}, "wallet.html": {"t": "Payments", "i": "wallet", "b": "credit-card"}, "receipts.html": {"t": "Receipts", "i": "receipt", "b": "clock-counter-clockwise"}, "mualim.html": {"t": "Book a Mu’alim", "i": "chalkboard-teacher", "b": "calendar-check"}, "tasmik.html": {"t": "Tasmik", "i": "microphone", "b": "check-circle"}, "fiqh.html": {"t": "Fiqh AI", "i": "chat-circle-dots", "b": "question"}, "games.html": {"t": "Games", "i": "game-controller", "b": "trophy"}, "analytics.html": {"t": "Analytics", "i": "chart-line-up", "b": "chart-pie-slice"}, "halal.html": {"t": "Halal Restaurants", "i": "fork-knife", "b": "seal-check"}, "bizlist.html": {"t": "Muslim Businesses", "i": "briefcase", "b": "map-pin"}, "health.html": {"t": "Health & Medical", "i": "stethoscope", "b": "heart"}, "socio.html": {"t": "Socio Economics", "i": "handshake", "b": "coins"}, "apps.html": {"t": "Personal & Biz", "i": "files", "b": "stamp"}, "gear.html": {"t": "Active Gear", "i": "watch", "b": "lightning"}, "notifications.html": {"t": "Notifications", "i": "bell", "b": "bell-ringing"}};
  const ITEM=[["payment method|debit or credit|card", "credit-card", "check-circle"], ["fpx|online banking", "bank", "lock-simple"], ["duitnow", "qr-code", "lightning"], ["touch 'n go|ewallet|e-wallet", "device-mobile", "wallet"], ["active gear|watch", "watch", "lightning"], ["anonymous usage|usage", "chart-bar", "lock-simple"], ["app version|version", "info", "check-circle"], ["pre-prayer|nudge", "alarm", "moon-stars"], ["adhan", "speaker-high", "moon-stars"], ["masjid announcements|announcement", "megaphone", "bell-ringing"], ["quest|khair reminder", "target", "lightning"], ["prayer zone|zone", "map-trifold", "moon-stars"], ["calculation method", "calculator", "moon-stars"], ["monthly timetable|timetable", "calendar-blank", "moon-stars"], ["location", "navigation-arrow", "map-pin"], ["theme|appearance", "palette", "moon"], ["text size", "text-aa", "plus-circle"], ["language|bahasa", "translate", "check-circle"], ["change password|password", "password", "lock-simple"], ["two-step|2fa|verification", "shield-check", "lock-simple"], ["face id|biometric|fingerprint", "scan", "lock-simple"], ["help", "lifebuoy", "question"], ["terms|privacy", "file-text", "shield-check"], ["renew", "arrows-clockwise", "identification-card"], ["deliver to home|deliver", "truck", "map-pin"], ["lifetime", "gift", "sparkle"], ["upon my passing|passing|wasiat", "scroll", "heart"], ["no pledge", "note-pencil", "plus-circle"], ["zakat", "calculator", "coins"], ["report a death", "flower-lotus", "bell-ringing"], ["jumaat", "mosque", "coins"], ["family|dependant", "users", "heart"], ["log ?out|sign out", "sign-out", "lock-simple"], ["delete", "trash", "warning"], ["export|download", "download-simple", "check-circle"], ["profile|edit", "user", "pencil-simple"], ["notification", "bell", "bell-ringing"]].map(x=>[new RegExp(x[0],"i"),x[1],x[2]]);
  const featOf=el=>{const a=el.closest('[data-go],a[href]');if(!a)return null;const h=(a.dataset.go||a.getAttribute('href')||'').split(/[?#]/)[0];return FEAT[h]||null};
  const itemOf=t=>{for(const[r,i,b]of ITEM)if(r.test(t||''))return{i,b};return null};
  const BEAD='<circle cx="12.00" cy="4.60" r="2"/><circle cx="16.76" cy="6.33" r="2"/><circle cx="19.29" cy="10.72" r="2"/><circle cx="18.41" cy="15.70" r="2"/><circle cx="14.53" cy="18.95" r="2"/><circle cx="9.47" cy="18.95" r="2"/><circle cx="5.59" cy="15.70" r="2"/><circle cx="4.71" cy="10.72" r="2"/><circle cx="7.24" cy="6.33" r="2"/>';
  const glyph=i=>i==='beads'?`<svg class="bead" viewBox="0 0 24 24" aria-hidden="true">${BEAD}</svg>`:`<i class="ph ph-${i}" aria-hidden="true"></i>`;
  const badge=b=>`<b class="acc" aria-hidden="true"><i class="ph-fill ph-${b}"></i></b>`;
  const pick=t=>{t=(t||'').toLowerCase();for(const[r,g]of MAP)if(r.test(t))return g;return 'sparkle'};
  const isTile=el=>{if(el.classList.contains('duo')||el.children.length!==1)return false;const v=el.firstElementChild;
    if(!v||v.tagName.toLowerCase()!=='svg'||v.getAttribute('viewBox')!=='0 0 24 24')return false;
    if(el.closest('.tabs,nav.tabs,.ibtn,.bell'))return false;const w=el.getBoundingClientRect().width;return w>=26&&w<=80};
  function runVT(){document.querySelectorAll('.vt:not(.canon)').forEach(el=>{if(el.closest('.bell,.tabs'))return;const F=featOf(el);if(!F)return;
    el.classList.add('canon');el.innerHTML=glyph(F.i)+badge(F.b)})}
  function run(root){runVT();
    (root.querySelectorAll?root:document).querySelectorAll('[style*="--c"],.ti,.cir,button>span:not([class])').forEach(el=>{
      if(!isTile(el))return;if(!el.matches('[style*="--c"]')&&getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)')return;const w=el.getBoundingClientRect().width;
      const host=el.closest('button,a,li,article,label,.row,.card,.glass')||el.parentElement;
      el.classList.add('duo');el.style.setProperty('--s',w+'px');
      const b=document.createElement('b');b.className='acc';b.setAttribute('aria-hidden','true');const tt=host&&(host.querySelector('h3,h4,strong,small,b')||host);const F=featOf(el),T=(tt&&tt.textContent)||'',I=F||itemOf(T);
      if(I){el.firstElementChild.outerHTML=glyph(I.i)}
      let g=I?I.b:pick(T);if(g==='sparkle'&&host&&!I)g=pick(host.textContent);b.innerHTML=`<i class="ph-fill ph-${g}"></i>`;el.appendChild(b)})}
  const go=()=>{run(document);let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;run(document)})}).observe(document.body,{childList:true,subtree:true})};
  document.addEventListener('click',()=>setTimeout(()=>run(document),450),true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
