"use strict";
/* Almanaque (uma novidade por dia em cada seção), cartões de Ano-Novo e música de fundo. Usa os ajudantes de app.js. */

/* mostra o de hoje e, no botão, os outros do mesmo assunto */
function rodizio(id, primeiro, todos, corpoDe, rotulo, video) {
  const lugar = cria("div"), lista = todos.filter((x) => x.titulo !== primeiro.titulo).sort(() => Math.random() - .5);
  let n = 0;
  const conta = (x) => { const c = cria("article", "cartao"), corpo = cria("div", "corpo"); corpo.append(...corpoDe(x)); c.append(corpo); lugar.replaceChildren(c); };
  conta(primeiro);
  const partes = [lugar];
  if (lista.length) partes.push(botao(rotulo, () => { conta(lista[n++ % lista.length]); lugar.scrollIntoView({ block: "start" }); }, true));
  if (video) { const v = cartao(video, id); v.classList.add("depois"); partes.push(v); }
  return secao(id, partes);
}
const dado = (nome, texto) => { const p = cria("p"); p.append(cria("b", "", nome + ": "), texto); return p; };
const passaAdiante = (...linhas) => elo("Mandar no WhatsApp", zap([...linhas, "", `Vi no Prosa Boa: ${ENDERECO}`].join("\n")), true);
const PARE = " Vá devagar e pare se sentir dor, tontura ou falta de ar. Se caiu há pouco tempo ou trata algum problema de saúde, pergunte antes ao médico.";
const cuidado = (x) => (["ponta", "lado", "parede"].includes(x.figura) ? "Use sapato fechado que não escorregue. Chão seco, sem tapete, e uma cadeira por perto para descansar." : "Use uma cadeira firme, sem rodinhas, encostada na parede.") + PARE;
const COM_CRIANCA = "Vinagre, detergente e pimenta longe dos olhos. Balão vazio e peça pequena longe dos bem pequenos. No fim, todo mundo lava as mãos.";
const CORPO = {
  exercicios: ["Quero outro exercício", (x) => [cria("h3", "", x.titulo), figura(x.figura), cria("p", "", x.como), cria("p", "marca", x.vezes), cria("p", "", x.serve), cria("p", "cuidado", cuidado(x))]],
  netos: ["Quero outra brincadeira", (x) => [cria("p", "marca", x.idade), cria("h3", "", x.titulo), dado("Precisa de", x.precisa), cria("p", "", x.como), passaAdiante("Vamos brincar? " + x.titulo, "Precisa de: " + x.precisa, x.como)]],
  experiencias: ["Quero outra experiência", (x) => [cria("p", "marca", "Sempre com um adulto por perto"), cria("h3", "", x.titulo), dado("Precisa de", x.precisa), dado("Como faz", x.como), dado("Por que acontece", x.porque), cria("p", "cuidado", COM_CRIANCA), passaAdiante("Vamos fazer esta experiência? " + x.titulo, "Precisa de: " + x.precisa, x.como, "Por que acontece: " + x.porque, "Sempre com um adulto por perto. " + COM_CRIANCA)]],
  historias: ["Quero outra pergunta", (x) => [cria("p", "marca", "Conte para os mais novos"), cria("h3", "", x.titulo), cria("p", "", x.texto), cria("p", "", "No WhatsApp, escolha para quem vai, segure o microfone e conte com a sua voz. Eles vão guardar."),
    elo("Contar no WhatsApp", zap(`${x.titulo}\nVou contar num áudio.`)), elo("Perguntar para alguém", zap(`Queria ouvir uma história sua. ${x.titulo} Me conta num áudio?`), true)]],
  engenharia: ["Quero outra curiosidade", (x) => [cria("h3", "", x.titulo), cria("p", "", x.texto), passaAdiante(x.titulo, x.texto)]]
};
/* mesma conta do robô: cada assunto anda um por dia desde 28/12/2026 */
const daVez = (lista, dia) => { const n = Math.round((Date.parse(dia) - Date.parse("2026-12-28")) / 864e5); return lista[(n % lista.length + lista.length) % lista.length]; };
function doAlmanaque(dia) {
  const o = {};
  for (const id in CORPO) {
    const lista = almanaque[id] || [], videos = bau.filter((b) => b.secao === id);
    if (!lista.length) continue;
    const v = videos.length ? daVez(videos, dia) : null;
    o[id] = rodizio(id, daVez(lista, dia), lista, CORPO[id][1], CORPO[id][0], v && { ...v, tipo: "video", link: "https://youtu.be/" + v.video, foto: `https://i.ytimg.com/vi/${v.video}/hqdefault.jpg` });
  }
  return o;
}

