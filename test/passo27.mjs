// Schema giornaliero delle postazioni: righe con i cambi, nomi, lavori assegnati, stampa.
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),html=rd('../app/index.html'),J=rd('./demo.json')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)},errs=[]
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true;w.print=()=>{};w.localStorage.setItem('turniDesktop1',J)}}).window
w.addEventListener('error',e=>errs.push(e.message));await new Promise(r=>setTimeout(r,300))
const q=s=>w.document.querySelector(s),qa=s=>[...w.document.querySelectorAll(s)],run=c=>w.eval(c),d='2026-12-21'
run(`S.cfg.cambioOra='14:00';S.tab='sale';S.saleDay='${d}';autoSale('${d}');render()`)
t(qa('.gb').length===run(`S.staff.filter(p=>turnoOf(getC(p.id,'${d}'))).length`),'una barra per ogni persona in turno, una volta sola')
t(run(`daysOf(S.month).every(d=>schemaRighe(d).righe.every(r=>r.every((b,i)=>!i||b.da===r[i-1].a&&b.t.amb===r[i-1].t.amb)))`),'sulla stessa riga solo chi si dà il cambio, senza sovrapposizioni')
t(run(`schemaRighe('${d}').righe.some(r=>r.map(b=>b.c.c)[0]==='M'&&r[1]?.c.c==='P')`),'mattino e pomeriggio sulla stessa riga')
t(run(`halvesOf(T['PS|M2']||S.cfg.ambienti[0].turni.find(t=>t.cod==='M2')).join()`)==='h1','M2 tiene la stessa postazione')
run("(()=>{const [a,b,c]=S.staff;window.__o=[a.cognome,b.cognome,a.nome,b.nome];a.cognome=b.cognome='Verdi';a.nome='Lucia';b.nome='Elena'})()")
t(run('nomeSchema(S.staff[0])')==='VERDI L'&&run('nomeSchema(S.staff[1])')==='VERDI E'&&!/ \w$/.test(run('nomeSchema(S.staff[5])')),'iniziale del nome solo con cognomi uguali')
const bar=q('.gb'),pid=bar.dataset.gb;bar.click();q('#gLav').value='8-10 farmacia <b>';const sel=q('[data-gk]');sel.value=[...sel.options].find(o=>o.value&&o.value!==sel.value).value;const v=sel.value,k=sel.dataset.gk;q('#gOk').click()
t(run(`getC('${pid}','${d}').${k}`)===v&&run(`getC('${pid}','${d}').pl`)===true,'postazione cambiata dallo schema e fissata')
t(qa('.gl').some(x=>x.textContent.includes('8-10 farmacia <b>')),'lavori assegnati a sinistra, testo protetto')
run(`autoSale('${d}');render()`);t(run(`getC('${pid}','${d}').lav`)==='8-10 farmacia <b>','la nota resta dopo l\'assegnazione automatica')
run(`printSale(['${d}'])`);t(q('#printArea .gs')&&!q('#printArea button')&&/21\/12\/2026/.test(q('#printArea').textContent),'stampa dello schema con la data')
q('#svBoard').click();t(!!q('table.sb')&&!q('#main .gs'),'il tabellone resta disponibile')
run("S.tab='impostazioni';render()");const p1=run('S.cfg.postazioni[1].id');q('[data-upo="1"]').click();t(run('S.cfg.postazioni[0].id')===p1,'postazioni riordinabili')
t(!errs.length,'nessun errore '+errs.join());console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
