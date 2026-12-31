"use strict";
const $ = (s) => document.querySelector(s);
const cria = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const ENDERECO = location.origin + location.pathname.replace(/[^/]*$/, "");
const TRACO = {
  musica: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  noticias: "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z",
  estrelas: "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z",
  saude: "M12 20S3.5 15 3.5 8.8A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.500 2.400C20.500 15 12 20 12 20z",
  casa: "M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6",
  sabia: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.200 1 2.100h5c.1-.9.400-1.600 1-2.100A6 6 0 0 0 12 3z",
  vivo: "M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  piada: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 14c1 2 2.400 3 4 3s3-1 4-3zM9 9v.500M15 9v.500",
  jogos: "M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7zM4 13h7v7H4z",
  jardim: "M12 21v-9M12 12c0-4 3-7 8-7 0 5-3 8-8 8M12 15c0-3-3-6-8-6 0 4 3 7 8 7",
  trico: "M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM5 8c4 0 8 3 10 8M8 5c4 1 8 4 9.500 8M4.500 13c3 0 5 2 6 4.800M16 16c1 3 3 4 5 4",
  tunel: "M3 6h18v12H3zM10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 18l1-3h6l1 3",
  anonovo: "M12 9V3M12 21v-6M9 12H3M21 12h-6M9.900 9.900 5.600 5.600M18.400 18.400l-4.300-4.300M14.100 9.900l4.300-4.300M5.600 18.400l4.300-4.300",
  exercicios: "M14 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM3 10l9 1 9-1M12 11v5M12 16l-4 6M12 16l4 6",
  netos: "M9.500 6a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 9v7M4 21l3-5 3 5M7 11l5 3 5-1M17 13v4M15 21l2-4 2 4",
  experiencias: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9",
  historias: "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14",
  engenharia: "M3 18h18M5 18V8M19 18V8M5 8c2 6 12 6 14 0M9 18v-5.700M12 18v-5.500M15 18v-5.700",
  seguir: "M16 19v-1.500A3.500 3.500 0 0 0 12.500 14h-6A3.500 3.500 0 0 0 3 17.500V19M12.500 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 8v6M22 11h-6"
};
const NOMES = {
  musica: "Toca aquela", noticias: "Notícia boa", estrelas: "Nossos astros", saude: "De bem com a saúde",
  casa: "Casa e cozinha", piada: "Hora da piada", jogos: "Jogos", jardim: "Jardim e plantas", trico: "Aula de tricô", tunel: "Anos 80 e 90", sabia: "Você sabia?", vivo: "De olho vivo", seguir: "Para acompanhar",
  anonovo: "Cartões de Ano-Novo", exercicios: "Exercício em dia", netos: "Brincar com os netos", experiencias: "Experiências em casa", historias: "Histórias de avós", engenharia: "Coisas da engenharia"
};
const ORDEM = ["anonovo", "musica", "noticias", "piada", "exercicios", "jogos", "estrelas", "saude", "casa", "jardim", "trico", "netos", "experiencias", "historias", "sabia", "engenharia", "tunel", "vivo", "seguir"];
const PACIENCIA = "https://rogeriogonzales.github.io/paciencia/";
const SEGUIR = [
  ["Dr. Drauzio Varella", { Instagram: "https://www.instagram.com/sitedrauziovarella/", YouTube: "https://www.youtube.com/channel/UC9zqTTVeClpqMQ5CLuJdWtw" }],
  ["Roberto Carlos", { Instagram: "https://www.instagram.com/robertocarlosoficial/", YouTube: "https://www.youtube.com/channel/UCa61SNyOCMWaL2PPEM-Qz6w" }],
  ["Julio Iglesias", { YouTube: "https://www.youtube.com/channel/UCRdbdzGS_oGvT1CttIUzPFA" }],
  ["André Rieu", { Instagram: "https://www.instagram.com/andrerieu/", Facebook: "https://www.facebook.com/andrerieu" }],
  ["Panelinha, de Rita Lobo", { Instagram: "https://www.instagram.com/panelinha_ritalobo/", Facebook: "https://www.facebook.com/Panelinha" }],
  ["Só Notícia Boa", { Instagram: "https://www.instagram.com/sonoticiaboaoficial/", Facebook: "https://www.facebook.com/Sonoticiaboa.com.br" }],
  ["TV Cultura", { Instagram: "https://www.instagram.com/tvcultura/", Facebook: "https://www.facebook.com/tvcultura" }]
];
const guarda = { le(k) { try { return localStorage.getItem(k); } catch { return null; } }, poe(k, v) { try { localStorage.setItem(k, v); } catch { /* sem memória: segue sem guardar */ } } };
const seguro = (u) => typeof u === "string" && u.startsWith("https://");
let bau = [], fotos = [], piadas = [], lembrancas = [], almanaque = {}, hoje = "";

