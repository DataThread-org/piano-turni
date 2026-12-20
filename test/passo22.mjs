import { JSDOM } from 'jsdom'; import fs from 'node:fs'
// Passo 22: massimo 2 notti lun-dom (regola e generatore), minimo 24 ore lavorate lun-dom (avviso, proporzionale), sabato non festivo.
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const mk=async()=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.prompt=()=>'x';w.localStorage.setItem('turniDesktop1',J)}}).window;await new Promise(r=>setTimeout(r,300));return w}
let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'OK ':'NO ',t)}
const w=await mk(),E=x=>w.eval(x)
ok('regole presenti dopo la migrazione',E(`!!R('nottiSettimana')&&R('nottiSettimana').v==2&&!!R('oreSettMin')&&R('oreSettMin').v==24`))
ok('sabato non festivo per le esigenze (opzione spenta di base)',E(`!S.cfg.desiderata?.sabato`))
// mese vuoto di prova: febbraio 2027 (lun 1/2)
E(`S.month='2027-02';S.status['2027-02']='bozza';for(const p of S.staff)for(const d of daysOf('2027-02'))setCell(p.id,d,null)`)
const notte=E(`(()=>{const t=Object.values(T).find(t=>t.notte&&!A[t.amb].spot);return t?JSON.stringify({c:t.cod,a:t.amb}):'null'})()`)
const giorno=E(`(()=>{for(const a of S.cfg.ambienti)if(!a.spot)for(const t of a.turni)if(!t.notte&&t.ore>=7)return JSON.stringify({c:t.cod,a:a.id,ore:t.ore});return 'null'})()`)
const pid=E(`(S.staff.find(p=>p.pct==100&&!p.noNotti&&p.ambienti.includes('PS')&&contratto(p,'2027-02')>0)||S.staff[0]).id`)
// tre notti non di fila nella settimana 1-7/2 -> avviso nottiSettimana
E(`(()=>{const N=${notte},p='${pid}';for(const d of ['2027-02-01','2027-02-04','2027-02-07'])setCell(p,d,{...N,src:'man'});for(const d of ['2027-02-02','2027-02-03','2027-02-05','2027-02-06'])setCell(p,d,{c:'R',src:'man'})})()`)
const v1=JSON.parse(E(`JSON.stringify(validate().filter(a=>a.rule==='nottiSettimana'&&a.pid==='${pid}').map(a=>a.msg))`))
ok('3 notti nella settimana lun-dom: avviso '+JSON.stringify(v1),v1.length===1&&/3 notti/.test(v1[0]))
ok('turno di notte del servizio principale trovato',notte!=='null')
// minimo ore: settimana 8-14/2 tutta pianificata con un solo turno di giorno -> avviso; con assenza -> nessun avviso
E(`(()=>{const p='${pid}',G=${giorno};setCell(p,'2027-02-08',{c:G.c,a:G.a,src:'man'});for(const d of ['2027-02-09','2027-02-10','2027-02-11','2027-02-12','2027-02-13','2027-02-14'])setCell(p,d,{c:'R',src:'man'})})()`)
const v2=JSON.parse(E(`JSON.stringify(validate().filter(a=>a.rule==='oreSettMin'&&a.pid==='${pid}').map(a=>a.msg))`))
ok('settimana con poche ore: avviso '+JSON.stringify(v2),v2.some(m=>m.includes('dal 08/02')))
E(`setCell('${pid}','2027-02-10',{c:'F',src:'man'})`)
const v3=JSON.parse(E(`JSON.stringify(validate().filter(a=>a.rule==='oreSettMin'&&a.pid==='${pid}').map(a=>a.msg))`))
ok('settimana con ferie: nessun avviso',!v3.some(m=>m.includes('dal 08/02')))
// settimana non tutta pianificata: nessun avviso (15-21/2 vuota tranne un giorno)
E(`setCell('${pid}','2027-02-15',{c:'R',src:'man'})`)
const v4=JSON.parse(E(`JSON.stringify(validate().filter(a=>a.rule==='oreSettMin'&&a.pid==='${pid}').map(a=>a.msg))`))
ok('settimana incompleta: nessun avviso',!v4.some(m=>m.includes('dal 15/02')))
// generazione completa di gennaio: nessuna persona con piu di 2 notti lun-dom
const w2=await mk(),E2=x=>w2.eval(x);E2(`S.month='2027-01';S.status['2027-01']='bozza'`)
E2(`generate({from:'2027-01-01',to:'2027-01-31'})`)
const ns=JSON.parse(E2(`JSON.stringify(validate().filter(a=>a.rule==='nottiSettimana').map(a=>a.msg))`))
// le settimane a cavallo con dicembre possono avere notti di dicembre gia fissate: contano solo quelle tutte di gennaio
const ns2=ns.filter(m=>!/dal (28|29|30|31)\/12/.test(m))
ok('generatore: nessuna settimana di gennaio con piu di 2 notti ('+ns.length+' totali, '+ns2.length+' interne)',ns2.length===0)
console.log(`${k}/${n}`)
process.exit(k===n?0:1)
