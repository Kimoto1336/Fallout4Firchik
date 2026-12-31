/* Validate the source data, settlement arithmetic, spoiler rendering and the actual TXT serializer. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>JSON.parse(fs.readFileSync('data/'+name+'.json','utf8'));
const db=read('db'), builds=read('builds'), settlements=read('settlements'), factions=read('factions');
const nodes=new Map();
const node=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:id.endsWith('filter')?'all':'',checked:false,open:false,focus(){},showModal(){this.open=true;},close(){this.open=false;},events:{},addEventListener(e,fn){this.events[e]=fn;}});return nodes.get(id)};
const saved=new Map();
const ctx={window:{},document:{getElementById:node},localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},console};
vm.runInNewContext(fs.readFileSync('assets/js/player-tools.js','utf8'),ctx);
const tools=ctx.window.F4_PLAYER_TOOLS;
const plain=x=>JSON.parse(JSON.stringify(x));
function sources(data) {for(const [id,s] of Object.entries(data.sources)){assert.ok(s.name,id); assert.equal(new URL(s.url).protocol,'https:');}}
[builds,settlements,factions].forEach(sources);
assert.equal(new Set(builds.builds.map(b=>b.id)).size,builds.builds.length);
for(const b of builds.builds) {
  assert.equal(b.special.length,7);assert.equal(b.special.reduce((s,n)=>s+n,0),28,b.id);
  assert.ok(b.special.every(n=>Number.isInteger(n)&&n>=1&&n<=10));
  assert.ok(['beginner','advanced','challenge'].includes(b.difficulty));
  for(const [name,stat,req] of b.perks) {assert.ok(name);assert.ok(b.special['SPECIAL'.indexOf(stat)]>=req,b.id+' '+name);}
  for(const [type,id] of b.gear)assert.ok(db[type].some(i=>i.id===id),id);
  for(const id of b.sources)assert.ok(builds.sources[id]);
}
tools.renderBuilds(builds);
assert.match(node('pt-builds').innerHTML,/Стрелок Содружества/);
node('pt-build-filter').value='challenge';node('pt-build-filter').events.change();
assert.doesNotMatch(node('pt-builds').innerHTML,/Стрелок Содружества/);assert.match(node('pt-builds').innerHTML,/Одиночка в Survival/);
const recipes=settlements.recipes;
for(const group of Object.values(recipes))for(const r of Object.values(group)){assert.ok(r.output>0&&r.power>=0&&r.note);assert.ok(Object.values(r.cost).every(n=>Number.isInteger(n)&&n>0));}
const calc=x=>plain(tools.calculateSettlement(x,recipes));
let r=calc({population:10});assert.deepEqual(r.final,{food:10,water:12,beds:10,defense:25,power:0});assert.equal(r.farmers,2);assert.equal(r.materials['Сталь'],96);
r=calc({population:20,crop:'corn',waterType:'industrial',generator:'medium',turret:'laser',usedPower:2,extraPower:3,wires:3});
assert.equal(r.plan[0][1],40);assert.equal(r.plan[1][1],1);assert.equal(r.targets.defense,60);assert.equal(r.plan[3][1],8);assert.equal(r.targets.power,26);assert.equal(r.plan[4][1],6);assert.equal(r.final.power,30);assert.equal(r.materials['Медь'],25);
r=calc({population:0});assert.deepEqual(r.materials,{});
r=calc({population:10,food:10,water:12,beds:10,defense:25,power:5,usedPower:5});assert.deepEqual(r.materials,{});
r=calc({population:5,food:4.5,crop:'corn'});assert.equal(r.plan[0][1],1);
r=calc({population:-10,food:'invalid',extraPower:-9});assert.deepEqual(r.materials,{});
assert.equal(factions.factions.length,4);let questCount=0;
for(const f of factions.factions){assert.ok(f.join&&f.rewards&&f.ending);assert.ok(f.sources.every(id=>factions.sources[id]));for(const q of f.quests){questCount++;assert.ok(q.name&&q.english&&q.start&&q.goal&&q.reward&&q.effect);if(q.lock)assert.ok(q.spoiler);}}
tools.renderFactions(factions);
assert.doesNotMatch(node('pt-faction-list').innerHTML,/Mass Fusion|Точка невозврата|Концовка:/);
assert.match(node('pt-faction-list').innerHTML,/Tradecraft/);
const spoilers=node('pt-spoilers'),dialog=node('pt-spoiler-dialog'), key='f4-spoiler-preference-v1';
spoilers.checked=true;spoilers.events.change();
assert.equal(dialog.open,true);assert.equal(spoilers.checked,false);
assert.doesNotMatch(node('pt-faction-list').innerHTML,/Mass Fusion|Концовка:/);
node('pt-spoiler-no').events.click();
assert.equal(saved.get(key),'no');assert.equal(spoilers.disabled,true);assert.equal(dialog.open,false);
tools.renderFactions(factions);
assert.equal(spoilers.disabled,true);assert.equal(node('pt-spoiler-preference').hidden,false);
node('pt-spoiler-change').events.click();assert.equal(dialog.open,true);
node('pt-spoiler-yes').events.click();assert.equal(saved.get(key),'yes');assert.equal(spoilers.checked,true);
assert.match(node('pt-faction-list').innerHTML,/Mass Fusion/);assert.match(node('pt-faction-list').innerHTML,/Концовка:/);
spoilers.checked=false;spoilers.events.change();assert.doesNotMatch(node('pt-faction-list').innerHTML,/Mass Fusion|Концовка:/);
tools.renderFactions(factions);
spoilers.checked=true;spoilers.events.change();assert.equal(dialog.open,false);
assert.match(node('pt-faction-list').innerHTML,/Mass Fusion/);
const catalog=tools.batchCatalog(db);
assert.equal(catalog.length,db.weapons.length+db.armor.length+db.ammo.length);
const pistol=catalog.find(i=>i.key==='weapons:10mm-pistol');assert.ok(pistol&&!pistol.needsCheck);
const dlc=catalog.find(i=>i.needsCheck&&i.id);assert.ok(dlc);
const unknown=catalog.find(i=>!i.id);assert.ok(unknown.needsCheck);
assert.equal(tools.batchText([{...pistol,qty:3},{...pistol,qty:2}]).text,'player.additem '+pistol.id+' 5\r\n');
assert.ok(tools.batchText([{...dlc,qty:1,confirmed:false}]).error);
assert.ok(tools.batchText([{...unknown,qty:1,confirmed:true}]).error);
assert.ok(tools.batchText([{...dlc,qty:1,confirmed:true}]).text);
for(const qty of [0,-1,1.5,100000,'1; tgm','1e3',''])assert.ok(tools.batchText([{...pistol,qty}]).error);
for(const id of ['XX000001','00000000','FF000001','12; tgm','000000000'])assert.ok(tools.batchText([{...pistol,id,qty:1}]).error);
assert.ok(tools.batchText([{...pistol,qty:99999},{...pistol,qty:1}]).error);
assert.equal(tools.cleanFilename('../my items.txt'),'my_items');
console.log('PLAYER_TOOLS_OK:',builds.builds.length,'builds;',questCount,'quests;',catalog.length,'catalog entries; settlement arithmetic, spoilers and TXT serialization validated.');
