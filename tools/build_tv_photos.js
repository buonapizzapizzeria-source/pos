// Foto grandi per la TV della sala: node tools/build_tv_photos.js (dalla radice del progetto) -> config/brand/foto-tv.json
// Prende da images.js le stesse foto della cassa, per i prodotti elencati in config/brand/voice/menu.json.
const fs=require('fs'); global.window={};
eval(fs.readFileSync('images.js','utf8')); global.__BPI=window.__BPI;
const s=fs.readFileSync("src/js/131-bptileart.02-window-bpartkind-kindof.js",'utf8');
const a=s.indexOf('window.BP_EMB='); 
// solo le istruzioni che riempiono BP_EMB
for(const line of s.slice(a).split('\n')){ if(/BP_EMB/.test(line)&&/__BPI\[/.test(line)){ try{eval(line)}catch(e){console.log('ERR',e.message,line.slice(0,80))} } }
const E=window.BP_EMB; console.log('keys',Object.keys(E).length, Object.values(E).filter(v=>!/^img\//.test(v)).length,'non-file');
const names=JSON.parse(fs.readFileSync('config/brand/voice/menu.json')).items.map(i=>i.name).filter(n=>!['Acqua Naturale','KETCHUP','MAIONESE'].includes(n));
const k=n=>n.toLowerCase().replace(/\s+/g,' ').trim(), k2=n=>k(n.replace(/\s*\(.*$/,''));
const out={},miss=[];
for(const n of names){ const v=E[k(n)]||E[k2(n)]||E[Object.keys(E).find(x=>x.startsWith(k(n)+' ('))]; if(v&&/^img\//.test(v)) out[k(n)]=v; else miss.push(n); }
console.log('trovate',Object.keys(out).length,'SENZA',JSON.stringify(miss));
fs.writeFileSync('config/brand/foto-tv.json',JSON.stringify(out,null,0));