/* figuras dos exercícios: posição 1 e posição 2. c = cadeira e apoios, b = corpo, h = cabeça, s = seta */
const SENTADA = "M50 32V70L38 74V106H30M50 70L62 74V106H70", CADEIRA = "M30 42V110M70 42V110M30 74H70", LADO = "M26 38V110M26 74H58V110", TRONCO = "M38 32V70", PIA = "M80 66V110M66 66H98";
const FIG = {
  marcha: [{ c: LADO, b: TRONCO + "H64V106H74M38 40L44 58L40 72", h: [38, 20] }, { c: LADO, b: TRONCO + "L64 54V88H74M38 40L44 58L40 72", h: [38, 20], s: "M84 80V58M78 65L84 57L90 65" }],
  peito: [{ c: CADEIRA, b: SENTADA + "M34 40H66M34 40L27 58L40 68M66 40L73 58L60 68", h: [50, 20] }, { c: CADEIRA, b: SENTADA + "M8 46L34 40H66L92 46", h: [50, 20] }],
  tornozelo: [{ c: LADO, b: TRONCO + "L88 76L100 80M38 40L44 58L40 72", h: [38, 20], s: "M94 92L104 86M96 85L105 85L101 93" }, { c: LADO, b: TRONCO + "L88 76L93 62M38 40L44 58L40 72", h: [38, 20], s: "M106 76L99 62M98 71L98 61L107 65" }],
  giro: [{ c: CADEIRA, b: SENTADA + "M34 40H66M34 40L31 54L60 48M66 40L69 54L40 48", h: [50, 20] }, { c: CADEIRA, b: SENTADA + "M40 38L62 43M40 38L42 54L66 52M62 43L70 55L46 48", h: [54, 20], s: "M34 8C46 0 62 0 74 9M66 9H75L73 0" }],
  levanta: [{ c: LADO, b: "M46 34L38 70H64L60 106H70M46 42L56 58L62 68", h: [51, 22], s: "M88 60V34M82 42L88 33L94 42" }, { c: LADO, b: "M62 30V66V106H72M62 38L66 54L64 68", h: [62, 18] }],
  ombros: [{ c: CADEIRA, b: SENTADA + "M34 42H66M34 42L28 58L40 68M66 42L72 58L60 68", h: [50, 20] }, { c: CADEIRA, b: SENTADA + "M50 36L34 32M50 36L66 32M34 32L28 52L40 66M66 32L72 52L60 66", h: [50, 20], s: "M14 44V24M8 32L14 23L20 32M86 44V24M80 32L86 23L92 32" }],
  ponta: [{ c: PIA, b: "M44 30V68V108H56M44 38L58 54L72 64", h: [44, 18] }, { c: PIA, b: "M44 22V60L45 98L56 108M44 30L58 48L72 64", h: [44, 10], s: "M22 108V88M16 96L22 87L28 96" }],
  pescoco: [{ c: CADEIRA, b: SENTADA + "M34 40H66M34 40L28 58L40 68M66 40L72 58L60 68M41 20H33", h: [50, 20], s: "M36 6H22M29 0L21 6L29 12" }, { c: CADEIRA, b: SENTADA + "M34 40H66M34 40L28 58L40 68M66 40L72 58L60 68M59 20H67", h: [50, 20], s: "M64 6H78M71 0L79 6L71 12" }],
  joelho: [{ c: LADO, b: TRONCO + "H64V106H74M38 40L44 58L40 72", h: [38, 20] }, { c: LADO, b: TRONCO + "H64L98 76L101 64M38 40L44 58L40 72", h: [38, 20], s: "M90 104C98 100 102 95 104 88M97 93L104 86L108 95" }],
  maos: [{ c: LADO, b: TRONCO + "H64V106H74M38 42H78", h: [38, 20], p: [84, 42] }, { c: LADO, b: TRONCO + "H64V106H74M38 42H78M78 42L92 28M78 42L98 36M78 42H100M78 42L97 50M78 42L88 56", h: [38, 20] }],
  lado: [{ c: "M8 62H112", b: "M46 30V68L42 108H36M46 68L50 108H56M30 38H62M30 38L26 60M62 38L66 60", h: [46, 18] }, { c: "M8 62H112", b: "M58 30V68L42 108H36M58 68L76 108H82M42 38H74M42 38L38 60M74 38L78 60", h: [58, 18], s: "M90 92H110M102 86L111 92L102 98" }],
  bracos: [{ c: CADEIRA, b: SENTADA + "M34 40H66M34 40L28 58L40 68M66 40L72 58L60 68", h: [50, 20] }, { c: CADEIRA, b: SENTADA + "M34 40H66M34 40L26 6M66 40L74 6", h: [50, 20], s: "M10 34V12M4 20L10 11L16 20M90 34V12M84 20L90 11L96 20" }],
  parede: [{ c: "M96 4V110", b: "M44 32L38 70L34 108H46M43 40L68 42L94 40", h: [46, 20] }, { c: "M96 4V110", b: "M62 34L48 71L34 108H46M59 42L72 58L94 44", h: [67, 22], s: "M52 8H72M64 2L73 8L64 14" }],
  respira: [{ c: CADEIRA, b: SENTADA + "M34 40H66M34 40L28 56L46 60M66 40L72 56L54 60", h: [50, 20] }, { c: CADEIRA, b: SENTADA + "M34 40H66M34 40L24 56L42 60M66 40L76 56L58 60M44 50C36 58 38 68 46 70M56 50C64 58 62 68 54 70", h: [50, 20], s: "M20 60H8M14 54L7 60L14 66M80 60H92M86 54L93 60L86 66" }]
};
function figura(id) {
  const NS = "http://www.w3.org/2000/svg", d = cria("div", "figuras");
  FIG[id].forEach((f, i) => {
    const s = document.createElementNS(NS, "svg"), poe = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); };
    s.setAttribute("viewBox", "0 -4 116 118"); s.setAttribute("role", "img"); s.setAttribute("aria-label", i ? "Depois" : "Começo");
    poe("path", { class: "apoio", d: f.c }); poe("path", { class: "gente", d: f.b }); poe("circle", { class: "cabeca", cx: f.h[0], cy: f.h[1], r: 10 });
    if (f.p) poe("circle", { class: "cabeca", cx: f.p[0], cy: f.p[1], r: 6 });
    if (f.s) poe("path", { class: "seta", d: f.s });
    const q = cria("figure"); q.append(s, cria("figcaption", "", i ? "Depois" : "Começo")); d.append(q);
  });
  return d;
}

