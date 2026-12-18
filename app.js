/* CanteenQ – Campus Canteen Order PWA
   Vanilla JS: no framework, no build step, no external requests. */
'use strict';

const MENU = [
  {id:1,  name:'Idli (3 pcs)',        cat:'Breakfast', price:30,  emoji:'🍚', time:5},
  {id:2,  name:'Masala Dosa',         cat:'Breakfast', price:50,  emoji:'🥞', time:8},
  {id:3,  name:'Pongal',              cat:'Breakfast', price:40,  emoji:'🥣', time:6},
  {id:4,  name:'Veg Meals',           cat:'Meals',     price:70,  emoji:'🍛', time:10},
  {id:5,  name:'Chicken Biryani',     cat:'Meals',     price:110, emoji:'🍗', time:12},
  {id:6,  name:'Curd Rice',           cat:'Meals',     price:45,  emoji:'🍲', time:5},
  {id:7,  name:'Veg Puff',            cat:'Snacks',    price:20,  emoji:'🥟', time:3},
  {id:8,  name:'Samosa (2 pcs)',      cat:'Snacks',    price:25,  emoji:'🔺', time:3},
  {id:9,  name:'French Fries',        cat:'Snacks',    price:50,  emoji:'🍟', time:6},
  {id:10, name:'Filter Coffee',       cat:'Beverages', price:15,  emoji:'☕', time:2},
  {id:11, name:'Masala Tea',          cat:'Beverages', price:12,  emoji:'🍵', time:2},
  {id:12, name:'Fresh Lime Soda',     cat:'Beverages', price:25,  emoji:'🍋', time:3},
];
const CATS = ['All','Breakfast','Meals','Snacks','Beverages'];
const SLOTS = ['ASAP (10 min)','12:30 PM','1:00 PM','1:30 PM','4:00 PM'];
const KEY_CART = 'canteenq.cart.v1', KEY_ORDERS = 'canteenq.orders.v1', KEY_TOKEN = 'canteenq.token.v1';

/* ---------- storage helpers (localStorage, wrapped for safety) ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let cart   = load(KEY_CART, {});     // {itemId: qty}
let orders = load(KEY_ORDERS, []);   // newest first
let activeCat = 'All';

const $ = s => document.querySelector(s);
const inr = n => '₹' + n;

/* ---------- toast ---------- */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- navigation ---------- */
function show(view){
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  if (view === 'cart') renderCart();
  if (view === 'orders') renderOrders();
  history.replaceState(null, '', '#' + view);
}
document.querySelectorAll('.bottom-nav button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

/* ---------- menu ---------- */
function renderChips(){
  $('#chips').innerHTML = CATS.map(c => `<button class="chip ${c===activeCat?'active':''}" data-cat="${c}">${c}</button>`).join('');
  document.querySelectorAll('.chip').forEach(ch => ch.onclick = () => { activeCat = ch.dataset.cat; renderChips(); renderMenu(); });
}
function renderMenu(){
  const items = MENU.filter(m => activeCat === 'All' || m.cat === activeCat);
  $('#menuGrid').innerHTML = items.map(m => {
    const q = cart[m.id] || 0;
    return `<article class="card">
      <div class="emoji" aria-hidden="true">${m.emoji}</div>
      <h2 class="item">${m.name}</h2>
      <div class="meta"><span>${m.cat}</span><span>⏱ ${m.time} min</span></div>
      <div class="row"><span class="price">${inr(m.price)}</span>
        ${q ? `<div class="stepper"><button data-act="dec" data-id="${m.id}" aria-label="Remove one ${m.name}">−</button><span>${q}</span><button data-act="inc" data-id="${m.id}" aria-label="Add one ${m.name}">+</button></div>`
            : `<button class="btn" data-act="inc" data-id="${m.id}">Add</button>`}
      </div></article>`;
  }).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = +b.dataset.id;
  if (b.dataset.act === 'inc') cart[id] = (cart[id] || 0) + 1;
  if (b.dataset.act === 'dec') { cart[id] = (cart[id] || 0) - 1; if (cart[id] <= 0) delete cart[id]; }
  if (b.dataset.act === 'del') delete cart[id];
  save(KEY_CART, cart); updateCount(); renderMenu();
  if ($('#view-cart').classList.contains('active')) renderCart();
});

