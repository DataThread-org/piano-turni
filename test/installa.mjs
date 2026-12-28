// Prima schermata del sito: pulsante di installazione, conferma, alternative.
import { JSDOM } from 'jsdom'; import fs from 'node:fs'
const html=fs.readFileSync(new URL('../app/index.html',import.meta.url),'utf8')
let n=0,ok=0;const t=(c,m)=>{n++;if(c)ok++;console.log((c?'OK  ':'KO  ')+m)},wait=ms=>new Promise(r=>setTimeout(r,ms))
const boot=(url,fs=true)=>new JSDOM(html,{runScripts:'dangerously',url,pretendToBeVisual:true,beforeParse(w){w.TextEncoder=TextEncoder;w.Blob=Blob;w.scrollTo=()=>{};w.matchMedia=()=>({matches:false});if(fs){w.showSaveFilePicker=()=>{};w.indexedDB={open(){const r={};setTimeout(()=>r.onerror?.({}),0);return r}}}}}).window
let w=boot('http://localhost/');await wait(300);w.eval("if(!document.querySelector('#suInst'))setupScreen()");const q=s=>w.document.querySelector(s)
t(/Preparo/.test(q('#suInst').textContent)&&!!q('#suOpen')&&!!q('#suNew'),'sito: installazione in primo piano, uso nel browser possibile')
let chiesto=0;const e=new w.Event('beforeinstallprompt',{cancelable:true});e.prompt=()=>{chiesto++};e.userChoice=Promise.resolve({outcome:'accepted'});w.dispatchEvent(e)
t(!!q('#suInstGo'),'quando il browser lo permette compare il pulsante');q('#suInstGo').click();await wait(20);t(chiesto===1,'un clic apre la conferma del browser')
w.dispatchEvent(new w.Event('appinstalled'));t(/Fatto/.test(q('#suInst').textContent)&&/menu Start/.test(q('#suInst').textContent),'dopo l\'installazione dice dove trovarla')
w=boot('http://localhost/');await wait(300);w.eval("if(!document.querySelector('#suInst'))setupScreen();INST_ATTESA=false;installBox()");t(/già installato/.test(w.document.querySelector('#suInst').textContent),'se il browser non propone l\'installazione, spiega cosa fare')
w=boot('http://localhost/',false);await wait(300);t(/Edge o Google Chrome/.test(w.document.querySelector('#suInst').textContent),'altri browser: rimanda a Edge o Chrome')
w=boot('file:///x/index.html',false);await wait(300);t(!w.document.querySelector('#suInst')&&!!w.document.querySelector('#suOpen'),'dallo zip: nessuna proposta di installazione')
console.log(`${ok}/${n}`);process.exit(ok===n?0:1)
