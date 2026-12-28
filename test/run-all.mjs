// Esegue tutti i test (smoke + test dei passi). Uso: npm test
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
const dir = new URL('.', import.meta.url).pathname
const files = ['smoke_desktop.mjs', 'versione.mjs', 'guida.mjs', 'installa.mjs', 'reparto_nuovo.mjs', ...fs.readdirSync(dir).filter(f => /^passo\d+\.mjs$/.test(f)).sort()]
let failed = 0
for (const f of files) {
  const r = spawnSync(process.execPath, [dir + f], { encoding: 'utf8' })
  const out = (r.stdout || '') + (r.stderr || '')
  const bad = r.status !== 0 || /✗|^FAIL|^KO/m.test(out) || /^\s*(\d+)\/(\d+)\s*$/m.test(out) && (([, a, b]) => a !== b)(out.match(/^\s*(\d+)\/(\d+)\s*$/m))
  console.log((bad ? 'FAIL ' : 'ok   ') + f + (bad ? '\n' + out.split('\n').filter(l => /✗|FAIL|KO|Error/.test(l)).slice(0, 10).join('\n') : ''))
  if (bad) failed++
}
console.log(failed ? `${failed} file con errori` : 'Tutti i test superati')
process.exit(failed ? 1 : 0)
