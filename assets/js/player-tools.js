/* Player guides, planner and custom console scripts; loaded only on demand. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const norm = value => String(value ?? '').toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const names = ['Сила','Восприятие','Выносливость','Харизма','Интеллект','Ловкость','Удача'];
  const letters = 'SPECIAL';
  const difficulties = {beginner:'Для новичков',advanced:'Для опытных',challenge:'Испытание'};
  const dataPromises = new Map();
  function load(name) {
    if (!dataPromises.has(name)) dataPromises.set(name,window.F4_FETCH_JSON('./data/'+name+'.json').catch(err=>{dataPromises.delete(name);throw err;}));
    return dataPromises.get(name);
  }
  const link = (url, name) => '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>';
  const sourceLinks = (sources, ids=Object.keys(sources)) => !ids.length?'':'<div class="pt-sources"><strong>Источники:</strong> '+ids.map(id=>link(sources[id].url,sources[id].name)).join(' · ')+'</div>';
  const page = (heading, intro, content) => '<div class="page-wrap pt-page"><div class="page-heading"><div class="luna-titlebar"><h1>'+esc(heading)+'</h1></div><div class="luna-heading-body"><div><p>'+esc(intro)+'</p></div></div></div><div class="rule"></div>'+content+'</div>';
  const app = () => document.getElementById('app');
  function gearLinks(items) {
    return items.map(([type,id,name])=>'<a class="pt-chip" href="#'+esc(type)+'/'+esc(encodeURIComponent(id))+'">'+esc(name)+' ↗</a>').join('');
  }
  function buildCard(b,sources) {
    return '<article class="pt-card"><div class="pt-card-top"><span class="pt-tag pt-'+b.difficulty+'">'+esc(difficulties[b.difficulty])+'</span><span class="pt-muted">'+esc(b.style)+'</span></div><h2>'+esc(b.name)+'</h2><p>'+esc(b.summary)+'</p><div class="pt-special" aria-label="Стартовые характеристики SPECIAL">'+b.special.map((n,i)=>'<div title="'+names[i]+'"><span>'+letters[i]+'</span><strong>'+n+'</strong><small>'+names[i]+'</small></div>').join('')+'</div><h3>Первые перки</h3><ul class="pt-perks">'+b.perks.map(([name,stat,req])=>'<li>'+esc(name)+' <span>'+stat+' '+req+'</span></li>').join('')+'</ul><div class="pt-details"><p><b>В начале:</b> '+esc(b.early)+'</p><p><b>Дальше:</b> '+esc(b.later)+'</p><p><b>Ограничения:</b> '+esc(b.challenge)+'</p></div><h3>Снаряжение из каталога</h3><div class="pt-chips">'+gearLinks(b.gear)+'</div>'+sourceLinks(sources,b.sources)+'</article>';
  }
  function renderBuilds(data) {
    app().innerHTML=page('Билды персонажей','Выбери стиль прохождения: от удобного старта до самостоятельных испытаний.', '<div class="pt-note">Стартовые SPECIAL рассчитаны на 28 очков без книги «Ты SPECIAL!» и пупсов. Это авторские адаптации распространённых архетипов, а не рейтинг популярности. Перки перечислены по приоритету, не по обязательным уровням.</div><div class="pt-toolbar"><label>Поиск по билдам<input type="search" id="pt-build-search" placeholder="Например, снайпер или Survival"></label><label>Сложность<select id="pt-build-filter"><option value="all">Все билды</option>'+Object.entries(difficulties).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label></div><p id="pt-build-count" role="status" class="pt-muted"></p><div class="pt-grid" id="pt-builds"></div>');
    const q=document.getElementById('pt-build-search'), f=document.getElementById('pt-build-filter'), grid=document.getElementById('pt-builds');
    const refresh=()=>{
      const rows=data.builds.filter(b=>(f.value==='all'||b.difficulty===f.value)&&norm([b.name,b.style,b.summary,b.perks.flat().join(' '),b.challenge].join(' ')).includes(norm(q.value)));
      document.getElementById('pt-build-count').textContent='Найдено: '+rows.length+' из '+data.builds.length;
      grid.innerHTML=rows.length?rows.map(b=>buildCard(b,data.sources)).join(''):'<p class="pt-note">Ничего не найдено. Измени поиск или сложность.</p>';
    };
    q.addEventListener('input',refresh); f.addEventListener('change',refresh); refresh();
  }
  const number = (v,max=100000) => Math.min(max,Math.max(0,Number.isFinite(Number(v))?Math.floor(Number(v)):0));
  const settlementDefaults={population:10,reserve:0,food:0,water:0,beds:0,defense:0,power:0,usedPower:0,extraPower:0,extraDefense:0,crop:'mutfruit',waterType:'pump',bed:'bed',generator:'small',turret:'machine',wires:0};
  function calculateSettlement(input,recipes) {
    const x={...settlementDefaults,...input};
    const select=(group,key)=>recipes[group][key]||Object.values(recipes[group])[0];
    const crop=select('crop',x.crop), water=select('water',x.waterType), bed=select('bed',x.bed), generator=select('generator',x.generator), turret=select('turret',x.turret);
    const population=number(x.population,1000), reserve=number(x.reserve,1000), demand=population+reserve;
    const existing={food:Math.max(0,number(Number(x.food)*2)/2),water:number(x.water),beds:number(x.beds),defense:number(x.defense),power:number(x.power)};
    const count=(target,current,output)=>Math.max(0,Math.ceil((target-current)/output));
    const crops=count(demand,existing.food,crop.output), pumps=count(demand,existing.water,water.output), beds=count(population,existing.beds,bed.output);
    const finalFood=existing.food+crops*crop.output, finalWater=existing.water+pumps*water.output;
    const defenseTarget=Math.ceil(finalFood+finalWater)+number(x.extraDefense);
    const turrets=count(defenseTarget,existing.defense,turret.output);
    const powerTarget=number(x.usedPower)+number(x.extraPower)+pumps*water.power+turrets*turret.power;
    const generators=count(powerTarget,existing.power,generator.output);
    const plan=[[crop,crops],[water,pumps],[bed,beds],[turret,turrets],[generator,generators]];
    const materials={};
    for (const [recipe,amount] of plan) if(amount) for(const [name,qty] of Object.entries(recipe.cost)) materials[name]=(materials[name]||0)+qty*amount;
    const wires=number(x.wires); if(wires)materials['Медь']=(materials['Медь']||0)+wires;
    return {population,plan,materials,wires,farmers:Math.ceil(finalFood/6),targets:{food:demand,water:demand,beds:population,defense:defenseTarget,power:powerTarget},existing,final:{food:finalFood,water:finalWater,beds:existing.beds+beds,defense:existing.defense+turrets*turret.output,power:existing.power+generators*generator.output}};
  }
  function renderSettlements(data) {
    const field=(id,label,step=1)=>'<label>'+label+'<input id="pt-set-'+id+'" name="'+id+'" type="number" min="0" max="'+(id==='population'||id==='reserve'?1000:100000)+'" step="'+step+'" value="'+settlementDefaults[id]+'"></label>';
    const choice=(id,label,group)=>'<label>'+label+'<select name="'+id+'">'+Object.entries(data.recipes[group]).map(([k,r])=>'<option value="'+k+'" '+(settlementDefaults[id]===k?'selected':'')+'>'+esc(r.name)+' ('+r.output+')</option>').join('')+'</select></label>';
    app().innerHTML=page('Калькулятор поселений','Построй план для нового поселения или рассчитай недостающие объекты с учётом уже работающей мастерской.', '<div class="pt-set-layout"><form id="pt-set-form" class="pt-panel"><h2>Параметры поселения</h2><div class="pt-form-grid">'+field('population','Число поселенцев')+field('reserve','Запас еды и воды сверх населения')+field('extraDefense','Дополнительная защита')+field('extraPower','Мощность новых устройств (кроме рассчитанных)')+'</div><h3>Уже есть в мастерской</h3><div class="pt-form-grid">'+field('food','Еда (работающие посевы)',.5)+field('water','Вода')+field('beds','Кровати')+field('defense','Защита')+field('power','Производимая мощность')+field('usedPower','Уже потребляемая мощность')+'</div><h3>Что строить</h3><div class="pt-form-grid">'+choice('crop','Культура · еда','crop')+choice('waterType','Источник воды · вода','water')+choice('bed','Спальное место','bed')+choice('generator','Генератор · мощность','generator')+choice('turret','Турель · защита','turret')+field('wires','Дополнительные провода (1 медь каждый)')+'</div><div class="pt-actions"><button type="reset" class="button">Сбросить параметры</button></div></form><section class="pt-panel" id="pt-set-result" aria-live="polite"></section></div><div class="pt-note"><b>Как считаем:</b> 1 еда, вода и кровать на жителя; фермер обслуживает до 6 единиц еды. Защита по ориентиру «еда + вода» с учётом округления построек, а не гарантия отсутствия нападений. Электричество зависит от количества подключённых устройств, а не населения. Не учитываются ремонт, декор, стены, торговые линии и местные ограничения. Провода добавляются вручную; для очистителей нужен водоём, для кроватей — крыша, для некоторых построек — перки.</div>'+sourceLinks(data.sources));
    const form=document.getElementById('pt-set-form'), result=document.getElementById('pt-set-result');
    const fmt=n=>n.toLocaleString('ru-RU');
    const refresh=()=>{
      const values=Object.fromEntries(new FormData(form)), r=calculateSettlement(values,data.recipes);
      const metrics={food:'Еда',water:'Вода',beds:'Кровати',defense:'Защита',power:'Электричество'};
      result.innerHTML='<h2>План строительства</h2><div class="pt-metrics">'+Object.entries(metrics).map(([k,name])=>'<div><span>'+name+'</span><strong>'+fmt(r.final[k])+'</strong><small>есть '+fmt(r.existing[k])+' / цель '+fmt(r.targets[k])+'</small></div>').join('')+'</div><p><b>Всего фермеров:</b> '+r.farmers+' из '+r.population+' жителей (при максимальной производительности).</p>'+(r.farmers>r.population?'<p class="pt-note">Для этого производства недостаточно жителей: снизь запас еды или добавь работников.</p>':'')+'<h3>Построить дополнительно</h3><ul class="pt-results">'+r.plan.filter(([,n])=>n).map(([recipe,n])=>'<li><div><b>'+esc(recipe.name)+'</b><small>'+esc(recipe.note)+'</small></div><strong>× '+fmt(n)+'</strong></li>').join('')+(r.wires?'<li>Провода <strong>× '+fmt(r.wires)+'</strong></li>':'')+(!r.plan.some(([,n])=>n)&&!r.wires?'<li>Все цели выполнены.</li>':'')+'</ul><h3>Материалы для новых объектов</h3><ul class="pt-results">'+Object.entries(r.materials).sort(([a],[b])=>a.localeCompare(b,'ru')).map(([name,n])=>'<li>'+esc(name)+'<strong>'+fmt(n)+'</strong></li>').join('')+(!Object.keys(r.materials).length?'<li>Дополнительные материалы не нужны.</li>':'')+'</ul><div class="pt-actions"><button class="copy-button" type="button" data-copy="'+esc(Object.entries(r.materials).map(([k,v])=>k+': '+v).join('\n'))+'" '+(!Object.keys(r.materials).length?'disabled':'')+'>Копировать список материалов</button><a href="#bats" class="button">Готовые BAT/TXT</a></div>';
    };
    form.addEventListener('submit',e=>e.preventDefault()); form.addEventListener('input',refresh); form.addEventListener('change',refresh); form.addEventListener('reset',()=>setTimeout(refresh,0)); refresh();
  }
  const spoilerPreferenceKey='f4-spoiler-preference-v1';
  let spoilerPreference='';
  function readSpoilerPreference() {
    try {
      const value=localStorage.getItem(spoilerPreferenceKey);
      spoilerPreference=value==='yes'||value==='no'?value:'';
    } catch {}
    return spoilerPreference;
  }
  function saveSpoilerPreference(value) {
    spoilerPreference=value;
    try { localStorage.setItem(spoilerPreferenceKey,value); } catch {}
  }
  function bindSpoilerPreference(spoilers,refresh) {
    const get=id=>document.getElementById('pt-spoiler-'+id);
    const dialog=get('dialog'), preference=get('preference'), change=get('change'), status=get('status');
    let choice=readSpoilerPreference();
    const update=()=>{
      spoilers.disabled=choice==='no';
      preference.hidden=!choice;
      status.textContent=choice==='no'?'Спойлеры скрыты.':'Предупреждение больше не показывается.';
    };
    const decide=value=>{
      choice=value; saveSpoilerPreference(value);
      spoilers.checked=value==='yes';
      dialog.close(); update(); refresh();
      (value==='no'?change:spoilers).focus();
    };
    get('yes').addEventListener('click',()=>decide('yes'));
    get('no').addEventListener('click',()=>decide('no'));
    change.addEventListener('click',()=>dialog.showModal());
    spoilers.addEventListener('change',()=>{
      if(spoilers.checked&&choice!=='yes'){
        spoilers.checked=false; refresh();
        if(choice!=='no')dialog.showModal();
        return;
      }
      refresh();
    });
    update();
  }
  function renderFactions(data) {
    app().innerHTML=page('Фракции и задания','Четыре основные фракции Fallout 4: вступление, награды, ключевые задания и развилки основной истории.', '<div class="pt-note"><b>Режим без спойлеров включён по умолчанию.</b> Можно познакомиться со всеми четырьмя фракциями, прежде чем выбрать свой путь. Здесь собраны ключевые, а не все повторяемые задания; русские названия дополнены английскими для поиска в разных локализациях.</div><div class="pt-toolbar"><label>Поиск по фракциям и заданиям<input id="pt-faction-search" type="search" placeholder="Например, Минитмены"></label><label>Фракция<select id="pt-faction-filter"><option value="all">Все фракции</option>'+data.factions.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.name)+'</option>').join('')+'</select></label></div><label class="pt-spoiler-toggle"><input type="checkbox" id="pt-spoilers"> <span>Показать сюжетные спойлеры, точки невозврата и концовки</span></label><div id="pt-spoiler-preference" class="pt-spoiler-preference" hidden><span id="pt-spoiler-status" class="pt-muted"></span><button type="button" class="button" id="pt-spoiler-change">Изменить выбор</button></div><dialog class="pt-spoiler-dialog" id="pt-spoiler-dialog" aria-labelledby="pt-spoiler-title" aria-describedby="pt-spoiler-message"><div class="luna-titlebar" id="pt-spoiler-title">Предупреждение о спойлерах</div><div class="pt-spoiler-dialog-body"><span class="pt-spoiler-warning" aria-hidden="true">!</span><p id="pt-spoiler-message">Вы уверены? Спойлеры могут повлиять на общее впечатление от игры.</p></div><div class="pt-spoiler-dialog-actions"><button type="button" class="button button-primary" id="pt-spoiler-yes">Да</button><button type="button" class="button" id="pt-spoiler-no" autofocus>Нет</button></div></dialog><p class="pt-muted" id="pt-faction-count" role="status"></p><div id="pt-faction-list"></div>');
    const q=document.getElementById('pt-faction-search'), f=document.getElementById('pt-faction-filter'), spoilers=document.getElementById('pt-spoilers'), target=document.getElementById('pt-faction-list');
    const refresh=()=>{
      const reveal=spoilers.checked, term=norm(q.value);
      const rows=data.factions.filter(x=>f.value==='all'||x.id===f.value).map(x=>{
        const factionMatches=norm([x.name,x.english,x.goal,x.join,x.rewards,reveal?x.ending:''].join(' ')).includes(term);
        const quests=x.quests.filter(y=>(reveal||!y.spoiler)&&(factionMatches||norm([y.name,y.english,y.start,y.goal,y.reward,y.effect].join(' ')).includes(term)));
        return {...x,quests,match:factionMatches||quests.length>0};
      }).filter(x=>x.match);
      document.getElementById('pt-faction-count').textContent='Фракций: '+rows.length+' · заданий: '+rows.reduce((n,x)=>n+x.quests.length,0);
      target.innerHTML=(reveal&&!term&&f.value==='all'?'<section class="pt-panel pt-ending-overview"><h2>Сравнение концовок</h2><p>Перед каждой точкой невозврата лучше сделать отдельное сохранение.</p>'+data.factions.map(x=>'<p><b>'+esc(x.name)+':</b> '+esc(x.ending)+'</p>').join('')+'</section>':'')+rows.map(x=>'<section class="pt-panel pt-faction"><div class="pt-card-top"><h2>'+esc(x.name)+'</h2><span class="pt-muted">'+esc(x.english)+'</span></div><p>'+esc(x.goal)+'</p><p><b>Как вступить:</b> '+esc(x.join)+'</p><p><b>Награды и возможности:</b> '+esc(x.rewards)+'</p>'+(reveal?'<div class="pt-note"><b>Концовка:</b> '+esc(x.ending)+'</div>':'')+'<h3>Ключевые задания</h3>'+x.quests.map(y=>'<details class="pt-quest"><summary><span>'+esc(y.name)+' <small>'+esc(y.english)+'</small></span>'+(y.lock?'<span class="pt-tag pt-challenge">Точка невозврата</span>':'')+'</summary><div><p><b>Условия:</b> '+esc(y.start)+'</p><p><b>Цель:</b> '+esc(y.goal)+'</p><p><b>Награда:</b> '+esc(y.reward)+'</p><p><b>Последствия:</b> '+esc(y.effect)+'</p></div></details>').join('')+(!x.quests.length?'<p class="pt-muted">Нет заданий по запросу.</p>':'')+(!reveal?'<p class="pt-muted">Поздние сюжетные задания и финалы скрыты.</p>':'')+sourceLinks(data.sources,x.sources.filter(id=>reveal||!['endings','routes','tactical','institute','bunker'].includes(id)))+(reveal?'':'<p class="pt-muted">Источники могут содержать сюжетные детали; ссылки на явно спойлерные материалы скрыты.</p>')+'</section>').join('')+(!rows.length?'<p class="pt-note">Ничего не найдено. Проверь фильтр и запрос.</p>':'');
    };
    q.addEventListener('input',refresh); f.addEventListener('change',refresh); bindSpoilerPreference(spoilers,refresh); refresh();
  }
  const batchCategories={weapons:'Оружие',armor:'Броня',ammo:'Боеприпасы'};
  const validFormId=id=>/^[0-9A-F]{8}$/.test(String(id))&&id!=='00000000'&&!id.startsWith('FF');
  const validQty=q=>/^\d+$/.test(String(q))&&Number(q)>=1&&Number(q)<=99999;
  function batchCatalog(db) {
    return Object.entries(batchCategories).flatMap(([type,category])=>db[type].map(item=>{
      const id=String(item.itemId||'').toUpperCase(), verified=validFormId(id), needsCheck=Boolean(item.dlc||item.contentType||!verified||!id.startsWith('00'));
      const name=window.displayName?window.displayName(type,item):item.name;
      const dlc=window.F4_TRANSLATE_DLC_ITEM?window.F4_TRANSLATE_DLC_ITEM(item):(item.dlcName||item.contentType||'Основная игра');
      return {key:type+':'+item.id,type,category,name,original:item.name,id:verified?id:'',needsCheck,dlc,search:norm([name,item.name,id,item.idLabel,category,dlc].join(' '))};
    })).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  }
  function batchText(rows) {
    if(!rows.length) return {text:'',error:'Добавь хотя бы один предмет.'};
    const totals=new Map();
    for(const row of rows) {
      const id=String(row.id||'').toUpperCase().trim();
      if(!validFormId(id)||!validQty(row.qty)||row.needsCheck&&!row.confirmed) return {text:'',error:'Проверь Form ID, количество и подтверждение для каждого предмета.'};
      totals.set(id,(totals.get(id)||0)+Number(row.qty));
      if(totals.get(id)>99999) return {text:'',error:'Общее количество одного Form ID не должно превышать 99999.'};
    }
    return {text:[...totals].map(([id,qty])=>'player.additem '+id+' '+qty).join('\r\n')+'\r\n',error:''};
  }
  const cleanFilename=value=>(String(value||'').trim().replace(/\.txt$/i,'').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40)||'my_items');
  const cart=new Map();
  let batchRows;
  function renderBatchGenerator(db,pending) {
    const host=document.getElementById('pt-batch-generator');if(!host)return;
    const rows=batchRows ||= batchCatalog(db), byKey=new Map(rows.map(row=>[row.key,row]));
    const add=(key,qty=1)=>{const entry=byKey.get(key);if(!entry||!validQty(qty))return false;
      const old=cart.get(key);if(old){if(!validQty(old.qty)||Number(old.qty)+Number(qty)>99999)return false;old.qty=Number(old.qty)+Number(qty);}
      else cart.set(key,{...entry,qty:Number(qty),confirmed:!entry.needsCheck});return true;};
    if(pending&&!cart.has(pending))add(pending);
    host.innerHTML='<section class="pt-panel pt-generator"><h2>Генератор собственных BAT/TXT-файлов</h2><p>Выбери предметы из настоящего каталога сайта, задай количество и скачай свой TXT. Команды создаются локально, ничего не отправляется на сервер.</p><div class="pt-toolbar"><label>Поиск предметов<input type="search" id="pt-batch-search" placeholder="Название, Form ID, DLC"></label><label>Категория<select id="pt-batch-filter"><option value="all">Весь каталог</option>'+Object.entries(batchCategories).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label></div><div class="pt-batch-picker"><label class="pt-field">Предмет<select id="pt-batch-select" size="6" aria-describedby="pt-batch-matches"></select><small class="pt-muted" id="pt-batch-matches" role="status"></small></label><div class="pt-batch-add"><label class="pt-field">Количество<input type="number" id="pt-batch-qty" min="1" max="99999" step="1" value="1"></label><button type="button" class="button button-primary" id="pt-batch-add">Добавить в список</button></div></div><div class="pt-note"><b>Важно:</b> для DLC, Creation Club и неизвестных кодов проверь точный Form ID в своей игре через <code>help "название" 4</code> (запись WEAP / ARMO / AMMO). В базе могут быть значения для стандартного порядка загрузки. Неподтверждённые коды не попадут в файл. Сохрани игру перед запуском.</div><h3>Твой список предметов</h3><div id="pt-batch-cart"></div><div class="pt-actions"><button type="button" class="button" id="pt-batch-clear">Очистить список</button></div><label class="pt-field">Имя файла (латиница, цифры, дефис или подчёркивание)<input id="pt-batch-filename" maxlength="44" value="my_items"></label><p class="pt-muted">Команда запуска: <code id="pt-batch-run">bat my_items</code></p><label class="pt-field">Предпросмотр TXT<textarea id="pt-batch-preview" rows="6" readonly placeholder="Добавь предметы для генерации"></textarea></label><p id="pt-batch-status" class="pt-muted" role="status"></p><div class="pt-actions"><button type="button" id="pt-batch-download" class="button button-primary">Скачать TXT ↓</button><button type="button" id="pt-batch-copy" class="copy-button">Копировать команды</button></div></section>';
    const get=id=>document.getElementById('pt-batch-'+id), search=get('search'), filter=get('filter'), select=get('select'), qty=get('qty'), addButton=get('add'), cartNode=get('cart'), filename=get('filename'), clear=get('clear'), download=get('download'), copy=get('copy'), preview=get('preview'), status=get('status');
    let generated='';
    const refreshPreview=()=>{
      const result=batchText([...cart.values()]);generated=result.text;preview.value=generated;
      status.textContent=result.error||cart.size+' позиций · '+generated.trim().split('\r\n').length+' команд';
      download.disabled=copy.disabled=!!result.error;clear.disabled=!cart.size;get('run').textContent='bat '+cleanFilename(filename.value);
    };
    const refreshOptions=()=>{
      const matches=rows.filter(row=>(filter.value==='all'||row.type===filter.value)&&row.search.includes(norm(search.value))),previous=select.value;
      select.replaceChildren(...matches.map(row=>{const option=document.createElement('option');option.value=row.key;option.textContent=row.name+(row.original!==row.name?' / '+row.original:'')+' · '+(row.id||'ID не подтверждён')+(row.needsCheck?' · проверить':'');return option;}));
      if(matches.some(row=>row.key===previous))select.value=previous;else if(matches.length)select.selectedIndex=0;
      get('matches').textContent='Найдено: '+matches.length+' из '+rows.length;addButton.disabled=!matches.length||!validQty(qty.value);
    };
    const refreshCart=()=>{
      cartNode.innerHTML=cart.size?[...cart.values()].map(row=>'<article class="pt-cart-row" data-key="'+esc(row.key)+'"><div><a href="#'+esc(row.type)+'/'+esc(encodeURIComponent(row.key.slice(row.type.length+1)))+'"><b>'+esc(row.name)+'</b></a><small>'+esc(row.original+' · '+row.dlc)+'</small></div><label>Количество<input data-role="quantity" type="number" min="1" max="99999" step="1" value="'+esc(row.qty)+'"></label>'+(row.needsCheck?'<label>Точный Form ID<input data-role="id" maxlength="8" value="'+esc(row.id)+'" autocomplete="off" spellcheck="false" placeholder="00000000"></label><label class="pt-cart-confirm"><input data-role="confirm" type="checkbox" '+(row.confirmed?'checked':'')+'> Код проверен в моей игре</label>':'<code>'+esc(row.id)+'</code>')+'<button type="button" class="button" data-role="remove" aria-label="Удалить '+esc(row.name)+'">Удалить</button></article>').join(''):'<p class="pt-muted">Список пуст. Выбери предмет выше или добавь его из карточки каталога.</p>';
      refreshPreview();
    };
    search.addEventListener('input',refreshOptions);filter.addEventListener('change',refreshOptions);qty.addEventListener('input',()=>{addButton.disabled=!select.value||!validQty(qty.value);});
    addButton.addEventListener('click',()=>{if(add(select.value,qty.value))refreshCart();else status.textContent='Не удалось добавить: проверь количество (1–99999).';});
    cartNode.addEventListener('input',e=>{
      const row=cart.get(e.target.closest('[data-key]')?.dataset.key);if(!row)return;
      if(e.target.dataset.role==='quantity')row.qty=e.target.value;
      else if(e.target.dataset.role==='id'){row.id=e.target.value.toUpperCase();row.confirmed=false;const check=e.target.closest('[data-key]').querySelector('[data-role=confirm]');if(check)check.checked=false;}
      else if(e.target.dataset.role==='confirm')row.confirmed=e.target.checked;
      refreshPreview();
    });
    cartNode.addEventListener('click',e=>{if(e.target.dataset.role==='remove'){cart.delete(e.target.closest('[data-key]').dataset.key);refreshCart();}});
    clear.addEventListener('click',()=>{cart.clear();refreshCart();});filename.addEventListener('input',refreshPreview);
    download.addEventListener('click',()=>{if(!generated)return;const url=URL.createObjectURL(new Blob([generated],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=cleanFilename(filename.value)+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
    copy.addEventListener('click',()=>{if(generated)copyText(generated);});refreshOptions();refreshCart();
  }
  window.F4_PLAYER_TOOLS = {load,renderBuilds,renderSettlements,calculateSettlement,renderFactions,batchCatalog,batchText,cleanFilename,renderBatchGenerator};
})();
