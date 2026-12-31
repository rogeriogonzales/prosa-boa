"""Monta a edição do dia da Prosa Boa. Só biblioteca padrão do Python.

  python robo/coleta.py                 grava dados/hoje.json (e guarda as 7 últimas edições)
  python robo/coleta.py --dia 2027-01-05  monta como se fosse outro dia
  python robo/coleta.py --mostra        imprime o que entrou e o que foi barrado, sem gravar
  python robo/coleta.py --confere-bau   confere se todo vídeo do baú ainda existe

Ordem de confiança: 1) só entra fonte da lista; 2) o título passa pelas palavras barradas;
3) na dúvida fica de fora e entra um item do baú. Se nada der certo, a edição de ontem continua no ar.
"""
import argparse, concurrent.futures as cf, gzip, html, json, re, sys, unicodedata, urllib.error, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ROBO, DADOS = RAIZ / "robo", RAIZ / "dados"
BRASILIA = timezone(timedelta(hours=-3))
UA = {"User-Agent": "ProsaBoa/1.0 (leitor de RSS pessoal)"}
NS = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "c": "http://purl.org/rss/1.0/modules/content/"}
GUARDA_DIAS, SEM_REPETIR = 7, 60
INICIO = date(2026, 12, 28)  # o rodízio segue a ordem dos arquivos a partir daqui


def limpa(t):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t or ""))).strip()


def chao(t):
    """minúsculas e sem acento, para comparar"""
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def le_lista(nome):
    linhas = (ROBO / nome).read_text(encoding="utf-8").splitlines()
    return [l.strip() for l in linhas if l.strip() and not l.lstrip().startswith("#")]


def regra(palavras):
    """'guerra' casa palavra inteira; 'assassin*' casa o começo"""
    partes = [re.escape(chao(p)).replace(r"\*", r"\w*") for p in palavras]
    return re.compile(r"\b(" + "|".join(partes) + r")\b")


def baixa(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20) as r:
        b = r.read()
    return gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b


def quando(t):
    try:
        d = parsedate_to_datetime(t)
    except Exception:
        try:
            d = datetime.fromisoformat(t.replace("Z", "+00:00"))
        except Exception:
            return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)


def foto_de(item, bruto):
    for tag in ("m:content", "m:thumbnail"):
        for e in item.iterfind(".//" + tag, NS):
            u = e.get("url", "")
            if u.startswith("https://") and (re.search(r"\.(jpe?g|png|webp)", u, re.I) or e.get("medium") == "image"):
                return u
    e = item.find("enclosure")
    if e is not None and "image" in e.get("type", "") and e.get("url", "").startswith("https://"):
        return e.get("url")
    m = re.search(r"https://[^\s\"'<>\\]+?\.(?:jpe?g|png|webp)(?:\?[^\s\"'<>\\]*)?", html.unescape(html.unescape(bruto)), re.I)
    return m.group(0) if m else ""


