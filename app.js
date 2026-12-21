/* Fornos Food: app de delivery ligado ao Supabase (projeto fornos-go, tabelas food_*). */
(() => {
'use strict';
const SB_URL = 'https://gohrwjkaxjlqsqfahshn.supabase.co';
const SB_KEY = 'sb_publishable_cn02i28UUA5EiTdHbZueeQ_4aVGfYc5';
const sb = window.supabase && window.supabase.createClient
  ? window.supabase.createClient(SB_URL, SB_KEY, {auth:{persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, storageKey:'fornosfood-auth'}})
  : null;

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
const DAY = 864e5, MIN = 6e4;
const fmt = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});
const money = v => fmt.format(+v || 0);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const phoneFmt = s => { const d = digits(s); return d.length === 11 ? `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}` : (s || ''); };
const sod = t => { const d = new Date(t); d.setHours(0,0,0,0); return d.getTime(); };
const sow = t => { const d = new Date(sod(t)); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const wkey = t => { const d = new Date(sow(t)); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const hm = t => new Date(t).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
const dm = t => new Date(t).toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'});
const wd = t => new Date(t).toLocaleDateString('pt-BR', {weekday:'short'}).replace('.', '');
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
const num = s => { const t = String(s ?? '').trim().replace(/\s/g, ''); if (!t) return NaN; return parseFloat(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); };
const ms = v => v ? new Date(v).getTime() : null;
const store_ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const keep_ = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

const IC = {
  home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  list:'M8 3h8l3 3v15H5V3h3zM9 9h6M9 13h6M9 17h4',
  heart:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.6 1-1.1a5.5 5.5 0 0 0 0-7.7z',
  user:'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  cart:'M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6M10 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM19 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0z',
  search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3',
  back:'M15 18l-6-6 6-6', chev:'M9 18l6-6-6-6', plus:'M12 5v14M5 12h14', minus:'M5 12h14',
  trash:'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  pin:'M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  chat:'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  star:'M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z',
  bell:'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  check:'M20 6L9 17l-5-5',
  moto:'M5.5 18.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.5 18.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 15.5h6l3-6h-4M14 5.5h3l1.5 10M8.5 15.5l2-5h3.5',
  store:'M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6',
  chart:'M4 20V10M10 20V4M16 20v-7M22 20H2', menu:'M4 6h16M4 12h16M4 18h10',
  sliders:'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h12M20 18h0M15 4v4M9 10v4M18 16v4',
  logout:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  copy:'M9 9h11v11H9zM5 15H4V4h11v1', cash:'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  pix:'M12 3l9 9-9 9-9-9z', card:'M2 5h20v14H2zM2 10h20', edit:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  swap:'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', download:'M12 3v12M7 10l5 5 5-5M4 21h16',
  info:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5', map:'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  share:'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', camera:'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  refresh:'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5'
};
const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const star = `<svg class="ic" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="#FFC83D" d="${IC.star}"/></svg>`;
const ARTS = ['pizza','burger','fries','drink','acai','sweet','ice','sushi','pastel','all'];
const ARTN = {pizza:'Pizza', burger:'Lanche', fries:'Batata frita', drink:'Bebida', acai:'Açaí', sweet:'Doce', ice:'Cremosinho', sushi:'Japonesa', pastel:'Pastel', all:'Prato'};
const art = (n, cls = '') => `<svg class="art ${cls}" viewBox="0 0 64 64" aria-hidden="true"><use href="#a-${ARTS.includes(n) ? n : 'all'}"/></svg>`;
const bg = s => /^#[0-9a-f]{6}$/i.test(s?.bg || '') ? s.bg : '#2a1010';
const photoUrl = p => /^[0-9a-f-]{36}\/[a-z0-9-]+\.jpg$/.test(p || '') ? `${SB_URL}/storage/v1/object/public/food-photos/${p}` : '';
const pic = (photo, a, cls = '') => photoUrl(photo) ? `<img class="ph ${cls}" src="${photoUrl(photo)}" alt="" loading="lazy">` : art(a, cls);
const priceTag = i => i.old > i.price ? `<strong>${money(i.price)} <s>${money(i.old)}</s></strong>` : `<strong>${money(i.price)}</strong>`;
const CATS = ['Pizza','Lanches','Açaí','Doces','Japonesa','Bebidas','Marmitas'];

/* ---------- estado ---------- */
const S = {session:null, ready:false, offline:false, me:null, admin:false, stores:[], hoods:[], cfg:{pct:10, pix:''}, orders:[], couriers:[], favs:[], addrs:[], paid:{}, cart:store_('fornosfood:cart'), user:null};
let ui = {v:'', p:{}, tab:'', q:'', cat:'Todas', f:{}, err:{}, sheet:null, info:''};
let pending = null, deferredPrompt = null, actx = null, toastT = 0, lastKey = '', chan = null, soonT = 0, loadedOnce = false, busy = false;

const uidNow = () => S.session?.user?.id || null;
const store = id => S.stores.find(s => s.id === id);
const order = id => S.orders.find(o => o.id === id);
const myStore = () => { const s = store(S.user?.storeId); return s && s.ownerId === uidNow() ? s : null; };
const myCourier = () => S.couriers.find(c => c.id === uidNow()) || null;
const hood = n => S.hoods.find(h => h.name === n);
const minFee = () => S.hoods.length ? Math.min(...S.hoods.map(h => h.fee)) : 0;
const cartCount = () => S.cart ? S.cart.items.reduce((a, x) => a + x.qty, 0) : 0;
const cartSub = () => S.cart ? S.cart.items.reduce((a, x) => a + x.price * x.qty, 0) : 0;
const saveCart = () => keep_('fornosfood:cart', S.cart && S.cart.items.length ? S.cart : null);
const counts = o => !['recusado','cancelado'].includes(o.status);
const ST = {novo:'Aguardando a loja', aceito:'Preparando seu pedido', pronto:'Pronto para coleta', saiu:'Saiu para entrega', entregue:'Entregue', recusado:'Recusado pela loja', cancelado:'Cancelado'};
const STN = {ativa:'Ativa', ativo:'Ativo', pendente:'Aguardando aprovação', pausada:'Pausada', pausado:'Pausado'};
const stLabel = o => o.status === 'pronto' ? (o.courierId ? 'Entregador indo buscar' : 'Pronto, chamando entregador') : ST[o.status] || o.status;
const pill = o => `<span class="pill ${esc(o.status)}">${esc(stLabel(o))}</span>`;
const PAY = {pix:'Pix', dinheiro:'Dinheiro', cartao:'Cartão na entrega'};
const payText = o => o.pay === 'dinheiro' ? `Dinheiro${o.change ? ` · troco para ${money(o.change)}` : ' · sem troco'}` : o.pay === 'cartao' ? 'Cartão na entrega · levar a maquininha' : 'Pix · o cliente paga direto para a loja';
const avail = () => S.orders.filter(o => o.status === 'pronto' && !o.courierId && store(o.storeId)?.status === 'ativa');
const myRide = () => S.orders.find(o => o.courierId === uidNow() && ['pronto','saiu'].includes(o.status));
const RL = {cliente:'Cliente', loja:'Loja', entregador:'Entregador', admin:'Admin'};
const HOME = {cliente:'home', loja:'ldash', entregador:'crides', admin:'adash'};

/* ---------- servidor ---------- */
const mapStore = (r, items) => ({id:r.id, ownerId:r.owner_id, name:r.name, cat:r.cat, art:r.art, bg:r.bg, time:r.eta, phone:r.phone, addr:r.addr, pix:r.pix, open:!!r.open, status:r.status, rating:+r.rating, votes:r.votes, photo:r.photo || '',
  items:(items[r.id] || []).map(i => ({id:i.id, name:i.name, desc:i.descr, price:+i.price, art:i.art, sec:i.sec, on:!!i.available, photo:i.photo || '', old:+i.old_price || 0}))});
const mapOrder = r => ({id:r.id, code:r.code, storeId:r.store_id, clientId:r.client_id, customer:r.customer || {}, addr:r.addr || {}, items:(r.items || []).map(x => ({...x, price:+x.price, qty:+x.qty})),
  obs:r.obs || '', sub:+r.sub, fee:+r.fee, total:+r.total, pay:r.pay, change:+r.change, status:r.status, courierId:r.courier_id, courier:r.courier || null,
  t:Object.fromEntries(Object.entries(r.t || {}).map(([k, v]) => [k, ms(v)])), rate:r.rate, at:ms(r.created_at)});
const mapCourier = r => ({id:r.user_id, name:r.name, phone:r.phone, vehicle:r.vehicle, plate:r.plate, pix:r.pix, status:r.status, online:!!r.online, rating:+r.rating, votes:r.votes});

async function loadPublic() {
  const q = await Promise.all([
    sb.from('food_settings').select('pct,pix').eq('id', 1).maybeSingle(),
    sb.from('food_hoods').select('name,fee,sort').order('sort'),
    sb.from('food_stores').select('*').eq('status', 'ativa').order('created_at'),
    sb.from('food_items').select('*').order('created_at')
  ]);
  const bad = q.find(r => r.error); if (bad) throw bad.error;
  if (S.session) return;
  const [cfg, hoods, stores, items] = q.map(r => r.data);
  S.cfg = {pct:+(cfg?.pct ?? 10), pix:cfg?.pix || ''};
  S.hoods = (hoods || []).map(h => ({name:h.name, fee:+h.fee}));
  const by = {}; (items || []).forEach(i => (by[i.store_id] = by[i.store_id] || []).push(i));
  S.stores = (stores || []).map(r => mapStore(r, by));
  S.offline = false; fixCart(); buildUser();
}
async function refresh() {
  if (!sb) return;
  if (!S.session) return loadPublic();
  const uid = uidNow(), since = new Date(Date.now() - 35 * DAY).toISOString();
  const q = await Promise.all([
    sb.from('profiles').select('id,full_name,phone,email,is_blocked').eq('id', uid).maybeSingle(),
    sb.rpc('food_is_admin'),
    sb.from('food_settings').select('pct,pix').eq('id', 1).maybeSingle(),
    sb.from('food_hoods').select('name,fee,sort').order('sort'),
    sb.from('food_stores').select('*').neq('status', 'removida').order('created_at'),
    sb.from('food_items').select('*').order('created_at'),
    sb.from('food_orders').select('*').gte('created_at', since).order('created_at', {ascending:false}).limit(1000),
    sb.from('food_couriers').select('*'),
    sb.from('food_favs').select('store_id'),
    sb.from('food_addresses').select('id,street,hood,ref,created_at').order('created_at', {ascending:false}),
    sb.from('food_paid').select('store_id,week')
  ]);
  const bad = q.find(r => r.error);
  if (bad) throw bad.error;
  const [prof, adm, cfg, hoods, stores, items, orders, cour, favs, addrs, paid] = q.map(r => r.data);
  const before = alertCount();
  S.me = prof || {id:uid, full_name:'', phone:''};
  S.admin = !!adm;
  S.cfg = {pct:+(cfg?.pct ?? 10), pix:cfg?.pix || ''};
  S.hoods = (hoods || []).map(h => ({name:h.name, fee:+h.fee}));
  const byStore = {}; (items || []).forEach(i => (byStore[i.store_id] = byStore[i.store_id] || []).push(i));
  S.stores = (stores || []).map(r => mapStore(r, byStore));
  S.orders = (orders || []).map(mapOrder);
  S.couriers = (cour || []).map(mapCourier);
  S.favs = (favs || []).map(f => f.store_id);
  S.addrs = addrs || [];
  S.paid = {}; (paid || []).forEach(p => { const [y, m, d] = p.week.split('-').map(Number); S.paid[p.store_id + '|' + wkey(new Date(y, m - 1, d).getTime())] = true; });
  S.offline = false;
  fixCart();
  buildUser();
  if (loadedOnce && alertCount() > before) beep();
  loadedOnce = true;
}
function fixCart() {
  if (!S.cart || !S.cart.items?.length) { S.cart = null; return; }
  const s = store(S.cart.storeId);
  if (!s) return;
  const n = S.cart.items.length;
  S.cart.items = S.cart.items.map(x => { const i = s.items.find(y => y.id === x.id && y.on); return i ? {...x, name:i.name, price:i.price, art:i.art, photo:i.photo} : null; }).filter(Boolean);
  if (S.cart.items.length < n) toast('Alguns itens saíram do cardápio e foram tirados do carrinho');
  if (!S.cart.items.length) S.cart = null;
  saveCart();
}
function buildUser() {
  const id = uidNow(); if (!id) { S.user = {id:null, name:'', phone:'', role:'cliente', guest:true}; return; }
  const mode = store_('fornosfood:mode:' + id) || {};
  const mine = S.stores.filter(s => s.ownerId === id);
  let role = mode.role || 'cliente', storeId = mode.storeId || null;
  if (role === 'loja' && !mine.some(s => s.id === storeId)) { if (mine[0]) storeId = mine[0].id; else role = 'cliente'; }
  if (role === 'entregador' && !myCourier()) role = 'cliente';
  if (role === 'admin' && !S.admin) role = 'cliente';
  S.user = {id, name:S.me?.full_name || '', phone:S.me?.phone || '', role, storeId, courierId:id};
}
function setMode(role, storeId) { keep_('fornosfood:mode:' + uidNow(), {role, storeId:storeId || null}); buildUser(); go(HOME[S.user.role]); }
const errMsg = e => { const m = String(e?.message || e || ''); if (/fetch|network|Load failed/i.test(m)) return 'Sem internet agora. Tente de novo.'; if (/JWT|token/i.test(m)) return 'Sua sessão expirou. Entre de novo.'; return m.length < 160 ? m : 'Algo deu errado. Tente de novo.'; };
async function call(fn, args, okMsg) {
  if (busy) return null;
  setBusy(true);
  try {
    const {data, error} = await sb.rpc(fn, args);
    if (error) throw error;
    if (okMsg) toast(okMsg);
    try { await refresh(); } catch (e) { S.offline = true; }
    return data ?? true;
  } catch (e) {
    toast(errMsg(e));
    try { await refresh(); } catch (x) {}
    return null;
  } finally { setBusy(false); render(); }
}
/* diminui a foto no celular antes de enviar */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('foto')), 'image/jpeg', .8));
  } finally { URL.revokeObjectURL(url); }
}
async function uploadPhoto(storeId, file) {
  if (busy) return null;
  setBusy(true); toast('Enviando a foto…');
  try {
    let blob; try { blob = await shrink(file); } catch (e) { toast('Não deu para abrir essa foto. Tente outra.'); return null; }
    const path = `${storeId}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10).padEnd(8, '0')}.jpg`;
    const {error} = await sb.storage.from('food-photos').upload(path, blob, {contentType:'image/jpeg', cacheControl:'31536000'});
    if (error) { toast(errMsg(error)); return null; }
    return path;
  } finally { setBusy(false); }
}
const dropPhoto = p => { sb.storage.from('food-photos').remove([p]).catch(() => {}); };
function setBusy(on) { busy = on; document.body.classList.toggle('busy', on); }
const soon = () => { clearTimeout(soonT); soonT = setTimeout(() => refresh().then(renderSafe, () => { S.offline = true; renderSafe(); }), 400); };
function subscribe() {
  try {
    if (chan) sb.removeChannel(chan);
    chan = sb.channel('fornos-food-' + uidNow())
      .on('postgres_changes', {event:'*', schema:'public', table:'food_orders'}, soon)
      .on('postgres_changes', {event:'*', schema:'public', table:'food_stores'}, soon)
      .subscribe();
  } catch (e) {}
}
function renderSafe() {
  const a = document.activeElement;
  if (ui.sheet || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && app.contains(a))) return;
  render();
}