/* letra */
function letra(n) {
  document.documentElement.dataset.letra = n;
  $("#letra").textContent = n === 2 ? "Letra menor" : "Letra maior";
  guarda.poe("letra", n);
}
$("#letra").onclick = () => letra((Number(document.documentElement.dataset.letra) + 1) % 3);
letra([0, 1, 2].includes(Number(guarda.le("letra"))) ? Number(guarda.le("letra")) : 0);

function avisa(t) { const a = $("#aviso"); a.textContent = t; a.hidden = false; clearTimeout(avisa.t); avisa.t = setTimeout(() => { a.hidden = true; }, 4500); }
function botao(texto, faz, claro) { const b = cria("button", "botao" + (claro ? " claro" : ""), texto); b.type = "button"; b.onclick = faz; return b; }
function elo(texto, url, claro) { const a = cria("a", "botao" + (claro ? " claro" : ""), texto); a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; return a; }
const zap = (texto) => "https://wa.me/?text=" + encodeURIComponent(texto);
const recado = (x) => `${x.titulo}\n${x.link}\n\nVi no Prosa Boa: ${ENDERECO}`;
const porExtenso = (iso, o) => new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", o || { weekday: "long", day: "numeric", month: "long" });
const maiuscula = (t) => t[0].toUpperCase() + t.slice(1);
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia!" : h < 18 ? "Boa tarde!" : "Boa noite!"; };
function desenho(id) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), p = document.createElementNS(s.namespaceURI, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", TRACO[id] || "M7 4l13 8-13 8z"); s.append(p); return s;
}

/* sala de vídeo: abre dentro do aplicativo e some quando o vídeo acaba, sem sugestão do YouTube */
const YT = "https://www.youtube-nocookie.com";
let quadro = null, voltaPara = null;
function assiste(x) {
  voltaPara = document.activeElement;
  Musica.para();
  quadro = cria("iframe");
  quadro.title = x.titulo;
  quadro.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
  quadro.allowFullscreen = true;
  quadro.referrerPolicy = "strict-origin-when-cross-origin";
  quadro.src = `${YT}/embed/${encodeURIComponent(x.video)}?autoplay=1&playsinline=1&rel=0&hl=pt&cc_lang_pref=pt&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  quadro.onload = () => quadro && quadro.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1 }), YT);
  $("#quadro").replaceChildren(quadro);
  $("#sala-titulo").textContent = x.titulo;
  $("#sala-acoes").replaceChildren(elo("Mandar no WhatsApp", zap(recado(x))), elo("Não tocou? Abrir no YouTube", x.link, true));
  $("#sala").hidden = false;
  document.body.style.overflow = "hidden";
  history.pushState({ sala: 1 }, "");
  $("#fechar").focus();
}
function fechaSala() {
  if ($("#sala").hidden) return;
  $("#sala").hidden = true; $("#quadro").replaceChildren(); quadro = null; document.body.style.overflow = "";
  if (voltaPara && voltaPara.isConnected) voltaPara.focus({ preventScroll: true });
}
$("#fechar").onclick = () => history.back();
addEventListener("popstate", fechaSala);
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sala").hidden) history.back(); });
addEventListener("message", (e) => {
  if (e.origin !== YT || !quadro || e.source !== quadro.contentWindow) return;
  let m; try { m = JSON.parse(e.data); } catch { return; }
  const estado = m.event === "onStateChange" ? m.info : m.info && m.info.playerState;
  if (estado === 0) { quadro = null; $("#quadro").replaceChildren(cria("p", "acabou", "Acabou. Gostou?")); }
});

/* cartões */
function cartao(x, secao) {
  const c = cria("article", "cartao"), corpo = cria("div", "corpo"), video = x.tipo === "video";
  const abre = () => video ? assiste(x) : open(x.link, "_blank", "noopener");
  if (seguro(x.foto)) {
    const f = cria("button", "foto" + (x.astro ? " retrato" : "")), i = cria("img");
    f.type = "button"; f.setAttribute("aria-label", (video ? "Assistir: " : "Ler: ") + x.titulo); f.tabIndex = -1; f.onclick = abre;
    i.src = x.foto; i.alt = ""; i.loading = "lazy"; i.referrerPolicy = "no-referrer"; i.onerror = () => f.remove();
    f.append(i);
    if (video) { const t = cria("span", "toca"); t.append(desenho("play")); f.append(t); }
    c.append(f);
  }
  const marca = secao === "estrelas" ? (video ? "Para relembrar" : "Notícia de " + (x.astro || "hoje")) : "";
  if (marca) corpo.append(cria("p", "marca", marca));
  corpo.append(cria("h3", "", x.titulo), cria("p", "fonte", (video ? "Vídeo: " : "Fonte: ") + x.fonte + (x.credito ? ". " + x.credito : "")));
  corpo.append(video ? botao(secao === "musica" ? "Ouvir" : "Assistir", abre) : elo(secao === "noticias" || secao === "estrelas" ? "Ler a notícia" : "Ler", x.link), elo("Mandar no WhatsApp", zap(recado(x)), true));
  c.append(corpo); return c;
}
function secao(id, partes) {
  const s = cria("section", id), h = cria("h2", "nome"); h.append(desenho(id), cria("span", "", NOMES[id])); s.append(h, ...partes); return s;
}
function musica(itens) {
  const lugar = cria("div"); lugar.append(...itens.map((x) => cartao(x, "musica")));
  const lista = bau.filter((b) => b.secao === "musica" && !itens.some((x) => x.video === b.video)).sort(() => Math.random() - .5);
  let n = 0;
  const outra = botao("Quero outra música", () => {
    const b = lista[n++ % lista.length];
    const novo = cartao({ ...b, tipo: "video", link: "https://youtu.be/" + b.video, foto: `https://i.ytimg.com/vi/${b.video}/hqdefault.jpg` }, "musica");
    lugar.replaceChildren(novo); novo.scrollIntoView({ block: "start" });
  }, true);
  return secao("musica", lista.length ? [lugar, outra] : [lugar]);
}

