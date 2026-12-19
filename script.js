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
    const key = link.dataset.select;
    const target = key === 'kit4' ? 'kit4' : key;
    const checkbox = checks.find(input => input.value === target);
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

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-header nav');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();
updateTotal();
