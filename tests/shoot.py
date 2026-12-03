# Arnés de capturas: abre el juego en Chromium sin interfaz y ejecuta pasos.
# Uso: shoot.py '<json pasos>' [raiz]   pasos: ["eval:código", "wait:ms", "shot:nombre", "key:Code", "down:Code", "up:Code"]
import asyncio, subprocess, time, sys, json, socket
from playwright.async_api import async_playwright
steps = json.loads(sys.argv[1]); root = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/w/proj/dbgame'
s = socket.socket(); s.bind(('', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox']); pg = await b.new_page(viewport={'width': int(sys.argv[3]) if len(sys.argv) > 3 else 960, 'height': int(sys.argv[4]) if len(sys.argv) > 4 else 540}); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_NAME' not in m.text and 'fonts' not in m.text else None)
        await pg.goto(f'http://localhost:{port}/index.html')
        for i in range(90):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("!!(window.DB && DB.Game && DB.Game.state && DB.Game.state !== 'loading')"): break
        await pg.wait_for_timeout(600)
        for st in steps:
            k, _, v = st.partition(':')
            if k == 'file': k, v = 'eval', open(v).read()
            if k == 'eval':
                r = await pg.evaluate(v)
                if r is not None: print('>>', r)
            elif k == 'wait': await pg.wait_for_timeout(int(v))
            elif k == 'shot': await pg.screenshot(path=f'/home/claude/w/shots/{v}.png')
            elif k == 'key': await pg.keyboard.press(v)
            elif k == 'down': await pg.keyboard.down(v)
            elif k == 'up': await pg.keyboard.up(v)
        print('\n'.join(errs[:10]) or 'sin errores'); await b.close()
try: asyncio.run(main())
finally: srv.kill()