/* o final só aparece quando a pessoa pede */
function piada(p) {
  const c = cria("article", "cartao"), lista = piadas.filter((x) => x.comeco !== p.comeco).sort(() => Math.random() - .5);
  let n = 0;
  const conta = (x) => {
    const corpo = cria("div", "corpo"), final = cria("p", "graca");
    final.setAttribute("role", "status");
    const ver = botao(x.comeco.endsWith("?") ? "Ver a resposta" : "Ver o final", () => {
      final.textContent = x.fim; ver.replaceWith(elo("Mandar no WhatsApp", zap(`${x.comeco}\n\n${x.fim}\n\nVi no Prosa Boa: ${ENDERECO}`)));
    });
    corpo.append(cria("h3", "", x.comeco), final, ver); c.replaceChildren(corpo);
  };
  conta(p);
  const outra = botao("Quero outra piada", () => { conta(lista[n++ % lista.length]); c.scrollIntoView({ block: "center" }); }, true);
  return secao("piada", lista.length ? [c, outra] : [c]);
}

/* anos 80 e 90 */
const tunel = (t) => rodizio("tunel", t, lembrancas, (x) => [cria("p", "marca", x.ano), cria("h3", "", x.titulo), cria("p", "", x.texto), elo("Mandar no WhatsApp", zap(`${x.titulo}\n${x.texto}\n\nVi no Prosa Boa: ${ENDERECO}`), true)], "Quero outra lembrança", t.video);
/* curso na ordem: a página lembra em que aula a pessoa parou */
function trico() {
  const aulas = bau.filter((b) => b.secao === "trico"), lugar = cria("div");
  let i = Math.max(0, aulas.findIndex((a) => a.video === guarda.le("aula")));
  const mostra = (rola) => {
    const a = aulas[i], c = cartao({ ...a, tipo: "video", link: "https://youtu.be/" + a.video, foto: `https://i.ytimg.com/vi/${a.video}/hqdefault.jpg` }, "trico");
    const anda = (d) => () => { i += d; guarda.poe("aula", aulas[i].video); mostra(true); };
    lugar.replaceChildren(c);
    if (i < aulas.length - 1) lugar.append(botao("Já fiz. Próxima aula", anda(1)));
    if (i > 0) lugar.append(botao("Aula anterior", anda(-1), true));
    if (rola) lugar.scrollIntoView({ block: "start" });
  };
  mostra(); return secao("trico", [lugar]);
}
function jogos() {
  const c = cria("article", "cartao"), corpo = cria("div", "corpo"), cruza = cria("a", "botao", "Palavra cruzada");
  cruza.href = "cruzada.html";
  corpo.append(cruza, elo("Paciência", PACIENCIA), elo("FreeCell", PACIENCIA), cria("p", "", "Paciência e FreeCell ficam no mesmo jogo: escolha qual na primeira tela."));
  c.append(corpo); return secao("jogos", [c]);
}
function menu(ids) {
  const d = cria("nav", "menu"), g = cria("div", "assuntos"); g.hidden = true; d.setAttribute("aria-label", "Assuntos");
  const mostra = (v) => { g.hidden = !v; b.setAttribute("aria-expanded", String(v)); };
  const b = botao("Escolher um assunto", () => mostra(g.hidden), true);
  mostra(false); $("#vai-assuntos").onclick = () => { mostra(true); d.scrollIntoView({ block: "start" }); };
  g.append(...ids.map((id) => botao(NOMES[id], () => document.querySelector("section." + id).scrollIntoView({ block: "start" }), true)));
  d.append(b, g); return d;
}

