/* =========================================================
   Vegas Natal — script.js
   Neve, luzes de Natal, contagem regressiva, menu e orçamento
   ========================================================= */

/* ---------- ORÇAMENTO (lógica original mantida) ---------- */
const form = document.getElementById('quoteForm');
const checks = [...document.querySelectorAll('input[name="product"]')];
const totalEl = document.getElementById('total');
const sensorCountEl = document.getElementById('sensorCount');
let sensors = 0;

const money = value => value.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});

function updateTotal(){
  const productsTotal = checks.reduce((sum, input) => sum + (input.checked ? Number(input.dataset.price) : 0), 0);
  const sensorTotal = sensors * 10;
  totalEl.innerHTML = `${money(productsTotal + sensorTotal)}<small>/mês</small>`;
  sensorCountEl.textContent = sensors;
}
checks.forEach(input => input.addEventListener('change', updateTotal));

document.getElementById('plusSensor').addEventListener('click', () => {
  sensors = Math.min(50, sensors + 1);
  updateTotal();
});
document.getElementById('minusSensor').addEventListener('click', () => {
  sensors = Math.max(0, sensors - 1);
  updateTotal();
});

const productNames = {
  c200:'Câmera interna Tapo C200',
  c500:'Câmera externa Tapo C500',
  kit4:'Kit CFTV - 4 câmeras',
  kit8:'Kit CFTV - 8 câmeras',
  kit16:'Kit CFTV - 16 câmeras',
  alarme:'Kit Alarme Vegas (3 sensores)',
  gps:'Rastreador veicular GPS (CNPJ)'
};

document.querySelectorAll('[data-select]').forEach(link => {
  link.addEventListener('click', () => {
    const checkbox = checks.find(input => input.value === link.dataset.select);
    if (checkbox) {
      checkbox.checked = true;
      updateTotal();
    }
  });
});

