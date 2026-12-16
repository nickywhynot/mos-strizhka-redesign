'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const price = (value, from = false) => (from ? 'от ' : '') +
  new Intl.NumberFormat('ru-RU').format(value).replace(' ', ' ') + ' ₽';

const hair = ['Короткие', 'Средние', 'Длинные до 30 см', 'Длинные от 30 см'];
const wash = 'Мытьё головы включено.';
const optionalWash = {title:'Мытьё головы', cost:50};
const materials = 'Материалы оплачиваются отдельно. Расход красителя и оксида зависит от волос.';
const colorNote = wash + ' ' + materials;
const nailRemove = {title:'Снять гель-лак', cost:400, from:true};

// Prices refer to the salon on Flotskaya St., 78. A minimum stays a minimum in the estimate.
const services = {
  women:[
    {title:'Женская стрижка', prices:[1000,1300,1500,1800], options:hair, note:wash},
    {title:'Подравнивание кончиков', prices:[500], from:[0]},
    {title:'Стрижка чёлки', prices:[350]},
    {title:'Вечерняя укладка', prices:[1000,1500,2000,2300], options:hair}
  ],
  color:[
    {title:'Окрашивание в один тон', prices:[1850,2150,3000,3500], from:[3], options:hair, note:colorNote},
    {title:'Мелирование на фольгу', prices:[2350,2650,3500,3550], from:[2,3], options:hair, note:colorNote},
    {title:'Окрашивание корней до 3 см', prices:[1550], note:colorNote},
    {title:'Тонирование', prices:[1500], from:[0], note:materials}
  ],
  men:[
    {title:'Модельная стрижка ножницами', prices:[800], note:wash},
    {title:'Креативная стрижка', prices:[900], note:wash},
    {title:'Стрижка машинкой', prices:[300,600], options:['1 насадка','2 насадки'], label:'Количество насадок', extra:optionalWash},
    {title:'Стрижка бороды', prices:[500], from:[0], note:'Машинкой с одной насадкой.'},
    {title:'Оформление контура бороды', prices:[450], from:[0]}
  ],
  kids:[
    {title:'Стрижка для девочки', prices:[800,900,900,1000], from:[2,3], options:['Короткие до 10 см','Средние до плеч',hair[2],hair[3]]},
    {title:'Стрижка для мальчика', prices:[700,800], options:['5–9 лет','От 10 лет'], label:'Возраст ребёнка', extra:optionalWash},
    {title:'Подравнивание для девочки', prices:[700], note:'Один ровный срез.'},
    {title:'Детская стрижка чёлки', prices:[350]}
  ],
  nails:[
    {title:'Комбинированный маникюр', prices:[1200], extra:nailRemove,
      covers:[{title:'Без покрытия',cost:0},{title:'Гель-лак',cost:1100},{title:'Френч',cost:1500}]},
    {title:'Мужской маникюр', prices:[1300], from:[0], note:'Классический маникюр.'},
    {title:'Снятие гель-лака', prices:[400], from:[0]},
    {title:'Комбинированный педикюр', prices:[2200]}
  ]
};

const masters = {
  elena:'Елена Чегарева',
  agurova:'Светлана Агурова',
  namnichalo:'Светлана Намничало'
};

let group = 'women', position = 0, choice = 0, plus = false, master = '';
const current = () => services[group][position];
const isMinimum = (s,i) => s.from?.includes(i) || false;
const portrait = i => {
  const shape = [
    'M10 28C6 17 10 5 23 5S38 17 34 27L30 20Q22 21 17 14L14 17 10 28Z',
    'M6 31Q9 27 8 19C8 0 36 0 36 19Q35 26 39 31H27V20L19 13 13 20V31Z',
    'M4 37Q8 31 8 19C8 0 36 0 36 19Q35 27 40 37H27V20L19 13 13 20V37Z',
    'M3 43Q9 31 7 19C7 0 37 0 37 19Q35 28 41 43H27V20L19 13 13 20V43Z'
  ];
  return '<svg viewBox="0 0 44 48" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path fill="currentColor" d="'+shape[i]+'"/><path d="M11 46v-4q0-4 7-5v-6h8v6q7 1 7 5v4" fill="#fffefa"/><path d="M12 19Q11 31 22 33Q33 31 32 19Q24 20 18 13Z" fill="#fffefa"/><path d="M15 23q2 2 4 0M25 23q2 2 4 0M20 28q2 2 4 0"/></svg>';
};

