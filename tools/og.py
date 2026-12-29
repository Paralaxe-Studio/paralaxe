"""Imagens de compartilhamento (WhatsApp, Google, redes): assets/og/<ramo>.jpg e one.jpg.
Rode depois de `npm start`, quando mudar foto, cor ou nome de um ramo:  python3 tools/og.py"""
import json, os, subprocess
from playwright.sync_api import sync_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dados = json.loads(subprocess.check_output(["node", "-e", """
const r=require('./content/ramos.pt.js'), o=require('./content/one.pt.js');
console.log(JSON.stringify([{key:'one',foto:'salao',cor:'#fed301',titulo:'O app de gestão do seu ramo'},
 ...o.niches.map(n=>({key:n.key,foto:n.key,cor:n.color,titulo:'Sistema para '+r[n.key].para}))]))"""], cwd=RAIZ))
os.makedirs(f"{RAIZ}/assets/og", exist_ok=True)
HTML = """<link rel=stylesheet href=/assets/fonts.css><style>*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;overflow:hidden;background:{cor};color:#050505;font-family:'Space Grotesk';position:relative}}
.m{{position:absolute;left:56px;top:52px;display:flex;align-items:center;gap:16px;font:700 30px 'Space Grotesk'}}.m img{{width:56px;border-radius:14px}}
h1{{position:absolute;left:56px;top:168px;width:560px;font-size:{tam}px;line-height:1;letter-spacing:-.035em;text-wrap:balance}}
p{{position:absolute;left:56px;bottom:52px;font:600 27px Inter;background:#050505;color:#f4f3ee;padding:16px 24px;border-radius:14px}}
.t{{position:absolute;left:640px;top:96px;width:800px;border:12px solid #121214;border-radius:22px;box-shadow:0 40px 60px rgba(0,0,0,.35)}}
.c{{position:absolute;right:44px;bottom:-60px;width:220px;border:9px solid #121214;border-radius:34px;box-shadow:0 30px 50px rgba(0,0,0,.45)}}</style>
<div class=m><img src=/assets/one-mark.svg>Paralaxe One</div><h1>{titulo}</h1><p>7 dias grátis, sem cartão</p><img class=t src=/assets/one-telas/{foto}.webp><img class=c src=/assets/one-telas/celular/{foto}.webp>"""
with sync_playwright() as p:
    nav = p.chromium.launch(**({"executable_path": "/usr/bin/google-chrome", "args": ["--no-sandbox"]} if os.path.exists("/usr/bin/google-chrome") else {}))
    pg = nav.new_page(viewport={"width": 1200, "height": 630})
    pg.goto("http://127.0.0.1:4173/robots.txt")
    for d in dados:
        tam = 62 if len(d["titulo"]) > 34 else 76
        d["titulo"] = d["titulo"].replace("lava-jato", "<span style=white-space:nowrap>lava-jato</span>")
        pg.set_content(HTML.format(tam=tam, **d)); pg.wait_for_load_state("networkidle"); pg.evaluate("document.fonts.ready")
        pg.screenshot(path=f"{RAIZ}/assets/og/{d['key']}.jpg", type="jpeg", quality=82)
    nav.close()