/* ---------- componentes ---------- */
const roleChip = () => S.user.guest ? `<button class="chip" data-act="login">${ic('user',14)} Entrar</button>` : `<button class="chip" data-act="roles" aria-label="Trocar de perfil">${ic('swap',14)} ${esc(RL[S.user.role])}</button>`;
const top = (title, back, backId) => `<header class="top">${back ? `<button class="ib" data-act="go" data-v="${back}"${backId ? ` data-id="${esc(backId)}"` : ''} aria-label="Voltar">${ic('back')}</button>` : '<span class="ib0"></span>'}<h1>${esc(title)}</h1>${roleChip()}</header>`;
const fld = (k, label, attrs = '') => `<label class="fld"><span>${label}</span><input class="in${ui.err[k] ? ' bad' : ''}" data-f="${k}" value="${esc(ui.f[k] ?? '')}" ${attrs}>${ui.err[k] ? `<em class="err">${esc(ui.err[k])}</em>` : ''}</label>`;
const inp = (id, label, val, attrs = '') => `<label class="fld"><span>${label}</span><input class="in" id="${id}" value="${esc(val ?? '')}" ${attrs}></label>`;
const sel = (id, label, opts, val) => `<label class="fld"><span>${label}</span><select class="in" id="${id}">${opts.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(val) ? ' selected' : ''}>${esc(t)}</option>`; }).join('')}</select></label>`;
const mi = (act, icon, label, extra = '', cls = '') => `<button class="mi ${cls}" data-act="${act}" ${extra}>${ic(icon)}<span>${label}</span>${ic('chev',18)}</button>`;
const contact = p => { const d = digits(p); if (d.length < 10) return ''; return `<a class="ib" href="tel:+55${d}" aria-label="Ligar para ${esc(phoneFmt(d))}">${ic('phone')}</a><a class="ib" href="https://wa.me/55${d}" target="_blank" rel="noopener" aria-label="Abrir WhatsApp">${ic('chat')}</a>`; };
const mapsLinks = q => { const e = encodeURIComponent(q + ', Paragominas - PA'); return `<div class="links"><a class="btn sm ghost" href="https://www.google.com/maps/search/?api=1&query=${e}" target="_blank" rel="noopener">${ic('map',16)} Google Maps</a><a class="btn sm ghost" href="https://waze.com/ul?q=${e}&navigate=yes" target="_blank" rel="noopener">${ic('map',16)} Waze</a></div>`; };
const common = () => `<div class="menu">
  ${mi('roles','swap','Trocar de perfil')}
  ${mi('install','download','Instalar o app no celular')}
  ${mi('retry','refresh','Atualizar')}
  ${mi('about','info','Sobre o Fornos Food')}
  ${mi('logout','logout','Sair','', 'red')}