def le_feed(fonte):
    """fonte: dict com nome, url ou canal, secao, dias. Devolve itens prontos."""
    canal = fonte.get("canal")
    url = f"https://www.youtube.com/feeds/videos.xml?playlist_id=UULF{canal[2:]}" if canal else fonte["url"]
    raiz, itens = ET.fromstring(baixa(url)), []
    for e in raiz.findall("a:entry", NS) if canal else raiz.iter("item"):
        if canal:
            vid = e.findtext("{http://www.youtube.com/xml/schemas/2015}videoId")
            x = {"tipo": "video", "video": vid, "link": "https://youtu.be/" + vid, "titulo": limpa(e.findtext("a:title", "", NS)),
                 "foto": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg", "fonte": fonte["nome"], "resumo": "", "data": quando(e.findtext("a:published", "", NS))}
        else:
            bruto = ET.tostring(e, encoding="unicode")
            titulo, nome = limpa(e.findtext("title")), fonte["nome"]
            if fonte.get("astro"):  # busca de notícias: o veículo vem no fim do título
                nome = limpa(e.findtext("source")) or "?"
                titulo = re.sub(r"\s+-\s+" + re.escape(nome) + r"$", "", titulo)
            x = {"tipo": "link", "link": (e.findtext("link") or "").strip(), "titulo": titulo, "foto": "" if fonte.get("astro") else foto_de(e, bruto),
                 "fonte": nome, "resumo": limpa(e.findtext("description"))[:400], "data": quando(e.findtext("pubDate") or "")}
        x["titulo"] = re.sub(r"^É #FAKE (?:que )?(.)", lambda m: "É falso: " + m.group(1), x["titulo"])
        x["secao"], x["astro"] = fonte["secao"], fonte.get("astro", "")
        if x["titulo"] and x["link"].startswith("https://"):
            itens.append(x)
    return itens


class Peneira:
    def __init__(self):
        geral, corpo = le_lista("barradas.txt"), le_lista("barradas-fora-da-saude.txt")
        self.saude, self.barra, self.boas = regra(geral), regra(geral + corpo), regra(le_lista("boas.txt"))
        self.livre = regra(le_lista("livres-no-olho-vivo.txt"))

    def motivo(self, x, fonte, agora):
        t = chao(x["titulo"])
        tudo = t + " " + chao(x["resumo"]) + " " + re.sub(r"[^a-z0-9]+", " ", chao(urllib.parse.urlparse(x["link"]).path))
        if not x["data"] or x["data"] > agora + timedelta(hours=3) or agora - x["data"] > timedelta(days=fonte.get("dias", 4)):
            return "velha ou sem data"
        achadas = (self.saude if x["secao"] == "saude" else self.barra).findall(tudo)
        if x["secao"] == "vivo":
            achadas = [p for p in achadas if not self.livre.fullmatch(p)]
        if achadas:
            return "barrada: " + achadas[0]
        if fonte.get("astro"):
            if chao(fonte["astro"]) not in t:
                return "o astro não está no título"
            if x["fonte"] not in fonte["veiculos"]:
                return "veículo fora da lista"
        if fonte.get("so") and not regra(fonte["so"]).search(t):
            return "fora do assunto"
        if x["tipo"] == "link" and x["secao"] in ("noticias", "sabia") and not x["foto"]:
            return "sem foto"
        if x["titulo"].count("#") or len(x["titulo"]) < 18 or len(x["titulo"]) > 125:
            return "título ruim"
        return ""

    def nota(self, x, fonte, agora):
        t = chao(x["titulo"])
        return fonte.get("peso", 0) + 2 * len(set(self.boas.findall(t))) - (agora - x["data"]).total_seconds() / 86400 * .5


def le_bau():
    bau = []
    for l in le_lista("acervo.txt"):
        s, v, t, f = [c.strip() for c in l.split("|")]
        bau.append({"tipo": "video", "secao": s, "video": v, "link": "https://youtu.be/" + v, "titulo": t, "fonte": f, "foto": f"https://i.ytimg.com/vi/{v}/hqdefault.jpg"})
    return bau


def le_piadas():
    return [dict(zip(("comeco", "fim"), (re.sub(r"\s*//\s*", "\n", p.strip()) for p in l.split("|")))) for l in le_lista("piadas.txt")]


def le_lembrancas():
    return [dict(zip(("ano", "titulo", "texto"), (p.strip() for p in l.split("|")))) for l in le_lista("lembrancas.txt")]


ALMANAQUE = {  # seções que a página monta sozinha, uma por dia, na ordem do arquivo
    "exercicios": ("titulo", "figura", "como", "vezes", "serve"), "netos": ("titulo", "idade", "precisa", "como"),
    "experiencias": ("titulo", "precisa", "como", "porque"), "historias": ("titulo", "texto"), "engenharia": ("titulo", "texto")}


def le_almanaque():
    return {s: [dict(zip(campos, (p.strip() for p in l.split("|")))) for l in le_lista(s + ".txt")] for s, campos in ALMANAQUE.items()}


def toca_aqui(v):
    """a consulta oficial do YouTube diz se o vídeo existe e aceita tocar fora do site"""
    try:
        baixa("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + v)
        return True
    except urllib.error.HTTPError as e:
        return False if e.code in (400, 401, 403, 404) else None  # 429 e 5xx são soluço, não vídeo apagado
    except Exception:
        return None  # sem resposta: não dá para afirmar


def da_vez(lista, dia, salto=1):
    """rodízio: percorre a lista inteira antes de repetir"""
    return lista[((dia - INICIO).days * salto) % len(lista)] if lista else None


def arruma(t):
    """tira gritaria e enfeite do título"""
    t = re.sub(r"[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F]", "", t)
    t = re.sub(r"\s*\|\s*[^|]*$", "", t) if t.count("|") and len(t) > 60 else t
    t = re.sub(r"[;:,.]?\s*(?:veja|assista(?: ao)?|confira)?\s*(?:o\s+)?v[íi]deos?$", "", t, flags=re.I)
    if sum(c.isupper() for c in t) > .45 * max(1, sum(c.isalpha() for c in t)):
        t = t.capitalize()
    t = re.sub(r"!{2,}", "!", re.sub(r"\s+", " ", t)).strip(" |-–")
    return t[:1].upper() + t[1:]


def assunto(t):
    """palavras que dizem do que trata o título"""
    return {p for p in re.findall(r"[a-z]{4,}", chao(t)) if p not in ("para", "como", "sobre", "anos", "mais", "video", "brasil", "depois", "pela", "pelo", "esta", "novo", "nova", "veja", "quem")}


def mesmo_assunto(a, b):
    return len(assunto(a) & assunto(b)) >= 3


def monta(dia, agora, conta):
    cfg = json.loads((ROBO / "fontes.json").read_text(encoding="utf-8"))
    prosa = json.loads((ROBO / "prosa.json").read_text(encoding="utf-8"))
    fontes = cfg["fontes"] + [
        {"nome": a, "astro": a, "secao": "estrelas", "dias": 12, "peso": 3 if a in cfg["preferidos"] else 0, "veiculos": cfg["veiculos"],
         "url": "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": f'"{a}" when:12d', "hl": "pt-BR", "gl": "BR", "ceid": "BR:pt-419"})}
        for a in cfg["astros"]]
    usados = json.loads((DADOS / "usados.json").read_text(encoding="utf-8")) if (DADOS / "usados.json").exists() else {}
    usados = {k: v for k, v in usados.items() if (dia - date.fromisoformat(v)).days <= SEM_REPETIR and v != dia.isoformat()}
    peneira, passou = Peneira(), []
    no_bau = {b["video"] for b in le_bau()}
    recentes = [k for k, v in usados.items() if not k.startswith(("http", "astro:")) and (dia - date.fromisoformat(v)).days <= 10]
    folga = {k[6:] for k, v in usados.items() if k.startswith("astro:") and (dia - date.fromisoformat(v)).days <= 4}

    def um(f):
        for vez in (1, 2):
            try:
                return f, le_feed(f), ""
            except Exception as e:
                erro = f"{type(e).__name__} {str(e)[:60]}"
        return f, [], erro
    with cf.ThreadPoolExecutor(8) as ex:
        for f, itens, erro in ex.map(um, fontes):
            if erro:
                conta("FONTE CAIU", f["nome"], erro)
            for x in itens:
                m = peneira.motivo(x, f, agora) or ("já está no baú" if x.get("video") in no_bau else "") or ("já saiu" if x["link"] in usados else "")
                m = m or ("o astro saiu há pouco" if x["astro"] in folga else "") or ("assunto repetido" if any(mesmo_assunto(x["titulo"], t) for t in recentes) else "")
                if m:
                    conta("fora", f["nome"], f"{m} | {x['titulo'][:90]}")
                else:
                    x["nota"] = peneira.nota(x, f, agora)
                    x["titulo"] = arruma(x["titulo"])
                    passou.append(x)
    passou.sort(key=lambda x: -x["nota"])
    bau, fora_do_ar, ja = le_bau(), set(), set()

    def tira(secao, tipo=None, evita=()):
        """melhor item ao vivo da seção, sem repetir fonte no dia"""
        for x in passou:
            if x["secao"] == secao and (tipo is None or x["tipo"] == tipo) and x["fonte"] not in ja and x["fonte"] not in evita and not any(mesmo_assunto(x["titulo"], t) for t in recentes):
                if x["tipo"] == "video" and toca_aqui(x["video"]) is not True:
                    continue
                passou.remove(x)
                ja.add(x["fonte"])
                recentes.append(x["titulo"])
                return x

    def do_bau(secao, salto=1, menos=()):
        lista = [b for b in bau if b["secao"] == secao and b["video"] not in menos]
        for k in range(len(lista)):
            b = da_vez(lista[k:] + lista[:k], dia, salto)
            if b["video"] not in fora_do_ar and toca_aqui(b["video"]) is not False:
                return b
            fora_do_ar.add(b["video"])
            conta("VÍDEO SAIU DO AR", b["titulo"], b["video"])

    par, cancao = dia.toordinal() % 2 == 0, do_bau("musica")
    if cancao:  # quem canta hoje não vira também a notícia do dia
        passou[:] = [x for x in passou if not x["astro"] or chao(x["astro"]) not in chao(cancao["titulo"] + " " + cancao["fonte"])]
    noticias = [x for x in (tira("noticias") for _ in range(3)) if x]
    astro = tira("estrelas")
    if astro:
        astro["foto"], astro["credito"] = retrato(astro["astro"])
    secoes = [
        ("musica", [cancao]),
        ("noticias", noticias),
        ("estrelas", [astro, do_bau("estrelas")]),
        ("saude", [tira("saude") if par else do_bau("saude")] if par else [do_bau("saude")]),
        ("casa", [tira("casa") or do_bau("casa")]),
        ("jardim", [tira("jardim") or do_bau("jardim")]),
        ("sabia", [tira("sabia", "link"), (tira("sabia", "video") if par else None) or do_bau("sabia")]),
    ]
    if par and not secoes[3][1][0]:
        secoes[3] = ("saude", [do_bau("saude")])
    if len(noticias) < 2:  # dia fraco: completa com o baú
        secoes[1] = ("noticias", noticias + [do_bau("sabia", 5)])
    with cf.ThreadPoolExecutor(6) as ex:  # estes vídeos quem escolhe é a página: o que saiu do ar sai da lista
        aulas = [b["video"] for b in bau if b["secao"] == "trico" or b["secao"] in ALMANAQUE]
        fora_do_ar.update(v for v, toca in zip(aulas, ex.map(toca_aqui, aulas)) if toca is False)
    campos = ("tipo", "titulo", "fonte", "link", "video", "foto", "credito", "astro")
    fecha = lambda x: {k: x[k] for k in campos if x.get(k)}
    boato = tira("vivo")
    edicao = {
        "dia": dia.isoformat(), "feito": agora.isoformat(timespec="minutes"),
        "bomdia": {"frase": da_vez(prosa["frases"], dia), "tarde": da_vez(prosa["frases_tarde"], dia), "foto": da_vez(prosa["fotos"], dia, 1)["arq"]},
        "secoes": [{"id": i, "itens": [fecha(x) for x in l if x]} for i, l in secoes],
        "vivo": {**da_vez(prosa["vivo"], dia), **({"boato": fecha(boato)} if boato else {})},
        "pergunta": da_vez(prosa["perguntas"], dia),
        "piada": da_vez(le_piadas(), dia),
        "tunel": {**da_vez(le_lembrancas(), dia), **({} if par else {"video": fecha(filme)} if (filme := do_bau("tunel")) else {})},
    }
    edicao["secoes"] = [s for s in edicao["secoes"] if s["itens"]]
    for s in edicao["secoes"]:
        for x in s["itens"]:
            if x["tipo"] == "link":
                usados[x["link"]] = usados[chao(x["titulo"])] = dia.isoformat()
            elif x["video"] not in no_bau:
                usados[x["link"]] = dia.isoformat()
    if astro:
        usados["astro:" + astro["astro"]] = dia.isoformat()
    if boato:
        usados[boato["link"]] = dia.isoformat()
    return edicao, usados, [b for b in bau if b["video"] not in fora_do_ar], prosa


