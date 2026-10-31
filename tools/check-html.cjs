const fs=require('fs');const vm=require('vm');const path=require('path');
const ctx={document:{},localStorage:{getItem:()=>null,setItem:()=>{}},matchMedia:()=>({matches:false,addEventListener(){}})};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/i18n.js','utf8'),ctx);
const I=ctx.I18n;
const files=fs.readdirSync('.').filter(f=>f.endsWith('.html'));
let missing=[];let dupes=[];let imgMissing=[];
for(const f of files){
  const html=fs.readFileSync(f,'utf8');
  const keys=new Set();
  for(const m of html.matchAll(/data-i18n="([^"]+)"/g)) keys.add(m[1]);
  for(const m of html.matchAll(/data-i18n-placeholder="([^"]+)"/g)) keys.add(m[1]);
  for(const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(',').forEach(p=>{const parts=p.split(':');if(parts[1])keys.add(parts[1].trim());});
  for(const k of keys){ if(!I.has('en',k)) missing.push(f+' EN '+k); if(!I.has('sw',k)) missing.push(f+' SW '+k); }
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const seen=new Set();ids.forEach(id=>{if(seen.has(id))dupes.push(f+' #'+id);seen.add(id);});
  for(const m of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)){if(!fs.existsSync(decodeURIComponent(m[1])))imgMissing.push(f+' '+m[1]);}
}
console.log('FILES',files.join(', '));
console.log('MISSING KEYS',missing.length);missing.slice(0,50).forEach(x=>console.log(' -',x));
console.log('DUPLICATE IDS',dupes.length);dupes.forEach(x=>console.log(' -',x));
console.log('MISSING ASSETS',imgMissing.length);imgMissing.forEach(x=>console.log(' -',x));