</div><p class="note">Conectado como ${esc(S.session?.user?.email || '')}</p>`;
const storeCard = s => `<button class="vcard ${s.open ? '' : 'off'}" data-act="go" data-v="store" data-id="${s.id}"><span class="cover" style="background:${bg(s)}">${pic(s.photo, s.art)}<em class="${s.open ? 'on' : ''}">${s.open ? 'Aberta' : 'Fechada'}</em>${S.favs.includes(s.id) ? `<i class="fav">${ic('heart',18)}</i>` : ''}</span><span class="info"><b>${esc(s.name)}</b><small>${s.votes ? `${star} ${(+s.rating).toFixed(1)} (${s.votes})` : 'Loja nova'} · ${esc(s.cat)}</small><small>${esc(s.time)} min · entrega a partir de ${money(minFee())}</small></span></button>`;
function storeList() {
  const q = norm(ui.q.trim());
  const l = S.stores.filter(s => s.status === 'ativa' && (ui.cat === 'Todas' || s.cat === ui.cat) && (!q || norm(s.name).includes(q) || norm(s.cat).includes(q) || s.items.some(i => i.on && norm(i.name).includes(q))));
  l.sort((a, b) => (b.open - a.open) || (b.rating - a.rating));
  if (l.length) return l.map(storeCard).join('');
  return S.stores.some(s => s.status === 'ativa') ? '<p class="empty">Nenhuma loja encontrada.</p>' : `<div class="empty big">${art('all','emp')}<p>As lojas de Paragominas estão chegando. Volte daqui a pouco!</p></div>`;
}

/* ---------- entrada ---------- */
function vSplash() { return `<div class="splash"><i class="mk"></i><p class="brand">Fornos <b>Food</b></p><p class="mute">Carregando…</p></div>`; }
function vLogin() {
  const tab = ui.tab === 'criar' ? 'criar' : 'entrar', e = ui.err;
  return `<div class="login">
  <div class="lhero"><i class="mk"></i><p class="brand">Fornos<br><b>Food</b></p><p class="tag">Pedido rápido, sabor em casa!</p></div>
  <section class="card">
    <div class="tabs"><button class="${tab === 'entrar' ? 'on' : ''}" data-act="ltab" data-t="entrar">Entrar</button><button class="${tab === 'criar' ? 'on' : ''}" data-act="ltab" data-t="criar">Criar conta</button></div>
    ${tab === 'criar' ? fld('name', 'Seu nome', 'autocomplete="name" placeholder="Ex.: Maria Souza"') + fld('phone', 'WhatsApp com DDD', 'inputmode="tel" autocomplete="tel" placeholder="(91) 90000-0000"') : ''}
    ${fld('email', 'E-mail', 'type="email" inputmode="email" autocomplete="email" placeholder="voce@email.com"')}
    <label class="fld"><span>Senha</span><input class="in${e.pw ? ' bad' : ''}" id="pw" type="password" autocomplete="${tab === 'criar' ? 'new-password' : 'current-password'}" placeholder="${tab === 'criar' ? 'Pelo menos 6 caracteres' : ''}">${e.pw ? `<em class="err">${esc(e.pw)}</em>` : ''}</label>
    ${e.form ? `<p class="err" role="alert">${esc(e.form)}</p>` : ''}
    ${ui.info ? `<p class="warn">${esc(ui.info)}</p>` : ''}
    <button class="btn" data-act="${tab === 'criar' ? 'signup' : 'signin'}">${tab === 'criar' ? 'Criar conta' : 'Entrar'}</button>
    ${tab === 'entrar' ? '<button class="link" data-act="forgot">Esqueci minha senha</button>' : ''}
  </section>
  <button class="btn ghost" style="margin-top:14px" data-act="guestback">Ver as lojas sem entrar</button>
  <p class="note">Com a mesma conta você pede comida, cadastra sua loja ou trabalha como entregador.</p>
  </div>`;
}
const authMsg = e => { const m = String(e?.message || ''); if (/invalid login/i.test(m)) return 'E-mail ou senha incorretos.'; if (/already registered|already exists/i.test(m)) return 'Esse e-mail já tem conta. Toque em Entrar.'; if (/not confirmed/i.test(m)) return 'Confirme seu e-mail pelo link que enviamos e tente de novo.'; if (/password/i.test(m) && /(6|short|weak)/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.'; if (/rate|too many|security purposes/i.test(m)) return 'Muitas tentativas. Espere um minuto e tente de novo.'; return errMsg(e); };

/* ---------- cliente ---------- */
function vHome() {
  const cats = ['Todas', ...CATS];
  const ca = {Todas:'all', Pizza:'pizza', Lanches:'burger', 'Açaí':'acai', Doces:'sweet', Japonesa:'sushi', Bebidas:'drink', Marmitas:'all'};
  const offers = S.stores.filter(s => s.status === 'ativa' && s.open).flatMap(s => s.items.filter(i => i.on && i.old > i.price).map(i => ({i, s}))).sort((a, b) => a.i.price / a.i.old - b.i.price / b.i.old).slice(0, 12);
  const live = S.orders.filter(o => o.clientId === S.user.id && ['novo','aceito','pronto','saiu'].includes(o.status));
  return `<header class="hh"><div class="loc">${ic('pin',20)}<div><small>Entregar em</small><b>Paragominas - PA</b></div></div><div class="row g8"><button class="ib" data-act="go" data-v="orders" aria-label="Meus pedidos">${ic('bell')}${live.length ? '<b class="dot"></b>' : ''}</button>${roleChip()}</div></header>
  <div class="pad">
    <label class="search">${ic('search',20)}<input id="q" type="search" placeholder="Buscar loja ou prato" value="${esc(ui.q)}" autocomplete="off" aria-label="Buscar loja ou prato"></label>
    ${live.map(o => `<button class="live" data-act="go" data-v="track" data-id="${o.id}">${ic('moto',26)}<span class="info"><b>Pedido #${o.code} · ${esc(store(o.storeId)?.name || '')}</b><small>${esc(stLabel(o))}</small></span>${ic('chev',18)}</button>`).join('')}
    <section class="banner"><div><p class="brand">Fornos <b>Food</b></p><h2>Pedido rápido, sabor em casa!</h2><button class="btn sm" data-act="scroll">Peça agora ${ic('chev',18)}</button></div>${art('burger','big')}</section>
    <div class="cats">${cats.map(c => `<button class="cat ${ui.cat === c ? 'on' : ''}" data-act="cat" data-c="${c}"><span>${art(ca[c])}</span>${c}</button>`).join('')}</div>
    ${offers.length ? `<h3 class="sec">Ofertas de agora</h3><div class="offers">${offers.map(({i, s}) => `<button class="ofc" data-act="go" data-v="store" data-id="${s.id}"><span class="cover" style="background:${bg(s)}">${pic(i.photo, i.art)}<em class="off">-${Math.round((1 - i.price / i.old) * 100)}%</em></span><b>${esc(i.name)}</b><small>${esc(s.name)}</small>${priceTag(i)}</button>`).join('')}</div>` : ''}
    <h3 id="lojas" class="sec">Lojas em Paragominas</h3>
    <div id="list">${storeList()}</div>
    ${S.stores.some(s => s.ownerId === uidNow() && uidNow()) ? '' : `<button class="card sell" data-act="sell">${ic('store',28)}<span class="info"><b>Tem uma loja?</b><small>Cadastre e venda pelo Fornos Food</small></span>${ic('chev',18)}</button>`}
  </div>`;
}
function vStore() {
  const s = store(ui.p.id);
  if (!s || s.status !== 'ativa') return top('Loja', 'home') + '<p class="empty">Essa loja não está disponível.</p>';
  const tab = ui.tab || 'menu', fav = S.favs.includes(s.id);
  const secs = {}; s.items.filter(i => i.on).forEach(i => (secs[i.sec] = secs[i.sec] || []).push(i));
  const menu = Object.keys(secs).length ? Object.entries(secs).map(([sec, items]) => `<h3 class="sec">${esc(sec)}</h3><div class="grid2">${items.map(i => `<div class="icard"><span class="thumb" style="background:${bg(s)}">${pic(i.photo, i.art)}</span><span class="info"><b>${esc(i.name)}</b><small>${esc(i.desc)}</small>${priceTag(i)}</span><button class="add" data-act="add" data-s="${s.id}" data-id="${esc(i.id)}" ${s.open ? '' : 'disabled'} aria-label="Adicionar ${esc(i.name)}">${ic('plus')}</button></div>`).join('')}</div>`).join('') : '<p class="empty">Essa loja ainda não cadastrou o cardápio.</p>';
  const rev = `<div class="card" style="margin-top:12px"><p class="huge">${star.replace('width="14" height="14"', 'width="26" height="26"')} ${(+s.rating).toFixed(1)}</p><p class="mute">${pl(s.votes, 'avaliação', 'avaliações')}</p></div>`;
  return `<div class="shero" style="background:${bg(s)}"><button class="ib fl" data-act="go" data-v="home" aria-label="Voltar">${ic('back')}</button><button class="ib fr ${fav ? 'red' : ''}" data-act="fav" data-id="${s.id}" aria-label="${fav ? 'Tirar dos favoritos' : 'Favoritar'}">${ic('heart')}</button>${pic(s.photo, s.art, 'hero')}</div>
  <div class="pad">
    <div class="row sb g8"><h1 class="sname">${esc(s.name)}</h1><button class="btn sm ghost" data-act="share" data-id="${s.id}">${ic('share',16)} Enviar</button></div>
    <p class="meta">${s.votes ? `${star} ${(+s.rating).toFixed(1)} (${s.votes})` : 'Loja nova'} · ${esc(s.cat)} · ${ic('clock',15)} ${esc(s.time)} min</p>
    ${s.open ? '' : '<p class="warn">Loja fechada agora. Dá para ver o cardápio, mas não dá para pedir.</p>'}
    <div class="tabs"><button class="${tab === 'menu' ? 'on' : ''}" data-act="tab" data-t="menu">Cardápio</button><button class="${tab === 'rev' ? 'on' : ''}" data-act="tab" data-t="rev">Avaliações</button></div>
    ${tab === 'menu' ? menu : rev}
  </div>`;
}
function vCart() {
  if (!S.cart || !S.cart.items.length) return top('Meu carrinho', 'home') + `<div class="pad"><div class="empty big">${art('all','emp')}<p>Seu carrinho está vazio.</p><button class="btn" data-act="go" data-v="home">Ver lojas</button></div></div>`;
  const s = store(S.cart.storeId);
  return top('Meu carrinho', 'store', S.cart.storeId) + `<div class="pad narrow">
    <p class="from">Pedido em <b>${esc(s?.name || '')}</b></p>
    ${S.cart.items.map(x => `<div class="icard"><span class="thumb" style="background:${bg(s)}">${pic(x.photo, x.art)}</span><span class="info"><b>${esc(x.name)}</b><strong>${money(x.price * x.qty)}</strong></span><div class="qty"><button data-act="qty" data-id="${esc(x.id)}" data-n="-1" aria-label="${x.qty > 1 ? 'Diminuir' : 'Remover'}">${ic(x.qty > 1 ? 'minus' : 'trash', 18)}</button><span>${x.qty}</span><button data-act="qty" data-id="${esc(x.id)}" data-n="1" aria-label="Aumentar">${ic('plus',18)}</button></div></div>`).join('')}
    <button class="link" data-act="go" data-v="store" data-id="${esc(S.cart.storeId)}">${ic('plus',16)} Adicionar mais itens</button>
    <label class="lbl" for="cobs">Observação para a loja</label>
    <textarea id="cobs" class="in ta" data-cobs maxlength="300" placeholder="Ex.: sem cebola, mandar sachê de ketchup">${esc(S.cart.obs || '')}</textarea>
    <div class="sum card" style="margin:14px 0"><p><span>Subtotal</span><b>${money(cartSub())}</b></p><p><span>Taxa de entrega</span><b>a partir de ${money(minFee())}</b></p><p class="tt"><span>Total</span><span>${money(cartSub())} + entrega</span></p></div>
    <button class="btn" data-act="go" data-v="checkout">Continuar</button>
  </div>`;
}
function vCheckout() {
  if (!S.cart || !S.cart.items.length) return vCart();
  const f = ui.f, e = ui.err;
  if (!f._i) { const a = S.addrs[0] || {}; Object.assign(f, {_i:1, name:S.me?.full_name || '', phone:phoneFmt(S.me?.phone || ''), street:a.street || '', hood:a.hood || '', ref:a.ref || '', pay:'pix', change:''}); }
  const h = hood(f.hood), sub = cartSub(), s = store(S.cart.storeId);
  const pays = [['pix','pix','Pix','Paga para a loja na hora da entrega'],['dinheiro','cash','Dinheiro','O entregador leva troco'],['cartao','card','Cartão na entrega','Crédito ou débito na maquininha']];
  return top('Finalizar pedido', 'cart') + `<div class="pad narrow">
    <h3 class="sec">Seus dados</h3>
    ${fld('name', 'Nome', 'autocomplete="name"')}
    ${fld('phone', 'WhatsApp com DDD', 'inputmode="tel" autocomplete="tel" placeholder="(91) 90000-0000"')}
    <h3 class="sec">Endereço de entrega</h3>
    ${S.addrs.length ? `<div class="links">${S.addrs.map((a, i) => `<button class="btn sm ghost" data-act="useaddr" data-i="${i}">${ic('pin',16)} ${esc(a.street)}</button>`).join('')}</div>` : ''}
    ${fld('street', 'Rua e número', 'autocomplete="street-address" maxlength="200" placeholder="Ex.: Rua das Flores, 120"')}
    <label class="fld"><span>Bairro</span><select class="in${e.hood ? ' bad' : ''}" data-f="hood" data-r><option value="">Escolha o bairro</option>${S.hoods.map(x => `<option value="${esc(x.name)}"${x.name === f.hood ? ' selected' : ''}>${esc(x.name)} · entrega ${money(x.fee)}</option>`).join('')}</select>${e.hood ? `<em class="err">${esc(e.hood)}</em>` : ''}</label>
    ${fld('ref', 'Ponto de referência (opcional)', 'maxlength="120" placeholder="Ex.: perto da praça"')}
    <h3 class="sec">Pagamento</h3>
    ${pays.map(([v, i, t, d]) => `<label class="opt"><input type="radio" name="pay" value="${v}" data-f="pay" data-r${f.pay === v ? ' checked' : ''}>${ic(i)}<span><b>${t}</b><small>${d}</small></span></label>`).join('')}
    ${f.pay === 'dinheiro' ? fld('change', 'Troco para quanto? (deixe vazio se não precisar)', 'inputmode="decimal" placeholder="Ex.: 50"') : ''}
    ${f.pay === 'pix' && s?.pix ? '<p class="mute">A chave Pix da loja aparece na tela do pedido.</p>' : ''}
    <div class="sum card" style="margin:16px 0"><p><span>Subtotal</span><b>${money(sub)}</b></p><p><span>Entrega</span><b>${h ? money(h.fee) : 'escolha o bairro'}</b></p><p class="tt"><span>Total</span><span>${money(sub + (h ? h.fee : 0))}</span></p></div>
    ${e.store ? `<p class="warn">${esc(e.store)}</p>` : ''}
    <button class="btn" data-act="place">Confirmar pedido${h ? ' · ' + money(sub + h.fee) : ''}</button>
  </div>`;
}
function along(P, t) {
  const seg = []; let L = 0;
  for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i-1][0], P[i][1] - P[i-1][1]); seg.push(l); L += l; }
  let d = Math.max(0, Math.min(1, t)) * L; const out = [P[0]];
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const k = seg[i] ? d / seg[i] : 0; const p = [P[i][0] + (P[i+1][0] - P[i][0]) * k, P[i][1] + (P[i+1][1] - P[i][1]) * k]; out.push(p); return {p, path:out}; }
    d -= seg[i]; out.push(P[i+1]);
  }
  return {p:P[P.length - 1], path:out};
}
function mapSvg(o) {
  const P = [[54,160],[54,112],[176,112],[176,62],[290,62]];
  let pos = null, path = [P[0]];
  if (o.status === 'saiu') { const r = along(P, Math.min(.92, (Date.now() - (o.t.saiu || Date.now())) / (12 * MIN))); pos = r.p; path = r.path; }
  else if (o.status === 'pronto' && o.courierId) { const k = Math.min(1, (Date.now() - (o.t.corrida || Date.now())) / (5 * MIN)); pos = [16 + 38 * k, 196 - 36 * k]; }
  const pts = a => a.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ');
  const blocks = [[12,12,80,40],[100,12,62,40],[190,12,140,36],[12,126,28,60],[70,126,92,72],[190,76,140,52],[190,142,140,56],[70,70,92,28]];
  return `<svg class="map" viewBox="0 0 340 210" role="img" aria-label="Mapa ilustrativo da entrega">
    <rect width="340" height="210" fill="#161616"/>${blocks.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#1f1f1f"/>`).join('')}
    <path d="M0 62H340M0 112H340M54 0V210M176 0V210" stroke="#2a2a2a" stroke-width="12"/>
    <polyline points="${pts(P)}" fill="none" stroke="#5a5a5a" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>
    ${o.status === 'saiu' ? `<polyline points="${pts(path)}" fill="none" stroke="#e8121b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    <circle cx="54" cy="160" r="15" fill="#e8121b"/><svg x="44" y="150" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC.store}"/></svg>
    <circle cx="290" cy="62" r="15" fill="#fff"/><svg x="280" y="52" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8121b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC.home}"/></svg>
    ${pos ? `<g transform="translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)})"><circle r="16" fill="#e8121b" stroke="#fff" stroke-width="3"/><svg x="-10" y="-10" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC.moto}"/></svg></g>` : ''}
  </svg><p class="cap">Mapa ilustrativo do andamento da entrega.</p>`;
}
const stars = (k, label) => `<div class="stars">${[1,2,3,4,5].map(n => `<button class="${(ui.f[k] || 0) >= n ? 'on' : ''}" data-act="rate" data-k="${k}" data-n="${n}" aria-label="${n} estrelas para ${label}"><svg width="30" height="30" viewBox="0 0 24 24"><path fill="currentColor" d="${IC.star}"/></svg></button>`).join('')}</div>`;
function vTrack() {
  const o = order(ui.p.id);
  if (!o || o.clientId !== S.user.id) return top('Pedido', 'orders') + '<p class="empty">Pedido não encontrado.</p>';
  const s = store(o.storeId), c = o.courier, bad = ['recusado','cancelado'].includes(o.status);
  const done = st => ({aceito:['aceito','pronto','saiu','entregue'], saiu:['saiu','entregue'], entregue:['entregue']})[st].includes(o.status);
  const steps = [['Pedido feito', true, o.at], ['Preparando', done('aceito'), o.t.aceito], ['Saiu para entrega', done('saiu'), o.t.saiu], ['Entregue', done('entregue'), o.t.entregue]];
  const [mn, mx] = String(s?.time || '30-45').split('-').map(Number);
  return top(`Pedido #${o.code}`, 'orders') + `<div class="pad narrow">
    <div class="card stc"><p class="big">${esc(stLabel(o))}</p>${bad ? '' : o.status === 'entregue' ? `<p class="mute">Entregue às ${hm(o.t.entregue || o.at)}. Bom apetite!</p>` : `<p class="mute">Previsão de chegada: ${hm(o.at + (mn || 30) * MIN)} a ${hm(o.at + (mx || 45) * MIN)}</p>`}</div>
    ${bad ? '' : `<ol class="steps">${steps.map(([l, d, t]) => `<li class="${d ? 'done' : ''}"><span>${d ? ic('check',14) : ''}</span><b>${l}</b>${d && t ? `<small>${hm(t)}</small>` : ''}</li>`).join('')}</ol>`}
    ${!bad && o.status !== 'entregue' ? mapSvg(o) : ''}
    ${c ? `<div class="card ccard"><span class="av">${esc(initials(c.name))}</span><span class="info"><b>${esc(c.name)}</b><small>${star} ${(+c.rating || 5).toFixed(1)} · ${esc(c.vehicle || '')}${c.plate ? ' · ' + esc(c.plate) : ''}</small></span>${['entregue'].includes(o.status) ? '' : contact(c.phone)}</div>` : ''}
    ${o.pay === 'pix' && s?.pix && !bad ? `<div class="pix"><small>Pague o Pix para a loja</small><b>${esc(s.pix)}</b><small>Valor: ${money(o.total)}</small><button class="btn sm" data-act="copy" data-t="${esc(s.pix)}">${ic('copy',16)} Copiar chave Pix</button></div>` : ''}
    <div class="card sum" style="margin-top:12px">
      <p><b>${esc(s?.name || 'Loja')}</b><span class="row g8">${contact(s?.phone)}</span></p>
      ${o.items.map(x => `<p><span>${x.qty}x ${esc(x.name)}</span><span>${money(x.price * x.qty)}</span></p>`).join('')}
      ${o.obs ? `<p class="obs">Obs.: ${esc(o.obs)}</p>` : ''}
      <p><span>Entrega · ${esc(o.addr.hood)}</span><span>${money(o.fee)}</span></p>
      <p class="tt"><span>Total</span><span>${money(o.total)}</span></p>
      <p class="mute">${ic('pin',14)} ${esc(o.addr.street)} - ${esc(o.addr.hood)}${o.addr.ref ? ` (${esc(o.addr.ref)})` : ''}</p>
      <p class="mute">${esc(payText(o))}</p>
    </div>
    ${o.status === 'novo' ? `<button class="btn ghost" style="margin-top:12px" data-act="cancel" data-id="${o.id}">Cancelar pedido</button>` : ''}
    ${o.status === 'entregue' && !o.rate ? `<section class="card" style="margin-top:12px"><h3>Avalie seu pedido</h3><p class="mute">A loja</p>${stars('rs', 'a loja')}${c ? `<p class="mute">O entregador</p>${stars('rc', 'o entregador')}` : ''}<button class="btn" data-act="sendrate" data-id="${o.id}">Enviar avaliação</button></section>` : ''}
    ${o.rate ? '<p class="note">Obrigado pela avaliação!</p>' : ''}
    ${['entregue','recusado','cancelado'].includes(o.status) ? `<button class="btn" style="margin-top:12px" data-act="again" data-id="${o.id}">Pedir de novo</button>` : ''}
  </div>`;
}
function vOrders() {
  const l = S.orders.filter(o => o.clientId === S.user.id).sort((a, b) => b.at - a.at);
  return top('Meus pedidos') + `<div class="pad grid2">${l.length ? l.map(o => { const s = store(o.storeId); return `<button class="ocard" data-act="go" data-v="track" data-id="${o.id}"><span class="thumb" style="background:${bg(s)}">${pic(s?.photo, s?.art)}</span><span class="info"><b>${esc(s?.name || 'Loja')}</b><small>#${o.code} · ${dm(o.at)} às ${hm(o.at)} · ${money(o.total)}</small>${pill(o)}</span>${ic('chev',18)}</button>`; }).join('') : `<div class="empty big">${art('all','emp')}<p>Você ainda não fez pedidos.</p><button class="btn" data-act="go" data-v="home">Fazer meu primeiro pedido</button></div>`}</div>`;
}
function vFavs() {
  const l = S.stores.filter(s => s.status === 'ativa' && S.favs.includes(s.id));
  return top('Favoritos') + `<div class="pad grid2">${l.length ? l.map(storeCard).join('') : `<div class="empty big">${ic('heart',40)}<p>Toque no coração de uma loja para guardar aqui.</p></div>`}</div>`;
}
function vProfile() {
  const c = myCourier(), mine = S.stores.filter(s => s.ownerId === uidNow());
  return top('Perfil') + `<div class="pad narrow">
    <div class="card prof"><span class="av lg">${esc(initials(S.me?.full_name))}</span><div><b>${esc(S.me?.full_name || 'Sem nome')}</b><small>${S.me?.phone ? esc(phoneFmt(S.me.phone)) : 'WhatsApp não informado'}</small></div></div>
    <section class="card" style="margin-top:12px">
      ${inp('u-name', 'Nome', S.me?.full_name, 'autocomplete="name"')}
      ${inp('u-phone', 'WhatsApp com DDD', phoneFmt(S.me?.phone || ''), 'inputmode="tel" autocomplete="tel"')}
      <button class="btn ghost" data-act="saveprofile">Salvar meus dados</button>
    </section>
    <div class="menu">${mi('go','list','Meus pedidos','data-v="orders"')}${mi('go','heart','Favoritos','data-v="favs"')}
      ${mine.length ? '' : mi('newstore','store','Cadastrar minha loja')}
      ${c ? '' : mi('newcourier','moto','Quero ser entregador')}</div>
    <h3 class="sec">Endereços salvos</h3>
    ${S.addrs.length ? S.addrs.map(a => `<div class="row card addr">${ic('pin',18)}<span class="info"><b>${esc(a.street)}</b><small>${esc(a.hood)}${a.ref ? ' · ' + esc(a.ref) : ''}</small></span><button class="ib" data-act="deladdr" data-id="${esc(a.id)}" aria-label="Apagar endereço">${ic('trash',18)}</button></div>`).join('') : '<p class="mute">Seus endereços aparecem aqui depois do primeiro pedido.</p>'}
    ${common()}
  </div>`;
}

/* ---------- loja ---------- */
function gateStore() {
  const s = myStore();
  if (!s) return top('Loja') + `<div class="pad"><p class="empty">Você ainda não tem loja no Fornos Food.</p><button class="btn" data-act="newstore">Cadastrar minha loja</button>${common()}</div>`;
  if (s.status === 'pendente') return top(s.name) + `<div class="pad"><div class="card"><h2>Cadastro em análise</h2><p class="mute">O Fornos Food vai conferir sua loja e aprovar. Enquanto isso, já dá para montar o cardápio.</p><button class="btn" style="margin-top:10px" data-act="go" data-v="lmenu">Montar o cardápio</button></div>${common()}</div>`;
  if (s.status === 'pausada') return top(s.name) + `<div class="pad"><div class="card"><h2>Loja pausada</h2><p class="mute">Sua loja está pausada e não aparece para os clientes. Fale com o Fornos Food.</p></div>${common()}</div>`;
  return '';
}
const head = (sub, name) => `<header class="hh"><div class="logo"><i class="mk"></i><div><small>${esc(sub)}</small><b>${esc(name)}</b></div></div>${roleChip()}</header>`;
function vLDash() {
  const g = gateStore(); if (g) return g;
  const s = myStore(), os = S.orders.filter(o => o.storeId === s.id), t0 = sod(Date.now());
  const today = os.filter(o => o.at >= t0 && counts(o)), fat = today.reduce((a, o) => a + o.sub, 0);
  const days = [...Array(7)].map((_, i) => { const d = t0 - (6 - i) * DAY; return {d, v:os.filter(o => o.at >= d && o.at < d + DAY && counts(o)).reduce((a, o) => a + o.sub, 0)}; });
  const max = Math.max(1, ...days.map(x => x.v)), novos = os.filter(o => o.status === 'novo').length;
  return head('Painel da loja', s.name) + `<div class="pad">
    <button class="card toggle ${s.open ? 'is-on' : ''}" data-act="sopen" role="switch" aria-checked="${s.open}"><span class="sw"></span><span><b>${s.open ? 'Loja aberta' : 'Loja fechada'}</b><small>${s.open ? 'Recebendo pedidos agora' : 'Toque para abrir e receber pedidos'}</small></span></button>
    ${novos ? `<button class="alert" data-act="go" data-v="lorders">${ic('bell')} ${pl(novos, 'pedido esperando', 'pedidos esperando')} você aceitar</button>` : ''}
    ${s.items.length ? '' : '<button class="alert" data-act="go" data-v="lmenu">Seu cardápio está vazio. Toque para cadastrar os itens.</button>'}
    ${s.addr ? '' : '<button class="alert" data-act="go" data-v="lprofile">Cadastre o endereço da loja para o entregador saber onde buscar.</button>'}
    <div class="stats"><div class="card"><small>Pedidos hoje</small><b>${today.length}</b></div><div class="card"><small>Vendas hoje</small><b>${money(fat)}</b></div><div class="card"><small>Ticket médio</small><b>${money(today.length ? fat / today.length : 0)}</b></div></div>
    <section class="card"><h3>Vendas dos últimos 7 dias</h3>
      <div class="bars">${days.map(x => `<div class="bar" title="${money(x.v)}"><span style="height:${Math.round(x.v / max * 100)}%"></span><small>${wd(x.d)}</small></div>`).join('')}</div>
      <p class="mute">Total: <b>${money(days.reduce((a, x) => a + x.v, 0))}</b></p></section>
    <section class="card" style="margin-top:12px"><h3>Divulgue seu cardápio</h3><p class="mute">Mande o link para seus clientes. Eles veem tudo sem precisar criar conta.</p>
      <div class="g2" style="margin-top:10px"><button class="btn ghost" data-act="copylink" data-id="${s.id}">${ic('copy',18)} Copiar link</button><button class="btn" data-act="share" data-id="${s.id}">${ic('share',18)} Enviar</button></div></section>
    <p class="note">Deixe o app aberto quando a loja estiver aberta: o aviso de pedido novo toca aqui.</p>
  </div>`;
}
function ordCard(o, actions) {
  return `<article class="card ord"><header><b>#${o.code}</b><small>${dm(o.at)} ${hm(o.at)} · ${esc(o.customer.name)}</small>${pill(o)}</header>
    <ul>${o.items.map(x => `<li>${x.qty}x ${esc(x.name)}</li>`).join('')}</ul>
    ${o.obs ? `<p class="obs">Obs.: ${esc(o.obs)}</p>` : ''}
    <p class="mute">${ic('pin',14)} ${esc(o.addr.street)} - ${esc(o.addr.hood)}${o.addr.ref ? ` (${esc(o.addr.ref)})` : ''}</p>
    <p class="mute">${esc(payText(o))}</p>
    <div class="row g8">${contact(o.customer.phone)}</div>
    <p class="tot"><span>Total</span><span>${money(o.total)}</span></p>${actions}</article>`;
}
function vLOrders() {
  const g = gateStore(); if (g) return g;
  const s = myStore(), tab = ui.tab || 'novos';
  const os = S.orders.filter(o => o.storeId === s.id).sort((a, b) => b.at - a.at);
  const G = {novos:os.filter(o => o.status === 'novo'), andamento:os.filter(o => ['aceito','pronto','saiu'].includes(o.status)), feitos:os.filter(o => ['entregue','recusado','cancelado'].includes(o.status)).slice(0, 30)};
  const act = o => {
    if (o.status === 'novo') return `<div class="g2"><button class="btn ghost" data-act="ost" data-id="${o.id}" data-s="recusado">Recusar</button><button class="btn" data-act="ost" data-id="${o.id}" data-s="aceito">Aceitar</button></div>`;
    if (o.status === 'aceito') return `<button class="btn" data-act="ost" data-id="${o.id}" data-s="pronto">Pronto para coleta</button>`;
    if (o.status === 'pronto') return `<p class="warn">${o.courier ? `${esc(o.courier.name)} está indo buscar` : 'Chamando um entregador…'}</p>`;
    if (o.status === 'saiu') return `<p class="mute">Saiu com ${esc(o.courier?.name || 'o entregador')} às ${hm(o.t.saiu)}</p>`;
    return ''; };
  return top('Pedidos') + `<div class="pad">
    <div class="tabs">${[['novos','Novos'],['andamento','Andamento'],['feitos','Concluídos']].map(([k, t]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}">${t} (${G[k].length})</button>`).join('')}</div>
    <div class="grid2" style="margin-top:12px">${G[tab].length ? G[tab].map(o => ordCard(o, act(o))).join('') : `<p class="empty">${tab === 'novos' ? (s.open ? 'Nenhum pedido novo. Quando chegar, toca um aviso.' : 'Sua loja está fechada. Abra no Painel para receber pedidos.') : 'Nada por aqui.'}</p>`}</div>
  </div>`;
}
function vLMenu() {
  const s = myStore();
  if (!s || s.status === 'pausada') return gateStore();
  return top('Cardápio') + `<div class="pad">
    <button class="btn" style="margin:6px 0 14px" data-act="iedit">${ic('plus')} Novo item</button>
    ${s.items.length ? '<div class="grid2">' + s.items.map(i => `<div class="icard"><span class="thumb" style="background:${bg(s)}">${pic(i.photo, i.art)}</span><span class="info"><b>${esc(i.name)}</b><small>${esc(i.sec)} · ${money(i.price)}</small><small>${i.on ? 'Disponível' : 'Esgotado'}</small></span><button class="swb ${i.on ? 'is-on' : ''}" data-act="ion" data-id="${esc(i.id)}" role="switch" aria-checked="${i.on}" aria-label="Disponível: ${esc(i.name)}"><span class="sw"></span></button><button class="ib" data-act="iedit" data-id="${esc(i.id)}" aria-label="Editar ${esc(i.name)}">${ic('edit',18)}</button></div>`).join('') + '</div>' : '<p class="empty">Cadastre o primeiro item do seu cardápio.</p>'}
  </div>`;
}
function weeks(storeId, n = 4) {
  return [...Array(n)].map((_, k) => { const ws = sow(Date.now()) - k * 7 * DAY; const we = sow(ws + 8 * DAY); const l = S.orders.filter(o => o.storeId === storeId && o.status === 'entregue' && o.at >= ws && o.at < we); const v = l.reduce((a, o) => a + o.sub, 0); return {ws, n:l.length, v, due:+(v * S.cfg.pct / 100).toFixed(2), paid:!!S.paid[storeId + '|' + wkey(ws)]}; });
}
function vLFees() {
  const g = gateStore(); if (g) return g;
  const s = myStore(), W = weeks(s.id), cur = W[0];
  return top('Taxas do Fornos Food') + `<div class="pad narrow">
    <section class="card"><small>Semana de ${dm(cur.ws)} a ${dm(cur.ws + 6 * DAY)}</small>
      <p class="huge">${money(cur.due)}</p>
      <p class="mute">${pl(cur.n, 'pedido entregue', 'pedidos entregues')} · vendas de ${money(cur.v)} · taxa de ${String(S.cfg.pct).replace('.', ',')}%</p>
      <p>${cur.paid ? '<b class="okc">Taxa desta semana paga.</b>' : 'Pague até domingo pelo Pix.'}</p>
      ${S.cfg.pix ? `<div class="pix"><small>Chave Pix do Fornos Food</small><b>${esc(S.cfg.pix)}</b><button class="btn sm" data-act="copy" data-t="${esc(S.cfg.pix)}">${ic('copy',16)} Copiar chave</button></div>` : '<p class="mute">A chave Pix do Fornos Food aparece aqui assim que for cadastrada.</p>'}
    </section>
    <h3 class="sec">Semanas anteriores</h3>
    ${W.slice(1).map(w => `<div class="card wk"><span class="info"><b>${dm(w.ws)} a ${dm(w.ws + 6 * DAY)}</b><small>${pl(w.n, 'pedido', 'pedidos')} · ${money(w.v)}</small></span><span class="r"><b>${money(w.due)}</b>${w.due ? `<small class="${w.paid ? 'okc' : 'warnc'}">${w.paid ? 'Pago' : 'Pendente'}</small>` : ''}</span></div>`).join('')}
  </div>`;
}
function vLProfile() {
  const s = myStore();
  if (!s) return gateStore();
  return top('Minha loja') + `<div class="pad narrow">
    <p class="mute">Situação: <b>${esc(STN[s.status] || s.status)}</b></p>
    <div class="phbox"><span class="cover" style="background:${bg(s)}">${pic(s.photo, s.art)}</span><label class="btn sm ghost">${ic('camera',18)} ${s.photo ? 'Trocar foto da loja' : 'Colocar foto da loja'}<input type="file" id="p-photo" accept="image/*" hidden></label></div>
    ${inp('p-name', 'Nome da loja', s.name, 'maxlength="80"')}
    ${sel('p-cat', 'Categoria', CATS, s.cat)}
    ${inp('p-time', 'Tempo de entrega (min)', s.time, 'placeholder="30-40" maxlength="12"')}
    ${inp('p-phone', 'WhatsApp da loja', phoneFmt(s.phone), 'inputmode="tel"')}
    ${inp('p-addr', 'Endereço da loja', s.addr, 'maxlength="200"')}
    ${inp('p-pix', 'Chave Pix da loja (o cliente paga nela)', s.pix, 'maxlength="120"')}
    <button class="btn" data-act="savestore">Salvar</button>
    ${common()}
  </div>`;
}

/* ---------- entregador ---------- */
function gateCourier() {
  const c = myCourier();
  if (!c || c.status === 'removido') return top('Entregador') + `<div class="pad"><p class="empty">${c ? 'Esse cadastro não está ativo. Fale com o Fornos Food.' : 'Você ainda não é entregador do Fornos Food.'}</p>${c ? '' : '<button class="btn" data-act="newcourier">Quero ser entregador</button>'}${common()}</div>`;
  if (c.status === 'pendente') return top(c.name) + `<div class="pad"><div class="card"><h2>Cadastro em análise</h2><p class="mute">O Fornos Food vai conferir seus dados e aprovar. Depois disso, é só ficar online para receber corridas.</p></div>${common()}</div>`;
  if (c.status === 'pausado') return top(c.name) + `<div class="pad"><div class="card"><h2>Cadastro pausado</h2><p class="mute">Fale com o Fornos Food para voltar a receber corridas.</p></div>${common()}</div>`;
  return '';
}
function rideCard(o) {
  const s = store(o.storeId), picked = o.status === 'saiu';
  const payInfo = o.pay === 'dinheiro' ? `Receber <b>${money(o.total)}</b> em dinheiro${o.change ? ` · levar <b>${money(o.change - o.total)}</b> de troco` : ''}.` : o.pay === 'cartao' ? `Cobrar <b>${money(o.total)}</b> na maquininha da loja.` : `O cliente paga <b>${money(o.total)}</b> no Pix para a loja. Confira o comprovante.`;
  return `<section class="card"><div class="row sb"><h2>Corrida #${o.code}</h2><span class="pill saiu">${money(o.fee)}</span></div>
    <div class="stp ${picked ? 'done' : 'now'}"><h3>1. Buscar na loja</h3><b>${esc(s?.name || '')}</b><p class="mute">${esc(s?.addr || 'Endereço não informado')}</p>${picked ? '' : `<div class="row g8">${contact(s?.phone)}</div>${s?.addr ? mapsLinks(s.addr) : ''}<button class="btn" data-act="pick" data-id="${o.id}">Peguei o pedido</button>`}</div>
    <div class="stp ${picked ? 'now' : ''}"><h3>2. Entregar ao cliente</h3><b>${esc(o.customer.name)}</b><p class="mute">${esc(o.addr.street)} - ${esc(o.addr.hood)}${o.addr.ref ? ` (${esc(o.addr.ref)})` : ''}</p><p>${payInfo}</p>
      ${picked ? `<div class="row g8">${contact(o.customer.phone)}</div>${mapsLinks(o.addr.street + ', ' + o.addr.hood)}<button class="btn" data-act="deliver" data-id="${o.id}">Entreguei</button>` : ''}</div>
  </section>`;
}
function vCRides() {
  const g = gateCourier(); if (g) return g;
  const c = myCourier(), r = myRide(), av = avail();
  return head('Entregador', c.name) + `<div class="pad">
    <button class="card toggle ${c.online ? 'is-on' : ''}" data-act="conline" role="switch" aria-checked="${c.online}"><span class="sw"></span><span><b>${c.online ? 'Você está online' : 'Você está offline'}</b><small>${c.online ? 'Recebendo corridas' : 'Toque para ficar online'}</small></span></button>
    ${r ? rideCard(r) : c.online ? (av.length ? `<h3 class="sec">Corridas disponíveis</h3><div class="grid2">${av.map(o => { const s = store(o.storeId); return `<article class="card offer"><div class="row sb"><b>${esc(s?.name || '')}</b><span class="fee">${money(o.fee)}</span></div>${s?.addr ? `<p class="mute">${ic('store',14)} ${esc(s.addr)}</p>` : ''}<p class="mute">${ic('pin',14)} Entrega no bairro ${esc(o.addr.hood)}</p><p class="mute">${pl(o.items.reduce((a, x) => a + x.qty, 0), 'item', 'itens')} · ${esc(PAY[o.pay])}</p><button class="btn" data-act="take" data-id="${o.id}">Aceitar corrida</button></article>`; }).join('')}</div>` : `<div class="empty big">${ic('moto',44)}<p>Nenhuma corrida agora. Deixe o app aberto: quando uma loja marcar um pedido como pronto, toca um aviso.</p></div>`) : '<p class="empty">Fique online para ver as corridas.</p>'}
  </div>`;
}
function vCEarn() {
  const g = gateCourier(); if (g) return g;
  const c = myCourier(), mine = S.orders.filter(o => o.courierId === c.id && o.status === 'entregue');
  const t0 = sod(Date.now()), w0 = sow(Date.now()), when = o => o.t.entregue || o.at;
  const td = mine.filter(o => when(o) >= t0), wk = mine.filter(o => when(o) >= w0);
  const per = {}; td.forEach(o => { const p = per[o.storeId] = per[o.storeId] || {cash:0, owed:0}; if (o.pay === 'dinheiro') p.cash += o.sub; else p.owed += o.fee; });
  return top('Meus ganhos') + `<div class="pad">
    <div class="stats"><div class="card"><small>Hoje</small><b>${money(td.reduce((a, o) => a + o.fee, 0))}</b></div><div class="card"><small>Semana</small><b>${money(wk.reduce((a, o) => a + o.fee, 0))}</b></div><div class="card"><small>Entregas hoje</small><b>${td.length}</b></div></div>
    <h3 class="sec">Acerto do dia com as lojas</h3>
    ${Object.keys(per).length ? Object.entries(per).map(([id, p]) => { const net = p.owed - p.cash; return `<div class="card wk"><span class="info"><b>${esc(store(id)?.name || 'Loja')}</b><small>Dinheiro recebido para a loja: ${money(p.cash)} · Taxas no Pix/cartão: ${money(p.owed)}</small></span><span class="r"><b class="${net >= 0 ? 'okc' : 'warnc'}">${money(Math.abs(net))}</b><small>${net >= 0 ? 'a loja te paga' : 'você repassa'}</small></span></div>`; }).join('') : '<p class="mute">Sem entregas hoje ainda.</p>'}
    <h3 class="sec">Entregas de hoje</h3>
    ${td.length ? td.sort((a, b) => when(b) - when(a)).map(o => `<div class="card wk"><span class="info"><b>#${o.code} · ${esc(store(o.storeId)?.name || '')}</b><small>${hm(when(o))} · ${esc(o.addr.hood)} · ${esc(PAY[o.pay])}</small></span><span class="r"><b>${money(o.fee)}</b></span></div>`).join('') : '<p class="mute">Nenhuma entrega hoje.</p>'}
  </div>`;
}
function vCProfile() {
  const c = myCourier();
  if (!c) return gateCourier();
  return top('Meu perfil') + `<div class="pad narrow">
    <div class="card prof"><span class="av lg">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b><small>${star} ${(+c.rating).toFixed(1)} · ${pl(c.votes, 'avaliação', 'avaliações')} · ${esc(STN[c.status] || c.status)}</small></div></div>
    ${inp('k-name', 'Nome', c.name)}
    ${inp('k-phone', 'WhatsApp', phoneFmt(c.phone), 'inputmode="tel"')}
    ${sel('k-veh', 'Veículo', ['Moto','Bicicleta','Carro'], c.vehicle)}
    ${inp('k-plate', 'Placa', c.plate, 'maxlength="10"')}
    ${inp('k-pix', 'Chave Pix para receber', c.pix, 'maxlength="120"')}
    <button class="btn" data-act="savecourier">Salvar</button>
    ${common()}
  </div>`;
}

/* ---------- administrador ---------- */
function vADash() {
  const t0 = sod(Date.now()), w0 = sow(Date.now()), pct = S.cfg.pct / 100;
  const today = S.orders.filter(o => o.at >= t0 && counts(o));
  const rev = l => l.filter(o => o.status === 'entregue').reduce((a, o) => a + o.sub * pct, 0);
  const live = S.orders.filter(o => ['novo','aceito','pronto','saiu'].includes(o.status)).sort((a, b) => b.at - a.at);
  const ps = S.stores.filter(s => s.status === 'pendente').length, pc = S.couriers.filter(c => c.status === 'pendente').length;
  return head('Administrador', 'Fornos Food') + `<div class="pad">
    ${ps + pc ? `<button class="alert" data-act="go" data-v="${ps ? 'astores' : 'acouriers'}">${ic('bell')} ${pl(ps + pc, 'cadastro esperando', 'cadastros esperando')} aprovação</button>` : ''}
    ${S.cfg.pix ? '' : '<button class="alert" data-act="go" data-v="acfg">Cadastre sua chave Pix para as lojas pagarem a taxa</button>'}
    <div class="stats"><div class="card"><small>Pedidos hoje</small><b>${today.length}</b></div><div class="card"><small>Vendido hoje</small><b>${money(today.reduce((a, o) => a + o.sub, 0))}</b></div><div class="card"><small>Sua receita hoje</small><b>${money(rev(today))}</b></div></div>
    <div class="stats"><div class="card"><small>Receita da semana</small><b>${money(rev(S.orders.filter(o => o.at >= w0)))}</b></div><div class="card"><small>Lojas abertas</small><b>${S.stores.filter(s => s.status === 'ativa' && s.open).length}</b></div><div class="card"><small>Entregadores online</small><b>${S.couriers.filter(c => c.status === 'ativo' && c.online).length}</b></div></div>
    <h3 class="sec">Pedidos ao vivo</h3>
    ${live.length ? live.map(o => `<div class="card wk"><span class="info"><b>#${o.code} · ${esc(store(o.storeId)?.name || '')}</b><small>${hm(o.at)} · ${esc(o.customer.name)} · ${esc(o.addr.hood)}${o.courier ? ' · ' + esc(o.courier.name) : ''}</small>${pill(o)}</span><span class="r"><b>${money(o.total)}</b></span></div>`).join('') : '<p class="mute">Nenhum pedido em andamento agora.</p>'}
  </div>`;
}
function vAStores() {
  const l = S.stores.slice().sort((a, b) => (a.status === 'pendente' ? -1 : 0) - (b.status === 'pendente' ? -1 : 0));
  return top('Lojas') + `<div class="pad grid2">${l.map(s => { const w = weeks(s.id, 1)[0];
    return `<article class="card ent"><div class="row"><span class="thumb" style="background:${bg(s)}">${pic(s.photo, s.art)}</span><span class="info"><b>${esc(s.name)}</b><small>${esc(s.cat)} · ${s.open ? 'aberta' : 'fechada'} · ${pl(s.items.length, 'item', 'itens')}</small><span class="pill ${esc(s.status)}">${esc(STN[s.status] || s.status)}</span></span><span class="row g8">${contact(s.phone)}</span></div>
      ${s.status === 'pendente' ? `<div class="acts"><button class="btn sm ghost" data-act="sstat" data-id="${s.id}" data-s="removida">Recusar</button><button class="btn sm" data-act="sstat" data-id="${s.id}" data-s="ativa">Aprovar</button></div>` : `
      <p class="mute">Semana: ${pl(w.n, 'pedido', 'pedidos')} · ${money(w.v)} · taxa ${money(w.due)} ${w.due ? `<b class="${w.paid ? 'okc' : 'warnc'}">${w.paid ? 'paga' : 'pendente'}</b>` : ''}</p>
      <div class="acts">${w.due ? `<button class="btn sm ${w.paid ? 'ghost' : ''}" data-act="paid" data-id="${s.id}" data-w="${isoDay(w.ws)}" data-on="${w.paid ? '0' : '1'}">${w.paid ? 'Desmarcar pagamento' : 'Marcar como pago'}</button>` : ''}<button class="btn sm ghost" data-act="sstat" data-id="${s.id}" data-s="${s.status === 'pausada' ? 'ativa' : 'pausada'}">${s.status === 'pausada' ? 'Reativar' : 'Pausar'}</button><button class="btn sm ghost" data-act="sstat" data-id="${s.id}" data-s="removida">Remover</button></div>`}
    </article>`; }).join('') || '<p class="empty">Nenhuma loja cadastrada ainda. Quando alguém cadastrar, ela aparece aqui para você aprovar.</p>'}</div>`;
}
function vACouriers() {
  const w0 = sow(Date.now());
  const l = S.couriers.filter(c => c.status !== 'removido').sort((a, b) => (a.status === 'pendente' ? -1 : 0) - (b.status === 'pendente' ? -1 : 0));
  return top('Entregadores') + `<div class="pad grid2">${l.map(c => { const n = S.orders.filter(o => o.courierId === c.id && o.status === 'entregue' && o.at >= w0);
    return `<article class="card ent"><div class="row"><span class="av">${esc(initials(c.name))}</span><span class="info"><b>${esc(c.name)}</b><small>${esc(c.vehicle)}${c.plate ? ' · ' + esc(c.plate) : ''} · ${c.online ? 'online' : 'offline'}</small><span class="pill ${esc(c.status)}">${esc(STN[c.status] || c.status)}</span></span><span class="row g8">${contact(c.phone)}</span></div>
      ${c.status === 'pendente' ? `<div class="acts"><button class="btn sm ghost" data-act="cstat" data-id="${c.id}" data-s="removido">Recusar</button><button class="btn sm" data-act="cstat" data-id="${c.id}" data-s="ativo">Aprovar</button></div>` : `<p class="mute">Semana: ${pl(n.length, 'entrega', 'entregas')} · ${money(n.reduce((a, o) => a + o.fee, 0))} em taxas</p><div class="acts"><button class="btn sm ghost" data-act="cstat" data-id="${c.id}" data-s="${c.status === 'pausado' ? 'ativo' : 'pausado'}">${c.status === 'pausado' ? 'Reativar' : 'Pausar'}</button><button class="btn sm ghost" data-act="cstat" data-id="${c.id}" data-s="removido">Remover</button></div>`}
    </article>`; }).join('') || '<p class="empty">Nenhum entregador cadastrado ainda.</p>'}</div>`;
}
function vACfg() {
  if (!ui.hoods) ui.hoods = S.hoods.map(h => ({...h}));
  return top('Ajustes') + `<div class="pad narrow">
    <section class="card">
      ${inp('c-pct', 'Taxa do Fornos Food sobre as vendas (%)', String(S.cfg.pct).replace('.', ','), 'inputmode="decimal"')}
      ${inp('c-pix', 'Sua chave Pix (as lojas pagam a taxa nela)', S.cfg.pix, 'placeholder="CPF, e-mail, telefone ou chave aleatória" maxlength="120"')}
      <button class="btn" data-act="savecfg">Salvar</button>
    </section>
    <h3 class="sec">Bairros e taxa de entrega</h3>
    <p class="mute">Comece com estes e ajuste os nomes e valores da sua cidade.</p>
    ${ui.hoods.map((h, i) => `<div class="hood"><input class="in" id="h-n-${i}" value="${esc(h.name)}" maxlength="60" aria-label="Nome do bairro"><input class="in" id="h-f-${i}" value="${esc(String(h.fee).replace('.', ','))}" inputmode="decimal" aria-label="Taxa de entrega"><button class="ib" data-act="delhood" data-i="${i}" aria-label="Remover bairro">${ic('trash',18)}</button></div>`).join('')}
    <div class="g2" style="margin-top:8px"><button class="btn ghost" data-act="addhood">${ic('plus')} Bairro</button><button class="btn" data-act="savehoods">Salvar bairros</button></div>
    ${common()}
  </div>`;
}

const V = {
  home:['cliente', vHome], store:['cliente', vStore], cart:['cliente', vCart], checkout:['cliente', vCheckout], track:['cliente', vTrack], orders:['cliente', vOrders], favs:['cliente', vFavs], profile:['cliente', vProfile],
  ldash:['loja', vLDash], lorders:['loja', vLOrders], lmenu:['loja', vLMenu], lfees:['loja', vLFees], lprofile:['loja', vLProfile],
  crides:['entregador', vCRides], cearn:['entregador', vCEarn], cprofile:['entregador', vCProfile],
  adash:['admin', vADash], astores:['admin', vAStores], acouriers:['admin', vACouriers], acfg:['admin', vACfg]
};
const NAV = {
  cliente:[['home','home','Início'],['orders','list','Pedidos'],['favs','heart','Favoritos'],['profile','user','Perfil']],
  loja:[['ldash','chart','Painel'],['lorders','list','Pedidos'],['lmenu','menu','Cardápio'],['lfees','cash','Taxas'],['lprofile','store','Loja']],
  entregador:[['crides','moto','Corridas'],['cearn','cash','Ganhos'],['cprofile','user','Perfil']],
  admin:[['adash','chart','Geral'],['astores','store','Lojas'],['acouriers','moto','Entregadores'],['acfg','sliders','Ajustes']]
};
const PARENT = {store:'home', cart:'home', checkout:'home', track:'orders'};
function nav(role) {
  const b = {
    lorders: role === 'loja' ? S.orders.filter(o => o.storeId === S.user.storeId && o.status === 'novo').length : 0,
    crides: role === 'entregador' && myCourier()?.online ? avail().length : 0,
    astores: role === 'admin' ? S.stores.filter(s => s.status === 'pendente').length : 0,
    acouriers: role === 'admin' ? S.couriers.filter(c => c.status === 'pendente').length : 0,
    orders: role === 'cliente' ? S.orders.filter(o => o.clientId === S.user.id && ['novo','aceito','pronto','saiu'].includes(o.status)).length : 0
  };
  return `<nav class="bnav">${NAV[role].map(([v, i, l]) => `<button data-act="go" data-v="${v}" class="${ui.v === v || PARENT[ui.v] === v ? 'on' : ''}" ${ui.v === v ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${b[v] ? `<b class="bd">${b[v]}</b>` : ''}</button>`).join('')}</nav>`;
}
function cartBar() {
  if (!S.cart || !S.cart.items.length || ['cart','checkout','track'].includes(ui.v)) return '';
  const n = cartCount();
  return `<div style="height:64px"></div><button class="cbar" data-act="go" data-v="cart">${ic('cart')}<span>${n} ${n > 1 ? 'itens' : 'item'} · ${money(cartSub())}</span><b>Ver carrinho</b></button>`;
}

/* ---------- janelas ---------- */
function sheetHtml() {
  const sh = ui.sheet; if (!sh) return '';
  let h = '';
  if (sh.t === 'confirm') h = `<h2>${esc(sh.title)}</h2><p class="mute">${esc(sh.text)}</p><div class="g2" style="margin-top:16px"><button class="btn ghost" data-act="close">Voltar</button><button class="btn ${sh.danger ? 'danger' : ''}" data-act="ok">${esc(sh.ok)}</button></div>`;
  if (sh.t === 'roles') {
    const u = S.user, id = uidNow(), mine = S.stores.filter(s => s.ownerId === id), c = myCourier();
    const opt = (r, sid, label, sub) => { const on = u.role === r && (!sid || u.storeId === sid); return `<button class="opt ${on ? 'on' : ''}" data-act="asrole" data-r="${r}"${sid ? ` data-id="${sid}"` : ''}>${ic({cliente:'user', loja:'store', entregador:'moto', admin:'chart'}[r])}<span><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${on ? ic('check',18) : ''}</button>`; };
    h = `<h2>Trocar de perfil</h2><p class="mute">Use a mesma conta como cliente, loja ou entregador.</p>
      ${opt('cliente', '', 'Cliente', 'Fazer pedidos')}
      ${mine.map(s => opt('loja', s.id, s.name, STN[s.status] || s.status)).join('')}
      ${c ? opt('entregador', '', 'Entregador', STN[c.status] || c.status) : ''}
      ${S.admin ? opt('admin', '', 'Administrador', 'Lojas, entregadores e taxas') : ''}
      <div class="menu">${mine.length < 3 ? mi('newstore', 'store', mine.length ? 'Cadastrar outra loja' : 'Cadastrar minha loja') : ''}${c ? '' : mi('newcourier', 'moto', 'Quero ser entregador')}</div>
      <button class="btn ghost" data-act="close">Fechar</button>`;
  }
  if (sh.t === 'newstore') h = `<h2>Cadastrar minha loja</h2><p class="mute">O Fornos Food confere e aprova. Enquanto isso, você já monta o cardápio.</p>
      ${inp('n-name', 'Nome da loja', '', 'placeholder="Ex.: Lanchonete da Maria" maxlength="80"')}
      ${sel('n-cat', 'Categoria', CATS, 'Lanches')}
      ${inp('n-phone', 'WhatsApp da loja', phoneFmt(S.me?.phone || ''), 'inputmode="tel"')}
      <div class="g2"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn" data-act="savenewstore">Cadastrar</button></div>`;
  if (sh.t === 'newcourier') h = `<h2>Quero ser entregador</h2><p class="mute">Seu nome e WhatsApp vêm do seu perfil. O Fornos Food aprova o cadastro.</p>
      ${sel('n-veh', 'Veículo', ['Moto','Bicicleta','Carro'], 'Moto')}
      ${inp('n-plate', 'Placa (se tiver)', '', 'placeholder="ABC1D23" maxlength="10"')}
      <div class="g2"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn" data-act="savenewcourier">Enviar cadastro</button></div>`;
  if (sh.t === 'item') {
    const s = myStore(), i = s?.items.find(x => x.id === sh.id) || {name:'', desc:'', price:'', sec:s?.items[0]?.sec || 'Cardápio', art:s?.art || 'all'};
    h = `<h2>${sh.id ? 'Editar item' : 'Novo item'}</h2>
      <div class="phbox"><span class="cover" id="e-prev">${pic(i.photo, i.art)}</span><label class="btn sm ghost">${ic('camera',18)} ${i.photo ? 'Trocar foto' : 'Colocar foto'}<input type="file" id="e-photo" accept="image/*" hidden></label></div>
      ${inp('e-name', 'Nome', i.name, 'placeholder="Ex.: X-Salada" maxlength="80"')}
      ${inp('e-desc', 'Descrição', i.desc, 'placeholder="Ex.: Pão, carne, queijo e salada" maxlength="200"')}
      ${inp('e-price', 'Preço (R$)', i.price === '' ? '' : String(i.price).replace('.', ','), 'inputmode="decimal" placeholder="Ex.: 19,90"')}
      ${inp('e-old', 'Preço antigo, se estiver em oferta (opcional)', i.old ? String(i.old).replace('.', ',') : '', 'inputmode="decimal" placeholder="Ex.: 24,90"')}
      ${inp('e-sec', 'Seção do cardápio', i.sec, 'placeholder="Ex.: Lanches" maxlength="40"')}
      ${sel('e-art', 'Desenho (aparece quando não tem foto)', ARTS.map(a => [a, ARTN[a]]), i.art)}
      <p class="err" id="e-err"></p>
      <div class="g2">${sh.id ? `<button class="btn ghost" data-act="idel" data-id="${esc(sh.id)}">Apagar</button>` : '<button class="btn ghost" data-act="close">Cancelar</button>'}<button class="btn" data-act="isave" data-id="${esc(sh.id || '')}">Salvar</button></div>`;
  }
  if (sh.t === 'forgot') h = `<h2>Esqueci minha senha</h2><p class="mute">Digite o e-mail da sua conta. Vamos enviar um link para criar uma senha nova.</p>
      ${inp('fg-email', 'E-mail', ui.f.email || '', 'type="email" inputmode="email" autocomplete="email"')}
      <div class="g2"><button class="btn ghost" data-act="close">Cancelar</button><button class="btn" data-act="sendforgot">Enviar link</button></div>`;
  if (sh.t === 'newpw') h = `<h2>Criar senha nova</h2>
      <label class="fld"><span>Senha nova</span><input class="in" id="np" type="password" autocomplete="new-password" placeholder="Pelo menos 6 caracteres"></label>
      <button class="btn" data-act="savepw">Salvar senha</button>`;
  if (sh.t === 'about') h = `<h2>Fornos Food</h2><p>Delivery de Paragominas. Pedido rápido, sabor em casa!</p><p class="mute">Os pedidos chegam na hora para a loja e para os entregadores. Deixe o app aberto para ouvir o aviso de pedido novo.</p><button class="btn" data-act="close">Entendi</button>`;
  if (sh.t === 'install') h = `<h2>Instalar no celular</h2><p>No Chrome do Android, toque nos <b>três pontinhos</b> no canto de cima e depois em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p><p class="mute">No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.</p><button class="btn" data-act="close">Entendi</button>`;
  return `<div class="ov" data-act="${sh.t === 'newpw' ? 'noop' : 'close'}"></div><div class="sheet" role="dialog" aria-modal="true">${h}</div>`;
}
function confirmBox(title, text, ok, fn, danger) { pending = fn; ui.sheet = {t:'confirm', title, text, ok, danger}; render(); }
function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2800); }
function unlock() { try { if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } if (actx && actx.state === 'suspended') actx.resume(); } catch (e) {} }
function beep() { try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); if (!actx) return; [0, .2, .4].forEach(d => { const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .18); }); } catch (e) {} }
function alertCount() {
  if (!S.user) return 0;
  if (S.user.role === 'loja') return S.orders.filter(o => o.storeId === S.user.storeId && o.status === 'novo').length;
  if (S.user.role === 'entregador') return myCourier()?.online ? avail().length : 0;
  if (S.user.role === 'admin') return S.stores.filter(s => s.status === 'pendente').length + S.couriers.filter(c => c.status === 'pendente').length;
  return 0;
}

