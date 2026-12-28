/* Behavioral checks for actual browser script loaders, without network or browser dependencies. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const calls = [];
const overrides = new Map(JSON.parse(fs.readFileSync('data/art-overrides.json')).assets.map(x=>[x.type+':'+x.name,x]));
const withArtwork = data => ({...data, assets:data.assets.map(x=>({...x,...overrides.get(x.type+':'+x.name)}))});
const nodes = new Map();
const eventListeners = new Map();
const createNode = () => ({innerHTML:'',textContent:'',classList:{remove(){},toggle(){}},setAttribute(){},addEventListener(){},querySelectorAll(){return []}});
const ctx = { console, AbortController, setTimeout, clearTimeout, location:{hash:'#home'}, scrollTo(){}, addEventListener(){}, document:{readyState:'loading',body:{attributes:{},setAttribute(name,value){this.attributes[name]=value;}},querySelector(){return {content:'test-version'}},querySelectorAll(){return []},getElementById(id){if(!nodes.has(id))nodes.set(id,createNode()); return nodes.get(id);},addEventListener(name,cb){eventListeners.set(name,cb);}}, fetch: async url => { calls.push(url); const path=url.split('?')[0]; const data=path.includes('art-')?{assets:withArtwork(JSON.parse(fs.readFileSync('data/image-sources.json'))).assets.filter(x=>path.includes(x.type))}:path.includes('image-sources.json')?withArtwork(JSON.parse(fs.readFileSync(path))):JSON.parse(fs.readFileSync(path));return {ok:true,json:async()=>data}; } };
ctx.window=ctx;
vm.createContext(ctx);
for(const path of ['data/site-meta.js','assets/js/ru-names.js','assets/js/catalog-localization.js','assets/js/app.js','assets/js/quality-fixes.js']) vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});
(async()=>{
  await eventListeners.get('DOMContentLoaded')();
  assert.match(nodes.get('app').innerHTML,/Добро пожаловать/);
  assert.equal(ctx.document.body.attributes['data-background'],'home');
  for(const page of ['home','cheats','map','weapons','armor','ammo','collectibles','companions','bats','builds','settlements','factions']) {
    ctx.location.hash='#'+page+'/some-item';
    assert.equal(vm.runInContext('getRoute().page',ctx),page);
  }
  ctx.location.hash='#unknown';
  assert.equal(vm.runInContext('getRoute().page',ctx),'home');
  ctx.location.hash='#home';
  assert.match(nodes.get('app').innerHTML,/#map/);
  assert.equal(calls.length,0,'home must not fetch any data');
  assert.equal(ctx.F4_LOAD_DB(),ctx.F4_LOAD_DB(),'shared database request');
  await ctx.F4_LOAD_DB();
  assert.equal(calls.length,1);
  assert.ok(calls[0].includes('db.json?v=test-version'));
  assert.equal(vm.runInContext("state.search='10-мм'; filteredItems('weapons').some(x=>x.id==='10mm-pistol')",ctx),true);
  assert.equal(vm.runInContext("state.search='10mm'; filteredItems('weapons').some(x=>x.id==='10mm-pistol')",ctx),true);
  assert.equal(ctx.F4_LOAD_GUIDE(),ctx.F4_LOAD_GUIDE()); await ctx.F4_LOAD_GUIDE();
  assert.equal(calls.length,2);
  const p=ctx.F4_LOAD_IMAGE_MANIFEST('weapons'); assert.equal(p,ctx.F4_LOAD_IMAGE_MANIFEST('weapons'));await p;
  assert.ok(calls[2].includes('art-weapons.json'));
  assert.match(ctx.F4_GET_STATIC_IMAGE('weapons','10mm Pistol').url,/\.webp$/);
  const rifle = ctx.F4_GET_STATIC_IMAGE('weapons','Hunting Rifle');
  assert.match(rifle.url,/^https:\/\//); assert.match(rifle.candidates.at(-1),/\.svg$/);
  assert.equal(rifle.displayKind,'exact');
  assert.equal(rifle.detailCandidates.at(-1),rifle.localUrl);
  assert.ok(rifle.pageUrl.startsWith('https://'));
  assert.equal(ctx.F4_GET_STATIC_IMAGE('armor','Combat Armor Chest Piece'),null);
  await ctx.F4_LOAD_IMAGE_MANIFEST();
  assert.equal(calls.length,4); assert.ok(calls[3].includes('image-sources.json'));
  const power = ctx.F4_GET_STATIC_IMAGE('armor','T-51 Helm');
  assert.equal(power.displayKind,'set'); assert.match(power.candidates.at(-1),/\.svg$/);
  const cap = ctx.F4_GET_STATIC_IMAGE('armor',"Kid's Baseball Cap");
  assert.equal(cap.displayKind,'analogue');
  assert.equal(ctx.F4_GET_STATIC_IMAGE('armor',"Acadia's Shield").displayKind,'exact');
  assert.equal(ctx.F4_GET_STATIC_IMAGE('armor','Combat Armor Chest Piece').localKind,'set');
  assert.equal(ctx.F4_GET_STATIC_IMAGE('armor','Raider Power Helm').displayKind,'set');
  assert.equal(ctx.F4_GET_STATIC_IMAGE('armor','Raider Power Helm').candidates.length,1,'never show ordinary Raider armor for power armor');
  assert.match(ctx.F4_GET_STATIC_IMAGE('weapons','Lucky Eddy').url,/Lucky_Eddy/);
  assert.equal(ctx.F4_GET_STATIC_IMAGE('weapons','Lucky Eddy').candidates.length,1,'do not fall back to a revolver');
  // Exercise the actual image loader with a successful source and a broken CDN.
  const loadedPaths = [];
  let breakRemote = false;
  ctx.document.createElement = tag => {
    if(tag !== 'img') return {tag,children:[],appendChild(el){this.children.push(el);}};
    const image = {tag,naturalWidth:0,naturalHeight:0,complete:false,remove(){},removeAttribute(){}};
    Object.defineProperty(image,'src',{set(src){
      loadedPaths.push(src);
      queueMicrotask(()=>{
        if(breakRemote && src.startsWith('https://')) image.onerror();
        else { image.naturalWidth=512;image.naturalHeight=320;image.complete=true;image.onload(); }
      });
    }});
    image.decode = async()=>{};
    return image;
  };
  const makeCard = (name,type) => ({dataset:{localImageName:name,localImageType:type},isConnected:true,children:[],classList:{contains:()=>false,add(){}},appendChild(el){this.children.push(el);}});
  const good = makeCard('T-51 Helm','armor'); await ctx.loadImageInto(good);
  assert.equal(good.children[1].textContent,'КОМПЛЕКТ');
  assert.ok(loadedPaths[0].startsWith('https://'));
  assert.equal(good.children[0].children[0].tag,'img');
  assert.ok(!loadedPaths[0].includes('v=test-version'),'no cache busting of external URLs');
  breakRemote = true;
  const failed = makeCard('Hunting Rifle','weapons'); await ctx.loadImageInto(failed);
  assert.equal(failed.children[1].textContent,'СХЕМА');
  assert.match(loadedPaths.at(-1),/\.svg\?v=test-version$/);
  assert.doesNotThrow(()=>vm.runInContext("decodeId('%broken')", ctx));
  console.log('RUNTIME_OK: zero eager data requests, shared lazy loading, bilingual search, credited artwork with local fallback, malformed hash safety');
})().catch(e=>{console.error(e);process.exitCode=1});
