"""Roblox style renderer (kit v7).
  stills: render.py ep.js W H outdir t1 t2 ...   (check framing before any full render; prints OVERLAP warnings)
  video : render.py ep.js W H out.mp4            (pipes JPEG frames straight into ffmpeg; FPS from the episode, v7 default 30)
Needs `python3 -m http.server 8767` running in this folder. ~14 s per 1080x1920 frame on 2 CPUs.
Parallel halves: START=0 END=n/2 ... and START=n/2 END=n ..., then concat. EX='&ao=0&msaa=2' = faster (~12 s/frame at 720x1280).
STRICT=1: stop the video render at the first overlap warning (use it on the final render)."""
import sys, os, time, base64, asyncio, subprocess
from playwright.async_api import async_playwright
EX, PORT = os.environ.get('EX', ''), os.environ.get('PORT', '8767')
ep, W, H, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
times = [float(x) for x in sys.argv[5:]]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])
        pg = await b.new_page(viewport={'width': 400, 'height': 400})
        pg.on('pageerror', lambda e: print('PAGEERR', e, flush=True))
        pg.on('console', lambda m: print('LOG', m.text, flush=True) if m.type in ('error', 'warning') else None)
        await pg.goto(f'http://localhost:{PORT}/page.html?ep={ep}&w={W}&h={H}{EX}', timeout=600000)
        await pg.wait_for_function('window.ready===true', timeout=600000)
        dur, fps = await pg.evaluate('window.DURATION'), await pg.evaluate('window.FPS')
        grab = lambda t: pg.evaluate(f'window.shot({t})')
        warns = set()
        async def check():
            for w in await pg.evaluate('window.lastCheck || []'):
                key = w.split(' ', 1)[1]
                if key not in warns: warns.add(key); print('OVERLAP', w, flush=True)
            return warns
        if times:
            os.makedirs(out, exist_ok=True)
            for t in times:
                t0 = time.time(); d = await grab(t); await check()
                open(os.path.join(out, f't{t:05.2f}.jpg'), 'wb').write(base64.b64decode(d.split(',')[1])); print(t, f'{time.time()-t0:.1f}s', flush=True)
        else:
            tmp = out.replace('.mp4', '.part.mp4')
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tmp], stdin=subprocess.PIPE)
            n = int(round(dur * fps)); t0 = time.time()
            for i in range(int(os.environ.get('START', 0)), int(os.environ.get('END', n))):
                d = await grab(i / fps); ff.stdin.write(base64.b64decode(d.split(',')[1]))
                if await check() and os.environ.get('STRICT'): print('STOPPED: fix the overlap first', flush=True); ff.stdin.close(); ff.wait(); await b.close(); sys.exit(2)
                if (i + 1) % 15 == 0: print(f'{i+1}/{n} {(time.time()-t0)/(i+1):.2f}s/frame', flush=True)
            ff.stdin.close()
            if ff.wait() == 0: os.replace(tmp, out); print('DONE', out, flush=True)
        await b.close()
asyncio.run(main())