def retrato(nome):
    """foto livre da Wikipédia, com crédito"""
    try:
        d = json.loads(baixa("https://pt.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(nome.replace(" ", "_"))))
        u = d["thumbnail"]["source"]
        return (u, "Foto: Wikimedia Commons") if "/commons/" in u else ("", "")
    except Exception:
        return "", ""


def confere(e):
    """a edição só vai ao ar se estiver inteira"""
    ids = [s["id"] for s in e["secoes"]]
    itens = [x for s in e["secoes"] for x in s["itens"]]
    falhas = [f"faltou {s}" for s in ("musica", "noticias", "estrelas", "saude", "casa", "jardim", "sabia") if s not in ids]
    if len(itens) < 7:
        falhas.append(f"só {len(itens)} itens")
    if any(not x["link"].startswith("https://") or not x["titulo"] for x in itens):
        falhas.append("item sem link ou título")
    if len({x["link"] for x in itens}) != len(itens):
        falhas.append("item repetido no dia")
    return falhas


def grava(nome, dado):
    (DADOS / nome).write_text(json.dumps(dado, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--dia"), a.add_argument("--mostra", action="store_true"), a.add_argument("--confere-bau", action="store_true")
    a = a.parse_args()
    if a.confere_bau:
        with cf.ThreadPoolExecutor(8) as ex:
            bau = le_bau()
            ruins = [b for b, ok in zip(bau, ex.map(lambda b: toca_aqui(b["video"]), bau)) if ok is not True]
        for b in ruins:
            print("não toca:", b["video"], b["titulo"])
        print(len(bau), "vídeos,", len(ruins), "com problema")
        return 1 if ruins else 0
    agora = datetime.now(timezone.utc)
    dia = date.fromisoformat(a.dia) if a.dia else datetime.now(BRASILIA).date()
    conta = (lambda *x: print(*x, sep="  ")) if a.mostra else (lambda *x: print(*x, sep="  ") if x[0] != "fora" else None)
    edicao, usados, bau, prosa = monta(dia, agora, conta)
    falhas = confere(edicao)
    for s in edicao["secoes"]:
        for x in s["itens"]:
            print(f"ENTROU  {s['id']:9} {x['tipo']:5} {x['fonte'][:22]:22} {x['titulo']}")
    if falhas:
        print("NÃO GRAVEI, fica a edição anterior:", "; ".join(falhas))
        return 1
    if a.mostra:
        return 0
    DADOS.mkdir(exist_ok=True)
    grava("hoje.json", edicao)
    grava(edicao["dia"] + ".json", edicao)
    grava("usados.json", usados)
    grava("bau.json", [{k: b[k] for k in ("secao", "video", "titulo", "fonte")} for b in bau])
    grava("fotos.json", prosa["fotos"])
    grava("piadas.json", le_piadas())
    grava("lembrancas.json", le_lembrancas())
    grava("almanaque.json", le_almanaque())
    dias = sorted((p for p in DADOS.glob("20??-??-??.json")), reverse=True)
    for p in dias[GUARDA_DIAS:]:
        p.unlink()
    grava("dias.json", [p.stem for p in dias[:GUARDA_DIAS]])
    print("GRAVADO", edicao["dia"], sum(len(s["itens"]) for s in edicao["secoes"]), "itens")
    return 0


if __name__ == "__main__":
    sys.exit(main())
