const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const db = JSON.parse(fs.readFileSync('data/db.json'));
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const name of ['ru-names','catalog-localization']) vm.runInContext(fs.readFileSync('assets/js/'+name+'.js','utf8'), sandbox);
let count = 0;
for (const type of ['weapons','armor','ammo']) for (const item of db[type]) {
  const translated = sandbox.window.F4_TRANSLATE_NAME(type,item);
  assert.ok(translated && /[А-Яа-яЁё]/.test(translated), type+': '+item.name);
  count++;
}
console.log('Localization verified for '+count+' records.');
