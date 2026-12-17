'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  overview:'M3 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5H3zM14 3h7v10h-7zM3 13h7v8H3zM14 17h7v4h-7z',
  plans:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4 6-6m-2 2V5l4-4v3h3l-4 4z',
  analytics:'M4 20v-7m7 7V4m7 16V9',
  database:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  eye:'M2 12Q12 -4 22 12Q12 28 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  hide:'M3 3l18 18M9 5Q17 4 22 12l-3 4M6 6l-4 6q6 10 15 6',
  left:'M15 6l-6 6 6 6', right:'M9 6l6 6-6 6', down:'M6 9l6 6 6-6',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M18 6 6 18',
  income:'M18 6 6 18M6 7v11h11', expense:'M6 18 18 6M7 6h11v11',
  transfer:'M3 7h17l-4-4M21 17H4l4 4', download:'M4 16v5h16v-5M12 3v13l5-5m-5 5-5-5',
  rotate:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
  card:'M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2zM2 9h20M6 15h4',
  cash:'M2 5h20v14H2zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 9h.1M19 15h.1',
  savings:'M5 8 4 4q4 0 5 2C19 3 24 13 18 17v3h-3v-2H9v2H6v-3L3 15H2v-5h2zM20 10q3 0 2-3M7 11h.3M12 9h3',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  edit:'M4 16 17 3q1-1 3 1t1 3L8 20l-5 1zM14 6l4 4',
  cart:'M2 3h3l3 13h11l3-9H6M8 20a1 1 0 1 0 2 0 1 1 0 1 0-2 0m9 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  car:'M3 10l3-6h12l3 6M2 12l1-2h18l1 2v6H2zM4 18v2M20 18v2M6 14h2m8 0h2',
  coffee:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
  ticket:'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3',
  bag:'M4 7h16l1 14H3zM8 10V6a4 4 0 1 1 8 0v4',
  home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
  heart:'M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',
  dots:'M5 12h.2M12 12h.2M19 12h.2',
  work:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 3 18 0M12 12v3',
  laptop:'M4 5h16v12H4zM2 20h20',
  wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v14h17V8m0 4h-5v4h5',
  plane:'M3 12l7-3 5-6 3 1-2 6 6 4-1 2-7-2-4 5-3 1 1-7-5 1z',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
};
const icon = (name, size=20) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(i => i.outerHTML=icon(i.dataset.icon));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const currency = new Intl.NumberFormat('ru-RU', {maximumFractionDigits:2});
const money = v => currency.format(v/100)+'&nbsp;₽';
const dateText = d => new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric', month:'short',year:'numeric'}).replace(' г.', '');
const monthText = d => new Date(d+'-01T12:00:00').toLocaleDateString('ru-RU',{month:'long',year:'numeric'}).replace(' г.', '');
const local = new Date();
const current = local.getFullYear()+'-'+String(local.getMonth()+1).padStart(2,'0');
const pages = {overview:'Обзор', plans:'Планы', analytics:'Аналитика', database:'База данных'};
const types = {expense:'Расход',income:'Доход',transfer:'Перевод'};
const planTypes = {goal:'Цели накоплений',payable:'Я должен',receivable:'Мне должны',subscription:'Подписки'};
const planActions = {goal:'Пополнить',payable:'Вернуть',receivable:'Получить',subscription:'Оплатить'};
const repeat = (list, fn) => list.map(fn).join('');
const byId = (list,id) => list.find(item=>item.id===Number(id));
const account = id => byId(state.accounts,id);
const category = id => byId(state.categories,id);
const planById = id => byId(state.plans,id);
const expenseGroups = () => state.distribution.filter(c=>c.kind==='expense');
const dialog = $('dialog');
let state, page, month=current, masked=false, table='transactions', limit=7;
let query='', filters={}, requestId=0, timer;

async function api(url, data) {
  const response = await fetch('/api/'+url, data ? {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)
  } : {});
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
function toast(text) {
  $('#toast').textContent=text;
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',3300);
}
function clearFilters() { filters={}; query=''; limit=7; }
function progress(value,total) {
  return `<div class="track"><div style="width:${Math.min(value/total*100,100)}%"></div></div>`;
}
function iconButton(action, name, title, id='') {
  return `<button class="icon" data-action="${action}" data-id="${id}" title="${title}" aria-label="${title}">${icon(name,18)}</button>`;
}

