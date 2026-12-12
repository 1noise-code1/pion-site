(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = n => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' сум';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- данные ---------- */
const OCC = ['День рождения', 'Свидание', '8 Марта', 'Благодарность', 'Без повода'];
const SIZE_NAME = { S: 'Малый, ~15 цветков', M: 'Средний, ~25 цветков', L: 'Большой, ~45 цветков' };
const B = [
  { id: 'b03', name: 'Облако', price: 890000, size: 'L', occ: ['8 Марта', 'День рождения'], desc: 'Плотный шар из белых и нежно-розовых пионов. Собирается вручную, без лишней зелени.' },
  { id: 'b10', name: 'Пионовый шёпот', price: 780000, size: 'L', occ: ['8 Марта', 'Без повода'], desc: 'Розовые пионы в матовой белой упаковке с атласным бантом.' },
  { id: 'b06', name: 'Бархат', price: 960000, size: 'L', occ: ['Свидание'], desc: 'Глубокие красные розы на длинных стеблях. Классика, которая не требует слов.' },
  { id: 'b09', name: 'Утренняя нежность', price: 540000, size: 'M', occ: ['День рождения', 'Свидание'], desc: 'Персиковые розы с воздушной гипсофилой, перевязанные пудровой лентой.' },
  { id: 'b01', name: 'Белая корзина', price: 480000, size: 'M', occ: ['Благодарность', 'День рождения'], desc: 'Белые розы, гипсофила и эвкалипт в плетёной корзине с лиловой лентой.' },
  { id: 'b07', name: 'Красный шёлк', price: 620000, size: 'M', occ: ['Свидание'], desc: 'Красные розы с эвкалиптом в светлой упаковке и алой ленте.' },
  { id: 'b05', name: 'Лён и герберы', price: 450000, size: 'M', occ: ['День рождения', 'Благодарность'], desc: 'Белые хризантемы, розовые герберы и веточки эвкалипта в сетке.' },
  { id: 'b12', name: 'Пышный', price: 650000, size: 'L', occ: ['День рождения', '8 Марта'], desc: 'Крупные розовые и белые пионы — букет «в руку», как с грядки.' },
  { id: 'b02', name: 'Подоконник', price: 360000, size: 'M', occ: ['Свидание', 'Благодарность'], desc: 'Белые розы с гипсофилой, перевязанные лентой на стеблях.' },
  { id: 'b08', name: 'Тёмная вишня', price: 420000, size: 'M', occ: ['Благодарность', 'Свидание'], desc: 'Бордовые розы, сухоцветы и розмарин. Подаётся на кружеве.' },
  { id: 'b11', name: 'Пионы в вазе', price: 340000, size: 'S', occ: ['Без повода'], desc: 'Розовые пионы, которые можно сразу поставить в воду. Ваза — по желанию.' },
  { id: 'b04', name: 'Ромашковое утро', price: 290000, size: 'S', occ: ['Без повода', 'Благодарность'], desc: 'Белые хризантемы, похожие на ромашки. Стоят до двух недель.' },
].map(b => ({ ...b, img: `img/${b.id}.webp` }));
const OCC_IMG = { 'День рождения': 'b05', 'Свидание': 'b06', '8 Марта': 'b10', 'Благодарность': 'b01', 'Без повода': 'b04' };

const BASE = { S: 200000, M: 350000, L: 550000 };
const PAL = {
  soft: { name: 'Нежная', add: 0, img: 'b10', sw: '#F0C4CE' },
  bright: { name: 'Яркая', add: 40000, img: 'b07', sw: '#C8283F' },
  white: { name: 'Белая', add: 0, img: 'b01', sw: '#F4EFE6' },
};
const WRAP = {
  craft: { name: 'Крафт', add: 0, sw: '#C9A57B' },
  linen: { name: 'Лён', add: 30000, sw: '#E3D5BC' },
  box: { name: 'Коробка', add: 60000, sw: '#3A2230' },
};
const DEL_PRICE = 30000, FREE_FROM = 600000;

/* ---------- состояние ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('pl_cart') || '[]').filter(i => i && i.key && i.qty > 0); } catch (e) { cart = []; }
const save = () => { try { localStorage.setItem('pl_cart', JSON.stringify(cart)); } catch (e) {} };

/* ---------- toast ---------- */
let tt;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200);
}

/* ---------- loader ---------- */
const loader = $('#loader');
const hideLoader = () => loader.classList.add('done');
const t0 = performance.now();
const ready = () => setTimeout(hideLoader, Math.max(0, (reduce ? 200 : 1600) - (performance.now() - t0)));
if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
setTimeout(hideLoader, 3500);

