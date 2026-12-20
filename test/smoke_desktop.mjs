// Prova automatica della versione desktop (DOM headless): npm i jsdom && node test/smoke_desktop.mjs
import { JSDOM } from 'jsdom'
import fs from 'node:fs'
const html = fs.readFileSync(process.env.HTML||new URL('../app/index.html', import.meta.url), 'utf8')
const DEMO = fs.readFileSync(new URL('./demo.json', import.meta.url), 'utf8') // dati di prova (nomi di fantasia), non sono nell'app
const errors = [], checks = []
const ok = (cond, msg) => { checks.push([!!cond, msg]); console.log((cond ? '  ✓ ' : '  ✗ ') + msg) }
const sleep = ms => new Promise(r => setTimeout(r, ms))
function boot(pre = x => x.localStorage.setItem('turniDesktop1', DEMO)) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
    beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.TextDecoder=TextDecoder;w.scrollTo=()=>{}; w.confirm = () => true; w.prompt = () => 'ok'; w.URL.createObjectURL = b => { w.__blobs = (w.__blobs || []).concat(b); return 'blob:x' }; if (pre) pre(w) } })
  const w = dom.window
  w.addEventListener('error', e => errors.push('ERR ' + e.message))
  w.addEventListener('unhandledrejection', e => errors.push('REJ ' + (e.reason?.message || e.reason)))
  return w
}
console.log('Primo avvio: app vuota')
let w = boot(() => {}); await sleep(300)
ok(w.eval('S.staff.length') === 0 && w.eval('Object.keys(S.plan).length') === 0, 'nessun dato al primo avvio')
ok(/Apri il file dei turni/.test(w.document.querySelector('#modalBox').textContent) && /Crea un reparto nuovo/.test(w.document.querySelector('#modalBox').textContent), 'schermata: apri il file o crea un reparto')
ok(!/Rinaldi|Bertola|Pronto Soccorso \(demo\)/.test(html), 'nessun nome di esempio nell\'HTML')
w.document.querySelector('#suNew').click(); w.document.querySelector('#suName').value = 'Medicina 2'; w.document.querySelector('#suGo').click(); await sleep(50)
ok(w.eval('S.cfg.struttura') === 'Medicina 2' && w.eval('S.cfg.ambienti.length') === 1 && w.eval('S.cfg.competenze.length') === 0 && w.eval('S.tab') === 'impostazioni', 'reparto nuovo con impostazioni generiche')
w = boot(); await sleep(300)
const $ = s => w.document.querySelector(s), run = c => w.eval(c)

console.log('Avvio e solo caposala')
const tabs = [...w.document.querySelectorAll('#tabs button')].map(b => b.dataset.tab)
ok(tabs.join() === 'mese,servizi,persona,assenze,sale,anno,personale,impostazioni', 'schede: ' + tabs.join(', '))
ok(!$('#roleSel'), 'nessun selettore "vista operatore"')
ok(/definitivo|Riapri/i.test($('#bPub').textContent), 'pulsante: ' + $('#bPub').textContent)
ok(run('typeof vMio') === 'undefined' && run('typeof vRichieste') === 'undefined', 'area operatore rimossa')

