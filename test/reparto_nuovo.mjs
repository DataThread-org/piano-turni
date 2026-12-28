// Un reparto qualsiasi, creato da zero: nessun residuo del pronto soccorso e "Chi è dove" con i nomi.
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(new URL('../app/index.html',import.meta.url),'utf8');let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)}
const w=new JSDOM(html,{runScripts:'dangerously',url:'http://localhost/',pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.confirm=()=>true}}).window;await new Promise(r=>setTimeout(r,300))
const run=c=>w.eval(c),txt=()=>w.document.querySelector('#main').textContent
run(`blankState('Chirurgia');index();S.month='2027-02';S.cfg.ambienti[0].fabbisogno={feriale:{M:3,P:3,N:2},festivo:{M:3,P:3,N:2}};S.staff=[...Array(14)].map((_,i)=>({id:'x'+i,nome:'N',cognome:'Zeta'+i,profilo:'',pct:100,comp:[],ambienti:['REP'],vincoli:[],limiti:{},post:{pref:[],escl:[]},compDate:{},note:'',pref:''}));migrateCfg();index();generate({from:'2027-02-01',to:'2027-02-28',respectWishes:true,completaOre:true,migliora:false})`)
t(run("validate().filter(x=>x.grav==='b'&&x.pid).length")===0,'bozza senza regole violate sulle persone')
t(run("validate().filter(x=>x.grav==='b'&&!x.pid).length")<=11,'turni scoperti segnalati, al massimo il 5%')
run("S.tab='servizi';render()");t((txt().match(/Zeta\d+/g)||[]).length>=8&&!/Assegna le postazioni/.test(txt()),'"Chi è dove" con i nomi, senza postazioni')
let r='';for(const k of ['mese','servizi','persona','assenze','anno','personale']){run(`S.tab='${k}';render()`);r+=txt()}t(!/Pronto Soccorso|\bPS\b|OBI|DEA/.test(r),'nessun riferimento al pronto soccorso')
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