/* ---------- desenhar ---------- */
function render() {
  const key = (S.user ? S.user.role : '') + '|' + ui.v + '|' + JSON.stringify(ui.p) + '|' + ui.tab, same = key === lastKey, y = window.scrollY;
  let html;
  if (!sb) html = `<div class="splash"><i class="mk"></i><p>Não deu para carregar o app. Confira a internet e abra de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>`;
  else if (!S.ready || !S.user) html = vSplash();
  else if (!S.session && !['home','store','cart'].includes(ui.v)) { if (ui.v !== 'login') { ui.next = {v:ui.v, p:ui.p}; ui.v = 'login'; ui.p = {}; ui.tab = 'entrar'; } html = vLogin(); }
  else {
    const role = S.user.role;
    if (!V[ui.v] || V[ui.v][0] !== role) { ui.v = HOME[role]; ui.p = {}; ui.tab = ''; }
    let body;
    try { body = V[ui.v][1](); } catch (err) { console.error(err); body = top('Ops') + `<div class="pad"><p class="empty">Algo deu errado nesta tela.</p><button class="btn" data-act="go" data-v="${HOME[role]}">Voltar ao início</button></div>`; }
    html = `${S.offline ? '<div class="offline">Sem conexão. Mostrando os últimos dados.</div>' : ''}<main>${body}</main>${nav(role)}${role === 'cliente' ? cartBar() : ''}`;
  }
  app.innerHTML = html + sheetHtml();
  lastKey = key;
  if (same) window.scrollTo(0, y);
}
function go(v, p = {}) { ui.v = v; ui.p = p; ui.tab = ''; ui.err = {}; if (v === 'track' || (v === 'checkout' && !ui.f._i)) ui.f = {}; if (v !== 'acfg') ui.hoods = null; ui.sheet = null; render(); window.scrollTo(0, 0); }
const storeLink = id => location.origin + location.pathname.replace(/index\.html$/, '') + '?loja=' + id;
function needLogin(v, p) { ui.next = {v, p:p || {}}; ui.v = 'login'; ui.p = {}; ui.tab = 'entrar'; ui.err = {}; ui.info = ''; ui.sheet = null; render(); window.scrollTo(0, 0); }
const val = id => (document.getElementById(id)?.value || '').trim();
const readNum = id => { const v = num(document.getElementById(id)?.value); return isFinite(v) ? v : NaN; };
function syncHoods() { if (!ui.hoods) return; ui.hoods = ui.hoods.map((h, i) => ({name:val('h-n-' + i), fee:readNum('h-f-' + i)})); }