/* cartão de bom-dia que vira imagem para o WhatsApp */
function bomdia(e) {
  const f = fotos.find((x) => x.arq === e.bomdia.foto) || fotos[0], d = cria("div", "bomdia"), corpo = cria("div", "corpo");
  const frase = new Date().getHours() < 12 ? e.bomdia.frase : e.bomdia.tarde || e.bomdia.frase;
  if (f) { const i = cria("img"); i.src = "fotos/" + f.arq; i.alt = f.alt || ""; d.append(i); }
  const manda = botao("Mandar este cartão", async () => {
    manda.disabled = true;
    try { await mandaCartao(f, frase); } finally { manda.disabled = false; }
  });
  corpo.append(cria("h2", "", saudacao()), cria("p", "", frase), manda);
  if (f && f.autor) corpo.append(cria("p", "credito", `Foto: ${f.autor} (${f.licenca})`));
  d.append(corpo); return d;
}
function quebra(g, texto, largura) {
  const linhas = [""]; for (const p of texto.split(" ")) { const t = (linhas.at(-1) + " " + p).trim(); if (g.measureText(t).width > largura) linhas.push(p); else linhas[linhas.length - 1] = t; } return linhas;
}
async function pintaCartao(f, frase) {
  const c = cria("canvas"), g = c.getContext("2d"), L = 1080, A = 1350, corte = 800;
  c.width = L; c.height = A; g.fillStyle = "#0f3d5e"; g.fillRect(0, 0, L, A);
  if (f) {
    const i = new Image(); i.src = "fotos/" + f.arq; await i.decode();
    const k = Math.max(L / i.width, corte / i.height); g.save(); g.beginPath(); g.rect(0, 0, L, corte); g.clip();
    g.drawImage(i, (L - i.width * k) / 2, (corte - i.height * k) / 2, i.width * k, i.height * k); g.restore();
  }
  const letras = "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  g.fillStyle = "#ffc93c"; g.font = `800 118px ${letras}`; g.fillText(saudacao(), 70, corte + 140);
  g.fillStyle = "#fff"; g.font = `500 56px ${letras}`; quebra(g, frase, L - 140).forEach((l, n) => g.fillText(l, 70, corte + 236 + n * 72));
  g.font = `400 28px ${letras}`; g.fillStyle = "#dbe8f0"; g.fillText("Prosa Boa" + (f && f.autor ? ` | Foto: ${f.autor}, ${f.licenca}` : ""), 70, A - 44, L - 140);
  return new Promise((r) => c.toBlob(r, "image/jpeg", .9));
}
const mandaCartao = (f, frase) => mandaImagem(() => pintaCartao(f, frase), "bom-dia.jpg", `${saudacao()} ${frase}`);