/* ---------- лепестки ---------- */
if (!reduce) {
  const box = $('#petals');
  const n = innerWidth < 600 ? 8 : 14;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'petal';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    p.style.animationDuration = 14 + Math.random() * 14 + 's';
    p.style.animationDelay = -Math.random() * 25 + 's';
    p.style.opacity = .35 + Math.random() * .45;
    p.style.transform = `scale(${.6 + Math.random() * .8})`;
    box.appendChild(p);
  }
}

/* ---------- шапка / меню ---------- */
const head = $('#head'), nav = $('#nav'), burger = $('#burger');
const heroImg = $('.hero__arch img');
addEventListener('scroll', () => {
  head.classList.toggle('stuck', scrollY > 10);
  if (!reduce && heroImg && scrollY < 900) heroImg.style.transform = `translateY(${-scrollY * .06}px)`;
}, { passive: true });
function menu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}
burger.onclick = () => menu(!nav.classList.contains('open'));
$$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
const links = $$('a', nav);
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

/* ---------- reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.sec__head,.occ__item,.builder,.how,.studio,.rev blockquote,.contacts,.studio__t').forEach(el => { el.classList.add('rv'); io.observe(el); });

/* ---------- повод ---------- */
let curOcc = 'Все';
$('#occRow').innerHTML = OCC.map(o => `<a href="#catalog" class="occ__item" data-o="${o}"><span><img src="img/${OCC_IMG[o]}.webp" alt="" loading="lazy"></span>${o}</a>`).join('');
$$('.occ__item').forEach(a => { a.classList.add('rv'); io.observe(a); a.addEventListener('click', () => { curOcc = a.dataset.o; renderChips(); renderGrid(); }); });

/* ---------- каталог ---------- */
function renderChips() {
  $('#chips').innerHTML = ['Все', ...OCC].map(o => `<button class="chip" role="tab" aria-selected="${o === curOcc}" data-o="${o}">${o}</button>`).join('');
  $$('.chip').forEach(c => c.onclick = () => { curOcc = c.dataset.o; renderChips(); renderGrid(); });
}
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); cio.unobserve(e.target); }
}), { threshold: .08 });
function renderGrid() {
  let list = B.filter(b => curOcc === 'Все' || b.occ.includes(curOcc));
  const s = $('#sort').value;
  if (s === 'asc') list = [...list].sort((a, b) => a.price - b.price);
  if (s === 'desc') list = [...list].sort((a, b) => b.price - a.price);
  $('#empty').hidden = list.length > 0;
  $('#grid').innerHTML = list.map(b => `
    <article class="card" data-id="${b.id}">
      <div class="card__pic" data-open="${b.id}" tabindex="0" role="button" aria-label="Подробнее: ${b.name}">
        <img src="${b.img}" alt="Букет «${b.name}»" loading="lazy">
        <span class="card__tag">${b.occ[0]}</span>
      </div>
      <div class="card__row">
        <div><h3>${b.name}</h3><div class="card__sub">${SIZE_NAME[b.size].split(',')[0]}</div><div class="card__price">${fmt(b.price)}</div></div>
        <button class="add" data-add="${b.id}" aria-label="В корзину: ${b.name}">+</button>
      </div>
    </article>`).join('');
  $$('.card').forEach(c => cio.observe(c));
}
$('#sort').onchange = renderGrid;
$('#grid').addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) { const b = B.find(x => x.id === add.dataset.add); addItem({ key: b.id, name: b.name, price: b.price, img: b.img, sub: SIZE_NAME[b.size].split(',')[0] }, add.closest('.card').querySelector('img')); return; }
  const op = e.target.closest('[data-open]');
  if (op) openBq(op.dataset.open);
});
$('#grid').addEventListener('keydown', e => {
  const op = e.target.closest('[data-open]');
  if (op && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openBq(op.dataset.open); }
});

/* ---------- диалоги ---------- */
function openDlg(d) { d.showModal(); document.body.classList.add('lock'); }
function closeDlg(d) {
  if (!d.open) return;
  if (reduce) { d.close(); return; }
  d.classList.add('is-closing');
  setTimeout(() => { d.classList.remove('is-closing'); d.close(); }, 230);
}
$$('dialog').forEach(d => {
  d.addEventListener('cancel', e => { e.preventDefault(); closeDlg(d); });
  d.addEventListener('close', () => { if (!$$('dialog').some(x => x.open) && !$('#drawer').classList.contains('open')) document.body.classList.remove('lock'); });
  d.addEventListener('pointerdown', e => { if (e.target === d) closeDlg(d); });
  d.addEventListener('click', e => { if (e.target.closest('[data-dclose]')) closeDlg(d); });
});