function setGroup(key, preferred = master) {
  group = key;
  position = choice = 0;
  plus = false;
  const ids = key==='nails' ? ['namnichalo'] : ['elena','agurova'];
  master = ids.includes(preferred) ? preferred : '';
  $('#stylist').replaceChildren(new Option('Без предпочтений',''), ...ids.map(id=>new Option(masters[id],id)));
  $('#stylist').value = master;
  $$('[data-group]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.group===key)));
  display();
}

function controls(s) {
  let html = '';
  if (s.options || s.covers) {
    const labels = s.options || s.covers.map(c=>c.title);
    const heading = s.label || (s.covers?'Покрытие':'Длина волос');
    html += '<span>'+heading+'</span><div role="group" aria-label="'+heading+'" class="variants '+(['','','two','three',''][labels.length])+'">';
    labels.forEach((text,i)=>{
      const value = s.covers ? (i===0 ? '0 ₽' : '+ '+price(s.covers[i].cost)) : price(s.prices[i],isMinimum(s,i));
      html += '<button data-choice="'+i+'" aria-pressed="'+(choice===i)+'">'+(labels.length===4?portrait(i):'')+'<span>'+text+'</span><b>'+value+'</b></button>';
    });
    html += '</div>';
  }
  if (s.extra) {
    html += '<label class="supplement"><input type="checkbox" id="extra" '+(plus?'checked':'')+'>'+s.extra.title+' · '+price(s.extra.cost,s.extra.from)+'</label>';
  }
  if (s.note) html += '<p>'+s.note+'</p>';
  if (group==='color') html += '<p>По прайсу ESTEL и LONDA: краска 6 ₽/г, оксид 1 ₽/г. Количество уточнит мастер.</p>';
  return html?'<div class="extra">'+html+'</div>':'';
}

function display() {
  $('#options').innerHTML = services[group].map((s,i)=>{
    const preview = price(s.prices[0],s.prices.length>1 || isMinimum(s,0));
    return '<div class="choice"><button class="item" data-item="'+i+'" aria-pressed="'+(i===position)+'">'+s.title+'<small>'+preview+'</small></button>'+(i===position?controls(s):'')+'</div>';
  }).join('');
  estimate();
}

function selection() {
  const s = current();
  const index = s.options ? choice : 0;
  const base = s.prices[index], cover = s.covers?.[choice];
  const additions = [cover?.cost?cover:null, plus?s.extra:null].filter(Boolean);
  const sum = base + additions.reduce((acc,add)=>acc+add.cost,0);
  const from = isMinimum(s,index) || additions.some(add=>add.from);
  const detail = s.options?.[index] || cover?.title || '';
  const length = (s.options?.length===4&&detail) ? detail.replace(/(Короткие|Средние|Длинные)/,'$1 волосы') : detail;
  return {s,index,base,cover,additions,sum,from,length};
}
function estimate() {
  const {s,index,base,cover,additions,sum,from,length} = selection();
  const line = (text,cost) => '<p><span>'+text+'</span><b>'+cost+'</b></p>';
  $('#details').innerHTML = line(s.title,additions.length?price(base,isMinimum(s,index)):'')+
    (length&&!cover?.cost?'<small>'+length+'</small>':'')+additions.map(a=>line(a.title,price(a.cost,a.from))).join('');
  $('#cost-label').textContent = group==='color' ? 'Работа' : 'По прайсу';
  $('#cost').textContent = price(sum,from);
  $('#note').textContent = group==='color'
    ? (s.note===colorNote ? 'С мытьём головы. ' : '')+'Материалы не входят в расчёт.'
    : (s.note || (plus?'Дополнительные услуги учтены.':'') || 'Стоимость уточнит администратор.');
}
$$('[data-group]').forEach(b=>b.onclick=()=>{if(group!==b.dataset.group)setGroup(b.dataset.group);});
$('#options').addEventListener('click',event=>{
  const item = event.target.closest('[data-item]');
  const variant = event.target.closest('[data-choice]');
  if (item && position!==Number(item.dataset.item)) {
    position = Number(item.dataset.item); choice = 0; plus = false;
    display();
    const active = $('#options .item[aria-pressed=true]');
    active.focus({preventScroll:true});
    if(active.getBoundingClientRect().top < 12) active.scrollIntoView({block:'start'});
  } else if (variant) {
    choice = Number(variant.dataset.choice);
    $$('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===variant)));
    estimate();
  }
});
$('#options').addEventListener('change',event=>{
  if(event.target.id==='extra'){plus=event.target.checked;estimate();}
});
$('#stylist').onchange = e=>{master=e.target.value;};
$$('[data-master]').forEach(button=>button.onclick=()=>{
  const id = button.dataset.master;
  const compatible = (id==='namnichalo') === (group==='nails');
  if (!compatible) setGroup(id==='namnichalo'?'nails':'women',id);
  else {master=id;$('#stylist').value=id;}
  $('#estimate').scrollIntoView({block:'center'});
  $('#stylist').focus({preventScroll:true});
});

const dialog = $('#draft'), message = $('#message'), statusLine = $('.status');
function compose(){
  const {s,additions,sum,from,length,cover} = selection();
  const detail = [s.title,cover?.cost?'':length,...additions.map(a=>a.title)].filter(Boolean).map((text,i)=>i?text.charAt(0).toLowerCase()+text.slice(1):text).join(', ');
  return ['Здравствуйте! Подскажите, пожалуйста, когда можно записаться в салон на Флотской, 78?',
    'Услуга: '+detail+'.',master?'Мастер: '+masters[master]+'.':'Мастер: без предпочтений.',
    group==='color'?'В прайсе за работу указано '+price(sum,from)+'. Сколько примерно получится с учётом материалов?':'В прайсе указано '+price(sum,from)+'. Подскажите, пожалуйста, актуальную стоимость.'].join('\n');
}
let previous = '';
$('#open').onclick = ()=>{
  const value = compose();
  if(previous!==value || !message.value.trim())message.value = value;
  previous = value;
  statusLine.textContent='';
  dialog.showModal();
};
$('.close').onclick = ()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
message.oninput=()=>statusLine.textContent='';
$('#copy').onclick=async()=>{
  if(!message.value.trim()){statusLine.textContent='Заполните текст сообщения.';message.focus();return;}
  try {
    await navigator.clipboard.writeText(message.value);
    statusLine.textContent='Текст скопирован. Сообщение не отправлено.';
  } catch {
    message.focus();
    message.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { /* use selection */ }
    statusLine.textContent=copied ? 'Текст скопирован. Сообщение не отправлено.' : 'Текст выделен. Выберите «Копировать» на устройстве.';
  }
};
const gallery = [
  ['entrance','Вход в салон со стороны Флотской улицы'],
  ['reception','Стойка администратора'],
  ['chair','Рабочее место парикмахера'],
  ['nails','Красный маникюр']
];
let slide=0;
function photo(delta){
  slide=(slide+delta+gallery.length)%gallery.length;
  const [file,description]=gallery[slide];
  $('#photo').src='assets/'+file+'.webp';
  $('#photo').alt=description;
  $('#counter').textContent=(slide+1)+' / '+gallery.length;
}
$('.next').onclick=()=>photo(1);
$('.prev').onclick=()=>photo(-1);
const burger=$('.burger'), nav=$('#nav');
function toggleMenu(show){
  burger.setAttribute('aria-expanded',String(show));
  burger.setAttribute('aria-label',show?'Закрыть меню':'Открыть меню');
  nav.classList.toggle('show',show);
}
burger.onclick = ()=>toggleMenu(!nav.classList.contains('show'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){toggleMenu(false);burger.focus();}});
setGroup('women');
