// Coerenza della versione (index.html, sw.js, package.json) e rifiuto dei file salvati da un'app più nuova.
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')
const html = rd('app/index.html'), sw = rd('app/sw.js'), pkg = JSON.parse(rd('package.json'))
const J = rd('test/demo.json'); let n = 0, ok = 0
const t = (c, m) => { n++; if (c) ok++; console.log((c ? 'OK  ' : 'KO  ') + m) }
const vHtml = html.match(/APP_VERSION='([^']+)'/)?.[1], vSw = sw.match(/VERSION = '([^']+)'/)?.[1]
t(vHtml && vHtml === vSw && vHtml === pkg.version, `versione uguale ovunque (html ${vHtml}, sw ${vSw}, package ${pkg.version})`)
t(!/Cuneo|DEA · Pronto|DHIS2/i.test(html), 'nessun riferimento locale o alla versione online nell\'HTML')
const boot = ls => { const d = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/', pretendToBeVisual: true,
  beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true;if(ls)w.localStorage.setItem('turniDesktop1',ls)} }); return d.window }
await new Promise(r => setTimeout(r, 50))
let w = boot(J); await new Promise(r => setTimeout(r, 300))
const p = w.eval('payload()')
t(p.versione === 1 && p.appVersione === vHtml, 'il file salvato riporta formato e versione dell\'app')
t(w.document.getElementById('appVer').textContent === 'v' + vHtml, 'versione visibile nell\'intestazione')
const nuovo = JSON.stringify({ ...JSON.parse(J), app: 'turni-desktop', versione: 99, dati: JSON.parse(J).dati || JSON.parse(J) })
w = boot(nuovo); await new Promise(r => setTimeout(r, 300))
t(w.eval('S.staff.length') === 0, 'un file di formato più nuovo non viene caricato')
t(w.eval('tooNew({app:"turni-desktop",versione:1})') === false && w.eval('tooNew({app:"turni-desktop"})') === false, 'i file attuali e quelli senza versione si aprono')
console.log(`${ok}/${n}`); process.exit(ok === n ? 0 : 1)
