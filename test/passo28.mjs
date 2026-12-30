// 1.0.3: file modificato altrove (due finestre o due PC), file danneggiato, testi del file mai interpretati come HTML.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(process.env.HTML||new URL('../app/index.html',import.meta.url),'utf8'),J=fs.readFileSync(new URL('./demo.json',import.meta.url),'utf8')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)},zzz=ms=>new Promise(r=>setTimeout(r,ms))
const errori=[]
const avvia=async(ls,prima)=>{const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',virtualConsole:new VirtualConsole(),pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true;w.scaricati=[];
  w.URL.createObjectURL=b=>{w.scaricati.push(b);return'blob:x'};w.URL.revokeObjectURL=()=>{};if(ls)w.localStorage.setItem('turniDesktop1',ls);prima?.(w)}}).window;w.addEventListener('error',e=>errori.push(e.message));await zzz(150);return w}
const nuovoDisco=()=>({t:J,m:1,scritture:0})
const handle=d=>({name:'Turni.json',getFile:async()=>({text:async()=>d.t,lastModified:d.m}),createWritable:async()=>{let b='';return{write:async x=>{b+=x},close:async()=>{d.t=b;d.m++;d.scritture++}}},queryPermission:async()=>'granted',requestPermission:async()=>'granted'})
const apri=async d=>{const w=await avvia();w.H=handle(d);w.eval('FS.supported=true;FS.file=window.H');await w.eval('readLinked(true)');w.eval("$('#modal').classList.remove('open')");return w}
const nota=(d,i)=>JSON.parse(d.t).dati.staff[i].note,q=(w,s)=>w.document.querySelector(s)

{const d=nuovoDisco(),A=await apri(d),B=await apri(d)
 t(!q(A,'#avviso'),'un file integro si apre senza avvisi')
 A.eval("S.staff[0].note='A1';save()");await A.eval('flush()')
 B.eval("S.staff[1].note='B1';save()");await B.eval('flush()')
 t(nota(d,0)==='A1'&&nota(d,1)!=='B1','modifiche in due finestre: la seconda non sovrascrive la prima')
 t(/modificato altrove/.test(q(B,'#avviso').textContent)&&/Scegli la versione/.test(q(B,'#saveSt').textContent),'la seconda finestra chiede quale versione tenere')
 const s0=d.scritture;B.eval("S.staff[2].note='B2';save()");await B.eval('flush()');t(d.scritture===s0,'finché non si sceglie, il file non si tocca')
 t(JSON.parse(B.localStorage.getItem('turniDesktop1')).dati.staff[2].note==='B2','intanto le modifiche restano nel browser')
 q(B,'#cfDopo').click();t(!q(B,'#avviso'),'«Decido dopo» chiude');q(B,'#bFile').click();t(!!q(B,'#cfFile'),'💾 riapre la scelta')
 q(B,'#cfFile').click();await zzz(50)
 t(B.eval('S.staff[0].note')==='A1'&&!B.eval('FS.dirty')&&!q(B,'#avviso'),'«Apri la versione del file»: dati del file caricati')
 t(B.scaricati.length===1&&JSON.parse(await B.scaricati[0].text()).dati.staff[2].note==='B2','le mie modifiche sono nella copia scaricata')
 B.eval("S.staff[1].note='B3';save()");await B.eval('flush()');t(nota(d,0)==='A1'&&nota(d,1)==='B3','poi si continua a salvare, con le modifiche di tutti')
 A.eval("S.staff[3].note='A2';save()");await A.eval('flush()');q(A,'#cfMia').click();await zzz(50)
 t(nota(d,3)==='A2'&&nota(d,1)!=='B3'&&!A.eval('FS.dirty'),'«Tieni la mia versione»: salvata nel file')
 t(JSON.parse(await A.scaricati[0].text()).dati.staff[1].note==='B3','la versione dell\'altro è nella copia scaricata')}