/* manda uma imagem pelo compartilhar do celular; sem isso, guarda no aparelho */
async function mandaImagem(pinta, nome, texto) {
  let arq;
  try { arq = new File([await pinta()], nome, { type: "image/jpeg" }); } catch { arq = null; }
  if (arq && navigator.canShare && navigator.canShare({ files: [arq] })) {
    try { await navigator.share({ files: [arq] }); return; } catch (x) { if (x.name === "AbortError") return; }
  }
  if (arq) { const a = cria("a"); a.href = URL.createObjectURL(arq); a.download = arq.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); avisa("Cartão guardado nas suas fotos ou downloads."); }
  else open(zap(texto), "_blank", "noopener");
}

/* cartões de Ano-Novo: de 26 de dezembro a 10 de janeiro */
const VOTOS = [
  ["fogos", "Que o ano novo chegue de mansinho, com saúde, risada boa e a casa cheia de gente querida."],
  ["amanhecer.jpg", "Um ano inteirinho, novinho em folha. Que não falte sol na sua janela."],
  ["brinde", "Um brinde à nossa família, a quem está perto e a quem mora no coração."],
  ["girassois.jpg", "Que você cresça para o lado da luz, como o girassol. Um ano lindo para você!"],
  ["mar", "Sete ondinhas, sete pedidos. Em todos eles eu coloquei você."],
  ["beija-flor.jpg", "Que as coisas boas pousem perto de você o ano todo."],
  ["fogos", "Mais um ano de amizade, que sorte a minha! Que venham muitos outros."],
  ["hortensia.jpg", "Paz na alma, flor na mesa e gente boa por perto. É o que eu desejo para você."],
  ["brinde", "Que a esperança seja a primeira a chegar e a última a ir embora."],
  ["cafe.jpg", "Que o ano novo tenha gosto de café passado na hora e conversa sem pressa."],
  ["mar", "Que o mar leve o que pesou e traga o que faz bem."],
  ["ipe.jpg", "Depois do frio, o ipê floresce. Que este seja o seu ano de florescer."]
];
function anoNovo() {
  const d = new Date(), m = d.getMonth(), dia = d.getDate();
  if (!(m === 11 && dia >= 26 || m === 0 && dia <= 10)) return {};
  const ano = d.getFullYear() + (m === 11 ? 1 : 0), c = cria("article", "cartao"), tela = cria("canvas", "voto"), corpo = cria("div", "corpo");
  let i = dia % VOTOS.length, vez = 0;
  tela.setAttribute("role", "img"); tela.width = 1080; tela.height = 1350;
  const campo = cria("label", "assina", "Quem está mandando? (se quiser)"), nome = cria("input");
  nome.type = "text"; nome.maxLength = 40; nome.autocomplete = "off"; nome.value = guarda.le("assina") || ""; campo.append(nome);
  const pinta = async () => { const v = ++vez, [arte, voto] = VOTOS[i]; tela.setAttribute("aria-label", `Feliz ${ano}! ${voto}`); const pronta = await pintaVoto(arte, voto, ano, nome.value.trim()); if (v === vez) tela.getContext("2d").drawImage(pronta, 0, 0); };
  nome.oninput = () => { guarda.poe("assina", nome.value.trim()); pinta(); };
  const manda = botao("Mandar este cartão", async () => {
    manda.disabled = true;
    try { await pinta(); await mandaImagem(() => new Promise((r) => tela.toBlob(r, "image/jpeg", .92)), `feliz-${ano}.jpg`, `Feliz ${ano}! ${VOTOS[i][1]}`); } finally { manda.disabled = false; }
  });
  corpo.append(manda, botao("Quero outro cartão", () => { i = (i + 1) % VOTOS.length; pinta(); c.scrollIntoView({ block: "start" }); }, true), campo);
  c.append(tela, corpo); pinta();
  return { anonovo: secao("anonovo", [c]) };
}
async function pintaVoto(arte, voto, ano, nome) {
  const c = cria("canvas"), g = c.getContext("2d"), L = 1080, A = 1350, TAU = Math.PI * 2, letras = "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  c.width = L; c.height = A;
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; // sorteio fixo: o cartão enviado é igual ao da tela
  const ceu = (...cores) => { const f = g.createLinearGradient(0, 0, 0, A); cores.forEach((x, k) => f.addColorStop(k / (cores.length - 1), x)); g.fillStyle = f; g.fillRect(0, 0, L, A); };
  const bola = (x, y, raio, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, raio, 0, TAU); g.fill(); };
  const fogo = (x, y, raio, cor) => {
    const luz = g.createRadialGradient(x, y, 0, x, y, raio * 1.2); luz.addColorStop(0, cor + "66"); luz.addColorStop(1, cor + "00"); bola(x, y, raio * 1.2, luz);
    g.lineCap = "round";
    for (let k = 0; k < 28; k++) for (const [de, ate, w] of [[.2, .55, 4], [.62, 1, 6]]) {
      const a = k / 28 * TAU + (w > 4 ? 0 : .11), q = raio * (.9 + r() * .2); g.strokeStyle = w > 4 ? cor : "#fff"; g.lineWidth = w; g.globalAlpha = w > 4 ? 1 : .8;
      g.beginPath(); g.moveTo(x + Math.cos(a) * q * de, y + Math.sin(a) * q * de); g.lineTo(x + Math.cos(a) * q * ate, y + Math.sin(a) * q * ate + raio * .06 * ate); g.stroke(); bola(x + Math.cos(a) * q * ate, y + Math.sin(a) * q * ate + raio * .06 * ate, w * .9, "#fff");
    }
    g.globalAlpha = 1;
  };
  let credito = "";
  if (arte === "fogos") {
    ceu("#0a1038", "#26206b", "#6b2b7a"); for (let k = 0; k < 90; k++) bola(r() * L, r() * 760, 1 + r() * 2.5, "#ffffffaa");
    fogo(300, 300, 230, "#ffc93c"); fogo(800, 230, 180, "#ff7eb6"); fogo(720, 560, 200, "#6fd3ff"); fogo(190, 640, 130, "#9be36b");
    g.fillStyle = "#0b0b26"; for (let x = 0; x < L;) { const w = 60 + r() * 80, h = 60 + r() * 150; g.fillRect(x, 850 - h, w + 1, h); g.fillStyle = "#ffd97a"; for (let j = 0; j < 5; j++) g.fillRect(x + 12 + r() * (w - 30), 862 - h + r() * (h - 30), 10, 14); g.fillStyle = "#0b0b26"; x += w; }
  } else if (arte === "mar") {
    ceu("#123a7a", "#e58a6b", "#ffd9a0", "#ffd9a0"); bola(540, 470, 130, "#fff3c4"); fogo(230, 210, 140, "#ffffff"); fogo(860, 250, 120, "#ffe27a");
    ["#1f6f9c", "#2a86b3", "#4aa3c8", "#8cc9dc", "#d8eef0"].forEach((cor, k) => { const y = 540 + k * 66; g.fillStyle = cor; g.beginPath(); g.moveTo(0, A); g.lineTo(0, y); for (let x = 0; x <= L; x += 20) g.lineTo(x, y + Math.sin(x / 85 + k * 1.3) * 16); g.lineTo(L, A); g.fill(); });
    for (let k = 0; k < 7; k++) { const x = 110 + k * 143, y = 790 + (k % 2) * 34; for (let j = 0; j < 6; j++) bola(x + Math.cos(j / 6 * TAU) * 17, y + Math.sin(j / 6 * TAU) * 17, 14, "#fff"); bola(x, y, 11, "#ffc93c"); }
  } else if (arte === "brinde") {
    ceu("#4a0f2e", "#8a1f45", "#c9546a"); for (let k = 0; k < 70; k++) bola(r() * L, r() * 840, 3 + r() * 9, ["#ffc93c", "#ffe9a8", "#ffffff88"][k % 3]);
    for (const l of [-1, 1]) {
      g.save(); g.translate(540 + l * 205, 470); g.rotate(-l * .3); g.scale(1.15, 1.15);
      g.fillStyle = "#ffffff44"; g.strokeStyle = "#fff"; g.lineWidth = 8; g.beginPath(); g.moveTo(-72, -210); g.lineTo(72, -210); g.bezierCurveTo(78, -40, 44, 40, 0, 60); g.bezierCurveTo(-44, 40, -78, -40, -72, -210); g.fill(); g.stroke();
      g.fillStyle = "#ffd257"; g.beginPath(); g.moveTo(-72, -120); g.lineTo(72, -120); g.bezierCurveTo(68, -20, 38, 38, 0, 54); g.bezierCurveTo(-38, 38, -68, -20, -72, -120); g.fill();
      for (let k = 0; k < 14; k++) bola(-42 + r() * 84, -105 + r() * 110, 4 + r() * 5, "#fff"); g.beginPath(); g.moveTo(0, 60); g.lineTo(0, 235); g.moveTo(-62, 240); g.lineTo(62, 240); g.stroke(); g.restore();
    }
    fogo(540, 175, 120, "#ffe27a");
  } else {
    ceu("#0f3d5e", "#0f3d5e"); const f = fotos.find((x) => x.arq === arte);
    try { const i = new Image(); i.src = "fotos/" + arte; await i.decode(); const k = Math.max(L / i.width, 850 / i.height); g.save(); g.beginPath(); g.rect(0, 0, L, 850); g.clip(); g.drawImage(i, (L - i.width * k) / 2, (850 - i.height * k) / 2, i.width * k, i.height * k); g.restore(); } catch { fogo(540, 420, 300, "#ffc93c"); }
    if (f && f.autor) credito = ` | Foto: ${f.autor}, ${f.licenca}`;
  }
  g.fillStyle = "#0f2a45"; g.fillRect(0, 850, L, A - 850); g.fillStyle = "#ffc93c"; g.fillRect(0, 850, L, 10);
  g.font = `800 128px ${letras}`; g.fillText(`Feliz ${ano}!`, 64, 988, L - 128);
  g.fillStyle = "#fff"; g.font = `500 52px ${letras}`; const linhas = quebra(g, voto, L - 128); linhas.forEach((l, n) => g.fillText(l, 64, 1070 + n * 66));
  if (nome) { g.fillStyle = "#ffe9a8"; g.font = `700 50px ${letras}`; g.fillText(`Com carinho, ${nome}`, 64, 1070 + linhas.length * 66 + 14, L - 128); }
  g.fillStyle = "#c6d8e6"; g.font = `400 26px ${letras}`; g.fillText("Prosa Boa" + credito, 64, A - 28, L - 128);
  return c;
}

