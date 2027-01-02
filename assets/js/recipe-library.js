import {
  recipes, rules, matchesRule, matches, picture, book, slug, collections, amount,
  dayKey, dateOf, after, calendar, sample, meals, aisles, groceries
} from './recipe-library-data.js';

// A visitor's plan is held in memory only. Nothing is sent to an assistant or stored on a server.
const $ = id => document.getElementById(id);
const all = s => [...document.querySelectorAll(s)];
function el(tag,cls,text) {
  const n=document.createElement(tag);
  if (cls) n.className=cls;
  if (text!=null) n.textContent=text;
  return n;
}
function button(text,fn,cls='',aria='') {
  const b=el('button',cls,text);
  b.type='button';
  if (aria) b.setAttribute('aria-label',aria);
  b.onclick=fn;
  return b;
}
function photo(r) {
  const img=el('img');
  img.alt='';
  img.src=picture(r);
  img.loading='lazy';
  return img;
}
const byId = id => recipes.find(r=>r.id===id);
const today=dayKey(new Date());
let state=sample(today), selected=today, week=true, expanded=false;
const checked=new Set(), cleared=new Set(), collapsed=new Set();
let feedbackTimer;
function announce(text) {
  $('feedback').textContent=text;
  clearTimeout(feedbackTimer);
  feedbackTimer=setTimeout(()=>$('feedback').textContent='',3200);
}
const tabs=all('.rl [role=tab]');
function select(name,scroll=false) {
  for (const tab of tabs) {
    const id=tab.getAttribute('aria-controls');
    const on=name===id;
    tab.setAttribute('aria-selected',on);
    tab.tabIndex=on?0:-1;
    $(id).hidden=!on;
  }
  if (name==='menu') renderMonth();
  if (name==='list') renderList();
  if (scroll) {
    $('tab-'+name).focus({preventScroll:true});
    $('library').scrollIntoView({block:'start'});
  }
}
tabs.forEach((tab,i)=>{
  const key=tab.getAttribute('aria-controls');
  tab.onclick=()=>select(key);
  tab.onkeydown=e=>{
    const next={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
    if (next==null) return;
    e.preventDefault();
    tabs[next].click();
    tabs[next].focus();
  };
});

// Recipes. Intersect groups of filters, allow several kinds of dish.
function chip(value,text,group) {
  const label=el('label','rl-chip'),box=el('input');
  box.type='checkbox';
  box.value=value;
  box.name=group;
  label.append(box,text);
  return label;
}
for (const k of ['Breakfast','Main course','Side','Soup','Salad','Appetizer','Dessert','Basics']) {
  $('kinds').append(chip(k,k,'kind'));
}
for (const [key,text] of Object.entries(rules)) $('limits').append(chip(key,text,'rule'));
function filter(id,label,values) {
  const s=el('select');
  s.id=id;
  s.setAttribute('aria-label',label);
  s.add(new Option(label,''));
  for (const v of [...new Set(values)].sort()) s.add(new Option(v,v));
  $('limits').append(s);
}
filter('country','Country',recipes.map(r=>r.country).filter(Boolean));
filter('method','Cooking method',recipes.flatMap(r=>r.method.split(', ')));
filter('book','Book',collections);
function renderRecipes() {
  const kinds=all('#kinds :checked').map(n=>n.value);
  const limits=all('#limits input:checked').map(n=>n.value);
  const q=$('query').value.trim(), c=$('country').value, m=$('method').value, b=$('book').value;
  const filtered=q||c||m||b||kinds.length||limits.length;
  const found=recipes.filter(r=>
    (!c || c===r.country) && (!m || r.method.split(', ').includes(m)) && (!b || b===book(r))
    && (!kinds.length || kinds.some(k=>r.kind.split(', ').includes(k)))
    && limits.every(rule=>matchesRule(r,rule)) && matches(r,q));
  $('count').textContent=filtered ? found.length===0 ? 'No matches. Try another ingredient or remove a filter.'
    : found.length===1?'1 recipe fits':found.length+' recipes fit' : recipes.length+' recipes from A to Z';
  $('observance').hidden=!limits.includes('ekadashi');
  $('clearFilters').hidden=!filtered;
  $('all').hidden=expanded||found.length<=12;
  $('all').textContent='Show all '+found.length+' recipes';
  $('cards').replaceChildren();
  for (const r of found.slice(0,expanded?found.length:12)) {
    const card=button('',()=>dish(r),'rl-card');
    const star=el('span','rl-star','✧');
    star.setAttribute('aria-hidden','true');
    const tags=el('span','rl-tags');
    for (const k of ['vegan','ekadashi','prasad']) if(matchesRule(r,k)) tags.append(el('span','',rules[k]));
    card.append(photo(r),el('strong','',r.name),star,el('small','',[r.country,r.kind.split(', ')[0]].filter(Boolean).join(' · ')),tags);
    $('cards').append(card);
  }
}
function clearFilters() {
  $('query').value='';
  all('#filters input[type=checkbox]').forEach(n=>n.checked=false);
  all('#filters select').forEach(n=>n.value='');
  expanded=false;
}
$('query').oninput=()=>{expanded=false;renderRecipes();};
$('filters').onchange=e=>{if(e.target!==$('query')) {expanded=false;renderRecipes();}};
$('clearFilters').onclick=()=>{clearFilters();renderRecipes();$('query').focus();};
$('all').onclick=()=>{expanded=true;renderRecipes();$('cards').children[12]?.focus();};

// One native dialog for reading, adding and moving dishes.
const dialog=$('detail');
function title(text) {
  const h=el('h3','',text);
  h.id='dialogTitle';
  return h;
}
function openPanel(...nodes) {
  $('inside').replaceChildren(...nodes);
  if(!dialog.open) dialog.showModal();
  $('closeDetail').focus({preventScroll:true});
  dialog.scrollTop=0;
}
$('closeDetail').onclick=()=>dialog.close();
dialog.onclick=e=>{
  if(e.target!==dialog) return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
};
const longDay = day => dateOf(day).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const shortDay = day => dateOf(day).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
function dish(r) {
  const start=el('div','rl-dish'), intro=el('div'), meta=el('dl');
  for(const [field,value] of [['Time',r.time],['Servings',r.serves],['Country',r.country],['Kind',r.kind],['Method',r.method]]) {
    if (value) meta.append(el('dt','',field),el('dd','',value));
  }
  intro.append(title(r.name),el('p','',book(r)+', The Sacred Pathways'),
    el('p','rl-small','In your own library, the book and page go here.'),meta);
  start.append(photo(r),intro);
  const details=el('ul','rl-rules'), items=el('ul','rl-pantry');
  for (const [key,label] of Object.entries(rules)) {
    const yes=matchesRule(r,key);
    const value=key==='quick'?(yes?'Yes.':'No. '+r.time):r[key];
    const row=el('li',yes?'rl-yes':value.startsWith('No.')?'rl-no':'');
    row.append(el('strong','',label+' '),value);
    details.append(row);
  }
  for (const food of r.ingredients) {
    const li=el('li');
    li.append(food[0],el('span','',amount(food)));
    items.append(li);
  }
  const scheduled=state.plan.filter(x=>x.recipe===r&&!state.skipped.has(x.day)&&x.day>=today)
    .sort((a,b)=>a.day.localeCompare(b.day)).map(x=>shortDay(x.day)+', '+meals[x.meal].toLowerCase());
  const links=el('div','rl-actions'), open=el('a','','Open the recipe');
  open.href=slug(r);
  open.target='_blank';
  open.rel='noopener';
  open.setAttribute('aria-label','Open the recipe for '+r.name+' in a new tab');
  links.append(button('Add to the menu',()=>schedule({recipe:r,name:r.name,day:selected,meal:2}),'rl-primary'),open);
  openPanel(start,details,el('h4','','Ingredients'),items,
    ...(scheduled.length?[el('p','rl-small','On the menu for '+scheduled.join(' · ')+'.')]:[]),links);
}
function saveEntry(entry,move) {
  if (state.skipped.has(entry.day)) return;
  if (!move) state.plan.push(entry);
  selected=entry.day;
  dialog.close();
  select('menu',true);
  announce(entry.name+' · '+shortDay(selected)+' · '+meals[entry.meal]);
}
function schedule(entry,move=false) {
  const form=el('form','rl-form'), label=el('label','','Day'), date=el('input');
  date.type='date';
  date.value=entry.day;
  date.min='1900-01-01';
  date.max='9999-12-31';
  date.required=true;
  label.append(date);
  const radio=el('fieldset');
  radio.append(el('legend','','Meal'));
  meals.forEach((text,i)=>{
    const l=el('label','rl-chip'), input=el('input');
    input.type='radio';
    input.name='meal';
    input.value=i;
    input.checked=entry.meal===i;
    l.append(input,text);
    radio.append(l);
  });
  const save=el('button','rl-primary',move?'Move dish':'Add to the menu');
  save.type='submit';
  const note=el('p','rl-small');
  note.setAttribute('role','status');
  date.oninput=()=>{
    const off=state.skipped.has(date.value);
    const fast=state.fasts.has(date.value);
    save.disabled=off;
    note.textContent=off?'That day is crossed out. Choose another day or uncross it in the menu.':
      fast && (!entry.recipe || !matchesRule(entry.recipe,'ekadashi'))?'You marked this day as Ekadashi. Check the ingredients first.':'';
    note.hidden=!note.textContent;
  };
  date.oninput();
  form.append(label,radio,note,save);
  form.onsubmit=e=>{
    e.preventDefault();
    if(!date.value||state.skipped.has(date.value))return;
    entry.day=date.value;
    entry.meal=Number(new FormData(form).get('meal'));
    saveEntry(entry,move);
  };
  openPanel(title((move?'Move ':'Add ')+entry.name),form);
}
function choose(meal) {
  const form=el('form','rl-form'), field=el('input'), name=el('label','','Find a recipe or type a dish of your own');
  field.type='search';
  field.autocomplete='off';
  field.maxLength=100;
  name.append(field);
  const choices=el('div','rl-pick'), submit=el('button','rl-primary','Add my own dish');
  submit.type='submit';
  const add=(r,text)=>saveEntry({day:selected,meal,recipe:r,name:text},false);
  field.oninput=()=>{
    const found=recipes.filter(r=>matches(r,field.value));
    choices.replaceChildren();
    for(const r of found) {
      const b=button(r.name,()=>add(r,r.name));
      if(state.fasts.has(selected) && !matchesRule(r,'ekadashi')) b.append(el('small','','Check for Ekadashi'));
      choices.append(b);
    }
    submit.disabled=!field.value.trim();
    if (!found.length) choices.append(el('p','','No matching recipe. You can add this name to your menu.'));
  };
  field.oninput();
  form.append(name,submit,el('small','','Dishes you type yourself have no ingredient list. Add their groceries separately.'));
  form.onsubmit=e=>{e.preventDefault();const text=field.value.trim();if (text) add(null,text);};
  openPanel(title(meals[meal]+' · '+shortDay(selected)),form,choices);
  field.focus();
}

// Month and day planner. A month always starts on a Monday in the grid.
function goDay(day,focus=true) {
  selected=day;
  renderMonth();
  if(focus) $('days').querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function changeMonth(n) {
  const d=dateOf(selected);
  d.setMonth(d.getMonth()+n,1);
  const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  d.setDate(Math.min(dateOf(selected).getDate(),last));
  if(d.getFullYear()>=1900 && d.getFullYear()<=9999) goDay(dayKey(d),false);
}
$('prevMonth').onclick=()=>changeMonth(-1);
$('nextMonth').onclick=()=>changeMonth(1);
$('today').onclick=()=>goDay(today,false);
function renderMonth() {
  $('month').textContent=dateOf(selected).toLocaleDateString('en-US',{month:'long',year:'numeric'});
  $('days').replaceChildren();
  for(const day of calendar(selected)) {
    const entries=state.plan.filter(x=>x.day===day).sort((a,b)=>a.meal-b.meal);
    const fast=state.fasts.has(day), off=state.skipped.has(day);
    const name=[longDay(day),off?'No cooking':'',fast?'Ekadashi':'',...entries.map(x=>x.name)].filter(Boolean).join(', ');
    const cell=button('',()=>goDay(day),'',name);
    if (day===today) cell.setAttribute('aria-current','date');
    if (!day.startsWith(selected.slice(0,7))) cell.classList.add('rl-out');
    if (off) cell.classList.add('rl-off');
    if (fast) cell.classList.add('rl-fast');
    cell.setAttribute('aria-pressed',day===selected);
    cell.tabIndex=day===selected?0:-1;
    cell.onkeydown=e=>{
      const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
      if(n) {e.preventDefault();goDay(after(day,n));}
    };
    cell.append(el('b','',Number(day.slice(-2))));
    if(!off) {
      for(const item of entries.slice(0,3)) cell.append(el('small','',item.name));
      if(entries.length>3) cell.append(el('small','','+'+(entries.length-3)));
      if(entries.length) cell.append(el('span','rl-dot',entries.length));
    }
    $('days').append(cell);
  }
  const day=$('day'), entries=state.plan.filter(x=>x.day===selected);
  const heading=el('h3','',longDay(selected));
  heading.id='dayName';
  const options=el('div','rl-chips');
  for(const [key,text] of [['skipped','I do not cook this day'],['fasts','This day is Ekadashi']]) {
    const set=state[key];
    const toggle=button(text,()=>{
      if(set.has(selected)) set.delete(selected);else set.add(selected);
      renderMonth();
      $(key).focus({preventScroll:true});
    });
    toggle.id=key;
    toggle.setAttribute('aria-pressed',set.has(selected));
    options.append(toggle);
  }
  day.replaceChildren(heading,options);
  const off=state.skipped.has(selected);
  if(off) day.append(el('p','rl-small','This day is crossed out. Its dishes are not on the shopping list.'));
  else if(state.fasts.has(selected)) {
    for(const {recipe} of entries) if(recipe && !matchesRule(recipe,'ekadashi'))
      day.append(el('p','rl-small',recipe.name+' · '+'Unsuitable for Ekadashi. '+recipe.ekadashi.replace(/^No\. /,'')));
    if(entries.some(x=>!x.recipe)) day.append(el('p','rl-small','Please check the ingredients of your own dishes.'));
    for(const {recipe} of entries) if(recipe && matchesRule(recipe,'ekadashi') && recipe.ekadashi.length>4)
      day.append(el('p','rl-small',recipe.name+' · '+recipe.ekadashi.slice(5)));
  }
  meals.forEach((label,i)=>{
    const section=el('div','rl-meal');
    section.append(el('h4','',label));
    const items=entries.filter(x=>x.meal===i);
    for(const entry of items) {
      const {recipe,name}=entry;
      const row=el('div','rl-row');
      const item=recipe?button('',()=>dish(recipe),'rl-item'):el('div','rl-item');
      const desc=el('span','',name);
      desc.append(el('small','',recipe?recipe.kind:'A dish of your own'));
      if(recipe) item.append(photo(recipe));
      item.append(desc);
      row.append(item,button('Move',()=>schedule(entry,true),'','Move '+name+' from '+label),
        button('Remove',()=>{
          state.plan.splice(state.plan.indexOf(entry),1);
          renderMonth();
          ($('add'+i)||$('skipped')).focus({preventScroll:true});
          announce(name+' removed from '+label.toLowerCase()+'.');
        },'','Remove '+name+' from '+label));
      section.append(row);
    }
    if(!off) {
      const add=button('Add a dish',()=>choose(i),'rl-link','Add a dish to '+label);
      add.id='add'+i;
      section.append(add);
    }
    day.append(section);
  });
}

// A changed quantity reappears as something to buy, even if its old amount was ticked.
function activeList() {
  const list=groceries(state,today,week);
  list.rows=list.rows.filter(row=>!cleared.has(row.key));
  return list;
}
function updateBought() {
  const n=activeList().rows.filter(x=>checked.has(x.key)).length;
  $('bought').hidden=n===0;
  $('bought').textContent='Clear what I bought ('+n+')';
}
$('bought').onclick=()=>{
  for(const row of activeList().rows) if(checked.delete(row.key)) cleared.add(row.key);
  renderList();
  $('restore').focus();
};
const restore=button('Restore cleared items',()=>{
  cleared.clear();
  renderList();
  document.querySelector('[data-period][aria-pressed=true]').focus();
},'rl-link');
restore.id='restore';
$('bought').after(restore);
all('[data-period]').forEach(b=>b.onclick=()=>{week=b.dataset.period==='week';renderList();});
function renderList() {
  const {rows,batches,custom}=activeList();
  all('[data-period]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.period==='week')===week));
  $('shopping').replaceChildren();
  $('totals').textContent=rows.length+' '+(rows.length===1?'item':'items')+' for '+batches+' '+(batches===1?'dish':'dishes');
  $('copyList').disabled=!rows.length&&!custom.length;
  restore.hidden=!cleared.size;
  updateBought();
  const notes=[];
  if(!batches) notes.push('Add a recipe to an upcoming meal to see its ingredients here.');
  else if(!rows.length) notes.push('Everything on this list has been cleared.');
  else notes.push('Amounts are for one batch each time you plan a dish.');
  if(custom.length) notes.push('Remember to shop separately for '+custom.join(', ')+'.');
  $('notes').textContent=notes.join(' ');
  for(const aisle of [...aisles,'Other']) {
    const group=rows.filter(row=>row.aisle===aisle);
    if(!group.length) continue;
    const box=el('details','rl-shop'),head=el('summary','',aisle);
    head.append(el('span','rl-quantity',group.length));
    box.open=!collapsed.has(aisle);
    box.ontoggle=()=>{if(!box.isConnected)return;if(box.open) collapsed.delete(aisle);else collapsed.add(aisle);};
    box.append(head);
    for(const row of group) {
      const label=el('label'), check=el('input'), desc=el('span');
      check.type='checkbox';
      check.checked=checked.has(row.key);
      check.onchange=()=>{if(check.checked) checked.add(row.key);else checked.delete(row.key);updateBought();};
      desc.append(el('strong','',row.food),' '+row.total,el('small','',row.dishes.join(', ')));
      label.append(check,desc);
      box.append(label);
    }
    $('shopping').append(box);
  }
}
async function copyText(text,b) {
  try {
    await navigator.clipboard.writeText(text);
    const label=b.textContent;
    b.textContent='Copied';
    announce('Copied to the clipboard.');
    setTimeout(()=>{if(b.textContent==='Copied') b.textContent=label;},1700);
  } catch {
    const a=el('textarea');
    a.readOnly=true;
    a.setAttribute('aria-label','Text to copy');
    a.value=text;
    openPanel(title('Copy the selected text'),a);
    a.focus();
    a.select();
  }
}
$('copyList').onclick=()=>{
  const {rows,custom}=activeList();
  const lines=['Shopping list'];
  for (const aisle of [...aisles,'Other']) {
    const group=rows.filter(r=>r.aisle===aisle);
    if(!group.length) continue;
    lines.push('',aisle,...group.map(r=>(checked.has(r.key)?'☑ ':'☐ ')+r.food+' '+r.total));
  }
  if(custom.length) lines.push('','Shop separately for '+custom.join(', ')+'.');
  copyText(lines.join('\n'),$('copyList'));
};

// The three approaches are instructions, not connections to third-party accounts.
const guides={
  claude:[
    'Open a new chat in Claude. Ask for an artifact, a small app you can use in your account. Keep it private. If you can’t save recipes there, use the file option under “On a free plan.”',
    'Build me a private recipe library as an artifact. It is only for my own use. Store the recipes in the artifact, so they are still there when I come back.'
  ],
  chatgpt:[
    'Open a new chat in ChatGPT. If you have Sites, you can build a private site for your kitchen. If you don’t see that option, use the file instructions under “On a free plan.”',
    '@Sites Build me a private recipe library as a Site. It is only for my own use. Store the recipes in the database of the Site, so they are still there when I come back.'
  ],
  file:[
    'Ask Claude or ChatGPT for a single file you can open in your browser. Save your recipes after every change. When a step gives you a new file, load your saved recipes into it.',
    $('firstPrompt').textContent
  ]
};
function guide(key) {
  $('platformNote').textContent=guides[key][0];
  $('firstPrompt').textContent=guides[key][1];
  $('fileStep').hidden=key!=='file';
  all('[data-platform]').forEach(b=>b.setAttribute('aria-pressed',key===b.dataset.platform));
}
all('[data-platform]').forEach(b=>b.onclick=()=>guide(b.dataset.platform));
all('.rl-steps li').forEach((li,i)=>{
  const b=button('Copy this text',()=>{
    const text=[...li.querySelectorAll('.rl-prompt p:not([hidden])')].map(p=>p.textContent).join('\n\n');
    copyText(text,b);
  },'','Copy this text for step '+(i+1));
  li.firstElementChild.append(b);
});
guide('claude');
$('choices').hidden=false;
all('[data-demo]').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  const demo=a.dataset.demo;
  if(demo==='menu') {selected=after(today,5);select('menu',true);return;}
  if(demo==='list') {week=true;select('list',true);return;}
  clearFilters();
  if(demo==='ekadashi') document.querySelector('#limits input[value=ekadashi]').checked=true;
  if(demo==='pistachios') $('query').value='pistachios';
  renderRecipes();
  select('recipes',true);
  if(demo==='dish') dish(byId('coconut-ladoo'));
});
$('reset').onclick=()=>{
  const actions=el('div','rl-actions');
  actions.append(button('Start again',()=>{
    dialog.close();
    state=sample(today); selected=today; week=true;
    checked.clear(); cleared.clear(); collapsed.clear();
    clearFilters();renderRecipes();select('recipes',true);
    announce('The example has been reset.');
  },'rl-primary'),button('Cancel',()=>dialog.close()));
  openPanel(title('Start the example again?'),el('p','','This will replace your changes with the original sample menu and shopping list.'),actions);
};
renderRecipes();
$('filters').hidden=false;
$('reset').hidden=false;