{const d=nuovoDisco(),A=await apri(d),B=await apri(d)
 A.eval("S.staff[0].note='A1';save()");await A.eval('flush()');q(B,'#mNext').click();const mese=B.eval('S.month');await B.eval('flush()')
 t(nota(d,0)==='A1'&&B.eval('S.staff[0].note')==='A1'&&!q(B,'#avviso'),'chi ha solo cambiato mese riceve le modifiche dell\'altro, senza domande')
 t(B.eval('S.month')===mese,'e resta sul mese che stava guardando')
 A.eval("S.staff[0].note='A2';save()");await A.eval('flush()');B.dispatchEvent(new B.Event('focus'));await zzz(50)
 t(B.eval('S.staff[0].note')==='A2','tornando sulla finestra si carica la versione più recente')
 A.eval("S.staff[0].note='A3';save()");await A.eval('flush()');B.eval("$('#modal').classList.add('open')");B.dispatchEvent(new B.Event('focus'));await zzz(50)
 t(B.eval('S.staff[0].note')==='A2','con una scheda aperta non si cambia niente sotto le mani')
 d.t=JSON.stringify({...JSON.parse(d.t),versione:99});const v=d.t;B.eval("$('#modal').classList.remove('open');S.staff[1].note='X';save()");await B.eval('flush()');t(d.t===v&&B.eval('FS.dirty'),'un file di un\'app più nuova non viene sovrascritto')}

{const d=nuovoDisco(),A=await apri(d);A.eval("S.staff[0].note='salvata';save()");await A.eval('flush()');A.eval("S.staff[1].note='in sospeso';save();clearTimeout(FS.timer)")
 const ls=A.localStorage.getItem('turniDesktop1'),mio=d.t
 const riapri=async()=>{const w=await avvia(ls);w.H=handle(d);w.eval('FS.supported=true;FS.file=window.H');await w.eval('readLinked()');return w}
 let w=await riapri();t(!q(w,'#avviso')&&nota(d,1)==='in sospeso','chiusa prima del salvataggio: alla riapertura le modifiche arrivano nel file')
 const o=JSON.parse(mio);o.salvato=new Date(Date.now()+6e4).toISOString();o.dati.staff[2].note='altro PC';d.t=JSON.stringify(o)
 w=await riapri();t(!!q(w,'#cfFile')&&w.eval('S.staff[1].note')==='in sospeso'&&nota(d,2)==='altro PC','se intanto il file è cambiato su un altro PC, si sceglie')}

const guasti=[['persona senza servizi',d=>delete d.staff[0].ambienti,'Rinaldi'],['persona illeggibile',d=>d.staff[0]=null,'Personale'],['piano mancante',d=>d.plan=null,'piano'],['cella illeggibile',d=>d.plan.p3['2026-12-01']='M','celle'],
 ['assenze mancanti',d=>delete d.absences,'Assenze'],['esigenze illeggibili',d=>d.wishes=[null],'Esigenze'],['controlli mancanti',d=>delete d.cfg.regole,'regole'],['festivi mancanti',d=>delete d.cfg.festivi,'festivi'],['turno senza orario',d=>delete d.cfg.ambienti[0].turni[0].inizio,'orario'],['servizio senza turni',d=>delete d.cfg.ambienti[1].turni,'turni'],['servizio senza fabbisogno',d=>delete d.cfg.ambienti[0].fabbisogno,'fabbisogno'],['mese non valido',d=>d.month='boh',null]]
for(const [nome,f,atteso] of guasti){const o=JSON.parse(J);f(o.dati);const d={t:JSON.stringify(o),m:1,scritture:0},e0=errori.length,w=await apri(d);const testo=q(w,'#avviso')?.textContent||''
 let schede=true;for(const b of [...w.document.querySelectorAll('[data-tab]')]){w.eval(`S.tab='${b.dataset.tab}';render()`);if(q(w,'#errVista')||!q(w,'#main').textContent.trim())schede=false}await zzz(5)
 t(schede&&errori.length===e0&&(atteso?testo.includes(atteso):!testo)&&d.scritture===0,`${nome}: si apre in tutte le schede${atteso?', con avviso':''}`)}