/* ---------- ações ---------- */
const A = {
  noop: () => {},
  go: d => go(d.v, d.id ? {id:d.id} : {}),
  tab: d => { ui.tab = d.t; render(); },
  ltab: d => { ui.tab = d.t; ui.err = {}; ui.info = ''; render(); },
  scroll: () => document.getElementById('lojas')?.scrollIntoView({behavior:'smooth'}),
  cat: d => { ui.cat = d.c; render(); },
  close: () => { ui.sheet = null; pending = null; render(); },
  ok: async () => { const fn = pending; pending = null; ui.sheet = null; render(); if (fn) await fn(); },
  roles: () => { ui.sheet = {t:'roles'}; render(); },
  about: () => { ui.sheet = {t:'about'}; render(); },
  install: () => { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; }); } else { ui.sheet = {t:'install'}; render(); } },
  retry: async () => { setBusy(true); try { await refresh(); toast('Atualizado'); } catch (e) { S.offline = true; toast(errMsg(e)); } setBusy(false); render(); },
  logout: () => confirmBox('Sair do app?', 'Você volta para a tela de entrada.', 'Sair', async () => { teardown(); await sb.auth.signOut(); }),
  /* entrada */
  signin: async () => {
    const email = (ui.f.email || '').trim(), pw = document.getElementById('pw')?.value || '', e = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Digite um e-mail válido';
    if (pw.length < 6) e.pw = 'A senha tem pelo menos 6 caracteres';
    ui.err = e; ui.info = ''; if (Object.keys(e).length) return render();
    setBusy(true);
    const {error} = await sb.auth.signInWithPassword({email, password:pw}).catch(x => ({error:x}));
    setBusy(false);
    if (error) { ui.err = {form:authMsg(error)}; render(); }
  },
  signup: async () => {
    const f = ui.f, email = (f.email || '').trim(), pw = document.getElementById('pw')?.value || '', e = {};
    if ((f.name || '').trim().length < 2) e.name = 'Digite seu nome';
    if (digits(f.phone).length < 10 || digits(f.phone).length > 11) e.phone = 'WhatsApp com DDD, ex.: 91 90000-0000';
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Digite um e-mail válido';
    if (pw.length < 6) e.pw = 'A senha precisa ter pelo menos 6 caracteres';
    ui.err = e; ui.info = ''; if (Object.keys(e).length) return render();
    setBusy(true);
    const {data, error} = await sb.auth.signUp({email, password:pw, options:{data:{full_name:f.name.trim(), phone:digits(f.phone)}, emailRedirectTo:location.origin + location.pathname}}).catch(x => ({error:x}));
    setBusy(false);
    if (error) { ui.err = {form:authMsg(error)}; return render(); }
    if (!data?.session) { ui.tab = 'entrar'; ui.info = 'Conta criada! Enviamos um link para o seu e-mail. Abra o link para confirmar e depois entre aqui.'; render(); }
  },
  forgot: () => { ui.sheet = {t:'forgot'}; render(); },
  sendforgot: async () => {
    const email = val('fg-email'); if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Digite um e-mail válido');
    setBusy(true); const {error} = await sb.auth.resetPasswordForEmail(email, {redirectTo:location.origin + location.pathname}).catch(x => ({error:x})); setBusy(false);
    if (error) return toast(authMsg(error));
    ui.sheet = null; render(); toast('Se esse e-mail tiver conta, o link chega em alguns minutos');
  },
  savepw: async () => {
    const pw = document.getElementById('np')?.value || ''; if (pw.length < 6) return toast('A senha precisa ter pelo menos 6 caracteres');
    setBusy(true); const {error} = await sb.auth.updateUser({password:pw}).catch(x => ({error:x})); setBusy(false);
    if (error) return toast(authMsg(error));
    ui.sheet = null; render(); toast('Senha nova salva!');
  },
  /* perfis */
  asrole: d => { ui.sheet = null; setMode(d.r, d.id); toast(`Agora você está como ${d.r === 'loja' ? (store(d.id)?.name || 'loja') : RL[d.r]}`); },
  newstore: () => { ui.sheet = {t:'newstore'}; render(); },
  savenewstore: async () => {
    const name = val('n-name'), ph = digits(val('n-phone'));
    if (name.length < 2) return toast('Digite o nome da loja');
    if (ph.length < 10 || ph.length > 11) return toast('WhatsApp da loja com DDD, ex.: 91 90000-0000');
    ui.sheet = null;
    const s = await call('food_register_store', {p_name:name, p_cat:val('n-cat'), p_phone:ph}, 'Loja cadastrada! Agora é só esperar a aprovação.');
    if (s && s.id) setMode('loja', s.id);
  },
  newcourier: () => { if (!S.me?.full_name || digits(S.me?.phone).length < 10) { toast('Complete seu nome e WhatsApp no perfil antes'); return go('profile'); } ui.sheet = {t:'newcourier'}; render(); },
  savenewcourier: async () => { ui.sheet = null; const c = await call('food_register_courier', {p_vehicle:val('n-veh'), p_plate:val('n-plate')}, 'Cadastro enviado! Aguarde a aprovação.'); if (c) setMode('entregador'); },
  saveprofile: async () => {
    const name = val('u-name'), ph = digits(val('u-phone'));
    if (name.length < 2) return toast('Digite seu nome');
    if (ph.length < 10 || ph.length > 11) return toast('WhatsApp com DDD, ex.: 91 90000-0000');
    setBusy(true);
    const {error} = await sb.from('profiles').update({full_name:name, phone:ph}).eq('id', uidNow());
    if (!error) { try { await refresh(); } catch (e) {} }
    setBusy(false); render(); toast(error ? errMsg(error) : 'Dados salvos');
  },
  /* cliente */
  login: () => needLogin(ui.v, ui.p),
  guestback: () => { ui.next = null; go('home'); },
  sell: () => { if (!S.session) return needLogin('sell', {}); ui.sheet = {t:'newstore'}; render(); },
  share: async d => {
    const s = store(d.id); if (!s) return; const url = storeLink(s.id), text = `Veja o cardápio de ${s.name} e peça pelo Fornos Food:`;
    if (navigator.share) { try { await navigator.share({title:s.name, text, url}); return; } catch (e) { if (e?.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  },
  copylink: async d => { try { await navigator.clipboard.writeText(storeLink(d.id)); toast('Link do cardápio copiado!'); } catch (e) { toast('Não deu para copiar. Use o botão Enviar.'); } },
  fav: d => !S.session ? needLogin(ui.v, ui.p) : call('food_set_fav', {p_store:d.id, p_on:!S.favs.includes(d.id)}),
  add: d => {
    const s = store(d.s), i = s?.items.find(x => x.id === d.id); if (!s || !i) return;
    if (!s.open) return toast('Essa loja está fechada agora');
    const put = () => { if (!S.cart) S.cart = {storeId:s.id, items:[], obs:''}; const ex = S.cart.items.find(x => x.id === i.id); if (ex) ex.qty = Math.min(50, ex.qty + 1); else S.cart.items.push({id:i.id, name:i.name, price:i.price, art:i.art, photo:i.photo, qty:1}); saveCart(); render(); toast(`${i.name} no carrinho`); };
    if (S.cart && S.cart.storeId !== s.id && S.cart.items.length) return confirmBox('Trocar de loja?', 'Seu carrinho tem itens de outra loja. Quer limpar o carrinho e adicionar este item?', 'Limpar e adicionar', () => { S.cart = null; put(); });
    put();
  },
  qty: d => { if (!S.cart) return; const x = S.cart.items.find(i => i.id === d.id); if (!x) return; x.qty = Math.min(50, x.qty + +d.n); if (x.qty <= 0) S.cart.items = S.cart.items.filter(i => i !== x); if (!S.cart.items.length) S.cart = null; saveCart(); render(); },
  useaddr: d => { const a = S.addrs[+d.i]; if (!a) return; Object.assign(ui.f, {street:a.street, hood:a.hood, ref:a.ref || ''}); ui.err = {}; render(); },
  deladdr: d => call('food_delete_address', {p_id:d.id}, 'Endereço apagado'),
  place: async () => {
    const f = ui.f, e = {}, s = store(S.cart?.storeId);
    if (!S.cart || !S.cart.items.length) return go('home');
    if ((f.name || '').trim().length < 2) e.name = 'Digite seu nome';
    if (digits(f.phone).length < 10 || digits(f.phone).length > 11) e.phone = 'WhatsApp com DDD, ex.: 91 90000-0000';
    if ((f.street || '').trim().length < 3) e.street = 'Digite a rua e o número';
    const h = hood(f.hood); if (!h) e.hood = 'Escolha o bairro';
    const total = +(cartSub() + (h ? h.fee : 0)).toFixed(2);
    let change = 0;
    if (f.pay === 'dinheiro' && String(f.change || '').trim()) { change = num(f.change); if (!(change > 0)) e.change = 'Digite só o valor, ex.: 50'; else if (change < total) e.change = `O valor precisa ser maior que ${money(total)}`; }
    if (!s || s.status !== 'ativa' || !s.open) e.store = 'Essa loja fechou agora. Tente de novo mais tarde.';
    ui.err = e;
    if (Object.keys(e).length) { render(); toast('Confira os campos em vermelho'); document.querySelector('.bad,.warn')?.scrollIntoView({block:'center'}); return; }
    const o = await call('food_place_order', {p_store:s.id, p_items:S.cart.items.map(x => ({id:x.id, qty:x.qty})), p_obs:S.cart.obs || '', p_name:f.name.trim(), p_phone:digits(f.phone),
      p_street:f.street.trim(), p_hood:h.name, p_ref:(f.ref || '').trim(), p_pay:['pix','dinheiro','cartao'].includes(f.pay) ? f.pay : 'pix', p_change:change || 0});
    if (o && o.id) { S.cart = null; saveCart(); ui.f = {}; go('track', {id:o.id}); toast('Pedido enviado para a loja!'); }
  },
  cancel: d => confirmBox('Cancelar pedido?', 'A loja ainda não aceitou, então dá para cancelar sem custo.', 'Cancelar pedido', () => call('food_cancel_order', {p_order:d.id}, 'Pedido cancelado'), true),
  rate: d => { ui.f[d.k] = +d.n; render(); },
  sendrate: async d => { if (!ui.f.rs) return toast('Toque nas estrelas para avaliar a loja'); const ok = await call('food_rate_order', {p_order:d.id, p_store:ui.f.rs, p_courier:ui.f.rc || null}, 'Obrigado pela avaliação!'); if (ok) { ui.f = {}; render(); } },
  again: d => {
    const o = order(d.id), s = store(o?.storeId); if (!o || !s || s.status !== 'ativa') return toast('Essa loja não está disponível');
    const items = o.items.map(x => { const i = s.items.find(y => y.id === x.id && y.on); return i ? {id:i.id, name:i.name, price:i.price, art:i.art, photo:i.photo, qty:x.qty} : null; }).filter(Boolean);
    if (!items.length) return toast('Esses itens não estão mais no cardápio');
    S.cart = {storeId:s.id, items, obs:o.obs || ''}; saveCart(); go('cart');
  },
  copy: d => { try { navigator.clipboard.writeText(d.t).then(() => toast('Chave Pix copiada!'), () => toast('Não deu para copiar. Segure o texto para copiar.')); } catch (e) { toast('Não deu para copiar. Segure o texto para copiar.'); } },
  /* loja */
  sopen: () => { const s = myStore(); if (s) call('food_store_open', {p_store:s.id, p_open:!s.open}, s.open ? 'Loja fechada' : 'Loja aberta!'); },
  ost: d => {
    const o = order(d.id); if (!o) return;
    const run = () => call('food_store_action', {p_order:o.id, p_to:d.s}, {aceito:'Pedido aceito. Mãos à obra!', recusado:'Pedido recusado', pronto:'Chamando entregador…'}[d.s]);
    if (d.s === 'recusado') return confirmBox('Recusar pedido?', `O cliente vai ver que o pedido #${o.code} foi recusado.`, 'Recusar', run, true);
    run();
  },
  ion: d => { const i = myStore()?.items.find(x => x.id === d.id); if (i) call('food_item_available', {p_id:i.id, p_on:!i.on}, i.on ? 'Item marcado como esgotado' : 'Item disponível'); },
  iedit: d => { ui.sheet = {t:'item', id:d.id || ''}; render(); },
  isave: async d => {
    const s = myStore(); if (!s) return;
    const name = val('e-name'), price = readNum('e-price'), errEl = document.getElementById('e-err');
    if (name.length < 2) { errEl.textContent = 'Digite o nome do item'; return; }
    if (!(price > 0) || price >= 10000) { errEl.textContent = 'Digite um preço válido, ex.: 19,90'; return; }
    const it = s.items.find(x => x.id === d.id);
    const args = {p_store:s.id, p_id:d.id || null, p_name:name, p_descr:val('e-desc'), p_price:+price.toFixed(2), p_sec:val('e-sec') || 'Cardápio', p_art:val('e-art'), p_available:it ? it.on : true};
    const oldTxt = val('e-old'), old = oldTxt ? num(oldTxt) : null;
    if (oldTxt && !(old > price && old < 10000)) { errEl.textContent = 'O preço antigo precisa ser maior que o preço de agora'; return; }
    const file = document.getElementById('e-photo')?.files[0];
    let photo = it?.photo || '';
    if (file) { const up = await uploadPhoto(s.id, file); if (!up) return; photo = up; }
    ui.sheet = null;
    const extra = photo !== (it?.photo || '') || (old || 0) !== (it?.old || 0);
    const saved = await call('food_save_item', args, extra ? '' : 'Cardápio salvo');
    if (!saved || !extra) return;
    const ok = await call('food_item_extra', {p_id:saved.id, p_photo:photo, p_old_price:old ? +old.toFixed(2) : null}, 'Cardápio salvo');
    if (ok && file && it?.photo) dropPhoto(it.photo);
  },
  idel: d => confirmBox('Apagar item?', 'Ele sai do cardápio. Pedidos antigos continuam salvos.', 'Apagar', () => call('food_delete_item', {p_id:d.id}, 'Item apagado'), true),
  savestore: () => {
    const s = myStore(); if (!s) return; const name = val('p-name'), ph = digits(val('p-phone'));
    if (name.length < 2) return toast('Digite o nome da loja');
    if (ph && (ph.length < 10 || ph.length > 11)) return toast('WhatsApp com DDD, ex.: 91 90000-0000');
    call('food_update_store', {p_store:s.id, p_name:name, p_cat:val('p-cat'), p_eta:val('p-time'), p_phone:ph, p_addr:val('p-addr'), p_pix:val('p-pix')}, 'Dados da loja salvos');
  },
  /* entregador */
  conline: () => { const c = myCourier(); if (c) call('food_courier_online', {p_online:!c.online}, c.online ? 'Você está offline' : 'Você está online'); },
  take: async d => { const ok = await call('food_courier_take', {p_order:d.id}, 'Corrida aceita! Vá até a loja.'); if (ok) window.scrollTo(0, 0); },
  pick: d => call('food_courier_step', {p_order:d.id, p_to:'saiu'}, 'Boa entrega!'),
  deliver: d => confirmBox('Confirmar entrega?', 'Só confirme depois de entregar o pedido e receber o pagamento.', 'Entreguei', () => call('food_courier_step', {p_order:d.id, p_to:'entregue'}, 'Entrega feita!')),
  savecourier: () => {
    const name = val('k-name'), ph = digits(val('k-phone'));
    if (name.length < 2) return toast('Digite seu nome');
    if (ph.length < 10 || ph.length > 11) return toast('WhatsApp com DDD, ex.: 91 90000-0000');
    call('food_update_courier', {p_name:name, p_phone:ph, p_vehicle:val('k-veh'), p_plate:val('k-plate'), p_pix:val('k-pix')}, 'Perfil salvo');
  },
  /* administrador */
  sstat: d => {
    const s = store(d.id); if (!s) return;
    const run = () => call('food_admin_store_status', {p_store:s.id, p_status:d.s}, {ativa:'Loja ativa', pausada:'Loja pausada', removida:'Loja removida'}[d.s]);
    if (d.s === 'removida') return confirmBox(s.status === 'pendente' ? 'Recusar loja?' : 'Remover loja?', `${s.name} não vai aparecer para os clientes.`, s.status === 'pendente' ? 'Recusar' : 'Remover', run, true);
    run();
  },
  cstat: d => {
    const c = S.couriers.find(x => x.id === d.id); if (!c) return;
    const run = () => call('food_admin_courier_status', {p_user:c.id, p_status:d.s}, {ativo:'Entregador ativo', pausado:'Entregador pausado', removido:'Entregador removido'}[d.s]);
    if (d.s === 'removido') return confirmBox(c.status === 'pendente' ? 'Recusar entregador?' : 'Remover entregador?', `${c.name} não vai receber corridas.`, c.status === 'pendente' ? 'Recusar' : 'Remover', run, true);
    run();
  },
  paid: d => call('food_admin_paid', {p_store:d.id, p_week:d.w, p_paid:d.on === '1'}, d.on === '1' ? 'Pagamento registrado' : 'Pagamento desmarcado'),
  savecfg: () => { const p = readNum('c-pct'); if (!(p >= 0 && p <= 50)) return toast('A taxa precisa ficar entre 0 e 50%'); call('food_admin_settings', {p_pct:+p.toFixed(2), p_pix:val('c-pix')}, 'Ajustes salvos'); },
  addhood: () => { syncHoods(); ui.hoods.push({name:'', fee:5}); render(); document.getElementById('h-n-' + (ui.hoods.length - 1))?.focus(); },
  delhood: d => { syncHoods(); if (ui.hoods.length <= 1) return toast('Deixe pelo menos um bairro'); ui.hoods.splice(+d.i, 1); render(); },
  savehoods: async () => {
    syncHoods(); const l = ui.hoods;
    if (l.some(h => h.name.length < 2)) return toast('Todo bairro precisa de nome');
    if (l.some(h => !(h.fee >= 0 && h.fee <= 100))) return toast('Confira os valores de entrega');
    if (new Set(l.map(h => norm(h.name))).size !== l.length) return toast('Tem bairro repetido');
    const ok = await call('food_admin_hoods', {p_hoods:l.map(h => ({name:h.name, fee:+h.fee.toFixed(2)}))}, 'Bairros salvos');
    if (ok) { ui.hoods = null; render(); }
  }
};

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
  const a = A[el.dataset.act]; if (!a) return;
  e.preventDefault();
  if (busy) return;
  unlock();
  try { const r = a(el.dataset, el); if (r && r.catch) r.catch(err => { console.error(err); setBusy(false); toast(errMsg(err)); }); }
  catch (err) { console.error(err); toast('Algo deu errado. Tente de novo.'); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'q') { ui.q = el.value; const l = document.getElementById('list'); if (l) l.innerHTML = storeList(); return; }
  if (el.hasAttribute('data-cobs') && S.cart) { S.cart.obs = el.value.slice(0, 300); saveCart(); return; }
  if (el.dataset.f !== undefined && el.type !== 'radio') {
    ui.f[el.dataset.f] = el.value;
    if (ui.err[el.dataset.f]) { delete ui.err[el.dataset.f]; el.classList.remove('bad'); el.parentElement.querySelector('.err')?.remove(); }
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'e-photo' && el.files[0]) { const b = document.getElementById('e-prev'), im = new Image(); im.className = 'ph'; im.onload = () => URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(el.files[0]); if (b) b.replaceChildren(im); return; }
  if (el.id === 'p-photo' && el.files[0]) { const s = myStore(); if (s) uploadPhoto(s.id, el.files[0]).then(async p => { if (p && await call('food_store_photo', {p_store:s.id, p_photo:p}, 'Foto da loja salva') && s.photo) dropPhoto(s.photo); }); return; }
  if (el.dataset.f !== undefined) { ui.f[el.dataset.f] = el.value; if (el.hasAttribute('data-r')) { delete ui.err[el.dataset.f]; render(); } }
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || S.session || ui.v !== 'login') return;
  if (!S.session && (e.target.id === 'pw' || e.target.dataset?.f === 'email')) { e.preventDefault(); (ui.tab === 'criar' ? A.signup : A.signin)(); }
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
addEventListener('online', () => soon());
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ready && ui.v !== 'login') soon(); });
setInterval(() => {
  if (document.hidden || !S.ready || ui.v === 'login') return;
  refresh().then(renderSafe, () => { if (!S.offline) { S.offline = true; renderSafe(); } });
}, 20000);
setInterval(() => { if (!document.hidden && S.ready && ui.v === 'track' && ['pronto','saiu'].includes(order(ui.p.id)?.status)) renderSafe(); }, 5000);
try { const lk = screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait'); if (lk && lk.catch) lk.catch(() => {}); } catch (e) {}
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}

