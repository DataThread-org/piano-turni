import asyncio,subprocess,sys
from playwright.async_api import async_playwright
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FPS,DUR=30,58
async def main(prova):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--allow-file-access-from-files']); pg=await b.new_page(viewport={'width':1920,'height':1080}); await pg.goto('file://'+os.getcwd()+'/film.html'); await pg.evaluate('ready')
    if prova:
      for i,t in enumerate([17.45,23.65,47.8,48.3,51.95,56]): await pg.evaluate(f'seek({t})'); await pg.screenshot(path=f'p{i}.jpg',type='jpeg',quality=85)
      return
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',str(FPS),'-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','tmp.mp4'],stdin=subprocess.PIPE)
    last=None;prev=None;n=0
    for f in range(FPS*DUR):
      st=await pg.evaluate(f"seek({f/FPS});document.body.innerHTML.length+'|'+[...document.querySelectorAll('.a,#url,#urlt,#pill,#txt,#pag img')].map(e=>e.style.cssText+(e.id==='urlt'||e.id==='txt'?e.innerHTML:'')).join('~')")
      if st!=prev: last=await pg.screenshot(type='jpeg',quality=92);prev=st;n+=1
      ff.stdin.write(last)
    ff.stdin.close();assert ff.wait()==0;print('fotogrammi disegnati',n);await b.close()
asyncio.run(main(len(sys.argv)>1))
