"""Monta as palavras cruzadas a partir de cruzada-palavras.txt e grava dados/cruzadas.json.

  python robo/cruzadas.py        refaz as 60 (sempre as mesmas para o mesmo banco)

Tabuleiro de 8 por 8, para a letra caber grande no celular. Toda palavra cruza com pelo menos outra.
"""
import json, random, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
LADO, QUANTAS, MINIMO, TENTATIVAS = 8, 60, 8, 40


def le_banco():
    banco = {}
    for l in (RAIZ / "robo/cruzada-palavras.txt").read_text(encoding="utf-8").splitlines():
        if l.strip() and not l.startswith("#"):
            p, d = (c.strip() for c in l.split("|"))
            assert re.fullmatch(r"[A-Z]{3,10}", p) and d, l
            assert p not in banco, "repetida: " + p
            banco[p] = d
    return banco


def cabe(g, p, x, y, h):
    """devolve quantos cruzamentos faz, ou -1 se não couber"""
    dx, dy = (1, 0) if h else (0, 1)
    if x < 0 or y < 0 or x + dx * (len(p) - 1) >= LADO or y + dy * (len(p) - 1) >= LADO:
        return -1
    if (x - dx, y - dy) in g or (x + dx * len(p), y + dy * len(p)) in g:
        return -1
    n = 0
    for i, c in enumerate(p):
        k = (x + dx * i, y + dy * i)
        if k in g:
            if g[k] != c or (i and (k[0] - dx, k[1] - dy) in g):
                return -1  # duas casas seguidas já ocupadas: cobriria outra palavra (ALHO em GALHO)
            n += 1
        elif (k[0] + dy, k[1] + dx) in g or (k[0] - dy, k[1] - dx) in g:
            return -1  # encostaria em outra palavra
    return n if n < len(p) else -1


def tenta(palavras, usos, sorte):
    fila = sorted(palavras, key=lambda p: usos[p] * 3 + sorte.random() * 2 - len(p) * .12)[:90]
    p = next(p for p in fila if len(p) >= 6)
    h, fim = sorte.random() < .5, LADO - len(p)
    x, y = (sorte.randint(0, fim), sorte.randint(1, LADO - 2)) if h else (sorte.randint(1, LADO - 2), sorte.randint(0, fim))
    g, postas, cruzes = {}, [], 0

    def poe(p, x, y, h):
        for i, c in enumerate(p):
            g[(x + i * h, y + i * (not h))] = c
        postas.append((p, x, y, h))
        fila.remove(p)
    poe(p, x, y, h)
    achou = True
    while achou:
        achou = False
        for p in list(fila):
            lugares = [(cabe(g, p, x, y, h), x, y, h) for (cx, cy), c in g.items() for i, l in enumerate(p) if l == c
                       for h in (True, False) for x, y in [(cx - i * h, cy - i * (not h))]]
            lugares = [l for l in lugares if l[0] > 0]
            if lugares:
                n, x, y, h = max(lugares, key=lambda l: (l[0], sorte.random()))
                poe(p, x, y, h)
                cruzes += n
                achou = True
    return postas, len(postas) * 10 + cruzes * 6 - sum(usos[p] for p, *_ in postas) * 4


def main():
    banco, sorte, saida = le_banco(), random.Random(1812), []
    palavras = [p for p in banco if len(p) <= LADO]
    usos = {p: 0 for p in palavras}
    for _ in range(QUANTAS):
        postas = []
        while len(postas) < MINIMO:
            postas, _ = max((tenta(palavras, usos, sorte) for _ in range(TENTATIVAS)), key=lambda r: r[1])
        for p, *_ in postas:
            usos[p] += 1
        postas.sort(key=lambda t: (not t[3], t[2], t[1]))
        saida.append([{"p": p, "d": banco[p], "x": x, "y": y, "h": int(h)} for p, x, y, h in postas])
    (RAIZ / "dados/cruzadas.json").write_text("[\n" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in saida) + "\n]\n", encoding="utf-8", newline="\n")
    n = [len(c) for c in saida]
    print(len(banco), "no banco |", len(saida), "cruzadas |", min(n), "a", max(n), "palavras | nunca usadas:", sum(not u for u in usos.values()), "| mais repetida:", max(usos.values()))


if __name__ == "__main__":
    main()
