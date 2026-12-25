// Richieste di Paola del 25/12: posizione nel mese, colonna Fest, copertura in eccesso, filtri e ordine, paternità.
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),html=rd('../app/index.html'),J=rd('./demo.json')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)}
const errs=[],w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true;w.localStorage.setItem('turniDesktop1',J)}}).window
w.addEventListener('error',e=>errs.push(e.message));await new Promise(r=>setTimeout(r,300))
const D=w.document,run=c=>w.eval(c),q=s=>D.querySelector(s),qa=s=>[...D.querySelectorAll(s)]
run("S.tab='mese';render()");q('.gridwrap').scrollTop=321;q('.gridwrap').scrollLeft=77;const g=q('.gridwrap');run('save();render()')
t(q('.gridwrap')!==g&&q('.gridwrap').scrollTop===321&&q('.gridwrap').scrollLeft===77,'dopo una modifica la tabella resta dov\'era')
run("S.month=shiftM(S.month,1);render()");t(q('.gridwrap').scrollTop===0,'cambiando mese si riparte dall\'inizio')
run("S.month=shiftM(S.month,-1);render()")
t(run("S.staff.every(p=>{const ds=daysOf(S.month),s=stats(p,ds),pieni=ds.filter(d=>isHol(d)&&getC(p.id,d)).length;return s.festH+s.festCasa===pieni})"),'Fest: lavorati + a casa = domeniche e festivi pianificati, per tutti')
run("(()=>{const a=S.cfg.ambienti.find(x=>!x.spot),d=daysOf(S.month).find(d=>!isFest(d)),t=a.turni.find(t=>needOf(a,t.cod,'feriale'));window.__c=[a.id,t.cod,d];let k=needOf(a,t.cod,'feriale')+2;for(const p of S.staff){const c=getC(p.id,d);if(c&&c.a===a.id&&c.c===t.cod)setCell(p.id,d,null)}for(const p of S.staff.slice(0,k))setCell(p.id,d,{c:t.cod,a:a.id,src:'man'});render()})()")
t(qa('.grid tr.cov td.over').some(x=>/2 in più/.test(x.title)),'copertura oltre il necessario in giallo nel mese')
run("S.tab='servizi';render()");t(qa('.grid td.over').length>0,'giallo anche nella scheda dei servizi')
t(run("!conFabbisogno({spot:false,turni:[{cod:'M'}],fabbisogno:{feriale:{},festivo:{}},id:'X'})"),'niente giallo se il servizio non ha un fabbisogno impostato')
run("(()=>{S.absences=[];S.wishes=[];const [a,b]=S.staff;S.absences.push({id:'1',pid:a.id,type:'F',from:'2026-12-01',to:'2026-12-03',stato:'approvata'},{id:'2',pid:b.id,type:'PAT',from:'2027-02-01',to:'2027-02-12',stato:'approvata'},{id:'3',pid:b.id,type:'PR',from:'2026-11-30',to:'2026-12-01',stato:'richiesta'});S.wishes.push({id:'w1',pid:a.id,type:'libero',date:'2026-12-20'},{id:'w2',pid:b.id,type:'noNotte',date:'2026-12-10'});S.month='2026-12';S.tab='assenze';render()})()")
const rows=id=>qa(id+' tr').slice(1).length,set=(k,v)=>{const x=q(`[data-lf="${k}"]`);x.value=v;x.onchange()}
t(rows('#tAbs')===3&&rows('#tWish')===2,'senza filtri: tutte le righe')
set('abs|type','F');t(rows('#tAbs')===1&&/Ferie/.test(q('#tAbs').textContent)&&rows('#tWish')===2,'filtro per tipo, solo sulle assenze')
q('[data-lx="abs"]').click();set('abs|per','mese');t(rows('#tAbs')===2,'filtro sul mese: comprese le assenze a cavallo')
q('[data-lx="abs"]').click();set('abs|stato','richiesta');t(rows('#tAbs')===1,'filtro per stato')
run("S.absences=S.absences.filter(a=>a.id!=='3');render()");t(rows('#tAbs')===2,'un filtro senza più righe si toglie da solo')
q('[data-ls="wish|data"]').click();t(/20\/12|20 /.test(qa('#tWish tr')[1].textContent),'ordine per giorno invertito')
q('[data-ls="abs|persona"]').click();const n1=qa('#tAbs tr')[1].cells[0].textContent;q('[data-ls="abs|persona"]').click();t(qa('#tAbs tr')[1].cells[0].textContent!==n1,'ordine per persona nei due sensi')
t(!!q('#fAbs [name=type] option[value=PAT]'),'congedo di paternità tra i tipi di assenza (anche in un file già esistente)')
run("S.tab='anno';S.annoY='2027';render()");t(/PAT/.test(q('#main table').textContent),'paternità in Anno ed equità')
t(run("S.cfg.assenze.find(x=>x.cod==='PAT').codRep")==='PR','nell\'Excel per il reparto compare come PR')
t(!errs.length,'nessun errore '+errs.join());console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