let bqCur = null;
function openBq(id) {
  const b = B.find(x => x.id === id); bqCur = b;
  $('#bqImg').src = b.img; $('#bqImg').alt = `Букет «${b.name}»`;
  $('#bqOcc').textContent = b.occ.join(' · ');
  $('#bqName').textContent = b.name; $('#bqDesc').textContent = b.desc;
  $('#bqSize').textContent = SIZE_NAME[b.size]; $('#bqPrice').textContent = fmt(b.price);
  openDlg($('#bq'));
}
$('#bqAdd').onclick = () => {
  addItem({ key: bqCur.id, name: bqCur.name, price: bqCur.price, img: bqCur.img, sub: SIZE_NAME[bqCur.size].split(',')[0] }, $('#bqImg'));
  closeDlg($('#bq'));
};

/* ---------- корзина ---------- */
const drawer = $('#drawer');
function openDrawer() { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); renderCart(); }
function closeDrawer() {
  drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true');
  if (!$$('dialog').some(x => x.open)) document.body.classList.remove('lock');
}
$('#cartBtn').onclick = openDrawer;
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open') && !$$('dialog').some(d => d.open)) closeDrawer(); });

const sub = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const delivery = (mode = 'del') => mode === 'pick' || sub() >= FREE_FROM || sub() === 0 ? 0 : DEL_PRICE;

function addItem(it, srcEl) {
  const ex = cart.find(c => c.key === it.key);
  if (ex) ex.qty++; else cart.push({ ...it, qty: 1 });
  save(); renderCart(); bumpCart();
  toast(`«${it.name}» в корзине`);
  if (srcEl && !reduce) fly(srcEl);
}
function bumpCart() {
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function fly(src) {
  const r = src.getBoundingClientRect(), t = $('#cartBtn').getBoundingClientRect();
  if (!r.width) return;
  const f = document.createElement('img'); f.src = src.currentSrc || src.src; f.className = 'fly';
  const sx = r.left + r.width / 2 - 30, sy = r.top + r.height / 2 - 30;
  f.style.left = sx + 'px'; f.style.top = sy + 'px'; document.body.appendChild(f);
  const dx = t.left + t.width / 2 - 30 - sx, dy = t.top + t.height / 2 - 30 - sy;
  const a = f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: .3 }], { duration: 750, easing: 'cubic-bezier(.5,0,.8,.4)' });
  a.onfinish = () => f.remove();
}
function renderCart() {
  const n = cart.reduce((s, i) => s + i.qty, 0);
  $('#cartN').textContent = n;
  const list = $('#cartList');
  if (!cart.length) list.innerHTML = '<p class="drawer__empty">Корзина пока пуста.<br>Загляните в каталог.</p>';
  else list.innerHTML = cart.map(i => `
    <div class="ci" data-k="${i.key}">
      <img src="${i.img}" alt="">
      <div><h4>${i.name}</h4><small>${i.sub || ''}</small>
        <div class="ci__q"><button data-d="-1" aria-label="Меньше">−</button><span>${i.qty}</span><button data-d="1" aria-label="Больше">+</button></div></div>
      <div class="ci__r">${fmt(i.price * i.qty)}<button data-rm>Убрать</button></div>
    </div>`).join('');
  const s = sub(), d = delivery();
  $('#cSub').textContent = fmt(s);
  $('#cDel').textContent = !s ? '—' : d ? fmt(d) : 'бесплатно';
  $('#cTot').textContent = fmt(s + d);
  $('#cHint').textContent = !s ? '' : s >= FREE_FROM ? 'Доставка бесплатная ✿' : `Добавьте ещё на ${fmt(FREE_FROM - s)} — и доставка бесплатна`;
  $('#toCheckout').disabled = !s;
}
$('#cartList').addEventListener('click', e => {
  const row = e.target.closest('.ci'); if (!row) return;
  const it = cart.find(c => c.key === row.dataset.k); if (!it) return;
  const d = e.target.closest('[data-d]');
  if (d) it.qty += +d.dataset.d;
  if (e.target.closest('[data-rm]')) it.qty = 0;
  cart = cart.filter(c => c.qty > 0); save(); renderCart();
});

