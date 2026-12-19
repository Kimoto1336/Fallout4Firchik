'use strict';
const fs = require('node:fs');
const vm = require('node:vm');

const sandbox = { window: { F4_LOCALIZATION: {} } };
vm.runInNewContext(fs.readFileSync('assets/js/catalog-localization.js', 'utf8'), sandbox, {
  filename: 'assets/js/catalog-localization.js'
});

const db = JSON.parse(fs.readFileSync('data/db.json', 'utf8'));
const problems = [];
let total = 0;
const imageCounts = { weapons: 0, armor: 0, ammo: 0 };
for (const type of ['weapons', 'armor', 'ammo']) {
  for (const item of db[type]) {
    total += 1;
    const translated = sandbox.window.F4_TRANSLATE_NAME(type, item);
    if (typeof translated !== 'string' || !translated.trim() || translated === item.name) {
      problems.push(type + ': ' + item.name);
    }
    const image = sandbox.window.F4_GET_STATIC_IMAGE(type, item.name);
    if (image) imageCounts[type] += 1;
    if (image && (!image.url.startsWith('https://') || !image.pageUrl.startsWith('https://'))) {
      problems.push('Invalid image mapping: ' + item.name);
    }
  }
}
if (problems.length) {
  console.error('Localization validation failed:', problems.slice(0, 30).join('\n'));
  process.exit(1);
}
console.log('Localization verified for ' + total + ' weapons, armor and ammo records.');
console.log('Static image assignments: weapons=' + imageCounts.weapons + ', armor=' + imageCounts.armor + ', ammo=' + imageCounts.ammo + ' (total=' + Object.values(imageCounts).reduce((a,b) => a + b, 0) + ').');