document.getElementById('phone').addEventListener('input', event => {
  let value = event.target.value.replace(/\D/g,'').slice(0,11);
  if (value.length > 6) value = `(${value.slice(0,2)}) ${value.slice(2,7)}-${value.slice(7)}`;
  else if (value.length > 2) value = `(${value.slice(0,2)}) ${value.slice(2)}`;
  else if (value.length) value = `(${value}`;
  event.target.value = value;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const city = document.getElementById('city').value.trim();
  const property = document.getElementById('property').value;
  const notes = document.getElementById('notes').value.trim();
  const selected = checks.filter(input => input.checked);
  if (!name || !phone || !city) {
    alert('Preencha seu nome, WhatsApp e cidade/bairro para continuar.');
    return;
  }
  if (!selected.length && sensors === 0) {
    alert('Selecione pelo menos uma solução para solicitar seu orçamento.');
    return;
  }
  if (selected.some(input => input.value === 'gps') && property !== 'Frota / Veículos' && !confirm('O rastreamento está disponível somente para Pessoa Jurídica (CNPJ). Deseja continuar com a solicitação?')) return;

  const products = selected.map(input => `• ${productNames[input.value]} — ${money(Number(input.dataset.price))}/mês`);
  if (sensors > 0) products.push(`• ${sensors} sensor(es) extra(s) — ${money(sensors * 10)}/mês`);
  const monthly = selected.reduce((sum, input) => sum + Number(input.dataset.price), 0) + sensors * 10;
  const message = [
    '🎄 *OLÁ! VIM PELA CAMPANHA DE NATAL VEGAS*',
    '',
    `*Nome:* ${name}`,
    `*WhatsApp:* ${phone}`,
    `*Cidade/Bairro:* ${city}`,
    `*Tipo de imóvel:* ${property || 'Não informado'}`,
    '',
    '*Soluções de interesse:*',
    ...products,
    '',
    `*Total mensal estimado:* ${money(monthly)}`,
    `*Observações:* ${notes || 'Nenhuma'}`,
    '',
    'Gostaria de receber mais informações e confirmar as condições para minha instalação. Obrigado(a)!'
  ].join('\n');
  window.open(`https://wa.me/5524998235101?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

/* ---------- MENU MOBILE ---------- */
const menuButton = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- LUZES DE NATAL ---------- */
(function lights(){
  const box = document.getElementById('lights');
  if (!box) return;
  const colors = ['#ff3b4a', '#ffd89a', '#5ea8ff', '#ffffff', '#ff3b4a', '#7fe3a1'];
  const build = () => {
    const n = Math.ceil(window.innerWidth / 64) + 1;
    if (box.childElementCount === n) return;
    box.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const li = document.createElement('li');
      li.style.setProperty('--c', colors[i % colors.length]);
      li.style.setProperty('--d', ((i * 0.37) % 2.4).toFixed(2) + 's');
      box.appendChild(li);
    }
  };
  build();
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 150); });
})();

/* ---------- CONTAGEM REGRESSIVA PARA O NATAL ---------- */
(function countdown(){
  const root = document.getElementById('countdown');
  if (!root) return;
  const els = {d: cdD, h: cdH, m: cdM, s: cdS};
  const label = root.querySelector('.cd-label');
  const pad = n => String(n).padStart(2, '0');
  function tick(){
    const now = new Date();
    let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    if (now >= target && now < new Date(now.getFullYear(), 11, 26)) {
      root.classList.add('done');
      label.textContent = '🎄 Feliz Natal! Que a sua casa esteja protegida.';
      return;
    }
    if (now >= target) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
    root.classList.remove('done');
    label.textContent = 'Contagem para o Natal';
    const diff = Math.max(0, target - now);
    els.d.textContent = pad(Math.floor(diff / 864e5));
    els.h.textContent = pad(Math.floor(diff / 36e5) % 24);
    els.m.textContent = pad(Math.floor(diff / 6e4) % 60);
    els.s.textContent = pad(Math.floor(diff / 1e3) % 60);
  }
  tick();
  setInterval(tick, 1000);
})();

/* ---------- REVEAL AO ROLAR ---------- */
(function reveal(){
  const items = document.querySelectorAll('.section-heading, .card, .steps li, .quote-intro, .quote-form, .video-wrap, .gift-text');
  items.forEach(el => el.classList.add('reveal'));
  if (!('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold: .12, rootMargin: '0px 0px -40px 0px'});
  items.forEach((el, i) => { el.style.transitionDelay = ((i % 3) * 90) + 'ms'; io.observe(el); });
})();

/* ---------- NEVE ---------- */
(function snow(){
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1, flakes = [];

  // sprites pré-renderizados (nítido e macio)
  function sprite(size, soft){
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(soft ? .25 : .55, 'rgba(255,255,255,' + (soft ? .75 : .95) + ')');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(r, r, r, 0, Math.PI * 2); g.fill();
    return c;
  }
  const sharp = sprite(48, false);
  const soft = sprite(96, true);

  // 3 camadas de profundidade: longe, meio, perto
  const layers = [
    {size: [2, 4],   speed: [22, 40],  alpha: [.35, .6],  sway: 14, soft: false, share: .52},
    {size: [4, 7],   speed: [45, 75],  alpha: [.55, .85], sway: 26, soft: false, share: .33},
    {size: [9, 18],  speed: [85, 140], alpha: [.45, .8],  sway: 40, soft: true,  share: .15}
  ];
  const rnd = (a, b) => a + Math.random() * (b - a);

  function make(L, startAnywhere){
    return {
      L,
      x: Math.random() * W,
      y: startAnywhere ? Math.random() * H : -20,
      s: rnd(L.size[0], L.size[1]),
      v: rnd(L.speed[0], L.speed[1]),
      a: rnd(L.alpha[0], L.alpha[1]),
      ph: Math.random() * Math.PI * 2,
      fr: rnd(.3, .9)
    };
  }
  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const total = Math.round(Math.min(220, Math.max(70, (W * H) / 9000)));
    flakes = [];
    layers.forEach(L => { for (let i = 0; i < total * L.share; i++) flakes.push(make(L, true)); });
  }
  resize();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });

  // vento reage ao scroll e ao mouse
  let wind = 0, windTarget = 0, lastY = window.scrollY, mouseX = .5;
  window.addEventListener('scroll', () => {
    const dy = window.scrollY - lastY; lastY = window.scrollY;
    windTarget = Math.max(-60, Math.min(60, dy * 1.4));
  }, {passive: true});
  window.addEventListener('pointermove', e => { mouseX = e.clientX / W; }, {passive: true});

  if (reduce) {
    // sem animação: apenas alguns flocos estáticos
    flakes.slice(0, 60).forEach(f => {
      ctx.globalAlpha = f.a * .7;
      ctx.drawImage(f.L.soft ? soft : sharp, f.x - f.s, f.y - f.s, f.s * 2, f.s * 2);
    });
    return;
  }

  let last = performance.now();
  function frame(now){
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    wind += (windTarget - wind) * Math.min(1, dt * 3);
    windTarget *= Math.pow(.02, dt);
    const drift = (mouseX - .5) * 24;
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.ph += f.fr * dt;
      f.y += f.v * dt;
      f.x += (Math.sin(f.ph) * f.L.sway * .6 + wind * (f.s / 8 + .4) + drift * (f.s / 10)) * dt;
      if (f.y - f.s > H) { f.y = -f.s * 2; f.x = Math.random() * W; }
      if (f.x < -30) f.x = W + 20; else if (f.x > W + 30) f.x = -20;
      ctx.globalAlpha = f.a;
      const d = f.s * 2;
      ctx.drawImage(f.L.soft ? soft : sharp, f.x - f.s, f.y - f.s, d, d);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