/* música calma de fundo: as gravações são as mesmas do jogo Paciência, no mesmo endereço */
const Musica = (() => {
  const FAIXAS = [["clair", "Clair de Lune, de Debussy"], ["gym1", "Gymnopédie nº 1, de Satie"], ["bach", "Prelúdio em Dó, de Bach"], ["arabesque", "Arabesque nº 1, de Debussy"], ["gym2", "Gymnopédie nº 2, de Satie"], ["gym3", "Gymnopédie nº 3, de Satie"], ["noturno", "Noturno, de Chopin"], ["traumerei", "Devaneio, de Schumann"], ["elise", "Für Elise, de Beethoven"], ["manha", "Manhã, de Grieg"], ["gota", "Gota d'Água, de Chopin"], ["berceuse", "Canção de ninar, de Chopin"], ["noturno20", "Noturno em Dó sustenido, de Chopin"]];
  const som = new Audio(), liga = document.querySelector("#musica"), outra = document.querySelector("#outra-musica");
  let i = Math.floor(Math.random() * FAIXAS.length), tocando = false, volta = false;
  som.preload = "none"; som.volume = .6;
  const mostra = (v) => { tocando = v; liga.textContent = v ? "Parar música" : "Ligar música"; liga.setAttribute("aria-pressed", String(v)); outra.hidden = !v; };
  async function toca(pula, quieto) {
    if (pula || !som.src) { i = (i + 1) % FAIXAS.length; som.src = `../paciencia/musica/${FAIXAS[i][0]}.mp3`; }
    mostra(true);
    try { await som.play(); avisa("Tocando: " + FAIXAS[i][1]); } catch (x) { if (x.name === "AbortError") return; mostra(false); if (!quieto) avisa("A música não abriu. Veja a internet e tente de novo."); }
  }
  const para = () => { som.pause(); mostra(false); };
  liga.onclick = () => (tocando ? para() : toca()); outra.onclick = () => toca(true); som.onended = () => toca(true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { volta = tocando; if (tocando) para(); } else if (volta) { volta = false; toca(false, true); } /* há celular que não deixa voltar sozinha: o botão fica em "Ligar música" */ });
  return { para, som, FAIXAS };
})();
