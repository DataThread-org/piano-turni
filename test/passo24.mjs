import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const mk=async()=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.localStorage.setItem('turniDesktop1',J)}}).window;await new Promise(r=>setTimeout(r,300));return w}
let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'✓':'✗',t)};const errs=[]
const w=await mk();w.addEventListener('error',e=>errs.push(e.message));const E=x=>w.eval(x);const M='2027-01'
// 1. massimo
const cod='8/20';E(`(()=>{const a=S.cfg.ambienti.find(a=>a.id==='PS');a.fabbisognoMax={feriale:{'${cod}':a.fabbisogno.feriale['${cod}']},festivo:{'${cod}':a.fabbisogno.festivo['${cod}']}}})()`)
// 3. esigenze: turno preciso e pomeriggio
const p1=E(`S.staff[3].id`),p2=E(`S.staff[4].id`);E(`S.wishes=[{id:'x1',pid:'${p1}',type:'t:P1',date:'2027-01-13',note:''},{id:'x2',pid:'${p2}',type:'pomeriggio',date:'2027-01-14',note:''}]`)
E(`generate({from:'${M}-01',to:'${M}-31'})`)
const over=E(`(()=>{const a=S.cfg.ambienti.find(a=>a.id==='PS');let o=0;for(const d of daysOf('${M}')){const ft=isFest(d)?'festivo':'feriale';const have=S.staff.filter(p=>getC(p.id,d)?.c==='${cod}'&&getC(p.id,d)?.a==='PS').length;if(have>maxOf(a,'${cod}',ft))o++}return o})()`)
ok(`1 ${cod}: nessun giorno oltre il massimo (=minimo)`,over===0)
E(`(()=>{const d='${M}-12';const p=S.staff.find(p=>{const c=getC(p.id,d);return c&&c.c==='R'});setCell(p.id,d,{c:'${cod}',a:'PS',src:'man'})})()`)
ok('1 avviso se a mano oltre il massimo',E(`validate('${M}').some(a=>a.rule==='coperturaMax'&&a.d==='${M}-12')`))
// 2. festivi
const fm=E(`festMax('${M}')`),nf=E(`daysOf('${M}').filter(isHol).length`)
const mx=E(`Math.max(...S.staff.map(p=>stats(p,daysOf('${M}')).festH))`);ok(`2 nessuno oltre ${fm} domeniche/festivi lavorati su ${nf} (max trovato ${mx})`,mx<=fm)
const we=JSON.parse(E(`JSON.stringify(S.staff.filter(p=>contratto(p,'${M}')>0&&(p.pct||100)===100&&!S.rot?.['${M}']?.[p.id]&&daysOf('${M}').some(d=>turnoOf(getC(p.id,d)))&&daysOf('${M}').every(d=>{const c=getC(p.id,d);return !c||turnoOf(c)||['R','S'].includes(c.c)})).map(p=>stats(p,daysOf('${M}')).weN))`))
ok(`2 fine settimana lavorati tra ${Math.min(...we)} e ${Math.max(...we)} (tempo pieno, in servizio tutto il mese)`,Math.max(...we)-Math.min(...we)<=1)
E(`(()=>{const p=S.staff.find(p=>stats(p,daysOf('${M}')).festH===${fm});const d=daysOf('${M}').find(d=>isHol(d)&&!turnoOf(getC(p.id,d)));setCell(p.id,d,{c:'${cod}',a:'PS',src:'man'});window.__fp=p.id})()`)
ok('2 avviso oltre il massimo di festivi',E(`validate('${M}').some(a=>a.rule==='festiviRiposo'&&a.pid===window.__fp)`))
// 3
ok('3 turno P1 chiesto e dato',E(`getC('${p1}','2027-01-13')?.c`)==='P1')
ok('3 pomeriggio chiesto e rispettato',E(`wishMet(S.wishes[1],getC('${p2}','2027-01-14'))`))
E(`setCell('${p1}','2027-01-13',{c:'M',a:'PS',src:'man'})`);ok('3 avviso se il turno chiesto non c\'è',E(`validate('${M}').some(a=>a.rule==='desiderata'&&a.pid==='${p1}'&&/turno P1/.test(a.msg))`))
E(`S.tab='assenze';render()`);ok('3 elenco esigenze con "Turno P1" e scelta dei turni',/Turno P1/.test(E('document.body.textContent'))&&E(`!!document.querySelector('#fWish option[value="t:8/20"]')`))
E(`S.tab='impostazioni';render()`);ok('1 colonne Massimo in Impostazioni',E(`document.querySelectorAll('[data-fabmax]').length`)>0)
console.log(`${k}/${n}`,errs.length?errs:'')
