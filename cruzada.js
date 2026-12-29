"use strict";
const $ = (s) => document.querySelector(s);
const CHAVE = "prosa-cruzada", LADO = 8;
const ENDERECO = location.origin + location.pathname.replace(/[^/]*$/, "");
/* guardado: { feitas: [números], letras: { número: { "x,y": "A" } } } */
let D = { feitas: [], letras: {} }, todas = [], n = 0, palavras = [], casas = new Map(), atual = 0, aqui = "";
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g && Array.isArray(g.feitas) && g.letras) D = g; } catch { /* começa do zero */ }
try { document.documentElement.dataset.letra = localStorage.getItem("letra") || "0"; } catch { /* letra normal */ }
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch { /* sem armazenamento: segue o jogo */ } };

const chaves = (p) => [...p.p].map((_, i) => `${p.x + (p.h ? i : 0)},${p.y + (p.h ? 0 : i)}`);
const letra = (k) => (D.letras[n] || {})[k] || "";
const cheia = (p) => p.k.every((k) => letra(k));
const certa = (p) => p.k.every((k, i) => letra(k) === p.p[i]);
const travada = (k) => palavras.some((p) => p.k.includes(k) && certa(p));

function doDia() {
  const h = new Date(), dia = Math.round((Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) - Date.UTC(2026, 11, 29)) / 864e5);
  return ((dia % todas.length) + todas.length) % todas.length;
}
function proximaLivre(de) {
  for (let i = 1; i <= todas.length; i++) { const k = (de + i) % todas.length; if (!D.feitas.includes(k)) return k; }
  D.feitas = []; D.letras = {}; return (de + 1) % todas.length; /* fez todas: recomeça */
}
function comeca(qual) {
  n = qual; palavras = todas[n].map((p) => ({ ...p, k: chaves(p) }));
  D.letras[n] = D.letras[n] || {}; casas = new Map();
  const q = $("#quadro"), pos = new Set(palavras.flatMap((p) => p.k)); q.replaceChildren();
  for (const k of [...pos].sort((a, b) => { const [x, y] = a.split(","), [u, v] = b.split(","); return y - v || x - u; })) {
    const [x, y] = k.split(",").map(Number), b = document.createElement("button");
    b.type = "button"; b.className = "casa"; b.style.gridColumn = x + 1; b.style.gridRow = y + 1;
    b.onclick = () => toca(k); casas.set(k, b); q.append(b);
  }
  $("#fim").hidden = true;
  const i = palavras.findIndex((p) => !certa(p)); escolhe(i < 0 ? 0 : i);
}
function escolhe(i, k) {
  atual = (i + palavras.length) % palavras.length;
  const p = palavras[atual]; aqui = k || p.k.find((c) => !letra(c)) || p.k[0]; pinta();
}
/* tocar de novo na mesma casa troca de direção */
function toca(k) {
  const donas = palavras.map((p, i) => i).filter((i) => palavras[i].k.includes(k));
  const fica = donas.includes(atual) && !(k === aqui && donas.length > 1);
  escolhe(fica ? atual : donas.find((i) => i !== atual) ?? donas[0], k);
}
function pinta() {
  const p = palavras[atual], prontas = palavras.filter(certa).length;
  for (const [k, b] of casas) {
    const ok = travada(k), ruim = !ok && letra(k) && palavras.some((w) => w.k.includes(k) && cheia(w) && letra(k) !== w.p[w.k.indexOf(k)]);
    b.textContent = letra(k);
    b.className = "casa" + (p.k.includes(k) ? " palavra" : "") + (ok ? " certa" : "") + (ruim ? " errada" : "") + (k === aqui ? " aqui" : "");
    const [x, y] = k.split(",").map(Number); b.setAttribute("aria-label", `Linha ${y + 1}, coluna ${x + 1}, ${letra(k) || "vazia"}`);
  }
  const t = document.createElement("small");
  t.textContent = `${p.h ? "Deitada" : "Em pé"}, ${p.p.length} letras` + (certa(p) ? ". Acertou!" : cheia(p) ? ". Quase! Veja a letra riscada." : "");
  $("#dica").replaceChildren(p.d, t);
  $("#conta").textContent = `${prontas} de ${palavras.length}`;
  casas.get(aqui).scrollIntoView({ block: "nearest" });
}
function escreve(c) {
  if (!$("#fim").hidden || !palavras.length) return;
  const p = palavras[atual];
  if (certa(p)) return segue();
  if (!travada(aqui)) D.letras[n][aqui] = c;
  guarda();
  if (certa(p)) return segue();
  const i = p.k.indexOf(aqui);
  aqui = p.k.slice(i + 1).find((k) => !letra(k)) || (cheia(p) ? p.k.find((k, j) => letra(k) !== p.p[j]) : p.k.find((k) => !letra(k))) || aqui;
  pinta();
}
/* palavra certa: mostra um instante e passa para a próxima que falta */
function segue() {
  pinta(); guarda();
  if (palavras.every(certa)) return acabou();
  const de = atual;
  setTimeout(() => { if (atual !== de || !certa(palavras[de])) return; for (let i = 1; i <= palavras.length; i++) if (!certa(palavras[(de + i) % palavras.length])) return escolhe(de + i); }, 900);
}
function apaga() {
  const p = palavras[atual]; if (!p) return;
  if (!letra(aqui) || travada(aqui)) aqui = p.k.slice(0, p.k.indexOf(aqui)).reverse().find((k) => !travada(k)) || aqui;
  if (!travada(aqui)) delete D.letras[n][aqui];
  guarda(); pinta();
}
function ajuda() {
  const p = palavras[atual]; if (!p || certa(p)) return p && segue();
  let i = p.k.indexOf(aqui); if (letra(aqui) === p.p[i]) i = p.k.findIndex((k, j) => letra(k) !== p.p[j]);
  aqui = p.k[i]; escreve(p.p[i]);
}
function acabou() {
  if (!D.feitas.includes(n)) D.feitas.push(n);
  guarda();
  $("#fim-conta").textContent = D.feitas.length > 1 ? `Você já completou ${D.feitas.length} palavras cruzadas.` : "Esta foi a sua primeira. Vamos a outra?";
  $("#conte").href = "https://wa.me/?text=" + encodeURIComponent(`Completei a palavra cruzada da Prosa Boa! Agora é a sua vez: ${ENDERECO}cruzada.html`);
  setTimeout(() => { $("#fim").hidden = false; $("#outra").focus(); }, 900);
}
$("#outra").onclick = () => { delete D.letras[n]; const q = proximaLivre(n); guarda(); comeca(q); };
$("#antes").onclick = () => palavras.length && escolhe(atual - 1);
$("#depois").onclick = () => palavras.length && escolhe(atual + 1);
for (const [i, f] of ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].entries()) {
  const l = document.createElement("div");
  const tecla = (t, faz, larga) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = faz; if (larga) b.className = "larga"; return b; };
  if (i === 2) l.append(tecla("Ajuda", ajuda, true));
  l.append(...[...f].map((c) => tecla(c, () => escreve(c))));
  if (i === 2) l.append(tecla("Apagar", apaga, true));
  $("#teclas").append(l);
}
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const c = e.key.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
  if (/^[A-Z]$/.test(c)) escreve(c); else if (e.key === "Backspace") apaga(); else if (e.key === "ArrowRight" || e.key === "ArrowDown") $("#depois").click(); else if (e.key === "ArrowLeft" || e.key === "ArrowUp") $("#antes").click();
});
(async () => {
  try {
    const r = await fetch("dados/cruzadas.json", { cache: "no-cache" }); if (!r.ok) throw new Error(r.status);
    todas = await r.json(); const d = doDia();
    comeca(D.feitas.includes(d) ? proximaLivre(d) : d);
  } catch (x) { console.warn(x); $("#dica").textContent = "Não consegui abrir. Veja se o Wi-Fi está ligado e volte daqui a pouco."; }
})();
