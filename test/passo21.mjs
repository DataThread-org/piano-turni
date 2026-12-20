import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const mk=async()=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.prompt=()=>'x';w.localStorage.setItem('turniDesktop1',J)}}).window;await new Promise(r=>setTimeout(r,300));return w}
let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'✓':'✗',t)}
const run=async(ls)=>{const w=await mk(),E=x=>w.eval(x);E(`S.month='2027-01';S.status['2027-01']='bozza'`)
  const t0=Date.now();const r=JSON.parse(E(`JSON.stringify(generate({from:'2027-01-01',to:'2027-01-31',migliora:${ls}}))`));const ms=Date.now()-t0
  const al=JSON.parse(E(`JSON.stringify(validate().filter(a=>!a.acc).reduce((o,a)=>(o[a.grav+':'+a.rule]=(o[a.grav+':'+a.rule]||0)+1,o),{}))`))
  const m=JSON.parse(E(`(()=>{const ds=daysOf('2027-01');const ss=S.staff.filter(p=>contratto(p,'2027-01')>0).map(p=>{const st=stats(p,ds),k=p.pct/100;return{sd:st.ore-contratto(p,'2027-01'),M:st.M/k,P:st.P/k}});const sdv=a=>{const mu=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-mu)**2,0)/a.length)};return JSON.stringify({saldoAbsMedio:ss.reduce((a,x)=>a+Math.abs(x.sd),0)/ss.length,sdM:sdv(ss.map(x=>x.M)),sdP:sdv(ss.map(x=>x.P))})})()`))
  return{w,E,r,ms,al,m}}
const A=await run(false),B=await run(true)
const bad=o=>Object.entries(o).filter(([k])=>k.startsWith('b:')).reduce((a,[,v])=>a+v,0)
console.log('senza:',A.ms+'ms',JSON.stringify(A.m),JSON.stringify(A.al));console.log('con:  ',B.ms+'ms','scambi',B.r.scambi,JSON.stringify(B.m),JSON.stringify(B.al))
ok('ricerca locale fa scambi',B.r.scambi>0)
ok('nessun nuovo errore "da correggere"',bad(B.al)<=bad(A.al))
ok('equilibrio mattini/pomeriggi migliore, saldo quasi uguale (passo 24: la ricerca locale bilancia anche weekend e festivi)',B.m.saldoAbsMedio<=A.m.saldoAbsMedio+0.3&&B.m.sdM<=A.m.sdM+0.01&&B.m.sdP<=A.m.sdP+0.01)
ok('stessa copertura',(B.al['b:copertura']||0)===(A.al['b:copertura']||0))
const E=B.E;ok('registro bozza salvato',E(`Object.keys(S.genLog['2027-01'].celle).length`)>0&&E(`JSON.parse(JSON.stringify(payload())).dati.genLog['2027-01'].quando`)!=null)
const tot=E(`correzioni('2027-01').tot`);E(`(()=>{const p=S.staff.find(p=>getC(p.id,'2027-01-12')?.src==='gen'&&turnoOf(getC(p.id,'2027-01-12')));setCell(p.id,'2027-01-12',{c:'R',src:'man'})})()`)
ok(`correzioni contate (${tot} proposte, 1 cambiata)`,E(`correzioni('2027-01').cambiate`)===1)
E(`S.tab='mese';render();S.cfg.approvazione={on:false};document.querySelector('#pubBtn')?document.querySelector('#pubBtn').click():null`)
E(`S.status['2027-01']='pubblicato';registraFinale('2027-01')`);ok('definitivo registrato',E(`!!S.genLog['2027-01'].finale&&correzioni('2027-01').finale`))
E(`S.tab='anno';S.annoY='2027';render()`);ok('tabella in Anno ed equità',/Bozza generata e correzioni/.test(E('document.body.textContent')))
console.log(`${k}/${n}`)
