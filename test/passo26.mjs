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
q('#bFeed').click();t(!!q('#fbForm')&&/Non scrivere nomi/.test(q('#modalBox').textContent),'finestra Feedback con avviso sui dati personali')
const u=new URL(run('feedForm()')),info=u.searchParams.get('entry.1520289317')
t(u.origin==='https://docs.google.com'&&info.includes(run('APP_VERSION')),'modulo con le informazioni tecniche già compilate')
t([...u.searchParams.keys()].join()==='usp,entry.1520289317','nell\'indirizzo non passa altro')
const tutto=decodeURIComponent(run('feedForm()+feedMail()')),staff=JSON.parse(J).dati.staff
t(!staff.some(p=>tutto.includes(p.cognome))&&!tutto.includes(run('S.cfg.struttura')),'nessun nome né reparto nel modulo o nell\'email')
t(q('#fbMail').href.startsWith('mailto:info@datathread.org?'),'email come riserva')
t(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(html),'l\'app non contiene chiamate di rete')
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
