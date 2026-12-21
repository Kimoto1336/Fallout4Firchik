/* Verify every weapon's compatibility record, edge cases and actual command UI. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const db=JSON.parse(fs.readFileSync('data/db.json','utf8')),ctx={console,document:{querySelector(){return {content:'test'}},getElementById(){return {innerHTML:'',addEventListener(){},querySelectorAll(){return []}}},querySelectorAll(){return []},addEventListener(){},readyState:'loading'},addEventListener(){},setTimeout,clearTimeout,location:{hash:'#home'}};
ctx.window=ctx;vm.createContext(ctx);
for(const file of ['data/site-meta.js','assets/js/ru-names.js','assets/js/catalog-localization.js','assets/js/app.js','assets/js/quality-fixes.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
ctx.db=db;vm.runInContext('state.db=db',ctx);
const api=ctx.F4_WEAPON_AMMO, byId=new Map(db.weapons.map(x=>[x.id,x]));
const expected=Object.fromEntries(Object.entries({
 '44-round':'44-pistol eddie-s-peace kellogg-s-pistol the-gainer western-revolver',
 '10mm':'10mm-pistol wastelander-s-friend deliverer classic-10mm-pistol',
 '5-56mm':'assault-rifle december-s-child', '45-round':'combat-rifle overseer-s-guardian silver-submachine-gun spray-n-pray radium-rifle kiloton-radium-rifle radical-conversion pipe-revolver',
 'fusion-cell':'laser-musket laser-gun righteous-authority old-faithful tesla-rifle salvaged-assaultron-head',
 'fusion-core':'gatling-laser final-judgment aeternus', 'plasma-cartridge':'plasma-gun experiment-18-a sentinel-s-plasmacaster',
 '7-62mm':'handmade-rifle the-problem-solver','45-70':'lever-action-rifle lucky-eddy old-reliable','2mm-ec':'gauss-rifle the-last-minute','modified-bowling-ball':'the-striker','nuka-nuke':'nuka-nuke-launcher',
 'acid-concentrate':'acid-soaker','squirt-of-water':'thirst-zapper','pre-war-money':'junk-jet','alien-blaster-round':'alien-blaster-pistol hub-s-alien-blaster'
}).flatMap(([ammo,ids])=>ids.split(' ').map(id=>[id,ammo])));
const counts={ammo:0,none:0,self:0};
for(const weapon of db.weapons){
 const p=weapon.ammoProfile;assert.ok(p,weapon.id);counts[p.mode]++;
 const rows=api.ammoOptions(weapon,db);
 const card=ctx.cardTemplate('weapons',weapon);
 assert.ok(card.includes('Боеприпасы:'),weapon.id);
 const detail=api.renderWeaponAmmo(weapon);assert.ok(detail.includes('БОЕПРИПАСЫ / КОДЫ ВЫДАЧИ'),weapon.id);
 if(p.mode==='ammo'){
  assert.equal(rows.primary.length,p.primary.length,weapon.id);assert.ok(rows.primary.length>0,weapon.id);
  if(expected[weapon.id])assert.equal(rows.primary[0].item.id,expected[weapon.id],weapon.id);
  for(const {item} of [...rows.primary,...rows.alternatives]){
   assert.ok(api.ammoCommand(item.itemId,100),weapon.id+' '+item.id);
   assert.ok(detail.includes('player.additem '+item.itemId+' 100'),weapon.id+' '+item.id);
  }
  assert.ok(detail.includes('data-ammo-quantity'),weapon.id);
  assert.ok(api.ammoSearch(weapon,db).includes(rows.primary[0].item.itemId));
 } else {
  assert.equal(rows.primary.length,0);assert.ok(!detail.includes('data-ammo-copy'));
  assert.ok(p.note);
 }
}
assert.deepEqual(counts,{ammo:83,none:45,self:31});
assert.equal(api.ammoOptions(byId.get('syringer'),db).primary.length,9);
assert.equal(api.ammoOptions(byId.get('thirst-zapper'),db).alternatives.length,3);
assert.equal(api.ammoOptions(byId.get('hunting-rifle'),db).alternatives.map(x=>x.item.id).join(','),'38-round,50-caliber');
assert.equal(api.ammoOptions(byId.get('alien-blaster-pistol'),db).alternatives[0].item.id,'fusion-cell');
assert.equal(db.ammo.find(x=>x.id==='junk').itemId,null);
assert.equal(api.ammoCommand('0001F276','12'),'player.additem 0001F276 12');
for(const invalid of ['0','-1','1.5','1e3','100000','1; tgm',''])assert.equal(api.ammoCommand('0001F276',invalid),null);
for(const invalid of ['XX000001','00000000','FF000001','0001F276; tgm'])assert.equal(api.ammoCommand(invalid,1),null);
let handler,command={textContent:''},button={dataset:{},disabled:false},status={textContent:''};
const input={value:'50',addEventListener(e,fn){handler=fn;},setAttribute(){}};
const row={dataset:{ammoId:'0001F276'},querySelector(sel){return sel==='[data-ammo-command]'?command:button;}};
api.bindAmmoQuantity({querySelectorAll(){return [{querySelector(sel){return sel==='[data-ammo-quantity]'?input:status;},querySelectorAll(){return [row];}}]}});
handler();assert.equal(button.dataset.copy,'player.additem 0001F276 50');assert.equal(command.textContent,'player.additem 0001F276 50');
input.value='0';handler();assert.equal(button.disabled,true);assert.equal(button.dataset.copy,'');
input.value='4';handler();assert.equal(button.disabled,false);assert.equal(button.dataset.copy,'player.additem 0001F276 4');
assert.ok(db.ammoExtras.length===16);assert.ok(api.renderExtraAmmo().includes('06030076'));
console.log('WEAPON_AMMO_UI_OK:',db.weapons.length,'weapons;',JSON.stringify(counts),';',db.ammoExtras.length,'special IDs; valid commands, quantity changes and search');
