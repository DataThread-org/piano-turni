import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.confirm=()=>true;w.localStorage.setItem('turniDesktop1',J)}}).window
const errs=[];w.addEventListener('error',e=>errs.push(e.message));await new Promise(r=>setTimeout(r,300));const E=x=>w.eval(x);let n=0,k=0;const ok=(t,c)=>{n++;if(c)k++;console.log(c?'✓':'✗',t)}
const cnt=c=>E(`Object.values(S.plan).reduce((n,r)=>n+Object.values(r).filter(y=>y&&y.a==='PS'&&y.c==='${c}').length,0)`)
const before=cnt('8/20');E(`S.staff[0].vincoli=[{tipo:'volentieri',turni:'8/20',giorni:[]}];S.staff[1].prefTurni=['8/20'];S.cfg.regole.cx={custom:true,tipo:'fila',on:true,grav:'w',codici:['8/20'],codiciB:[],n:2};S.cfg.regole.cx.nome=nomeControllo(S.cfg.regole.cx)`)
E(`S.tab='impostazioni';render()`);E(`(()=>{const el=[...document.querySelectorAll('[data-k="cod"]')].find(x=>x.value==='8/20');el.value='D12';el.dispatchEvent(new Event('change',{bubbles:true}))})()`)
ok(`celle 8/20 → D12 (${before})`,before>0&&cnt('8/20')===0&&cnt('D12')===before)
ok('righe e preferiti delle persone',E(`S.staff[0].vincoli[0].turni`)==='D12'&&E(`S.staff[1].prefTurni[0]`)==='D12')
ok('controllo personalizzato',E(`S.cfg.regole.cx.codici[0]`)==='D12'&&/D12/.test(E(`S.cfg.regole.cx.nome`)))
ok('fabbisogno',E(`S.cfg.ambienti.find(a=>a.id==='PS').fabbisogno.feriale['D12']`)>0)
console.log(`${k}/${n}`,errs.length?errs:'')
