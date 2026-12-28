#!/usr/bin/env python3
"""Rigenera le immagini della guida (app/guida/*.webp) da un reparto inventato. Uso: python3 tools/immagini_guida.py
Serve: pip install playwright pillow; playwright install chromium. Solo nomi di fantasia: mai aprire qui un file vero."""
import asyncio, io, os, pathlib
from PIL import Image
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / 'app' / 'guida'
DEMO = (R / 'test' / 'demo.json').read_text(encoding='utf-8')
REPARTO = r"""(()=>{
 blankState('Medicina (esempio)');S.month='2027-02';FS.firstRun=false;$('#modal').classList.remove('open');
 const R=S.cfg.ambienti[0];R.nome='Medicina';R.fabbisogno={feriale:{M:4,P:3,N:2},festivo:{M:3,P:3,N:2}};
 S.cfg.festivi.patrono={data:'',nome:''};
 const N=['Bianchi Laura','Conti Paolo','Costa Elena','Esposito Marco','Ferrari Giulia','Fontana Luca','Galli Sara','Greco Andrea','Leone Marta','Longo Davide','Marini Chiara','Moretti Fabio','Ricci Anna','Rinaldi Matteo','Serra Irene','Villa Simone'];
 S.staff=N.map((x,i)=>{const [cognome,nome]=x.split(' ');return{id:'e'+i,nome,cognome,profilo:'Infermiere',pct:[4,11].includes(i)?80:100,comp:[],ambienti:[R.id],noNotti:i===8,no12:false,pref:i===2?'mattino':'',note:'',ptTipo:'orizzontale',vincoli:[],limiti:{},post:{pref:[],escl:[]},compDate:{},noteGen:''}});
 S.absences=[{id:'a1',pid:'e1',type:'F',from:'2027-02-08',to:'2027-02-14',stato:'approvata'},{id:'a2',pid:'e6',type:'F',from:'2027-02-22',to:'2027-02-28',stato:'approvata'},{id:'a3',pid:'e9',type:'CO',from:'2027-02-17',to:'2027-02-17',stato:'approvata',note:'corso BLSD'},{id:'a4',pid:'e12',type:'PR',from:'2027-02-19',to:'2027-02-19',stato:'richiesta',note:'email del 20/01'}];
 S.wishes=[{id:'w1',pid:'e0',type:'libero',date:'2027-02-13',note:'compleanno'},{id:'w2',pid:'e3',type:'noNotte',date:'2027-02-10',note:''},{id:'w3',pid:'e14',type:'mattino',date:'2027-02-16',note:''}];
 migrateCfg();index();applyAbsences();S.tab='mese';render()})()"""
async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--lang=it-IT'], env={**os.environ, 'LANGUAGE': 'it', 'LANG': 'it_IT.UTF-8'}); pg = await b.new_page(viewport={'width': 1300, 'height': 940}, locale='it-IT'); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def foto(nome, sel=None, clip=None):
            await pg.evaluate("document.getElementById('appVer').textContent=''")  # le immagini valgono per più versioni
            await pg.wait_for_timeout(250)
            raw = await (pg.locator(sel).first.screenshot() if sel else pg.screenshot(**({'clip': clip} if clip else {})))
            Image.open(io.BytesIO(raw)).convert('RGB').save(OUT / f'{nome}.webp', quality=82, method=6)
        async def vista(js): await pg.evaluate(js)
        chiudi = "$('#modal').classList.remove('open');$('#modalBox').classList.remove('wide');closePicker();$('#side').classList.remove('open')"
        await pg.goto((R / 'app' / 'index.html').as_uri()); await pg.wait_for_timeout(500)
        await foto('avvio', '#modalBox')
        await vista(REPARTO)
        await vista("FS.file={name:'Turni_Medicina.json',createWritable:async()=>({write(){},close(){}})};FS.dir={name:'Copie turni',getFileHandle:async()=>FS.file};FS.last=new Date(2027,0,20,9,41);saveBadge()")
        await vista("S.tab='impostazioni';render()")
        await foto('servizi', "#main .card:has(> h3:text('Servizi / ambienti del reparto'))")
        await vista("S.tab='personale';render();scrollTo(0,0)"); await foto('personale', clip={'x': 0, 'y': 0, 'width': 1300, 'height': 520})
        await vista("personDetail('e8')"); await foto('dettagli', '#modalBox'); await vista(chiudi)
        await vista("S.tab='assenze';render();scrollTo(0,0)"); await foto('assenze', clip={'x': 0, 'y': 0, 'width': 1300, 'height': 860})
        await vista("S.tab='mese';render();openGenerate()"); await foto('genera', '#modalBox')
        await vista("generate({from:'2027-02-01',to:'2027-02-28',respectWishes:true,completaOre:true,migliora:true});" + chiudi + ";render()")
        await foto('mese')
        await pg.locator('td.c[data-p="e5"][data-d="2027-02-11"]').click(); await foto('cella', '#picker'); await vista(chiudi)
        await vista("setCell('e3','2027-02-04',{c:'P',a:'REP',src:'man'});setCell('e3','2027-02-05',{c:'M',a:'REP',src:'man'});render();openSide()"); await foto('avvisi', '#side'); await vista(chiudi)
        await vista("exportXls()"); await foto('esporta', '#modalBox'); await vista(chiudi)
        await vista("filePanel()"); await foto('salvataggio', '#modalBox'); await vista(chiudi)
        await vista("S.tab='anno';S.annoY='2027';render()"); await foto('equita', "#main .card:has(> h3:text('Equità'))")
        await vista("FS.file=null"); await pg.evaluate("j=>localStorage.setItem('turniDesktop1',j)", DEMO); await pg.reload(); await pg.wait_for_timeout(500)
        await vista("(()=>{" + chiudi + ";S.cfg.cambioOra='14:00';S.tab='sale';S.saleDay='2026-12-21';autoSale(S.saleDay);salePeople(S.saleDay)[3].c.lav='8-10 farmacia';render()})()")
        await foto('schema', '#main .gs')
        print('errori', errs); await b.close()
    for f in sorted(OUT.glob('*.webp')): print(f.name, Image.open(f).size, f.stat().st_size // 1024, 'KB')
asyncio.run(main())
