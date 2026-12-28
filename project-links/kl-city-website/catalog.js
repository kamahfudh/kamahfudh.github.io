// Club store catalogue + bag, shared by the home page, store.html and every inner page.
// The first six products are the app's merch list; the rest extend the range for the store.
// SAMPLE: every price here is a placeholder until the club confirms its range.
import { merch } from './js/data.js';
import { merchArt } from './js/marks.js';
import { icon } from './js/icons.js';

const ADULT = ['S', 'M', 'L', 'XL', 'XXL'];
const JUNIOR = ['4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'];
const ONE = ['One size'];
const base = Object.fromEntries(merch.map((m) => [m.id, m]));

export const CATS = ['Kits', 'Training', 'Fan gear', 'Gifts'];
export const CATALOG = [
  { ...base.home, cat: 'Kits', sizes: ADULT, tag: 'New season', blurb: 'The 26/27 home shirt in City red and white stripes.', featured: 1 },
  { ...base.away, cat: 'Kits', sizes: ADULT, tag: 'New season', blurb: 'Clean white away shirt with a red collar.', featured: 2 },
  { ...base.third, cat: 'Kits', sizes: ADULT, tag: 'New season', blurb: 'Midnight third shirt with a soft red trim.', featured: 3 },
  { id: 'home-jr', name: 'Home Jersey 26/27 Junior', price: 139, kind: 'kit', fill: '#BC1F28', trim: '#FFFFFF', stripes: true, cat: 'Kits', sizes: JUNIOR, blurb: 'The home shirt cut for young City fans.' },
  { id: 'gk', name: 'Goalkeeper Jersey 26/27', price: 189, kind: 'kit', fill: '#36394A', trim: '#E8737A', cat: 'Kits', sizes: ADULT, blurb: 'As worn by Kammeraad and the keepers in Cheras.' },
  { ...base.train, cat: 'Training', sizes: ADULT, blurb: 'Lightweight top the squad trains in.', featured: 5 },
  { id: 'prematch', name: 'Pre-match Top', price: 149, kind: 'kit', fill: '#D2232D', trim: '#0D0D12', cat: 'Training', sizes: ADULT, blurb: 'Worn in the warm-up before every game.' },
  { id: 'polo', name: 'Travel Polo', price: 119, kind: 'kit', fill: '#F6F8FA', trim: '#1A1B25', cat: 'Training', sizes: ADULT, blurb: 'Smart polo for away days.' },
  { ...base.scarf, cat: 'Fan gear', sizes: ONE, blurb: 'Knitted City Boys scarf for the North Stand.', featured: 4 },
  { ...base.cap, cat: 'Fan gear', sizes: ONE, blurb: 'Adjustable cap with the KL crest.', featured: 6 },
  { id: 'gift50', name: 'Gift Card RM50', price: 50, kind: 'gift', cat: 'Gifts', sizes: ONE, blurb: 'Spend it on kit, gear or tickets.' },
  { id: 'gift100', name: 'Gift Card RM100', price: 100, kind: 'gift', cat: 'Gifts', sizes: ONE, blurb: 'Spend it on kit, gear or tickets.' },
];
export const byId = (id) => CATALOG.find((p) => p.id === id);
export const rm = (n) => 'RM' + n.toLocaleString('en-MY');

/* Product art: the app's kit/scarf/cap drawings, plus a gift card drawn as a real card */
export function art(p, size = 240) {
  if (p.kind === 'gift') return `<span class="giftcard" style="--s:${size}px"><img src="assets/badges/msl-kuala-lumpur-city.png" alt=""><b>${rm(p.price)}</b><small>KL City gift card</small></span>`;
  return merchArt(p, size);
}

/* Bag: { "id" or "id|size": qty } in localStorage */
const KEY = 'klc-web:bag';
export function bagRead() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
export function bagWrite(b) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* storage blocked */ } }
export const bagCount = () => Object.values(bagRead()).reduce((a, b) => a + b, 0);
export function bagAdd(id, size, qty = 1) {
  const b = bagRead(), k = size && size !== 'One size' ? `${id}|${size}` : id;
  b[k] = Math.min(10, (b[k] || 0) + qty); bagWrite(b); return b;
}
export function bagRemove(k) { const b = bagRead(); delete b[k]; bagWrite(b); }
export function bagItems() {
  return Object.entries(bagRead()).filter(([, n]) => n > 0).map(([k, n]) => { const [id, size] = k.split('|'); return { k, p: byId(id), size, n }; }).filter((x) => x.p);
}
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
export function bagHTML(shopHref = 'store.html') {
  const items = bagItems(), total = items.reduce((a, { p, n }) => a + p.price * n, 0);
  return `<header class="dh"><span class="stk sm" style="--r:-3deg">Club store</span><h2 id="drawerTitle">Your bag</h2></header><div class="db">
  ${items.length ? `<div>${items.map(({ k, p, size, n }) => `<div class="bag-i"><span class="bi-art">${art(p, 48)}</span><span><b>${esc(p.name)}</b><small>${size ? `Size ${esc(size)}, ` : ''}Qty ${n}</small></span><span class="bi-r"><span class="bi-p">${rm(p.price * n)}</span><button class="rm" type="button" data-rm="${esc(k)}">Remove</button></span></div>`).join('')}</div>
    <div class="bag-tot"><span>Subtotal</span><b>${rm(total)}</b></div><button class="btn red" type="button" id="bagCheckout">${icon('cart', 20)}Checkout</button><p class="foot">Prices are placeholders. Checkout is a demo.</p>`
    : `<p class="gap-note">Your bag is empty. The 26/27 home jersey is a good place to start.</p><p style="margin-top:16px"><a class="btn red sm" href="${shopHref}" data-close>Browse the store</a></p>`}</div>`;
}