console.log('Griglia e conteggi')
const ths = [...w.document.querySelectorAll('.grid thead th')].slice(-9).map(t => t.textContent)
ok(ths.join() === 'Ore,Contr.,Saldo,M,P,N,R,Fest,WE', 'colonne finali: ' + ths.join(' '))
ok(/Media del gruppo/.test($('.grid').textContent), 'riga "Media del gruppo"')
ok(run("R('presenze').v")===20 && run("R('presenze').vf")===19, 'obiettivo presenze 20 / 19')
ok(run("presenzeDi('2026-12-10')") < run("S.staff.filter(p=>turnoOf(getC(p.id,'2026-12-10'))).length") || run("S.staff.every(p=>{const t=turnoOf(getC(p.id,'2026-12-10'));return !t||!A[t.amb].spot})"), 'presenze PS senza OBI e pediatria')
ok(w.document.querySelectorAll('[data-quota]').length === 2, 'quote OBI e PS pediatrico nella barra')
const wishCell = run("(()=>{const x=S.wishes.find(w=>w.date.startsWith('2026-12'));return x.pid+'|'+x.date})()").split('|')
const wc = $(`td.c[data-p="${wishCell[0]}"][data-d="${wishCell[1]}"]`)
ok(/background:\s*(#9fd8ff|rgb\(159, 216, 255\))/i.test(wc.getAttribute('style') || '') || /background/.test(wc.getAttribute('style')||''), 'cella con esigenza evidenziata: ' + wc.getAttribute('style'))

console.log('Generazione di gennaio 2027')
run("S.month='2027-01';render()")
$('#bGen').click(); await sleep(30); $('#gGo').click(); await sleep(100)
const al = run('validate()'); const by = {}; for (const a of al) by[a.rule] = (by[a.rule] || 0) + 1
console.log('    avvisi:', JSON.stringify(by))
const q = run("['OBI','PED'].map(a=>[quotaDi('2027-01',a),assegnatiDi('2027-01',a)])")
ok(q.every(([qq, n]) => n <= qq), 'turni OBI/PED entro la quota: ' + JSON.stringify(q))
ok(q.some(([qq, n]) => n > 0), 'il generatore usa la quota per completare le ore')
const dn = run("(()=>{const p=S.staff[26];let bad=0;for(const d of daysOf('2027-01')){if(turnoOf(getC(p.id,d))?.notte&&turnoOf(getC(p.id,addD(d,1)))?.notte)bad++}return bad})()")
ok(dn === 0, 'persona con "no doppie notti": nessuna notte doppia generata')
run("(()=>{const p=S.staff[26];setCell(p.id,'2027-01-28',{c:'N12',a:'PS',src:'man'});setCell(p.id,'2027-01-29',{c:'N12',a:'PS',src:'man'})})()")
ok(run("validate().some(x=>x.pid===S.staff[26].id&&/Doppia notte/.test(x.msg))"), 'doppia notte messa a mano: segnalata')
ok(run("validate().some(x=>x.rule==='promemoria'&&x.pid===S.staff[4].id)"), 'promemoria L.104 per chi ha i giorni da inserire')
ok(run("S.staff.every(p=>stats(p,daysOf('2027-01')).R>=0)") && run("stats(S.staff[0],daysOf('2027-01')).R")>0, 'conteggio riposi R')

console.log('Sale del giorno: competenza dopo un cambio')
run("(()=>{const d='2027-01-12';autoSale(d);const tri=S.staff.find(p=>getC(p.id,d)?.p1==='TRI');const no=S.staff.find(p=>!p.comp.includes('triage')&&turnoOf(getC(p.id,d))?.amb==='PS'&&p.id!==tri.id);window.__tri=[tri.id,no.id];getC(no.id,d).p1='TRI'})()")
ok(run("validate().some(x=>x.rule==='postazioni'&&x.d==='2027-01-12')"), 'avviso nel mese: postazione triage senza competenza')

console.log('Assenze ed esigenze, cambio via email')
$('[data-tab="assenze"]').click(); await sleep(30)
ok(/Cambio turno chiesto dai colleghi/.test($('#main').textContent), 'scheda con verifica del cambio')
const sw = run("(()=>{const d='2027-01-14';const ws=S.staff.filter(p=>turnoOf(getC(p.id,d))&&!turnoOf(getC(p.id,d)).notte);return [ws[0].id,ws[1].id,getC(ws[0].id,d).c,getC(ws[1].id,d).c]})()")
const f = $('#fSw'); f.elements.da.value = sw[0]; f.elements.a.value = sw[1]; f.elements.dA.value = '14/01/2027'
f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(30)
ok(/✓|✗/.test($('#main').textContent) && $('#swApply'), 'verifica mostrata con i controlli')
$('#swApply').click(); await sleep(30)
ok(run(`getC('${sw[0]}','2027-01-14').c`) === sw[3] && run(`getC('${sw[1]}','2027-01-14').c`) === sw[2], `cambio applicato (${sw[2]} ↔ ${sw[3]})`)
$('#bUndo').click(); await sleep(20)
ok(run(`getC('${sw[0]}','2027-01-14').c`) === sw[2], 'annulla riporta il turno')
const fa = $('#fAbs'); fa.elements.type.value = 'ASP'; fa.elements.stato.value = 'richiesta'; fa.elements.from.value = '01/02/2027'; fa.elements.to.value = '28/02/2027'
fa.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(20)
ok(run("S.absences.filter(a=>a.type==='ASP'&&a.from==='2027-02-01')[0].stato") === 'approvata', 'aspettativa sempre approvata')

console.log('Excel per il reparto')
run("S.month='2026-12';render()")
w.__blobs = []; run('exportXls(false)'); const rep = await w.__blobs[0].text()
w.__blobs = []; run('exportXls(true)'); const full = await w.__blobs[0].text()
const cells = t => [...t.matchAll(/<t xml:space="preserve">([^<]*)<\/t>/g)].map(m => m[1])
ok(rep.startsWith('PK') && /xl\/worksheets\/sheet1\.xml/.test(rep), 'file .xlsx vero')
ok(!cells(rep).some(c => /^(104|MAL|MAT|ASP)$/.test(c)) && cells(rep).includes('PR'), 'reparto: 104, malattia, maternità come PR')
ok(cells(rep).includes('F'), 'reparto: ferie come F')
ok(cells(full).includes('MAL') && cells(full).includes('104'), 'completo: tipi veri')
ok(['Ore','Contr.','Saldo','M','P','N','R','F','Fest','WE'].every(x => cells(rep).includes(x)) && /<f>COUNTIF\(D6:AF6,&quot;R&quot;\)<\/f>|<f>COUNTIF\(D6:AH6,&quot;R&quot;\)<\/f>/.test(rep), 'conteggi con formule COUNTIF come nel foglio')
ok(/<pane xSplit="3" ySplit="5"/.test(rep) && /orientation="landscape"/.test(rep) && /_xlnm.Print_Titles/.test(rep), 'riquadri bloccati, A4 orizzontale, righe di intestazione ripetute')
$('#bPrint').click(); await sleep(20)
ok(/Stampa/.test($('#modalBox').textContent) && $('#xRep') && $('#xFull'), 'Stampa: scelta per il reparto o completo')
$('#xRep').click(); await sleep(80)
const pa = $('#printArea').innerHTML
ok(/class="foglio"/.test(pa) && !/>MAL<|>104</.test(pa) && />PR</.test(pa) && !/Copertura per servizio|Avvisi/.test(pa), 'stampa solo del foglio dei turni, versione per il reparto')
ok(!/>Ore<|>Saldo<|>Contr\.<|LEGENDA|% :/.test(pa) && (pa.match(/<tr/g)||[]).length === 5 + w.eval('S.staff.length'), 'in stampa solo i giorni del mese, senza conteggi né legenda')

console.log('Definitivo')
run("S.month='2027-01';render()"); w.__blobs = []; $('#bPub').click(); await sleep(20)
ok(run("S.status['2027-01']") === 'pubblicato' && $('#status').textContent === 'Definitivo', 'segnato come definitivo')
ok(w.__blobs.length === 1, 'propone subito l\'Excel per il reparto')

console.log('Salvataggio su file (API simulata)')
const disk = {}
const mkFile = name => ({ name, kind: 'file', async createWritable() { let buf = ''; return { async write(x) { buf += x }, async close() { disk[name] = buf } } },
  async getFile() { return { text: async () => disk[name] || '', lastModified: Date.now() } }, async queryPermission() { return 'granted' }, async requestPermission() { return 'granted' } })
const dir = { name: 'Backup', files: {}, async queryPermission() { return 'granted' }, async requestPermission() { return 'granted' },
  async getFileHandle(n) { const h = mkFile('Backup/' + n); this.files[n] = 1; return h }, async *entries() { for (const n of Object.keys(this.files)) yield [n, {}] }, async removeEntry(n) { delete this.files[n]; delete disk['Backup/' + n] } }
w.showSaveFilePicker = async () => mkFile('Turni_Reparto.json'); w.showDirectoryPicker = async () => dir
run('FS.supported=true'); await run('newFile()'); await sleep(50)
ok(disk['Turni_Reparto.json'] && JSON.parse(disk['Turni_Reparto.json']).app === 'turni-desktop', 'file creato e scritto subito (' + Math.round(disk['Turni_Reparto.json'].length / 1024) + ' KB)')
await run('chooseDir()'); await sleep(50)
const today = new Date().toISOString().slice(0, 10)
ok(disk[`Backup/Turni_Reparto_${today}.json`], 'copia giornaliera nella cartella delle copie')
run("S.staff[0].cognome='Modificata';save()"); await sleep(1800)
ok(JSON.parse(disk['Turni_Reparto.json']).dati.staff[0].cognome === 'Modificata', 'salvataggio automatico dopo una modifica')
ok(/Salvato alle/.test($('#saveSt').textContent), 'stato in alto: ' + $('#saveSt').textContent)
// copie vecchie: 60 giorni + una al mese
for (const d of ['2026-01-03', '2026-01-20', '2026-02-05', '2026-02-06']) { dir.files[`Turni_Reparto_${d}.json`] = 1 }
run("setMeta({backup:''})"); await run('dailyBackup(FS.json)')
ok(dir.files['Turni_Reparto_2026-01-03.json'] && !dir.files['Turni_Reparto_2026-01-20.json'] && dir.files['Turni_Reparto_2026-02-05.json'] && !dir.files['Turni_Reparto_2026-02-06.json'], 'pulizia: oltre 60 giorni resta una copia al mese')
// file non raggiungibile -> errore visibile
const bad = { ...mkFile('x'), async createWritable() { throw Object.assign(new Error('disco non raggiungibile'), { name: 'NotFoundError' }) } }
run('FS.file=window.__bad'); w.__bad = bad; run('FS.file=window.__bad;save()'); await sleep(1800)
ok($('#bFile').classList.contains('ko') && /Errore/.test($('#saveSt').textContent), 'errore di salvataggio mostrato in rosso')
ok(run("JSON.parse(localStorage.getItem('turniDesktop1')).dati.staff[0].cognome") === 'Modificata', 'la copia nel browser resta aggiornata')

console.log('Apri un file esistente (Chrome rifiuta il permesso dopo la scelta)')
disk['Turni_Prova.json'] = JSON.stringify({ app: 'turni-desktop', versione: 1, salvato: '2026-12-01T08:00:00Z', dati: { ...JSON.parse(disk['Turni_Reparto.json']).dati, month: '2027-01', staff: [{ id: 'z1', nome: 'Prova', cognome: 'PROVA', pct: 100, comp: [], ambienti: ['PS'] }], plan: {}, absences: [], wishes: [] } })
let act = false
const pf = { ...mkFile('Turni_Prova.json'), async queryPermission() { return act ? 'granted' : 'prompt' }, async requestPermission() { if (!act) throw new Error('User activation is required to request permissions.'); return 'granted' } }
w.showOpenFilePicker = async () => [pf]
await run('openFile()'); await sleep(50)
ok(run('S.staff.length') === 1 && run('S.staff[0].cognome') === 'PROVA', 'il file si apre lo stesso (dati caricati)')
ok(run('FS.need') && /Riapri il file/.test($('#saveSt').textContent), 'pulsante giallo "Riapri il file" per dare il permesso')
act = true; $('#fpClose')?.click(); $('#bFile').click(); await sleep(80)
ok(!run('FS.need') && run('S.staff[0].cognome') === 'PROVA', 'con un clic il file è collegato e i dati restano')
run("S.staff[0].nome='Modificato';save()"); await sleep(1800)
ok(JSON.parse(disk['Turni_Prova.json']).dati.staff[0].nome === 'Modificato', 'da lì salva nel file scelto')
run("S.staff[0].cognome='Modificata';save()"); await sleep(100)
console.log('Schermata di apertura con il file ricordato')
act = false; run('FS.file=window.__pf;FS.need=true'); w.__pf = pf; run('FS.file=window.__pf;FS.need=true;startScreen()'); await sleep(20)
ok($('#modal').classList.contains('open') && /Continua con Turni_Prova.json/.test($('#ssGo').textContent), 'un solo pulsante "Continua con Turni_Prova.json"')
act = true; $('#ssGo').click(); await sleep(80)
ok(!run('FS.need') && !$('#modal').classList.contains('open'), 'un clic: file collegato e schermata chiusa')
console.log('Nessuna finestra di conferma prima della scelta del file')
{let dlg = 0; w.confirm = () => { dlg++; return true }; w.prompt = () => { dlg++; return 'x' }
 w.showOpenFilePicker = async () => { ok(dlg === 0, 'Apri un altro file: il selettore parte subito dopo il clic'); return [pf] }
 run('FS.need=true;startScreen()'); await sleep(10); $('#ssOther').click(); await sleep(80); w.confirm = () => true; w.prompt = () => 'ok'}
console.log('Riapertura dalla copia del browser')
const ls = w.localStorage.getItem('turniDesktop1')
w = boot(x => x.localStorage.setItem('turniDesktop1', ls)); await sleep(300)
ok(w.eval('S.staff[0].cognome') === 'Modificata' && w.eval("S.status['2027-01']") === 'pubblicato', 'dati ritrovati alla riapertura')
ok(!w.document.querySelector('#modal').classList.contains('open'), 'nessun pannello di benvenuto se ci sono già dati')

console.log('Svuota il reparto')
w = boot(); await sleep(300)
w.eval("S.tab='impostazioni';render()"); w.document.querySelector('#empty').click(); await sleep(30)
ok(w.eval('S.staff.length') === 0 && w.eval('S.tab') === 'personale', 'svuotato: si riparte dal personale')

console.log('Competenze e controlli personalizzabili')
w = boot(); await sleep(300); w.eval("S.tab='impostazioni';render()"); await sleep(20)
w.prompt = () => 'ecografia'; w.document.querySelector('#addComp').click(); await sleep(20)
ok(w.eval("S.cfg.competenze.includes('ecografia')"), 'competenza aggiunta')
w.eval("S.staff[0].comp.push('ecografia');render()"); await sleep(20)
const ci = w.document.querySelector('[data-comp="' + w.eval("S.cfg.competenze.indexOf('ecografia')") + '"]'); ci.value = 'eco FAST'; ci.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
ok(w.eval("S.cfg.competenze.includes('eco FAST')&&S.staff[0].comp.includes('eco FAST')&&!S.staff[0].comp.includes('ecografia')"), 'rinominata anche nelle persone')
w.document.querySelector('[data-delcomp="' + w.eval("S.cfg.competenze.indexOf('triage')") + '"]').click(); await sleep(20)
ok(w.eval("!S.cfg.competenze.includes('triage')&&S.staff.every(p=>!p.comp.includes('triage'))&&S.cfg.postazioni.every(x=>!postComp(x).includes('triage'))"), 'competenza eliminata da persone e postazioni')
w.document.querySelector('#addRc').click(); await sleep(20)
const md = w.document; md.querySelector('#ncT').value = 'dopo'; md.querySelector('#ncT').dispatchEvent(new w.Event('change')); md.querySelector('#ncC').value = 'P, P1'; md.querySelector('#ncB').value = 'M, M2'; md.querySelector('#ncG').value = 'b'; md.querySelector('#ncOk').click(); await sleep(20)
const rk = w.eval("Object.keys(S.cfg.regole).find(k=>S.cfg.regole[k].custom)")
ok(rk && /Dopo P, P1 il giorno dopo mai M, M2/.test(w.eval(`S.cfg.regole['${rk}'].nome`)), 'controllo aggiunto: ' + w.eval(`S.cfg.regole['${rk}'].nome`))
w.eval("S.month='2027-01';clearGenerated('2027-01-01','2027-01-31');generate({from:'2027-01-01',to:'2027-01-31'})")
ok(w.eval("S.staff.every(p=>daysOf('2027-01').every(d=>{const a=turnoOf(getC(p.id,addD(d,-1))),b=turnoOf(getC(p.id,d));return !(a&&b&&['P','P1'].includes(a.cod)&&['M','M2'].includes(b.cod)&&getC(p.id,d).src==='gen')}))"), 'il generatore rispetta il controllo')
w.eval("(()=>{const p=S.staff[5];setCell(p.id,'2027-01-27',{c:'P',a:'PS',src:'man'});setCell(p.id,'2027-01-28',{c:'M',a:'PS',src:'man'})})()")
ok(w.eval(`validate().some(x=>x.rule==='${rk}')`), 'e lo segnala se messo a mano')
w.eval("S.tab='impostazioni';render()"); await sleep(20); w.document.querySelector(`[data-delrc="${rk}"]`).click(); await sleep(20)
ok(!w.eval(`'${rk}' in S.cfg.regole`), 'controllo eliminato')
w.document.querySelector('[data-delrc="weekend"]').click(); await sleep(20)
ok(w.eval("S.cfg.regole.weekend.removed&&!S.cfg.regole.weekend.on&&!validate().some(x=>x.rule==='weekend')") && !w.document.querySelector('[data-delrc="weekend"]'), 'controllo standard eliminato (non compare più)')
w.document.querySelector('#restRc').click(); await sleep(20)
ok(w.eval("S.cfg.regole.weekend.on&&!S.cfg.regole.weekend.removed"), 'e si può ripristinare')

console.log('Altri reparti (a richiesta)')
w = boot(); await sleep(300); w.eval("S.tab='impostazioni';render()"); await sleep(20)
ok(/Turni in altri reparti/.test(w.document.querySelector('#main').textContent) && w.document.querySelectorAll('[data-ambspot]:checked').length === 2, 'OBI e PS pediatrico nella sezione "altri reparti"')
w.prompt = () => "Medicina d'urgenza"; w.document.querySelector('#addSpot').click(); await sleep(20)
const mu = w.eval("S.cfg.ambienti.find(a=>a.nome===\"Medicina d'urgenza\")")
ok(mu && mu.spot && mu.turni.length === 2, 'reparto aggiunto con turni giorno e notte: ' + mu.id)
const qi = w.document.querySelector(`[data-amb="${w.eval('S.cfg.ambienti.length-1')}"][data-k="quota"]`); qi.value = '6'; qi.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
w.eval("S.month='2027-02';S.tab='mese';render()"); await sleep(20)
ok(w.eval(`quotaDi('2027-02','${mu.id}')`) === 6 && w.document.querySelectorAll('[data-quota]').length === 3, 'quota abituale usata nel mese e nella barra')
w.eval("clearGenerated('2027-02-01','2027-02-28');generate({from:'2027-02-01',to:'2027-02-28'})")
ok(w.eval(`assegnatiDi('2027-02','${mu.id}')`) > 0 && w.eval(`assegnatiDi('2027-02','${mu.id}')`) <= 6, 'il generatore usa la quota del nuovo reparto: ' + w.eval(`assegnatiDi('2027-02','${mu.id}')`))
w.eval("S.tab='servizi';render()"); await sleep(20)
ok(w.document.querySelector(`[data-rotadd="${mu.id}"]`), 'il nuovo reparto è tra le rotazioni del mese')

console.log('Cancella i dati dal browser')
w = boot(); await sleep(300)
w.eval('filePanel()'); w.document.querySelector('#fpWipe').click(); await sleep(50)
ok(!w.localStorage.getItem('turniDesktop1') && w.__wiped, 'copia del browser cancellata (poi l\'app si ricarica vuota)')

console.log('Voci della griglia personalizzabili')
w = boot(); await sleep(300)
ok(w.eval("S.cfg.voci.map(v=>v.k).join()") === 'rep,disp,rx,corso', 'file vecchio: le quattro voci di prima')
w.eval("S.tab='impostazioni';render()"); await sleep(20)
{let n = 0; w.prompt = () => (n++ ? 'S' : 'Supporto sala gessi'); w.document.querySelector('#addVoce').click(); await sleep(20)}
const vk = w.eval("S.cfg.voci[S.cfg.voci.length-1].k")
ok(w.eval("S.cfg.voci.length") === 5 && w.eval(`XV['${vk}'][0]`) === 'S', 'voce aggiunta')
const vc = w.document.querySelector(`[data-voce="4|colore"]`); vc.value = '#00ff00'; vc.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
w.eval(`(()=>{const p=S.staff[0];const c=getC(p.id,'2026-12-03')||{};setCell(p.id,'2026-12-03',{...c,x:{...(c.x||{}),'${vk}':true}})})()`)
w.eval("S.month='2026-12';S.tab='mese';render()"); await sleep(20)
const vtd = w.document.querySelector(`td.c[data-p="${w.eval('S.staff[0].id')}"][data-d="2026-12-03"]`)
ok(/S/.test(vtd.textContent) && /#00ff00|rgb\(0, 255, 0\)/.test(vtd.getAttribute('style')), 'sigla e colore nella cella')
w.eval("S.tab='anno';render()"); await sleep(20)
ok(/Supporto sala gessi/.test(w.document.querySelector('#main').textContent), 'contata in Anno ed equità')
w.eval("S.tab='impostazioni';render()"); await sleep(20); w.document.querySelector('[data-delvoce="0"]').click(); await sleep(20)
ok(!w.eval("'rep' in XV") && w.eval("Object.values(S.plan).every(r=>Object.values(r).every(c=>!c.x||!c.x.rep))"), 'voce eliminata, segni tolti dalle celle')
w = boot(() => {}); await sleep(300); w.document.querySelector('#suNew').click(); w.document.querySelector('#suName').value = 'Prova'; w.document.querySelector('#suGo').click(); await sleep(30)
ok(w.eval('S.cfg.voci.length') === 0, 'reparto nuovo: nessuna voce predefinita')

console.log('Postazioni del giorno configurabili')
w = boot(); await sleep(300)
ok([...w.document.querySelectorAll('#tabs button')].some(b => b.textContent === 'Sale del giorno'), 'file vecchio: scheda "Sale del giorno" attiva')
w.eval("S.tab='impostazioni';render()"); await sleep(20)
const pn = w.document.querySelector('[data-pg="nome"]'); pn.value = 'Settori'; pn.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
ok([...w.document.querySelectorAll('#tabs button')].some(b => b.textContent === 'Settori'), 'nome della scheda modificabile')
const pd = w.document.querySelector('[data-pg="divide"]'); pd.checked = false; pd.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
ok(w.eval("JSON.stringify(halvesOf(T['PS|8/20']))") === '["h1"]', 'turni lunghi non divisi se spento')
const po = w.document.querySelector('[data-pg="on"]'); po.checked = false; po.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(20)
ok(![...w.document.querySelectorAll('#tabs button')].some(b => b.dataset.tab === 'sale') && !w.eval("validate('2026-12').some(x=>x.rule==='postazioni')"), 'spento: scheda nascosta e nessun avviso')
w = boot(() => {}); await sleep(300); w.document.querySelector('#suNew').click(); w.document.querySelector('#suName').value = 'Medicina'; w.document.querySelector('#suGo').click(); await sleep(30)
ok(![...w.document.querySelectorAll('#tabs button')].some(b => b.dataset.tab === 'sale'), 'reparto nuovo: postazioni del giorno spente')

console.log('Tutte le schede')
w = boot(); await sleep(300); w.document.querySelector('#fpClose')?.click()
for (const k of ['mese', 'servizi', 'persona', 'assenze', 'sale', 'anno', 'personale', 'impostazioni']) { w.document.querySelector(`[data-tab="${k}"]`).click(); await sleep(20); ok(w.document.querySelector('#main').textContent.length > 200, 'vista ' + k) }
w.document.querySelector('[data-tab="personale"]').click(); await sleep(20); w.document.querySelector('[data-det]').click(); await sleep(20)
ok(w.document.querySelector('#pd104') && w.document.querySelector('#pd150') && w.document.querySelector('[data-l="nottiFila"]'), 'dettagli: L.104, 150 ore, notti di fila')

console.log('\nErrori JS:', errors.length ? errors : 'nessuno')
const failed = checks.filter(c => !c[0]).length
console.log(`${checks.length - failed}/${checks.length} controlli superati`)
process.exit(failed || errors.length ? 1 : 0)
