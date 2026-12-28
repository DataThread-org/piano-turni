// La guida esiste, è raggiungibile dall'app, ha tutte le immagini, i link interni giusti ed è disponibile senza rete.
import fs from 'node:fs'
const rd=f=>fs.readFileSync(new URL('../app/'+f,import.meta.url),'utf8'),g=rd('guida.html'),sw=rd('sw.js'),app=rd('index.html')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)}
const img=[...g.matchAll(/<img src="([^"]+)"[^>]*alt="([^"]+)"/g)]
t(img.length>=13&&img.every(m=>fs.existsSync(new URL('../app/'+m[1],import.meta.url))),'immagini presenti e con descrizione')
t(img.every(m=>sw.includes(`'./${m[1]}'`))&&sw.includes("'./guida.html'"),'guida e immagini nella copia per l\'uso senza rete')
t([...sw.matchAll(/'\.\/([^']+)'/g)].every(m=>fs.existsSync(new URL('../app/'+m[1],import.meta.url))),'tutti i file della copia esistono')
t([...g.matchAll(/href="#([^"]+)"/g)].every(m=>g.includes(`id="${m[1]}"`)),'indice corretto')
t(app.includes('href="guida.html"'),'pulsante Guida nell\'app')
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
