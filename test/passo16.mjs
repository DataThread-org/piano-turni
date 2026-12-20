import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.print=()=>{};w.localStorage.setItem('turniDesktop1',J)}}).window
const errs=[];w.addEventListener('error',e=>errs.push(e.message));
await new Promise(r=>setTimeout(r,300));const E=x=>w.eval(x),ok=(n,c)=>console.log(c?'✓':'✗',n)
const m=E('S.month');const amb=E("S.cfg.ambienti.find(a=>!a.spot).id");const tc=E(`JSON.stringify(S.cfg.ambienti.find(a=>!a.spot).turni.map(t=>t.cod))`);console.log(m,amb,tc)
// 1
E(`S.tab='assenze';render()`);let f=E(`document.querySelector('#fWish')`);const pid5=E('S.staff[5].id');f.elements.pid.value=pid5;f.elements.type.value='noNotte';f.elements.date.value='10/'+m.slice(5)+'/'+m.slice(0,4);E(`document.querySelector('#fWish').onsubmit({preventDefault(){},target:document.querySelector('#fWish')})`)
ok('1 esigenza: persona resta',E(`document.querySelector('#fWish').elements.pid.value`)===pid5&&E(`document.querySelector('#fWish').elements.type.value`)==='noNotte')
f=E(`document.querySelector('#fAbs')`);f.elements.pid.value=pid5;f.elements.type.value='CO';f.elements.from.value='12/'+m.slice(5)+'/'+m.slice(0,4);E(`document.querySelector('#fAbs').onsubmit({preventDefault(){},target:document.querySelector('#fAbs')})`)
ok('1 assenza: persona resta',E(`document.querySelector('#fAbs').elements.pid.value`)===pid5&&E(`document.querySelector('#fAbs').elements.type.value`)==='CO')
// 2
f=E(`document.querySelector('#fAbs')`);f.elements.from.value='15/01/2027';f.elements.to.value='';E(`document.querySelector('#fAbs [name=to]').nextElementSibling.click()`)
ok('2 calendario "Al" su 15/01',E(`document.querySelector('input[type=date]')?.value`)==='2027-01-15')
E(`document.querySelectorAll('input[type=date]').forEach(x=>x.remove())`)
// 3
const N=E(`S.cfg.ambienti.find(a=>!a.spot).turni.find(t=>T['${amb}|'+t.cod].notte).cod`),M=E(`S.cfg.ambienti.find(a=>!a.spot).turni.find(t=>!T['${amb}|'+t.cod].notte&&!T['${amb}|'+t.cod].lungo).cod`)
const p0=E('S.staff[0].id'),p1=E('S.staff[1].id'),D=k=>m+'-'+String(k).padStart(2,'0')
E(`for(const d of daysOf(S.month)){setCell('${p0}',d,null);setCell('${p1}',d,null)}`)
E(`setCell('${p0}','${D(10)}',{c:'${N}',a:'${amb}',src:'man'});setCell('${p0}','${D(11)}',{c:'S',src:'man'});setCell('${p0}','${D(12)}',{c:'${M}',a:'${amb}',src:'man'})`)
ok('3 riposo dopo smonto segnalato',E(`validate().some(a=>a.rule==='riposoSmonto'&&a.pid==='${p0}'&&a.d==='${D(12)}')`))
E(`setCell('${p1}','${D(10)}',{c:'${N}',a:'${amb}',src:'man'});setCell('${p1}','${D(11)}',{c:'${N}',a:'${amb}',src:'man'});setCell('${p1}','${D(12)}',{c:'S',src:'man'});setCell('${p1}','${D(13)}',{c:'R',src:'man'});setCell('${p1}','${D(14)}',{c:'${M}',a:'${amb}',src:'man'})`)
ok('3 doppia notte: 2 riposi',E(`validate().some(a=>a.rule==='riposiDoppiaNotte'&&a.pid==='${p1}'&&a.d==='${D(14)}')`))
E(`for(const d of daysOf(S.month)){setCell('${p0}',d,null);setCell('${p1}',d,null)}`)
E(`S.cfg.regole.cv={custom:true,tipo:'mese',on:true,grav:'b',codici:['${N}'],codiciB:[],comp:'',n:1,gg:'5'};S.cfg.regole.cv.nome=nomeControllo(S.cfg.regole.cv)`)
console.log('  nome:',E('S.cfg.regole.cv.nome'))
// 9 giorni: primo turno M solo festivi
E(`S.cfg.ambienti.find(a=>!a.spot).turni.find(t=>t.cod==='${M}').giorni='festivi';index()`)
E(`for(const p of S.staff)for(const d of daysOf(S.month)){const c=getC(p.id,d);if(c&&c.src==='gen')setCell(p.id,d,null)}`)
const t0=Date.now();E(`generate({from:S.month+'-01',to:daysOf(S.month).at(-1),silent:true})`);console.log('  generazione',Date.now()-t0,'ms')
const al=JSON.parse(E(`JSON.stringify(validate().reduce((o,a)=>(o[a.rule]=(o[a.rule]||0)+1,o),{}))`));console.log('  avvisi',JSON.stringify(al))
ok('3 generatore: niente riposoSmonto/doppia',!al.riposoSmonto&&!al.riposiDoppiaNotte)
ok('3 generatore: max 1 venerdì notte',!al.cv)
ok('9 turno solo festivi mai nei feriali',E(`S.staff.reduce((n,p)=>n+daysOf(S.month).filter(d=>!isFest(d)&&getC(p.id,d)?.c==='${M}').length,0)`)===0)
E(`setCell('${p0}','${D(16)}',null);setCell('${p0}','${D(16)}',{c:'${M}',a:'${amb}',src:'man'})`)
ok('9 avviso turno in giorno non previsto',E(`isFest('${D(16)}')`)||E(`validate().some(a=>a.rule==='giorniTurno'&&a.pid==='${p0}')`))
// 4
E(`S.tab='mese';render()`);ok('4 pill straordinario',/Straordinario [+-]?[\d,.]+ h · media/.test(E('document.body.textContent')))
E(`S.tab='anno';render()`);ok('4 saldo in anno',/Saldo ore \(straord\.\)/.test(E('document.body.innerHTML')))
// 5
E(`const v=S.cfg.voci.find(v=>v.k==='disp');v.colore='#00ff00';v.coloreFest='#ff0000';index()`)
// passo 23: il sabato non e festivo per le voci (colore festivo solo domenica e festivi)
ok('5 colore feriale/festivo',E(`vociColore({disp:true},'${D(16)}')`)===(E(`isHol('${D(16)}')`)?'#ff0000':'#00ff00')&&E(`vociColore({disp:true},daysOf(S.month).find(d=>isHol(d)))`)==='#ff0000'&&E(`vociColore({disp:true},daysOf(S.month).find(d=>dow(d)===6&&!isHol(d)))`)==='#00ff00')
E(`S.tab='impostazioni';render()`);ok('5 colonna colore festivi',/Colore nei festivi/.test(E('document.body.innerHTML')))
// 7
ok('7 bottone elimina su REC, non su F',/data-delab="\d+"/.test(E('document.body.innerHTML'))&&!E(`!!document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='F')+'"]')`))
const UN=E(`S.cfg.assenze.find(x=>!AB_FISSI.includes(x.cod)&&!S.absences.some(a=>a.type===x.cod)&&!Object.values(S.plan).some(r=>Object.values(r).some(y=>y&&y.c===x.cod))).cod`);console.log('  non usato:',UN)
E(`document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='${UN}')+'"]').click()`)
console.log('  dbg',E(`JSON.stringify(S.cfg.assenze.find(x=>x.cod==='${UN}'))`),(E('document.body.innerHTML').match(/.{0,40}Eliminati.{0,60}/g)||[]).join(' || '));ok('7 tipo non usato eliminato e nascosto',E(`S.cfg.assenze.find(x=>x.cod==='${UN}').removed===true`)&&new RegExp(`Eliminati: ${UN}`).test(E('document.body.innerHTML')))
E(`document.querySelector('[data-delab="'+S.cfg.assenze.findIndex(x=>x.cod==='CO')+'"]').click()`)
ok('7 CO usato: non eliminato',!E(`S.cfg.assenze.find(x=>x.cod==='CO').removed`))
E(`migrateCfg();index()`);ok('7 resta eliminato dopo migrate',E(`S.cfg.assenze.filter(x=>x.cod==='${UN}').length`)===1&&E(`S.cfg.assenze.find(x=>x.cod==='${UN}').removed`))
ok('9 colonna Giorni',/solo sab, dom e festivi/.test(E('document.body.innerHTML')))
// 6
E(`S.tab='sale';render()`);E(`document.querySelector('#sdPrint').click()`);E(`document.querySelector('#spB').click()`)
await new Promise(r=>setTimeout(r,100));ok('6 stampa tabellone',/class="sb"/.test(E(`document.querySelector('#printArea').innerHTML`)))
// 8
E(`S.tab='personale';render()`);E(`S.staff[2].prefTurni=['${M}'];render()`);ok('8 preferenza nel riepilogo',E('document.body.textContent').includes(`preferisce ${M}`))
console.log('errori:',errs.length?errs:'nessuno')
