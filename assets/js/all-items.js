(() => {
  'use strict';
  const categories = {
    weapon:'Оружие', armor:'Броня', clothing:'Одежда', ammunition:'Боеприпасы',
    material:'Материалы', junk:'Хлам', consumable:'Еда, напитки и химия',
    bobblehead:'Пупсы', magazine:'Журналы и книги', 'note and holodisk':'Записки и голодиски',
    key:'Ключи', 'weapon mod':'Модификации оружия', 'robot mods':'Модификации роботов',
    miscellaneous:'Прочие предметы'
  };
  const names = {
    Acid:'Кислота', Adhesive:'Клей', Aluminum:'Алюминий', Antiseptic:'Антисептик', Asbestos:'Асбест',
    'Ballistic Fiber':'Баллистическое волокно', Bone:'Кость', Ceramic:'Керамика', Circuitry:'Электросхемы',
    Cloth:'Ткань', Concrete:'Бетон', Copper:'Медь', Cork:'Пробка', Crystal:'Кристалл',
    Fertilizer:'Удобрение', 'Fiber Optics':'Оптоволокно', Fiberglass:'Стекловолокно',
    Gears:'Шестерёнки', Glass:'Стекло', Gold:'Золото', Lead:'Свинец', Leather:'Кожа',
    'Nuclear Material':'Ядерный материал', Oil:'Масло', Plastic:'Пластмасса', Rubber:'Резина',
    Screw:'Болт', Silver:'Серебро', Spring:'Пружина', Steel:'Сталь', Wood:'Дерево',
    Bottlecap:'Крышка', Caps:'Крышки', 'Bobby Pin':'Шпилька', Stimpak:'Стимулятор',
    RadAway:'Антирадин', 'Rad-X':'Рад-X', Jet:'Винт', Psycho:'Психо', Buffout:'Баффаут',
    Mentats:'Ментаты', 'Purified Water':'Очищенная вода', 'Dirty Water':'Грязная вода',
    'Nuka-Cola':'Ядер-Кола', 'Nuka Cola':'Ядер-Кола', 'Fusion Core':'Ядерный блок'
  };
  const types = {weapons:'weapon',armor:'armor',ammo:'ammunition',bobblehead:'bobblehead',magazine:'magazine',book:'magazine',holotape:'note and holodisk'};
  const sourceNames = {'Base':'Основная игра','Unknown':'Плагин не определён','ESL / Creation Club':'ESL / Creation Club'};
  const full = value => /^[0-9A-F]{8}$/.test(value || '');
  const fixed = value => /^00[0-9A-F]{6}$/.test(value || '');
  const normalize = value => String(value || '').toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const safeHelp = name => 'help "' + String(name).replace(/["\r\n]/g,' ') + '" 4';
  const sourceLabel = value => sourceNames[value] || value;
  let request;
  function load() {
    return request ||= window.F4_FETCH_JSON('./data/all-items.json').then(data => {
      if (!Array.isArray(data.records) || !data.sources) throw Error('Некорректный индекс предметов.');
      return data;
    }).catch(error => { request = null; throw error; });
  }
  function combine(db, guide, data) {
    const rows = [], byId = new Map(), byName = new Map();
    function add(row) {
      rows.push(row);
      if (row.code) {
        const key = row.code;
        if (!byId.has(key)) byId.set(key,[]);
        byId.get(key).push(row);
      }
      const key = normalize(row.original);
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(row);
    }
    const local = [
      ...['weapons','armor','ammo'].flatMap(section => (db[section] || []).map(item => ({section,item,link:true}))),
      ...(db.ammoExtras || []).map(item => ({section:'ammo',item,link:false})),
      ...(guide.collectibles || []).map(item => ({section:'collectibles',item,link:true}))
    ];
    for (const {section,item,link} of local) {
      const code = item.itemId?.toUpperCase() || null;
      const original = section === 'collectibles' ? item.originalName || item.name : item.name;
      const name = section === 'collectibles' ? item.name : item.nameRu || window.displayName(section,item);
      const source = item.contentType ? 'ESL / Creation Club' : item.dlcName || (fixed(code) || (!item.dlc && !/^XX|^FE/.test(code || '')) ? 'Base' : 'Unknown');
      add({category:types[section === 'collectibles' ? item.type : section] || 'miscellaneous', original,name,code,source,
        url:item.sourceUrl || item.source, description:item.description || item.bonus || item.effect || '', location:item.location || '',
        link:link ? '#' + section + '/' + encodeURIComponent(item.id) : '', item});
    }
    for (const [category,original,code,source] of data.records) {
      const exact = code && !code.startsWith('XX') ? (byId.get(code) || []).find(r => r.item && (fixed(code) || normalize(r.original) === normalize(original))) : null;
      const named = (byName.get(normalize(original)) || []).find(r => r.item && (!r.code || r.code === code || (code?.startsWith('XX') && r.code?.slice(2) === code.slice(2) && (source === 'Unknown' || r.source === source))));
      const match = exact || named;
      if (match) {
        // Keep the richer record and index the English source alias; never overwrite its ID.
        match.aliases ||= [];
        match.aliases.push(original);
        if (match.category === 'armor' && category === 'clothing') match.category = 'clothing';
        if (!match.code && code && fixed(code)) match.code = code;
        continue;
      }
      const group = {weapon:'weapons',armor:'armor',clothing:'armor',ammunition:'ammo'}[category];
      const name = names[original] || (group && window.F4_TRANSLATE_NAME(group,original)) || original;
      add({category,original,name,code,source,url:data.sources[category],description:'',link:''});
    }
    for (const row of rows) row.search = normalize([row.name,row.original,...(row.aliases || []),row.code,categories[row.category],sourceLabel(row.source)].join(' '));
    return rows.sort((a,b) => a.name.localeCompare(b.name,'ru',{numeric:true}));
  }
  function filter(rows, query, category, source, status) {
    const terms = normalize(query).split(' ').filter(Boolean);
    return rows.filter(r => (category === 'all' || r.category === category) &&
      (source === 'all' || r.source === source) &&
      (status === 'all' || (status === 'fixed' ? fixed(r.code) : status === 'detail' ? !!r.link : !fixed(r.code))) &&
      terms.every(term => r.search.includes(term)));
  }
  const esc = value => escapeHtml(value);
  function options(values, all) {
    return '<option value="all">' + esc(all) + '</option>' + values.map(([key,label]) => '<option value="' + esc(key) + '">' + esc(label) + '</option>').join('');
  }
  function rowHtml(row, qty) {
    const cmd = fixed(row.code) ? 'player.additem ' + row.code + ' ' + qty : safeHelp(row.original);
    const code = row.code ? '<code>' + esc(row.code) + '</code>' : '<span>Уточнить в игре</span>';
    return '<article class="all-item-row"><div class="all-item-name"><strong>' + esc(row.name) + '</strong>' +
      (row.name !== row.original ? '<small>' + esc(row.original) + '</small>' : '') +
      '<small>' + esc(categories[row.category]) + ' · ' + esc(sourceLabel(row.source)) + '</small>' +
      (row.description ? '<p>' + esc(row.description) + '</p>' : '') +
      (row.location ? '<small>Где найти: ' + esc(row.location) + '</small>' : '') +
      (row.link ? '<a href="' + esc(row.link) + '">Подробная карточка →</a>' : '<small>Расширенные сведения не добавлены.</small>') +
      '</div><div class="all-item-code">' + code +
      (!fixed(row.code) ? '<small>Проверь точный Form ID в игре</small>' : '<button type="button" class="copy-button" data-copy="' + esc(row.code) + '">Копировать ID</button>') +
      '</div><div class="all-item-action"><code>' + esc(cmd) + '</code><button type="button" class="button button-primary" data-copy="' + esc(cmd) + '">' +
      (fixed(row.code) ? 'Копировать команду' : 'Копировать поиск') + '</button>' +
      (row.url && /^https:\/\//.test(row.url) ? '<a href="' + esc(row.url) + '" target="_blank" rel="noopener noreferrer">Источник ↗</a>' : '') + '</div></article>';
  }
  function render(db, guide, data) {
    const rows = combine(db,guide,data);
    app.innerHTML = '<div class="page-wrap pt-page all-items-page">' +
      headerBlock('ИНВЕНТАРНЫЙ АРХИВ','Все предметы','Единый справочник Form ID: оружие, экипировка, ресурсы, расходники, квестовые и коллекционные предметы.', rows.length.toLocaleString('ru-RU') + ' ЗАПИСЕЙ') +
      '<section class="pt-panel all-item-guide"><h2>Как найти ID предмета из мода?</h2><ol><li>В PC-версии открой консоль клавишей <kbd>~</kbd> / <kbd>Ё</kbd> (зависит от раскладки). Сделай отдельное сохранение.</li><li>Введи <code>help "часть названия" 4</code>. Используй английское или локализованное название предмета. Например: <code>help "название мода" 4 WEAP</code> (WEAP — оружие, ARMO — броня, AMMO — боеприпасы, ALCH — расходники). Если ничего не найдено, убери фильтр типа и сократи запрос.</li><li>Найди нужную запись и скопируй её полный восьмизначный Form ID. Не используй ID NPC или ссылки REFR. Если код начинается на XX или FE, индекс зависит от загруженных плагинов; используй фактический код из своей игры.</li><li>Введи <code>player.additem &lt;FormID&gt; 1</code>, заменив &lt;FormID&gt; на найденный код, а 1 — на количество. Если предмет уже в инвентаре, можно проверить его через <code>player.showinventory</code>.</li></ol><p><a href="https://falloutcheats.com/command/help" target="_blank" rel="noopener noreferrer">Справка по help ↗</a></p></section>' +
      '<p class="pt-note">Каталог объединяет текущие карточки и публичный индекс Fallout Cheats. Не все записи имеют проверенные характеристики, перевод, изображение или ID; состав конкретной установки с модами и Creations может отличаться. Квестовые предметы добавляй только после сохранения.</p>' +
      '<div class="pt-toolbar all-item-toolbar"><label>Название или ID<input id="all-search" type="search" placeholder="Например: стимулятор, Stimpak, 00023736" autocomplete="off"></label>' +
      '<label>Категория<select id="all-category">' + options(Object.entries(categories),'Все категории') + '</select></label>' +
      '<label>Источник<select id="all-source">' + options([...new Set(rows.map(r=>r.source))].sort().map(key=>[key,sourceLabel(key)]),'Все источники') + '</select></label>' +
      '<label>Данные<select id="all-status">' + options([['fixed','Базовый Form ID'],['check','Требует проверки ID'],['detail','Есть подробная карточка']],'Все записи') + '</select></label>' +
      '<label>Количество<input id="all-qty" type="number" min="1" max="99999" value="1"></label></div>' +
      '<div class="all-item-summary"><span id="all-count" role="status" aria-live="polite"></span><button class="button" id="all-reset" type="button">Сбросить фильтры</button></div>' +
      '<div id="all-results" class="all-item-results"></div><button type="button" class="button all-item-more" id="all-more">Показать ещё 48</button>' +
      '<p class="pt-sources">Источники ID: <a href="https://falloutcheats.com/items" target="_blank" rel="noopener noreferrer">Fallout Cheats — база предметов</a> и существующие карточки проекта.</p></div>';
    const get = id=>document.getElementById('all-'+id);
    const search=get('search'), category=get('category'), source=get('source'), status=get('status'), qty=get('qty'), list=get('results'), more=get('more'), count=get('count');
    let filtered=[], shown=0, timer;
    function amount() {return Math.min(99999,Math.max(1,Math.trunc(Number(qty.value)||1)));}
    function append() {
      const end=Math.min(shown+48,filtered.length);
      list.insertAdjacentHTML('beforeend',filtered.slice(shown,end).map(r=>rowHtml(r,amount())).join(''));
      shown=end; count.textContent='Показано '+shown+' из '+filtered.length+' · всего '+rows.length;
      more.hidden=shown>=filtered.length;
    }
    function refresh() {
      if (!list.isConnected) return;
      filtered=filter(rows,search.value,category.value,source.value,status.value);
      shown=0; list.innerHTML=filtered.length?'':'<p class="pt-panel">Ничего не найдено. Попробуй другое название или сбрось фильтры.</p>'; append();
    }
    search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(refresh,100);});
    [category,source,status].forEach(el=>el.addEventListener('change',refresh));
    qty.addEventListener('change',()=>{qty.value=amount();refresh();});
    more.addEventListener('click',append);
    get('reset').addEventListener('click',()=>{search.value='';category.value=source.value=status.value='all';qty.value=1;refresh();});
    refresh();
  }
  window.F4_ALL_ITEMS = {load,render,combine,filter,rowHtml,fixed};
})();
