// Nome del file aperto nell'intestazione e finestra Feedback (nessun invio, nessun dato del reparto).
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),html=rd('../app/index.html'),J=rd('./demo.json')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)}
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true;w.localStorage.setItem('turniDesktop1',J)}}).window
await new Promise(r=>setTimeout(r,300));const q=s=>w.document.querySelector(s),run=c=>w.eval(c)
t(/nessun file/.test(q('#fileName').textContent),'senza file: "nessun file"')
run("FS.file={name:'Turni <Reparto>.json'};saveBadge()")
t(q('#fileName').textContent.includes('Turni <Reparto>.json'),'nome del file aperto in alto');run('FS.file=null;saveBadge()')
t(/nessun file/.test(q('#fileName').textContent),'tolto il file, il nome sparisce')
q('#bFeed').click();t(!!q('#fbTesto')&&/Non scrivere nomi/.test(q('#modalBox').textContent),'finestra Feedback con avviso sui dati personali')
let copiato='';Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async x=>{copiato=x}},configurable:true})
q('#fbCopia').click();await 0;t(copiato==='','messaggio vuoto: non si copia niente')
q('#fbTesto').value='Il pulsante & non va';q('#fbTipo').value='problema';q('#fbCopia').click();await 0
t(/Il pulsante & non va/.test(copiato)&&copiato.includes(run('APP_VERSION')),'testo con versione dell\'app')
const staff=JSON.parse(J).dati.staff;t(!staff.some(p=>copiato.includes(p.cognome))&&!copiato.includes(run('S.cfg.struttura')),'nessun nome né reparto nel testo')
const u=new URL(run("feedUrl('problema',feedTesto('problema','a & b\\nc'))"));t(u.protocol==='mailto:'&&u.pathname==='info@datathread.org'&&/a & b\r\nc/.test(u.searchParams.get('body')),'email preparata correttamente')
t(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(html),'l\'app non contiene chiamate di rete')
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
