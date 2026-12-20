import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.localStorage.setItem('turniDesktop1',J)}}).window
const errs=[];w.addEventListener('error',e=>errs.push(e.message));await new Promise(r=>setTimeout(r,300));const E=x=>w.eval(x);let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'✓':'✗',t)}
const cnt=c=>E(`Object.values(S.plan).reduce((n,row)=>n+Object.values(row).filter(y=>y&&y.c==='${c}'&&!y.a).length,0)`)
const usato=E(`(()=>{const u=S.cfg.assenze.filter(x=>!AB_FISSI.includes(x.cod)&&!x.removed).map(x=>[x.cod,Object.values(S.plan).reduce((n,row)=>n+Object.values(row).filter(y=>y&&y.c===x.cod&&!y.a).length,0)]).filter(x=>x[1]>0);return JSON.stringify(u)})()`);console.log('usati',usato)
const [cod,nc]=JSON.parse(usato)[0];const nr=E(`S.absences.filter(a=>a.type==='${cod}').length`)
E(`S.tab='impostazioni';render();document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='${cod}')+'"]').click()`)
ok('si apre la scelta del sostituto',/Con cosa lo sostituisco/.test(E(`document.querySelector('#modalBox').textContent`)))
E(`document.querySelector('#eaTo').value='A|F';document.querySelector('#eaOk').click()`)
ok(`${cod} → F: celle e assenze passate a F`,cnt(cod)===0&&E(`S.absences.filter(a=>a.type==='${cod}').length`)===0&&E(`S.cfg.assenze.find(x=>x.cod==='${cod}').removed`)===true)
E(`undo()`);ok('Ctrl+Z ripristina',cnt(cod)===nc&&!E(`S.cfg.assenze.find(x=>x.cod==='${cod}').removed`))
E(`S.tab='impostazioni';render();document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='${cod}')+'"]').click()`)
const tv=E(`document.querySelector('#eaTo optgroup[label="Un turno"] option').value`);E(`document.querySelector('#eaTo').value='${tv}';document.querySelector('#eaOk').click()`)
const tc=tv.split('|')[2];ok(`${cod} → turno ${tc}: celle diventano turno, assenze registrate tolte`,cnt(cod)===0&&E(`S.absences.filter(a=>a.type==='${cod}').length`)===0&&E(`Object.values(S.plan).reduce((n,row)=>n+Object.values(row).filter(y=>y&&y.c==='${tc}'&&y.src==='man').length,0)`)>=nc)
E(`undo()`);E(`S.tab='impostazioni';render();document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='${cod}')+'"]').click()`)
E(`document.querySelector('#eaTo').value='';document.querySelector('#eaOk').click()`);ok('→ celle vuote',cnt(cod)===0)
console.log(`${k}/${n}`,errs.length?errs:'')
