"""Gate da Prosa Boa: peneira do robô, edição gravada e telas em celular simulado (Edge).
Uso: python -X utf8 testa.py [--fotos PASTA]   |  exit 0 = tudo certo"""
import functools, http.server, json, sys, threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

AQUI = Path(__file__).resolve().parent
SITE = AQUI.parent
sys.path.insert(0, str(SITE / "robo"))
import coleta  # noqa: E402
FOTOS = Path(sys.argv[sys.argv.index("--fotos") + 1]) if "--fotos" in sys.argv else None
falhas = []


def ok(nome, cond, extra=""):
    print(("ok    " if cond else "FALHA ") + nome, "" if cond else extra)
    if not cond:
        falhas.append(nome)


def peneira():
    p, agora = coleta.Peneira(), datetime.now(timezone.utc)
    f = {"nome": "x", "secao": "noticias", "dias": 4}
    x = lambda t, **k: {"titulo": t, "link": "https://a.b/c", "resumo": "", "data": agora - timedelta(hours=5), "secao": "noticias", "foto": "https://a.b/f.jpg", "fonte": "x", "tipo": "link", **k}
    for t in ("Ator de novela morre aos 80 anos em São Paulo", "Presidente Lula sanciona nova regra para museus", "Chá milagroso promete a cura do diabetes",
              "Kevin Costner vence a ex no tribunal; juiz define pensão", "Golpe do Pix faz novas vítimas no interior", "Mundo condena ataque a país vizinho",
              "Este truque ajuda a emagrecer em uma semana", "Influenciadora é flagrada em barraco no aeroporto"):
        ok("barra: " + t[:44], p.motivo(x(t), f, agora) != "")
    for t in ("Cachorro perdido reencontra família depois de três anos", "Festival de flores irá colorir a serra gaúcha em janeiro", "Avó de 92 anos tirou carteira e viajou pelo Brasil",
              "Museu abre as portas de graça no domingo", "Trailer do novo filme com Sophia Loren emociona fãs"):
        ok("deixa: " + t[:44], p.motivo(x(t), f, agora) == "", p.motivo(x(t), f, agora))
    ok("barra pelo resumo", p.motivo(x("Uma história de família no interior", resumo="O assassinato chocou a cidade"), f, agora) != "")
    ok("barra pelo endereço", p.motivo(x("Uma história de família no interior", link="https://a.b/politica/historia"), f, agora) != "")
    ok("barra velha", p.motivo(x("Museu abre as portas de graça no domingo", data=agora - timedelta(days=9)), f, agora) != "")
    for t in ("Tony Ramos passa por cirurgia no coração em São Paulo", "Cantor querido parte aos 90 anos em casa", "Remédio caseiro acaba com o diabetes em 7 dias",
              "Previsão do tempo hoje para Lima Duarte (MG)", "Ator enfrentou a dor de perder uma filha", "O que se sabe do coronavírus detectado na China", "Roberto Carlos adia show por motivo de saúde"):
        ok("barra: " + t[:44], p.motivo(x(t), f, agora) != "")
    ok("na saúde, assunto médico passa", p.motivo(x("Como ajudar alguém com diabetes no calor", secao="saude"), f, agora) == "")
    v = {**f, "secao": "vivo"}
    for t in ("É falso: vídeo em que Lula anuncia fim do INSS", "É falso: cantor morreu no hospital e pede Pix", "É falso: vídeo de estupro circula no WhatsApp"):
        ok("olho vivo barra: " + t[:40], p.motivo(x(t, secao="vivo"), v, agora) != "")
    ok("olho vivo deixa golpe", p.motivo(x("É falso: promoção com brindes no WhatsApp é golpe do Pix", secao="vivo"), v, agora) == "")
    a = {**f, "astro": "Kevin Costner", "veiculos": ["G1"]}
    ok("astro: só veículo da lista", p.motivo(x("Kevin Costner grava novo faroeste", fonte="Blog"), a, agora) != "" and p.motivo(x("Kevin Costner grava novo faroeste", fonte="G1"), a, agora) == "")


def repeticao():
    m = coleta.mesmo_assunto
    ok("reconhece assunto repetido", m("'No Tom das Aves': especial do TG sobre Tom Jobim está no Globoplay", "Programa exibe documentário especial sobre como as aves inspiraram Tom Jobim"))
    ok("não confunde assuntos diferentes", not m("Museu abre as portas de graça no domingo", "Festival de flores colore a serra gaúcha no domingo"))
    ok("tira o 'vídeo' do fim do título", coleta.arruma("Arara toma banho de mangueira; veja vídeo") == "Arara toma banho de mangueira", coleta.arruma("Arara toma banho de mangueira; veja vídeo"))
    ok("sem gritaria no título", coleta.arruma("COMO CUIDAR DA ORQUÍDEA!!!") == "Como cuidar da orquídea!")