/* ---------- cart ---------- */
const cartEntries = () => Object.entries(cart).map(([id, q]) => ({...MENU.find(m => m.id == id), qty:q}));
const cartTotal = () => cartEntries().reduce((s, i) => s + i.price * i.qty, 0);
function updateCount(){
  const n = Object.values(cart).reduce((a, b) => a + b, 0);
  const el = $('#cartCount'); el.textContent = n; el.hidden = n === 0;
}
function renderCart(){
  const list = cartEntries();
  if (!list.length){ $('#cartList').innerHTML = '<p class="empty">Your cart is empty.<br>Add something tasty from the menu 🍽️</p>'; $('#cartFooter').innerHTML = ''; return; }
  $('#cartList').innerHTML = list.map(i => `<div class="line">
      <div class="l"><span class="e">${i.emoji}</span><div><strong>${i.name}</strong><div class="meta">${inr(i.price)} each</div></div></div>
      <div class="stepper"><button data-act="dec" data-id="${i.id}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-act="inc" data-id="${i.id}" aria-label="Increase">+</button></div>
    </div>`).join('');
  $('#cartFooter').innerHTML = `
    <div class="tot"><span>Total</span><span>${inr(cartTotal())}</span></div>
    <label for="slot">Pick-up slot</label>
    <select id="slot">${SLOTS.map(s => `<option>${s}</option>`).join('')}</select>
    <label for="who">Name / Roll no.</label>
    <input id="who" placeholder="e.g. 22CS101" autocomplete="off">
    <button class="btn" id="placeBtn">Place Order</button>`;
  $('#placeBtn').onclick = placeOrder;
}

/* ---------- orders ---------- */
function nextToken(){ const t = load(KEY_TOKEN, 100) + 1; save(KEY_TOKEN, t); return t; }
function placeOrder(){
  const who = $('#who').value.trim();
  if (!who){ toast('Please enter your name / roll number'); $('#who').focus(); return; }
  const items = cartEntries().map(i => ({name:i.name, emoji:i.emoji, qty:i.qty, price:i.price, time:i.time}));
  const order = {
    token: 'T' + nextToken(), who, slot: $('#slot').value, items, total: cartTotal(),
    placedAt: Date.now(), readyAt: Date.now() + Math.max(...items.map(i => i.time)) * 1000 * 6,  // demo: 6s per minute
    status: navigator.onLine ? 'sent' : 'queued'
  };
  orders.unshift(order); save(KEY_ORDERS, orders);
  cart = {}; save(KEY_CART, cart); updateCount(); renderMenu();
  toast(order.status === 'queued' ? `Offline – order ${order.token} queued, will sync automatically` : `Order ${order.token} sent to canteen ✔`);
  askNotifyPermission();
  show('orders');
}
function statusOf(o){
  if (o.status === 'queued') return ['Queued (offline)', 's-queued'];
  if (Date.now() >= o.readyAt) return ['Ready for pick-up', 's-ready'];
  return ['Preparing', 's-sent'];
}
function renderOrders(){
  if (!orders.length){ $('#orderList').innerHTML = '<p class="empty">No orders yet.</p>'; return; }
  $('#orderList').innerHTML = orders.map(o => {
    const [label, cls] = statusOf(o);
    return `<div class="order">
      <div class="h"><span class="token">🎫 ${o.token}</span><span class="status ${cls}">${label}</span></div>
      <ul>${o.items.map(i => `<li>${i.emoji} ${i.name} × ${i.qty}</li>`).join('')}</ul>
      <div class="f"><span>${o.slot} · ${o.who}</span><strong>${inr(o.total)}</strong></div></div>`;
  }).join('');
}
/* Offline queue → "sync" when connectivity returns (no real backend; demonstrates the pattern) */
function flushQueue(){
  let n = 0;
  orders.forEach(o => { if (o.status === 'queued'){ o.status = 'sent'; o.readyAt = Date.now() + Math.max(...o.items.map(i => i.time)) * 6000; n++; } });
  if (n){ save(KEY_ORDERS, orders); toast(`${n} queued order(s) synced ✔`); renderOrders(); }
}
/* Ready notification (Notification API) */
function askNotifyPermission(){ if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }
const notified = new Set();
setInterval(() => {
  orders.forEach(o => {
    if (o.status === 'sent' && Date.now() >= o.readyAt && !notified.has(o.token)){
      notified.add(o.token);
      toast(`Order ${o.token} is ready for pick-up!`);
      if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker?.ready)
        navigator.serviceWorker.ready.then(r => r.showNotification('CanteenQ', {body:`Order ${o.token} is ready for pick-up 🍛`, icon:'icons/icon-192.png'}));
    }
  });
  if ($('#view-orders').classList.contains('active')) renderOrders();
}, 2000);

/* ---------- online / offline indicator ---------- */
function setNet(){
  const b = $('#netBadge'), on = navigator.onLine;
  b.textContent = on ? 'Online' : 'Offline'; b.className = 'badge ' + (on ? 'online' : 'offline');
  if (on) flushQueue();
}
addEventListener('online',  () => { setNet(); toast('Back online'); });
addEventListener('offline', () => { setNet(); toast('You are offline – app still works'); });

/* ---------- install prompt (beforeinstallprompt) ---------- */
let deferredPrompt;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; });
$('#installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#installBtn').hidden = true;
});
addEventListener('appinstalled', () => toast('CanteenQ installed 🎉'));

/* ---------- service worker registration ---------- */
if ('serviceWorker' in navigator){
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(err => console.error('SW failed', err)));
}

/* ---------- boot ---------- */
renderChips(); renderMenu(); updateCount(); setNet();
const startView = location.hash.replace('#','');
if (['menu','cart','orders'].includes(startView)) show(startView);
