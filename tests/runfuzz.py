import asyncio, subprocess, time, sys
from playwright.async_api import async_playwright
root=sys.argv[1] if len(sys.argv)>1 else '/home/claude/w/proj/dbgame'
srv=subprocess.Popen(['python3','-m','http.server','8123','-d',root],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':960,'height':540})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto('http://localhost:8123/index.html')
        for i in range(60):
            await pg.wait_for_timeout(1000)
            if await pg.evaluate("!!(DB.Game && DB.Game.scene===DB.Scenes.title)"): break
        await pg.wait_for_timeout(2000)
        await pg.evaluate(('window.__modes=' + (sys.argv[4] if len(sys.argv)>4 else '["campaign"]') + ';') + open('/home/claude/w/'+sys.argv[2]).read()); await pg.wait_for_timeout(500)
        print(await pg.evaluate('window.'+sys.argv[3]+'')); print(errs[:8]); await b.close()
asyncio.run(main()); srv.kill()
