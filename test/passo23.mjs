import { JSDOM } from 'jsdom'; import fs from 'node:fs'
// Passo 23: fine settimana a riposo dopo una settimana di ferie lun-ven (bozza + avviso); voci festive solo domenica e festivi.
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const mk=async()=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.prompt=()=>'x';w.scrollTo=()=>{};w.localStorage.setItem('turniDesktop1',J)}}).window;await new Promise(r=>setTimeout(r,300));return w}
let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'OK ':'NO ',t)}
const w=await mk(),E=x=>w.eval(x)
ok('regola ferieWE presente',E(`!!R('ferieWE')&&R('ferieWE').on`))
// 4 persone a tempo pieno in ferie 1-5 febbraio 2027 (lun-ven)
const ids=JSON.parse(E(`JSON.stringify(S.staff.filter(p=>p.pct==100&&p.ambienti.includes('PS')&&contratto(p,'2027-02')>0&&!(S.rot?.['2027-02']?.[p.id])).slice(0,4).map(p=>p.id))`))
ok('persone di prova trovate ('+ids.length+')',ids.length===4)
E(`S.month='2027-02';S.status['2027-02']='bozza';for(const id of ${JSON.stringify(ids)})S.absences.push({id:'t23'+id,pid:id,type:'F',from:'2027-02-01',to:'2027-02-05',stato:'approvata',da:'caposala'})`)
E(`generate({from:'2027-02-01',to:'2027-02-28'})`)
const we=JSON.parse(E(`JSON.stringify(${JSON.stringify(ids)}.map(id=>[getC(id,'2027-02-06')?.c||'',getC(id,'2027-02-07')?.c||'']))`))
const lib=we.filter(([a,b])=>!E(`!!turnoOf(getC('x','x'))`)&&true).length
const worked=JSON.parse(E(`JSON.stringify(${JSON.stringify(ids)}.filter(id=>turnoOf(getC(id,'2027-02-06'))||turnoOf(getC(id,'2027-02-07'))).length)`))
ok('bozza: fine settimana 6-7/2 libero dopo le ferie ('+JSON.stringify(we)+')',worked===0)
// avviso: metto a mano un turno il sabato a una di loro
const G=E(`(()=>{const t=Object.values(T).find(t=>!t.notte&&t.lungo&&!A[t.amb].spot);return JSON.stringify({c:t.cod,a:t.amb})})()`)
E(`setCell('${ids[0]}','2027-02-06',{...${G},src:'man'})`)
const al=JSON.parse(E(`JSON.stringify(validate().filter(a=>a.rule==='ferieWE').map(a=>a.pid+'|'+a.d))`))
ok('avviso se lavora nel fine settimana dopo le ferie '+JSON.stringify(al),al.includes(`${ids[0]}|2027-02-06`))
ok('nessun avviso per chi non era in ferie',al.every(x=>x.startsWith(ids[0])))
// la copertura del fine settimana non peggiora rispetto alla stessa bozza senza ferie (prima passata stretta, seconda no)
const w2=await mk(),E2=x=>w2.eval(x);E2(`S.month='2027-02';S.status['2027-02']='bozza';generate({from:'2027-02-01',to:'2027-02-28'})`)
const cop=(EE)=>EE(`validate().filter(a=>a.rule==='copertura'&&['2027-02-06','2027-02-07'].includes(a.d)).length`)
ok('copertura del fine settimana non peggiore ('+cop(E)+' vs '+cop(E2)+' senza ferie)',cop(E)<=cop(E2)+1)
// voci: disponibilita il sabato conta come feriale, la domenica come festiva
const v=E(`(()=>{const id='${ids[1]}';const c6=getC(id,'2027-02-13')||{c:'R'},c7=getC(id,'2027-02-14')||{c:'R'};setCell(id,'2027-02-13',{...c6,x:{...(c6.x||{}),disp:true}});setCell(id,'2027-02-14',{...c7,x:{...(c7.x||{}),disp:true}});
  const d=S.cfg.voci.find(v=>v.k==='disp');if(d)d.coloreFest='#ff00ff';return JSON.stringify({sab:vociColore({disp:true},'2027-02-13'),dom:vociColore({disp:true},'2027-02-14'),fest:d?.coloreFest})})()`)
const V=JSON.parse(v);ok('colore festivo della voce solo la domenica '+v,V.dom===V.fest&&V.sab!==V.fest)
console.log(`${k}/${n}`);process.exit(k===n?0:1)