/* ---------- início ---------- */
function teardown() { try { if (chan) sb.removeChannel(chan); } catch (e) {} chan = null; loadedOnce = false; S.ready = false; S.orders = []; S.stores = []; S.couriers = []; S.user = null; S.me = null; S.admin = false; ui = {v:'', p:{}, tab:'', q:'', cat:'Todas', f:{}, err:{}, sheet:null, info:''}; }
async function afterLogin() {
  S.ready = false; render();
  try { await refresh(); } catch (e) { S.offline = true; buildUser(); }
  subscribe();
  S.ready = true; if (!S.user) buildUser();
  const nx = ui.next?.v === 'home' ? null : ui.next; ui.next = null; ui.err = {}; ui.info = ''; ui.f = {}; ui.tab = '';
  if (nx) { if (nx.v === 'sell') { ui.v = 'home'; ui.sheet = {t:'newstore'}; } else { ui.v = nx.v; ui.p = nx.p; } if (S.user && S.user.role !== 'cliente') { keep_('fornosfood:mode:' + uidNow(), {role:'cliente'}); buildUser(); } }
  if (!V[ui.v]) ui.v = HOME[S.user?.role || 'cliente'];
  render(); window.scrollTo(0, 0);
}
async function startGuest() {
  S.ready = false; render();
  try { await loadPublic(); } catch (e) { S.offline = true; buildUser(); }
  if (S.session) return;
  S.ready = true; if (!ui.v) ui.v = 'home';
  render();
}
async function boot() {
  if (!sb) return render();
  let session = null;
  try { ({data:{session}} = await sb.auth.getSession()); } catch (e) {}
  S.session = session;
  sb.auth.onAuthStateChange((ev, s) => {
    const was = S.session?.user?.id, now = s?.user?.id;
    S.session = s;
    if (ev === 'PASSWORD_RECOVERY') { ui.sheet = {t:'newpw'}; }
    if (was !== now) setTimeout(() => { if (now) afterLogin(); else { teardown(); startGuest(); } }, 0);
    else if (ev === 'PASSWORD_RECOVERY') setTimeout(render, 0);
  });
  const link = new URLSearchParams(location.search).get('loja');
  if (/^[0-9a-f-]{36}$/i.test(link || '')) { if (session) ui.next = {v:'store', p:{id:link}}; else { ui.v = 'store'; ui.p = {id:link}; } }
  if (link) try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  if (session) await afterLogin(); else await startGuest();
}
render();
boot();
})();
