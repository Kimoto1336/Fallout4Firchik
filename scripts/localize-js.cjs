'use strict';
// Use Node's bundled Acorn tokenizer to distinguish JS string/template text
// from executable code, comments and regex literals.
const fs=require('node:fs');
const path=require('node:path');
const acorn=require('internal/deps/acorn/acorn/dist/acorn');
const dir=process.argv[3] || 'dist';
const mode=process.argv[2];
const dictionary=mode==='render'?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):{};
const tasks=new Set();
const russian=/[А-Яа-яЁё]/;
const split=/([<>"'`{}\\\r\n]+)/;
function translate(text) {
  return text.split(split).map(part=>{
    const matched=part.match(/^(\s*)(.*?)(\s*)$/s);
    if(!matched)return part;
    const [,left,key,right]=matched;
    if(!russian.test(key)||key==='ё'||key==='е')return part;
    if(mode==='extract'){tasks.add(key);return part;}
    if(!Object.hasOwn(dictionary,key))throw Error('Missing translation: '+key);
    return left+dictionary[key]+right;
  }).join('');
}
function transform(source){
  const tokens=acorn.tokenizer(source,{ecmaVersion:'latest',allowHashBang:true});
  const changes=[];
  for(const token of tokens){
    if(token.type.label==='eof')break;
    if(!['string','template'].includes(token.type.label)||typeof token.value!=='string'||!russian.test(token.value))continue;
    const value=translate(token.value);
    if(mode==='render'&&value!==token.value){
      const literal=token.type.label==='string'?JSON.stringify(value):value.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${');
      changes.push([token.start,token.end,literal]);
    }
  }
  for(const [start,end,replacement] of changes.reverse())source=source.slice(0,start)+replacement+source.slice(end);
  return source;
}
const names=fs.readdirSync(path.join(dir,'assets/js')).filter(f=>f.endsWith('.js')&&f!=='ui-language.js');
if(mode==='render')fs.mkdirSync(path.join(dir,'assets/js/en'),{recursive:true});
for(const name of names){
  let source=fs.readFileSync(path.join(dir,'assets/js',name),'utf8');
  if(name==='ru-names.js'){
    if(mode==='render'){
      const names=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
      for(const type of Object.keys(names))for(const key of Object.keys(names[type])){
        names[type][key]=type==='dlc'?(key==='BASE GAME'||key==='Base Game'?'Base game':key==='DLC'?'Add-on':key):russian.test(key)?translate(names[type][key]):key;
      }
      source='window.F4_LOCALIZATION = '+JSON.stringify(names,null,2)+';\n';
    }else{
      const names=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
      for(const type of Object.keys(names))for(const key of Object.keys(names[type]))if(russian.test(key))translate(names[type][key]);
    }
  }else if(name==='all-items.js'){
    // Extra item names use the official English index, not a back-translation.
    source=source.replace('names[original] || (group && window.F4_TRANSLATE_NAME(group,original)) || original','original');
    source=transform(source);
  }else source=transform(source);
  if(mode==='render'){
    // Select correct collation without changing identifiers or game commands.
    source=source.replace(/(localeCompare\([^\n]*?,\s*|toLocale(?:LowerCase|UpperCase|String)\()(['"])ru(?:-RU)?\2/g,'$1$2en$2');
    fs.writeFileSync(path.join(dir,'assets/js/en',name),source);
  }
}
if(mode==='extract')process.stdout.write(JSON.stringify([...tasks]));