function vivo(v) {
  const c = cria("article", "cartao"), corpo = cria("div", "corpo");
  corpo.append(cria("h3", "", v.titulo), cria("p", "", v.texto), elo("Avisar a família", zap(`De olho vivo: ${v.titulo}\n${v.texto}\n\nVi no Prosa Boa: ${ENDERECO}`)),
    elo("Na dúvida? Perguntar para a família", zap("Recebi uma mensagem e fiquei na dúvida se é verdade. Você olha para mim?"), true));
  c.append(corpo); const partes = [c];
  if (v.boato && seguro(v.boato.link)) {
    const b = cria("article", "cartao"), k = cria("div", "corpo");
    k.append(cria("p", "marca", "Andam dizendo por aí. Já conferiram:"), cria("h3", "", v.boato.titulo), cria("p", "fonte", "Fonte: " + v.boato.fonte), elo("Ver a explicação", v.boato.link));
    b.append(k); partes.push(b);
  }
  return secao("vivo", partes);
}
function seguir() {
  const g = cria("div", "seguir"); g.hidden = true;
  const b = botao("Ver as páginas oficiais", () => { g.hidden = false; b.remove(); }, true);
  for (const [nome, redes] of SEGUIR) { const l = cria("div", "linha"); l.append(cria("h3", "", nome), ...Object.entries(redes).map(([r, u]) => elo(r, u, true))); g.append(l); }
  return secao("seguir", [cria("p", "", "Dr. Drauzio, Roberto Carlos, Rita Lobo e outros, no Instagram, no Facebook e no YouTube."), b, g]);
}
function fim(e, dias) {
  const d = cria("div", "fim"), eHoje = e.dia === hoje;
  d.append(cria("h2", "", eHoje ? "Por hoje é só. Até amanhã!" : "Acabou a prosa deste dia."), cria("p", "", "Para puxar conversa: " + e.pergunta),
    elo("Perguntar para alguém", zap(e.pergunta)));
  const outros = dias.filter((x) => x !== e.dia);
  if (outros.length) {
    const l = cria("div", "dias"); l.hidden = true;
    l.append(...outros.map((x) => botao(x === hoje ? "Voltar para a mais nova" : maiuscula(porExtenso(x)), () => abre(x), true)));
    const b = botao("Ver outros dias", () => { l.hidden = false; b.remove(); }, true); d.append(b, l);
  }
  d.append(elo("Convidar alguém", zap(`Todo dia tem música, notícia boa e receita aqui, com letra grande: ${ENDERECO}`), true));
  return d;
}

const pega = async (n) => { const r = await fetch("dados/" + n, { cache: "no-cache" }); if (!r.ok) throw new Error(n + " " + r.status); return r.json(); };
async function abre(dia) {
  const tela = $("#tela");
  try {
    const [e, dias] = await Promise.all([pega(dia ? dia + ".json" : "hoje.json"), pega("dias.json").catch(() => [])]);
    if (!bau.length) [bau, fotos, piadas, lembrancas, almanaque] = await Promise.all(["bau.json", "fotos.json", "piadas.json", "lembrancas.json", "almanaque.json"].map((n) => pega(n).catch(() => [])));
    if (!dia) hoje = e.dia;
    const tem = { jogos: jogos(), vivo: vivo(e.vivo), seguir: seguir(), ...doAlmanaque(e.dia), ...anoNovo(e.dia) };
    for (const s of e.secoes) if (NOMES[s.id]) { const itens = s.itens.filter((x) => seguro(x.link)); if (itens.length) tem[s.id] = s.id === "musica" ? musica(itens) : secao(s.id, itens.map((x) => cartao(x, s.id))); }
    if (e.piada) tem.piada = piada(e.piada);
    if (e.tunel) tem.tunel = tunel(e.tunel);
    if (bau.some((b) => b.secao === "trico")) tem.trico = trico();
    const ids = ORDEM.filter((id) => tem[id]), partes = [bomdia(e), menu(ids), ...ids.map((id) => tem[id]), fim(e, dias)];
    $("#data").textContent = maiuscula(porExtenso(e.dia));
    tela.replaceChildren(...partes); if (dia) scrollTo(0, 0);
  } catch (x) {
    console.warn(x);
    if (dia) return avisa("Não consegui abrir esse dia. Tente mais tarde.");
    const p = cria("div", "fim"); p.append(cria("h2", "", "Estou sem internet"), cria("p", "", "Veja se o Wi-Fi está ligado e toque no botão."), botao("Tentar de novo", () => abre())); tela.replaceChildren(p);
  }
}
abre();
/* deixou aberto de um dia para o outro: busca a edição nova ao voltar */
document.addEventListener("visibilitychange", async () => {
  if (document.hidden || !$("#sala").hidden) return;
  try { const e = await pega("hoje.json"); if (hoje && e.dia !== hoje) { await abre(); scrollTo(0, 0); } } catch { /* sem rede: fica como está */ }
});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