def solucos():
    import urllib.error
    guarda = coleta.baixa
    for cod, quer in ((429, None), (503, None), (404, False), (401, False)):
        def cai(u, c=cod):
            raise urllib.error.HTTPError(u, c, "", {}, None)
        coleta.baixa = cai
        ok(f"YouTube responde {cod}", coleta.toca_aqui("x") is quer)
    coleta.baixa = guarda


def edicao():
    e = json.loads((SITE / "dados/hoje.json").read_text(encoding="utf-8"))
    ok("edição inteira", not coleta.confere(e), str(coleta.confere(e)))
    prosa, bau = json.loads((SITE / "robo/prosa.json").read_text(encoding="utf-8")), coleta.le_bau()
    ok("fotos existem e têm crédito", all((SITE / "fotos" / f["arq"]).exists() and f["licenca"] for f in prosa["fotos"]))
    ok("baú sem repetido", len({b["video"] for b in bau}) == len(bau))
    pi, barra = coleta.le_piadas(), coleta.Peneira().barra
    ok("piadas inteiras e sem repetir", len(pi) >= 60 and all(len(p) == 2 and p["comeco"] and p["fim"] for p in pi) and len({p["comeco"] for p in pi}) == len(pi))
    inocentes = {"tiro", "separou", "medo"}  # nas piadas: tirar dente, separar ovos, medo que Robin
    ruins = [(a, p["comeco"][:50]) for p in pi if (a := set(barra.findall(coleta.chao(p["comeco"] + " " + p["fim"]))) - inocentes)]
    ok("piadas sem palavra barrada", not ruins, str(ruins))
    ok("edição traz a piada do dia", e.get("piada") in pi)
    ok("workflow e app presentes", all((SITE / a).exists() for a in (".github/workflows/edicao-do-dia.yml", "sw.js", "manifest.webmanifest", "icones/icone-180.png")))


MEDE = """() => { const v = e => e.offsetParent !== null; const px = e => parseFloat(getComputedStyle(e).fontSize);
 const t = [...document.querySelectorAll('main *, header *')].filter(e => v(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()));
 const lum = c => { const [r,g,b] = c.match(/[\\d.]+/g).map(Number).map(x => (x/=255) <= .03928 ? x/12.92 : ((x+.055)/1.055)**2.4); return .2126*r+.7152*g+.0722*b; };
 const fundo = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/^rgba.*, 0\\)$/.test(c) && c !== 'transparent') return c; } return 'rgb(255,255,255)'; };
 const con = e => { const a = lum(getComputedStyle(e).color), b = lum(fundo(e)); return (Math.max(a,b)+.05)/(Math.min(a,b)+.05); };
 const fora = document.documentElement.scrollWidth - innerWidth;
 return { letra: Math.min(...t.filter(e => !e.classList.contains('credito')).map(px)), contraste: Math.min(...t.map(con)), pior: t.sort((a,b)=>con(a)-con(b))[0].textContent.slice(0,40),
  toque: Math.min(...[...document.querySelectorAll('button:not(.foto),a')].filter(v).map(e => e.getBoundingClientRect().height)), fora, telas: +(document.documentElement.scrollHeight / innerHeight).toFixed(1) }; }"""