/* ---------- конструктор ---------- */
const bs = { size: 'M', pal: 'soft', wrap: 'craft' };
function renderOpts() {
  const mk = (g, items) => $(`[data-g="${g}"]`).innerHTML = Object.entries(items).map(([k, v]) =>
    `<button class="opt" data-k="${k}" aria-pressed="${bs[g] === k}">${v.sw ? `<i class="sw" style="background:${v.sw};box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)"></i>` : ''}${v.name}<small>${v.sub}</small></button>`).join('');
  mk('size', Object.fromEntries(Object.keys(BASE).map(k => [k, { name: { S: 'Малый', M: 'Средний', L: 'Большой' }[k], sub: fmt(BASE[k]) }])));
  mk('pal', Object.fromEntries(Object.entries(PAL).map(([k, v]) => [k, { ...v, sub: v.add ? '+' + fmt(v.add) : 'без доплаты' }])));
  mk('wrap', Object.fromEntries(Object.entries(WRAP).map(([k, v]) => [k, { ...v, sub: v.add ? '+' + fmt(v.add) : 'без доплаты' }])));
}
const bPrice = () => BASE[bs.size] + PAL[bs.pal].add + WRAP[bs.wrap].add;
function updBuilder(palChanged) {
  $('#bPrice').textContent = fmt(bPrice());
  if (palChanged) {
    const pic = $('#bPic'); pic.classList.add('swap');
    setTimeout(() => { $('#bImg').src = `img/${PAL[bs.pal].img}.webp`; pic.classList.remove('swap'); }, reduce ? 0 : 300);
  }
}
$('#builder').addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (!o) return;
  const g = o.parentElement.dataset.g; bs[g] = o.dataset.k;
  renderOpts(); updBuilder(g === 'pal');
});
$('#bAdd').onclick = e => {
  const key = `own-${bs.size}-${bs.pal}-${bs.wrap}`;
  addItem({ key, name: 'Свой букет', price: bPrice(), img: `img/${PAL[bs.pal].img}.webp`, sub: `${{ S: 'Малый', M: 'Средний', L: 'Большой' }[bs.size]}, ${PAL[bs.pal].name.toLowerCase()}, ${WRAP[bs.wrap].name.toLowerCase()}` }, $('#bImg'));
};

/* ---------- оформление ---------- */
const co = $('#co'), form = $('#coForm');
const sel = form.time;
for (let h = 9; h <= 21; h++) sel.insertAdjacentHTML('beforeend', `<option>${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00</option>`);
const pad = n => String(n).padStart(2, '0');
const today = new Date(); const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
form.date.min = iso(today); form.date.value = iso(today);
const mode = () => form.mode.value;
function coTotal() { $('#coTot').textContent = fmt(sub() + delivery(mode())); }
$$('input[name=mode]', form).forEach(r => r.onchange = () => {
  $('#addrF').hidden = mode() === 'pick'; coTotal();
});
$('#toCheckout').onclick = () => {
  if (!cart.length) return;
  closeDrawer(); form.hidden = false; $('#coOk').hidden = true; coTotal(); openDlg(co);
};
function bad(name, msg) {
  const f = form[name].closest('.f'); f.classList.toggle('bad', !!msg); $('em', f).textContent = msg || '';
  return !msg;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const digits = form.phone.value.replace(/\D/g, '');
  const ok = [
    bad('name', form.name.value.trim().length < 2 ? 'Как к вам обращаться?' : ''),
    bad('phone', digits.length < 9 ? 'Укажите телефон, например +998 90 123 45 67' : ''),
    bad('addr', mode() === 'del' && form.addr.value.trim().length < 5 ? 'Укажите адрес доставки' : ''),
    bad('date', !form.date.value || form.date.value < iso(new Date()) ? 'Выберите дату не раньше сегодняшней' : ''),
  ].every(Boolean);
  if (!ok) { const f = $('.f.bad input', form); f && f.focus(); return; }
  const d = delivery(mode()), total = sub() + d;
  const lines = cart.map(i => `• ${i.name}${i.sub ? ` (${i.sub})` : ''} × ${i.qty} — ${fmt(i.price * i.qty)}`);
  const txt = [`Заказ «Пион и Лён» (ДЕМО)`, ...lines,
    mode() === 'del' ? `Доставка: ${fmt(d) === '0 сум' ? 'бесплатно' : fmt(d)}, ${form.addr.value.trim()}` : 'Самовывоз из студии',
    `Когда: ${form.date.value.split('-').reverse().join('.')}, ${form.time.value}`,
    `Имя: ${form.name.value.trim()}`, `Телефон: ${form.phone.value.trim()}`,
    form.card.value.trim() ? `Открытка: ${form.card.value.trim()}` : null,
    `Итого: ${fmt(total)}`].filter(Boolean).join('\n');
  $('#coText').textContent = txt;
  form.hidden = true; $('#coOk').hidden = false;
  cart = []; save(); renderCart(); form.reset(); form.date.value = iso(new Date()); $('#addrF').hidden = false;
  $$('.f.bad', form).forEach(f => f.classList.remove('bad'));
});
$('#coCopy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#coText').textContent); toast('Скопировано'); }
  catch (e) { toast('Выделите текст и скопируйте вручную'); }
};

/* ---------- старт ---------- */
renderChips(); renderGrid(); renderOpts(); updBuilder(false); renderCart();
})();