for(const [nome,txt] of [['senza servizi',(()=>{const o=JSON.parse(J);delete o.dati.cfg.ambienti;return JSON.stringify(o)})()],['tagliato a metà',J.slice(0,J.length>>1)],['di un altro programma','{"a":1}']]){
 const w=await avvia(J);w.eval("S.staff[0].note='prima'");const d={t:txt,m:1,scritture:0};w.H=handle(d);w.showOpenFilePicker=async()=>[w.H];w.eval('FS.supported=true');await w.eval('openFile()')
 t(/non si può aprire/.test(q(w,'#avviso')?.textContent||'')&&w.eval('S.staff[0].note')==='prima'&&!w.eval('FS.file')&&d.t===txt,`file ${nome}: messaggio chiaro, dati attuali e file intatti`)}
{const o=JSON.parse(J);delete o.dati.staff[0].ambienti;let w=await avvia(JSON.stringify(o));t(!!q(w,'.grid')&&/incompleta|mancavano/.test(q(w,'#avviso')?.textContent||''),'copia del browser incompleta: si apre con avviso')
 w=await avvia(J.slice(0,5000));t(/danneggiata/.test(q(w,'#avviso')?.textContent||''),'copia del browser illeggibile: lo dice invece di ripartire vuota in silenzio');q(w,'#avOrig').click();t(await w.scaricati[0].text()===J.slice(0,5000),'e si può scaricare com\'è')
 w=await avvia(J);const e0=errori.length;w.eval('validate=()=>{throw new Error("guasto <b>di prova</b>")};render()');await zzz(5);t(/non si può mostrare/.test(q(w,'#main').textContent)&&!q(w,'#main b')&&errori.length===e0+1,'errore imprevisto: messaggio al posto dello schermo bianco')}

{const X='"><img class=pwn src=x>';let s=J;const o=JSON.parse(J),cod=new Set()
 for(const a of o.dati.cfg.ambienti)for(const x of a.turni)cod.add(x.cod)
 const libere=new Set(['nome','cognome','note','noteGen','struttura','profilo','nota','lav','sigla','colore'])
 ;(function f(x){if(x&&typeof x==='object')for(const k in x)if(typeof x[k]==='string'){if(libere.has(k)||(cod.has(x[k])&&(k==='cod'||k==='c')))x[k]+=X}else if((k==='comp'||k==='competenze')&&Array.isArray(x[k])){x[k]=x[k].map(v=>v+X)}else f(x[k])})(o.dati)
 for(const a of o.dati.cfg.ambienti)for(const k in a.fabbisogno)a.fabbisogno[k]=Object.fromEntries(Object.entries(a.fabbisogno[k]).map(([c,v])=>[c+X,v]))
 const w=await avvia(JSON.stringify(o)),pwn=()=>w.document.querySelectorAll('.pwn').length,dove=[];const prova=(nome,c)=>{try{w.eval(c)}catch(e){dove.push(nome+' ERRORE '+e.message)}if(pwn())dove.push(nome+' '+w.document.querySelector('.pwn').parentElement.outerHTML.slice(0,160));w.eval("$('#modal').classList.remove('open')");w.document.querySelectorAll('.pwn').forEach(e=>e.remove())}
 for(const m of ['2026-12','2027-01'])for(const b of [...w.document.querySelectorAll('[data-tab]')].map(b=>b.dataset.tab))prova(b+' '+m,`S.month='${m}';S.tab='${b}';render()`)
 prova('dettagli','personDetail(S.staff[0].id)');prova('avvisi','openSide()');prova('genera','openGenerate()');prova('file','filePanel()');prova('feedback','openFeedback()')
 prova('excel','exportXls()');prova('stampa','printTurni()');prova('cella',"S.tab='mese';render();document.querySelector('td.c').click()")
 if(dove.length)console.log(dove.join('\n'));t(!dove.length,'i testi del file non diventano mai HTML (schede, finestre, stampa)')}
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