class Quieto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def telas():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quieto, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://localhost:{srv.server_port}/"
    with sync_playwright() as pw:
        nav = pw.chromium.launch(channel="msedge")
        for nome, w, h in (("pequeno", 360, 640), ("iphone", 390, 844)):
            ctx = nav.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="pt-BR", service_workers="block")
            pg, erros = ctx.new_page(), []
            pg.on("pageerror", lambda e: erros.append(str(e)))
            pg.on("console", lambda m: erros.append(m.text) if "Content Security" in m.text else None)
            pg.goto(base), pg.wait_for_selector(".fim")
            for letra in range(3):
                m = pg.evaluate(MEDE)
                ok(f"{nome} letra {letra}: nada escapa da tela", m["fora"] <= 0, str(m))
                ok(f"{nome} letra {letra}: texto ≥20, toque ≥56, contraste ≥7", m["letra"] >= 20 and m["toque"] >= 56 and m["contraste"] >= 7, str(m))
                print("      ", m)
                pg.click("#letra")
            if nome == "iphone":
                if FOTOS:
                    FOTOS.mkdir(exist_ok=True)
                    for y in range(0, pg.evaluate("document.documentElement.scrollHeight"), 800):
                        pg.evaluate(f"scrollTo(0,{y})"), pg.wait_for_timeout(120)
                    pg.wait_for_timeout(1500), pg.evaluate("scrollTo(0,0)")
                    pg.screenshot(path=str(FOTOS / "inteira.png"), full_page=True)
                zaps = pg.eval_on_selector_all("a[href^='https://wa.me']", "l => l.map(a => decodeURIComponent(a.href))")
                ok("cada cartão manda para o WhatsApp com o link", len(zaps) >= 12 and sum("http" in z.split("text=")[1] for z in zaps) >= 11)
                ok("link de fora abre em outra janela", pg.eval_on_selector_all("main a", "l => l.every(a => a.target === '_blank' && a.href.startsWith('https://'))"))
                pg.click("section.musica .corpo button")
                pg.wait_for_selector("#sala iframe")
                pg.wait_for_timeout(6000)
                q = next((f for f in pg.frames if "youtube-nocookie" in f.url), None)
                estado = q.evaluate("(() => { const v = document.querySelector('video'), e = document.querySelector('.ytp-error'); return { erro: e && e.innerText, pronto: !!v && v.readyState, tempo: v && v.currentTime, quadro: v && Math.round(Math.max(v.getBoundingClientRect().width / innerWidth, v.getBoundingClientRect().height / innerHeight) * 100) }; })()") if q else None
                print("       vídeo:", estado)
                ok("vídeo abre dentro do aplicativo", bool(q) and not estado["erro"], str(estado))
                ok("vídeo ocupa o quadro inteiro", bool(estado) and estado["quadro"] >= 95, str(estado))
                if FOTOS:
                    pg.screenshot(path=str(FOTOS / "video.png"))
                pg.evaluate("""() => { const f = document.querySelector('#quadro iframe'); dispatchEvent(new MessageEvent('message', { origin: 'https://www.youtube-nocookie.com', source: f.contentWindow, data: JSON.stringify({ event: 'onStateChange', info: 0 }) })); }""")
                ok("no fim do vídeo o tocador some", pg.locator("#quadro iframe").count() == 0 and pg.locator(".acabou").is_visible())
                pg.click("#fechar"), pg.wait_for_timeout(300)
                ok("fechar volta para a página", pg.locator("#sala").is_hidden() and pg.locator(".fim").count() == 1)
                antes = pg.inner_text("section.musica h3")
                pg.click("text=Quero outra música")
                ok("outra música troca o cartão", pg.inner_text("section.musica h3") != antes)
                s = pg.locator("section.piada")
                ok("piada esconde o final", s.locator(".graca").inner_text() == "" and s.locator("a").count() == 0)
                if FOTOS:
                    s.screenshot(path=str(FOTOS / "piada-antes.png"))
                s.locator(".cartao button").click()
                final = s.locator(".graca").inner_text()
                ok("piada mostra o final e manda no WhatsApp", len(final) > 2 and final.split("\n")[0] in __import__("urllib.parse").parse.unquote(s.locator("a").get_attribute("href")))
                m = pg.evaluate(MEDE)
                ok("piada aberta: nada escapa, contraste ≥7", m["fora"] <= 0 and m["contraste"] >= 7, str(m))
                if FOTOS:
                    s.screenshot(path=str(FOTOS / "piada-depois.png"))
                antes = s.locator("h3").inner_text()
                s.get_by_text("Quero outra piada").click()
                ok("outra piada troca e esconde o final", s.locator("h3").inner_text() != antes and s.locator(".graca").inner_text() == "")
                pg.evaluate("() => { navigator.canShare = () => true; navigator.share = async d => { window.mandou = [d.files[0].type, d.files[0].size, await new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result); l.readAsDataURL(d.files[0]); })]; }; }")
                pg.click("text=Mandar este cartão"), pg.wait_for_timeout(2500)
                tipo, tam, dado = pg.evaluate("window.mandou")
                ok("cartão de bom-dia vira imagem", tipo == "image/jpeg" and 40_000 < tam < 1_500_000, f"{tipo} {tam}")
                if FOTOS:
                    import base64
                    (FOTOS / "cartao.jpg").write_bytes(base64.b64decode(dado.split(",")[1]))
                pg.reload(), pg.wait_for_selector(".fim")
                pg.click("#letra"), pg.reload(), pg.wait_for_selector(".fim")
                ok("lembra o tamanho da letra", pg.evaluate("document.documentElement.dataset.letra") == "1")
            ok(f"{nome}: sem erro na página", not erros, str(erros[:3]))
            ctx.close()
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
        pg = ctx.new_page()
        pg.route("**/dados/*", lambda r: r.abort())
        pg.goto(base)
        ok("sem internet explica e oferece tentar de novo", pg.wait_for_selector("text=Tentar de novo") is not None)
        nav.close()
    srv.shutdown()


peneira(), repeticao(), solucos(), edicao(), telas()
print("REPROVADO: " + "; ".join(falhas) if falhas else "TUDO CERTO")
sys.exit(1 if falhas else 0)