function hero() {
  const sum = state.accounts.reduce((s,a)=>s+a.balance,0);
  const show = v => masked?'•••••':money(v);
  return `<section class="hero">
    <div class="total-label">Общий баланс ${iconButton('mask',masked?'hide':'eye',masked?'Показать суммы':'Скрыть баланс')}</div>
    <div class="total">${show(sum)}</div>
    <div class="flow">${repeat(['income','expense'],kind=>`<div><span>${icon(kind,15)}</span>
      <div>${kind==='income'?'Доходы':'Расходы'}<strong>${show(state.totals[kind])}</strong></div></div>`)}</div>
    <div class="accounts">${repeat(state.accounts,a=>`<button data-action="account" data-id="${a.id}">
      ${icon(a.type,23)}<span>${a.name}<strong>${show(a.balance)}</strong></span></button>`)}</div>
  </section>`;
}
function donut(data, total, title='Всего') {
  if (!total) return '<div class="empty">За этот месяц пока нет операций</div>';
  let pos=0;
  return `<div class="breakdown"><div class="ring">
    <svg viewBox="0 0 120 120" aria-hidden="true">${repeat(data,c=>{
      const length=c.amount/total*100, offset=pos;
      pos+=length;
      const gap=data.length===1?0:Math.min(.62,length*.12);
      return `<circle cx="60" cy="60" r="52" pathLength="100" fill="none" stroke="${c.color}" stroke-width="15" stroke-dasharray="${length-gap} ${100-length+gap}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;
    })}</svg>
    <div><small>${title}</small><strong class="${total>=10000000||total%100?'long':''}">${money(total)}</strong></div>
    </div><div class="legend">${repeat(data,c=>`<div><i style="background:${c.color}"></i>${c.name}<strong>${money(c.amount)}</strong></div>`)}</div></div>`;
}
function budgetCard() {
  const {spent,budget}=state.totals;
  return `<section class="panel budget"><h2>Бюджет на месяц${iconButton('budget','edit','Изменить лимит')}</h2>
  ${budget?`<div class="budget-value"><b>${money(spent)}</b> из ${money(budget)}<span>${Math.round(spent/budget*100)}%</span></div>
    ${progress(spent,budget)}<div class="remaining ${budget<spent?'negative':''}">${budget<spent?'Превышение':'Осталось'} <b>${money(Math.abs(budget-spent))}</b></div>`:
    `<button class="sub" data-action="budget">${icon('plus',17)}Задать лимит расходов</button>`}</section>`;
}
function goalLine(p) {
  return `<button class="goal" data-action="plan" data-id="${p.id}"><span class="badge">${icon(p.name==='Путешествие'?'plane':p.name==='Новый ноутбук'?'laptop':'plans')}</span>
  <span><b>${esc(p.name)}</b><small>${money(p.paid)} из ${money(p.target_amount)}</small>${progress(p.paid,p.target_amount)}</span>${icon('right',16)}</button>`;
}
function overview() {
  const goals=state.plans.filter(p=>p.plan_type==='goal');
  return `<div class="dashboard">${hero()}
  <section class="panel expenses"><h2>Расходы по категориям<a href="#analytics" aria-label="Вся аналитика">${icon('right')}</a></h2>
    ${donut(expenseGroups(),state.totals.expense)}</section>
  <section class="panel journal" id="journal">
    <div class="journal-head"><h2>Операции</h2>
    <label class="search">${icon('search',18)}<input type="search" placeholder="Поиск" aria-label="Поиск по операциям" value="${esc(query)}"></label>
    <button class="sub" data-action="filter">${icon('filter',17)}Фильтры</button></div>
    <div id="rows"></div>
  </section>
  <aside>${budgetCard()}<section class="panel goals"><h2>Цели накоплений<a href="#plans" aria-label="Все планы">${icon('right')}</a></h2>
    ${goals.length?repeat(goals.slice(0,3),goalLine):'<button class="sub" data-action="new-plan">Создать цель</button>'}
  </section></aside></div>`;
}
function txCategory(t) { return category(t.category_id)||{name:'Перевод',icon:'transfer',color:'#5588de'}; }
function txAmount(t) {
  return `<strong class="${t.kind}">${{expense:'− ',income:'+ ',transfer:''}[t.kind]}${money(t.amount)}</strong>`;
}
function txDate(day) {
  const delta=(Date.parse(state.today)-Date.parse(day))/86400000;
  return delta===0?'Сегодня':delta===1?'Вчера':dateText(day).replace(' '+month.slice(0,4),'');
}
function sourceName(t) {
  return account(t.account_id).name+(t.to_account_id?' → '+account(t.to_account_id).name:'');
}
function journal() {
  const list=state.transactions.filter(t=>
    (!filters.kind||filters.kind===t.kind) &&
    (!filters.category||filters.category==t.category_id) &&
    (!filters.account||filters.account==t.account_id||filters.account==t.to_account_id) &&
    [t.title, t.tags, txCategory(t).name, sourceName(t)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const active=[types[filters.kind],category(filters.category)?.name,account(filters.account)?.name].filter(Boolean);
  $('#rows').innerHTML=(active.length?`<button class="chip" data-action="clear">${active.join(' · ')} ${icon('close',16)}</button>`:'')+
    repeat(list.slice(0,limit),t=>`<button class="transaction" data-action="transaction" data-id="${t.id}">
      <span class="badge" style="--c:${txCategory(t).color}">${icon(txCategory(t).icon,21)}</span>
      <span class="tx-name"><b>${esc(t.title)}</b><small>${txCategory(t).name}</small></span>
      <span class="tx-account">${icon(account(t.account_id).type,17)}${sourceName(t)}</span>
      <span class="tx-cost">${txAmount(t)}<small>${txDate(t.day)}</small></span>
    </button>`)+(!list.length?'<div class="empty">Операций не найдено</div>':'')+
    (list.length>limit?`<button class="more" data-action="more">Показать ещё ${icon('down',17)}</button>`:'');
}
function plansPage() {
  const available=state.accounts.reduce((s,a)=>s+(a.type==='savings'?0:a.balance),0);
  const due=state.plans.reduce((s,p)=>s+(['payable','subscription'].includes(p.plan_type)?p.target_amount-p.paid:0),0);
  return `<section class="panel free"><div><small>Карта и наличные</small><strong>${money(available)}</strong></div>
    <div><small>Мои долги и ближайшие подписки</small><strong>${money(due)}</strong></div>
    <div><small>Свободный остаток</small><strong>${money(available-due)}</strong></div></section>
    <div class="grid">${repeat(Object.keys(planTypes),type=>{
      const list=state.plans.filter(p=>p.plan_type===type);
      return `<section class="panel goals"><h2>${planTypes[type]}${iconButton('new-plan','plus','Добавить',type)}</h2>
      ${type==='goal'?repeat(list,goalLine):repeat(list,p=>`<button class="debt" data-action="plan" data-id="${p.id}">
        <span><b>${esc(p.name)}</b><small>${p.paid===p.target_amount?'Погашено':dateText(p.due_date)}</small></span>
        <b>${money(p.target_amount-p.paid)}</b>${icon('right',16)}</button>`)}
      ${list.length?'':'<p>Записей пока нет</p>'}</section>`;
    })}</div>`;
}
function bars(values) {
  const max=Math.max(...values.map(v=>v.amount));
  return repeat(values,v=>`<div class="bar-item" style="--c:${v.color}"><b>${v.name}</b><span>${money(v.amount)}</span>${progress(v.amount,max||1)}</div>`);
}
function analytics() {
  const {income,expense}=state.totals;
  const spend=state.transactions.filter(t=>t.kind==='expense');
  const days=new Date(+month.slice(0,4),+month.slice(5),0).getDate();
  const daily=Array.from({length:days},(_,i)=>spend.reduce((s,t)=>s+(+t.day.slice(-2)===i+1?t.amount:0),0));
  const max=Math.max(...daily,1);
  return `<div class="grid charts">
    <section class="panel"><h2>Доходы и расходы</h2>${bars([{name:'Доходы',amount:income,color:'#33ad8d'},{name:'Расходы',amount:expense,color:'#ff7157'}])}
    <p>Разница за месяц <b>${money(income-expense)}</b></p></section>
    <section class="panel"><h2>Расходы по категориям</h2>${donut(expenseGroups(),expense)}</section>
    <section class="panel wide"><h2>Расходы по дням</h2><div class="days">${repeat(daily,(n,i)=>`<button data-action="day" data-id="${i+1}" title="${money(n)}"><span style="height:${n/max*120+2}px"></span>${i+1}</button>`)}</div></section>
    <section class="panel"><h2>Источники дохода</h2>${donut(state.distribution.filter(c=>c.kind==='income'),income)}</section>
    <section class="panel"><h2>Расходы по счетам</h2>${bars(state.accounts.map((a,i)=>({name:a.name,
      amount:spend.filter(t=>t.account_id===a.id).reduce((s,t)=>s+t.amount,0),color:['#ff7258','#ffb448','#9581ed'][i]})))}</section></div>`;
}
async function database(ticket) {
  const examples={expenses:'Расходы по месяцам',tagged:'Операции с тегами',balances:'Балансы счетов'};
  const sql=Object.hasOwn(examples,table);
  const items=sql?Object.keys(examples):state.tables;
  const result=await api((sql?'example':'table')+'?name='+table);
  if (ticket!==requestId) return;
  $('#content').innerHTML=`<section class="panel tables">
    <div class="tabs">${repeat(items,t=>`<button data-action="table" data-id="${t}" class="${table===t?'chosen':''}">${examples[t]||t}</button>`)}</div>
    <h2>${examples[table]||table} <small>Записей — ${result.rows.length}</small>
      <button class="sub" data-action="table" data-id="${sql?'transactions':'expenses'}">${sql?'К таблицам':'Примеры SQL'}</button>
    </h2>
    ${sql?`<pre>${esc(result.sql)}</pre>`:''}
    <p>Все даты. Денежные суммы указаны в копейках.</p>
    <div class="scroll"><table><thead><tr>${repeat(result.columns,c=>`<th>${c}</th>`)}</tr></thead>
    <tbody>${repeat(result.rows,r=>`<tr>${repeat(r,v=>`<td>${v===null?'<small>NULL</small>':esc(v)}</td>`)}</tr>`)}</tbody></table></div></section>`;
}
async function render() {
  const ticket=++requestId;
  page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'overview';
  $('nav').innerHTML=repeat(Object.keys(pages),key=>`<a href="#${key}" ${key===page?'aria-current="page"':''}>${icon(key,19)}${pages[key]}</a>`);
  $('h1').textContent=pages[page];
  $('#period').hidden=['database','plans'].includes(page);
  $('#month').textContent=monthText(month);
  $('#add').hidden=page==='database';
  $('#add').innerHTML=icon('plus')+(page==='plans'?'Добавить план':'Добавить операцию');
  try {
    if (page==='database') {
      if (!state) state=await api('overview?month='+month);
      return await database(ticket);
    }
    const data=await api('overview?month='+month);
    if (ticket!==requestId) return;
    state=data;
    $('#content').innerHTML=({overview,plans:plansPage,analytics})[page]();
    if (page==='overview') {
      journal();
      $('.search input').oninput=e=>{query=e.target.value;limit=7;journal();};
    }
  } catch(e) {
    if (ticket===requestId) $('#content').innerHTML=`<div class="panel">Не удалось загрузить данные. ${esc(e.message)} <button class="sub" data-action="retry">Повторить</button></div>`;
  }
}
function modal(title,body,submit,handler,danger=false) {
  dialog.innerHTML=`<form><h2 id="modal-title">${esc(title)}${iconButton('close','close','Закрыть')}</h2>
    ${body}<div class="error" role="alert"></div>
    ${submit?`<button type="submit" class="primary ${danger?'danger':''}">${submit}</button>`:''}</form>`;
  dialog.querySelectorAll('[data-action]').forEach(b=>b.type='button');
  dialog.querySelector('form').onsubmit=async e=>{
    e.preventDefault();
    const button=dialog.querySelector('[type=submit]');
    if (!button||button.disabled) return;
    button.disabled=true;
    try {
      await handler(Object.fromEntries(new FormData(e.target)));
      dialog.close();
    } catch(err) {
      dialog.querySelector('.error').textContent=err.message;
    } finally { button.disabled=false; }
  };
  if (!dialog.open) dialog.showModal();
}
const input=(name,title,options='')=>`<label>${title}<input name="${name}" ${options}></label>`;
const amountField=(value='',title='Сумма, ₽')=>input('amount',title,`required inputmode="decimal" placeholder="0,00" maxlength="14" value="${value}"`);
function toCents(str) {
  const n=str.replace(/\s/g,'').replace(',','.');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(n)||Number(n)<=0) throw Error('Введите положительную сумму с точностью до копейки');
  return Math.round(Number(n)*100);
}
function select(name,title,list,selected,empty='') {
  return `<label>${title}<select name="${name}">${empty?`<option value="">${empty}</option>`:''}
    ${repeat(list,item=>`<option value="${item.id}" ${item.id==selected?'selected':''}>${esc(item.name)}</option>`)}
    </select></label>`;
}
const choices=obj=>Object.entries(obj).map(([id,name])=>({id,name}));
const info=(name,value)=>`<div class="info"><span>${name}</span><b>${value}</b></div>`;
async function save(route,data,msg='Сохранено') {
  await api(route,data);
  if (route==='transactions') {month=data.day.slice(0,7);clearFilters();}
  if (route==='reset') {month=current;state=null;clearFilters();}
  await render();
  toast(msg);
}
function newTransaction(kind='expense',plan=null) {
  const transfer=kind==='transfer';
  const date=month===current||plan?state.today:month+'-01';
  const destination=state.accounts.find(a=>a.type==='savings').id;
  modal(plan?plan.name:'Новая операция',`
    ${plan?'':`<div class="tabs">${repeat(Object.keys(types),k=>`<button data-action="kind" data-id="${k}" class="${k===kind?'chosen':''}">${types[k]}</button>`)}</div>`}
    ${amountField(plan&&plan.plan_type!=='goal'?(plan.target_amount-plan.paid)/100:'')}
    ${input('title','Название',`maxlength="80" placeholder="${transfer?'Перевод':kind==='income'?'Например, зарплата':'Например, обед'}" value="${esc(plan?.name||'')}"`)}
    <div class="pair">${select('account_id',transfer?'Откуда':'Счёт',state.accounts,1)}
    ${transfer?select('to_account_id','Куда',plan?state.accounts.filter(a=>a.id===destination):state.accounts,plan?destination:2):
      select('category_id','Категория',state.categories.filter(c=>c.kind===kind),plan?(kind==='expense'?8:11):'')}</div>
    ${input('day','Дата',`required type="date" min="1900-01-01" max="${state.today}" value="${date}"`)}
    ${input('tags','Теги через запятую','maxlength="208" placeholder="дом, друзья"')}
    ${kind==='expense'?'<label class="check"><input type="checkbox" name="in_budget" checked>Учитывать в бюджете</label>':''}
    `,transfer?'Перевести':'Добавить '+types[kind].toLowerCase(),f=>save('transactions',{
      kind, amount:toCents(f.amount), title:f.title.trim()||(transfer?'Перевод':category(f.category_id).name),
      account_id:+f.account_id, to_account_id:+f.to_account_id||null, category_id:+f.category_id||null,
      plan_id:plan?.id||null, day:f.day, tags:f.tags.split(',').map(t=>t.trim().replace(/^#/,'')).filter(Boolean),
      in_budget:!!f.in_budget},'Операция добавлена'));
}
function transactionDetails(t) {
  modal(t.title,info(types[t.kind],txAmount(t))+info('Дата',dateText(t.day))+info('Счёт',sourceName(t))+
    info('Категория',txCategory(t).name)+(t.tags?info('Теги',esc(t.tags)):'')+
    (t.plan_id?info('План',esc(planById(t.plan_id).name)):'')+
    (t.kind==='expense'?info('В бюджете',t.in_budget?'Да':'Нет'):'')+
    `<button class="remove" data-action="remove-tx" data-id="${t.id}">Удалить операцию</button>`);
}
function newPlan(type='goal') {
  modal('Новый план',select('plan_type','Раздел',choices(planTypes),type)+
    input('name','Название','required maxlength="60"')+amountField()+
    input('due_date','Срок или дата первого платежа',`required type="date" value="${state.today}" min="1900-01-01" max="2099-12-31"`),
    'Добавить план',f=>save('plans',{...f,target_amount:toCents(f.amount)},'План добавлен'));
}
function planDetails(p) {
  const sub=p.plan_type==='subscription';
  modal(p.name,info('Раздел',planTypes[p.plan_type])+info(sub?'Следующий платёж':'Срок',dateText(p.due_date))+
    info(sub?'Ежемесячный платёж':'Сумма',money(p.target_amount))+
    (sub?'':info(p.plan_type==='goal'?'Накоплено':'Погашено',money(p.paid))+progress(p.paid,p.target_amount))+
    (p.paid===p.target_amount?'<p>План выполнен</p>':`<button class="primary" data-action="pay" data-id="${p.id}">${planActions[p.plan_type]}</button>`)+
    `<button class="remove" data-action="remove-plan" data-id="${p.id}">Удалить план</button>`);
}
function changeMonth(value) {
  if (value<'1900-01'||value>current) return;
  month=value; clearFilters(); render();
}
function exportCSV() {
  const rows=[['Дата','Название','Вид','Сумма, ₽','Счёт','Категория','Теги'],...state.transactions.map(t=>
    [t.day,t.title,types[t.kind],String(t.amount/100).replace('.',','),sourceName(t),txCategory(t).name,t.tags])];
  const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
  link.download='Поток-'+month+'.csv'; link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-action]');
  if (!e.target.closest('summary')) $('#profile').open=false;
  if (e.target===dialog) dialog.close();
  if (!button) return;
  const {action,id}=button.dataset;
  switch (action) {
    case 'close': dialog.close(); break;
    case 'retry': render(); break;
    case 'prev': case 'next': {
      const dt=new Date(month+'-01T00:00:00Z');
      dt.setUTCMonth(dt.getUTCMonth()+(action==='next'?1:-1));
      changeMonth(dt.toISOString().slice(0,7)); break;
    }
    case 'month':
      modal('Период',input('period','Месяц',`type="month" required value="${month}" min="1900-01" max="${current}"`),'Показать',f=>changeMonth(f.period)); break;
    case 'new': page==='plans'?newPlan():newTransaction(); break;
    case 'kind': newTransaction(id); break;
    case 'transaction': transactionDetails(byId(state.transactions,id)); break;
    case 'remove-tx':
      modal('Удалить операцию?','<p>Баланс и связанные с операцией планы будут пересчитаны.</p>','Удалить',()=>save('delete-transaction',{id:+id},'Операция удалена'),true); break;
    case 'new-plan': newPlan(id||'goal'); break;
    case 'plan': planDetails(planById(id)); break;
    case 'pay': {
      const p=planById(id);
      newTransaction(({goal:'transfer',receivable:'income'})[p.plan_type]||'expense',p); break;
    }
    case 'remove-plan':
      modal('Удалить план?','<p>Все операции останутся в журнале.</p>','Удалить',()=>save('delete-plan',{id:+id},'План удалён'),true); break;
    case 'budget':
      modal('Бюджет на месяц',amountField(state.totals.budget/100||'','Лимит расходов, ₽'),'Сохранить',f=>save('budget',{month,monthly_limit:toCents(f.amount)})); break;
    case 'filter':
      modal('Фильтры',select('kind','Тип операции',choices(types),filters.kind,'Все операции')+
        select('account','Счёт',state.accounts,filters.account,'Все счета')+
        select('category','Категория',state.categories,filters.category,'Все категории')+
        '<button class="remove" data-action="clear">Сбросить фильтры</button>',
        'Применить',f=>{filters=f;limit=7;journal();}); break;
    case 'clear':
      dialog.close();clearFilters();$('.search input').value='';journal(); break;
    case 'more':limit+=10;journal();break;
    case 'mask':
      masked=!masked;$('.hero').outerHTML=hero();break;
    case 'account':
      clearFilters();$('.search input').value='';filters.account=id;journal();
      $('#journal').scrollIntoView({behavior:'smooth',block:'nearest'});break;
    case 'day':
      modal(dateText(month+'-'+id.padStart(2,'0')),state.transactions.filter(t=>t.kind==='expense'&&+t.day.slice(-2)===+id)
        .map(t=>info(esc(t.title),money(t.amount))).join('')||'<p>Расходов нет</p>');break;
    case 'table':table=id;render();break;
    case 'export':exportCSV();break;
    case 'reset':
      modal('Восстановить демоданные?','<p>Все ваши записи будут удалены и заменены примерами. Отменить действие нельзя.</p>','Восстановить',()=>save('reset',{},'Демоданные восстановлены'),true);break;
  }
});
window.addEventListener('hashchange',()=>{dialog.close();clearFilters();render();window.scrollTo(0,0);});
render();
