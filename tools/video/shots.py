import asyncio,re,subprocess,time
from playwright.async_api import async_playwright
import os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=os.path.abspath('../..');shutil.copy(R+'/app/icons/icon-512.png','.')
REP=re.search(r'REPARTO = r"""(.*?)"""',open(R+'/tools/immagini_guida.py').read(),re.S).group(1)
srv=subprocess.Popen(['python3','-m','http.server','8097','-d',R+'/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--lang=it-IT'],env={'LANGUAGE':'it','LANG':'it_IT.UTF-8','PATH':'/usr/bin:/bin'})
    c=await b.new_context(viewport={'width':1067,'height':517},device_scale_factor=1.5,locale='it-IT'); pg=await c.new_page()
    await pg.goto('http://localhost:8097/'); await pg.wait_for_timeout(700)
    v="document.getElementById('appVer').textContent='';"
    box="(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})"
    await pg.evaluate(v+"INSTALL={prompt(){},userChoice:Promise.resolve({})};installBox()"); await pg.screenshot(path='a.png'); print('inst',await pg.evaluate(box+"('#suInstGo')"))
    await pg.evaluate("IS_APP_=1;window.matchMedia=()=>({matches:true});setupScreen()"); await pg.screenshot(path='b.png'); print('open',await pg.evaluate(box+"('#suOpen')"),'new',await pg.evaluate(box+"('#suNew')"))
    await pg.click('#suNew'); await pg.fill('#suName','Medicina'); await pg.screenshot(path='c.png'); print('go',await pg.evaluate(box+"('#suGo')"))
    c=await b.new_context(viewport={'width':1280,'height':620},device_scale_factor=1.25,locale='it-IT'); pg=await c.new_page()
    await pg.goto('http://localhost:8097/'); await pg.wait_for_timeout(700); await pg.evaluate(REP)
    await pg.evaluate("generate({from:'2027-02-01',to:'2027-02-28',respectWishes:true,completaOre:true,migliora:true});FS.file={name:'Turni_Medicina.json',createWritable:async()=>({write(){},close(){}})};FS.last=new Date(2027,0,20,9,41);save=()=>{};$('#modal').classList.remove('open');render();saveBadge();FS.dirty=false;saveBadge();"+v)
    await pg.screenshot(path='d.png'); print('bFile',await pg.evaluate(box+"('#bFile')"),'fileName',await pg.evaluate(box+"('#fileName')"))
    src=open(R+'/app/index.html').read(); css=re.search(r"b\.style\.cssText='([^']+)'",src).group(1); inner=re.search(r"b\.innerHTML='(<span>È disponibile.*?)';\n",src,re.S).group(1).replace('\\"','"')
    await pg.evaluate("([c,h])=>{const b=document.createElement('div');b.style.cssText=c;b.innerHTML=h;document.body.appendChild(b)}",[css,inner]); await pg.screenshot(path='e.png'); print('upd',await pg.evaluate(box+"('#updGo')"))
    print('feed',await pg.evaluate(box+"('#bFeed')")); await pg.evaluate("document.body.lastElementChild.remove();openFeedback()"); await pg.screenshot(path='f.png'); print('form',await pg.evaluate(box+"('#fbForm')"))
    await b.close()
asyncio.run(main());srv.kill()
