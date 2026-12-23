"""Gera public/cena/*.webp com o próprio renderizador. Uso: python3 qa/gerar-cena.py (rode de novo se a cena, a paleta ou enquadre.js mudar)"""
import base64, functools, http.server, io, pathlib, shutil, subprocess, tempfile, threading
from PIL import Image
from playwright.sync_api import sync_playwright
raiz=pathlib.Path(__file__).resolve().parent.parent; tmp=pathlib.Path(tempfile.mkdtemp())
for n in ('src','public'): shutil.copytree(raiz/n,tmp/n)
for n in ('astro.config.mjs','package.json'): shutil.copy(raiz/n,tmp/n)
(tmp/'node_modules').symlink_to((raiz/'node_modules').resolve())
shutil.rmtree(tmp/'src/pages'); (tmp/'src/pages').mkdir()
(tmp/'src/pages/index.astro').write_text('''<!doctype html><html><body><canvas id="c"></canvas><script>
import { montar } from '../scripts/cena/palco.js'; import { astro } from '../scripts/cena/astro.js'; import { comodosAcesos } from '../scripts/cena/acesos.js'; import { agora, mudar, PARADAS } from '../lib/dia.js';
const p = montar(document.querySelector('#c'), { astro, comodosAcesos, guardar: true, sombra: 4096 });
window.foto = (hora, paisagem) => { const s = paisagem ? 44 : 52, W = (paisagem ? 38 : 21) * s, H = 16.4 * s; mudar(PARADAS[hora]);
  p.medir({ modo: paisagem ? 'paisagem' : 'retrato', s, ox: (paisagem ? 24 : 10) * s, oy: 9.4 * s, w: Math.round(W), h: Math.round(H), horizonte: paisagem ? 9.6 : 7.4, raio: paisagem ? .95 : 1, teto: 8, palma: paisagem ? .92 : 1, arco: [paisagem ? 5.5 : 5.1, 3.05], topo: paisagem ? 7.6 : 6.4 }, 2);
  p.pintar(agora(), 0); return document.querySelector('#c').toDataURL('image/png'); };
</script></body></html>''')
subprocess.run(['npx','astro','build'],cwd=tmp,check=True,capture_output=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',5410),functools.partial(H,directory=str(tmp/'dist'))); threading.Thread(target=s.serve_forever,daemon=True).start()
fora=raiz/'public/cena'; fora.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']); pg=b.new_page(); pg.goto('http://127.0.0.1:5410/index.html'); pg.wait_for_function('!!window.foto')
    for h in ('manha','meiodia','tarde','noite'):
        for o in ('retrato','paisagem'):
            im=Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f"foto('{h}',{'true' if o=='paisagem' else 'false'})").split(',')[1]))).convert('RGBA'); im=im.resize((im.width//2,im.height//2),Image.LANCZOS)
            f=fora/f'{h}-{o}.webp'; im.save(f,quality=62,alpha_quality=80,method=6); print(f.name,im.size,f.stat().st_size//1024,'KB')
    b.close()
shutil.rmtree(tmp)
