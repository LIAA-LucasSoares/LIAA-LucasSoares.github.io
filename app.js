"use strict";
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const espera = ms => new Promise(r => setTimeout(r, calmo ? 0 : ms));
const tw = c => `img/tw/${c}.svg`;

/* ---------- dados ---------- */
const sistemas = [ // nome, planejamento %, replanejamento %, plausibilidade
  ["LLM + solver · qwen3:14b", 100, 94, 3.75, true],
  ["LLM + solver · gemma4:12b", 100, 100, 3.39],
  ["LLM + solver · qwen3.5:9b", 98, 87, 3.44],
  ["Regras fixas + solver", 100, 61, 3.89],
  ["Só o LLM · gemma4:12b", 9, 20, 3.72],
  ["Só o LLM · qwen3:14b", 0, 6, 3.97],
  ["Só o LLM · qwen3.5:9b", 4, 2, 3.83],
];
const alimentos = {
  "Proteínas": [["1f357","Frango, peito, grelhado"],["1f95a","Ovo, cozido"],["1f969","Carne, patinho, grelhado"],["1f356","Carne, acém, moído"],["1f41f","Merluza, filé, assado"],["1f953","Presunto"]],
  "Carboidratos": [["1f35a","Arroz, tipo 1, cozido"],["1f956","Pão francês"],["1f35e","Pão de forma integral"],["1f963","Aveia em flocos"],["1f360","Batata doce, cozida"],["1f35d","Macarrão, cozido"],["1f954","Mandioca, cozida"]],
  "Leguminosas": [["1fad8","Feijão carioca, cozido"],["1fad8","Feijão preto, cozido"],["1fad8","Lentilha, cozida"]],
  "Vegetais": [["1f96c","Alface crespa"],["1f345","Tomate"],["1f955","Cenoura"],["1f966","Brócolis, cozido"],["1f952","Abobrinha, cozida"],["1f383","Abóbora cabotiá, cozida"],["1f96c","Couve refogada"],["1f957","Repolho"]],
  "Frutas": [["1f34c","Banana prata"],["1f34e","Maçã Fuji"],["1f34a","Laranja pera"],["1f348","Mamão papaia"],["1f96d","Manga Tommy"],["1f951","Abacate"]],
  "Laticínios": [["1f963","Iogurte natural"],["1f9c0","Queijo minas frescal"],["1f9c0","Queijo mozarela"],["1f95b","Leite integral"]],
  "Gorduras": [["1fad2","Azeite de oliva"],["1f9c8","Manteiga"]],
};
const etapas = [ // título, descrição, atividade, link
  ["Núcleo de planejamento", "Limpeza da TACO, papéis e porções dos alimentos, solver de programação por metas e o LLM escolhendo os alimentos.", 5, "entregas/atividade5_desenvolvimento_inicial.pdf"],
  ["Chat em linguagem natural", "Roteador em duas chamadas ao LLM; pedido do plano, registro com medidas caseiras da POF e replanejamento.", 6, "entregas/atividade6_etapa2_chat.pdf"],
  ["Refinamento do planejador", "Porções típicas, frutas por porção, distribuição entre refeições e a dica testada pelo código.", 7, "entregas/atividade7_etapa3_refinamento.pdf"],
  ["Avaliação de precisão", "Casos com refeições desbalanceadas; LLM + solver contra regras fixas e contra o LLM sozinho.", 8, "entregas/atividade8_etapa4_precisao.pdf"],
  ["Avaliação de plausibilidade", "Notas do autor e LLM como juiz, validado pela revisão das justificativas.", 9, "entregas/atividade9_etapa5_plausibilidade.pdf"],
  ["Bot no Discord", "Uso real pelo celular e pelo computador; WhatsApp e Telegram ficaram de fora por custo e risco.", 10, "entregas/atividade10_etapa6_bot.pdf"],
  ["Ajustes pelo chat", "Trocar, pôr e tirar alimentos com confirmação; o solver recalcula as gramas.", 11, "entregas/atividade11_etapa7_ajustes.pdf"],
  ["Versão 1", "Instalação, uso, limitações e próximos passos.", 12, "entregas/atividade12_etapa8_versao1.pdf"],
  ["Site do projeto", "Esta página. O bot passa a se chamar Macro Manager.", 13, "entregas/atividade13_site.pdf"],
  ["Vídeo de retrospectiva", "O semestre até a versão 1, com uma conversa real com o bot.", 14, "#videos"],
  ["Vídeo animado e site novo", "Animação de 2 minutos que apresenta o Macro Manager, e esta página reformulada.", 15, "#videos"],
];

/* ---------- montar conteúdo ---------- */
$("#grade").innerHTML = Object.entries(alimentos).map(([papel, l], i) =>
  `<div class="papel rv" style="--d:${i * .07}s"><h3>${papel}<small>${l.length}</small></h3><div>${
    l.map(([c, n]) => `<img src="${tw(c)}" alt="${n}" title="${n}">`).join("")}</div></div>`).join("");

const barra = (v, w, c) => `<div class="cel-b"><i style="--w:${w};--c:${c}"></i><span>${v}</span></div>`;
$("#tabela").innerHTML = sistemas.map(([n, p, r, nota, esc]) => {
  const cor = n.startsWith("Regras") ? "var(--laranja)" : n.startsWith("Só") ? "var(--tomate)" : "var(--verde2)";
  return `<tr class="${esc ? "esc" : ""}"><td>${n}${esc ? " ⭐" : ""}</td><td>${barra(p + "%", p, cor)}</td><td>${barra(r + "%", r, cor)}</td>
    <td>${barra(String(nota.toFixed(2)).replace(".", ","), (nota - 1) / 4 * 100, cor)}</td></tr>`;
}).join("");

$("#etapas").innerHTML = etapas.map(([t, d, a, f], i) => `<li class="rv"><span class="n">${i + 1}</span>
  <span class="ativ">Atividade ${a}</span><h3>${t}</h3><p>${d}</p>
  <a href="${f}">${f.startsWith("#") ? "Ver o vídeo ↑" : "Relatório (PDF) →"}</a></li>`).join("");

/* ---------- revelar ao rolar, contadores ---------- */
function conta(el) {
  const alvo = +el.dataset.conta, suf = el.dataset.suf || "", mil = "mil" in el.dataset;
  const fmt = v => (mil ? Math.round(v).toLocaleString("pt-BR") : Math.round(v)) + suf;
  if (calmo) { el.textContent = fmt(alvo); return; }
  const t0 = performance.now(), dur = 1400;
  const passo = t => { const x = Math.min(1, (t - t0) / dur); el.textContent = fmt(alvo * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
const obs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("on"); obs.unobserve(e.target);
  $$("[data-conta]", e.target).concat(e.target.matches("[data-conta]") ? [e.target] : []).forEach(conta);
}), {threshold: .18});
$$(".rv").forEach(el => obs.observe(el));

/* ---------- topo: progresso e seção ativa ---------- */
const links = $$(".topo nav a");
const secoes = links.map(a => $(a.getAttribute("href")));
function aoRolar() {
  const h = document.documentElement, y = h.scrollTop;
  $("#progresso").style.width = (y / (h.scrollHeight - innerHeight) * 100) + "%";
  let at = -1; secoes.forEach((s, i) => { if (s.getBoundingClientRect().top < 140) at = i; });
  links.forEach((a, i) => a.classList.toggle("ativo", i === at));
  const lt = $("#linhaTempo").getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (innerHeight * .65 - lt.top) / lt.height));
  $("#trilho").style.height = (f * 100) + "%";
}
addEventListener("scroll", aoRolar, {passive: true}); aoRolar();

/* ---------- conversas ---------- */
const AV_BOT = `<div class="av"><img src="img/mascote.png" alt=""></div>`;
function msg(caixa, de, html) {
  const m = document.createElement("div"); m.className = "m";
  m.innerHTML = de === "eu" ? `<div class="av">A</div><div><div class="n">Ana</div>${html}</div>`
    : `${AV_BOT}<div><div class="n bot">Macro Manager<i>APP</i></div>${html}</div>`;
  rolo(caixa).appendChild(m); apara(caixa);
}
function rolo(caixa) { // lista presa ao fundo; as mensagens antigas saem por cima
  let r = caixa.firstElementChild;
  if (!r || !r.classList.contains("rolo")) { caixa.innerHTML = ""; r = document.createElement("div"); r.className = "rolo"; caixa.appendChild(r); }
  return r;
}
function apara(caixa) {
  const r = rolo(caixa);
  while (r.offsetHeight > caixa.clientHeight && r.children.length > 1) r.firstElementChild.remove();
}
async function digitando(caixa, ms) {
  const d = document.createElement("div"); d.className = "dig"; d.innerHTML = "<i></i><i></i><i></i>";
  rolo(caixa).appendChild(d); apara(caixa); await espera(ms); d.remove();
}
async function tocar(caixa, roteiro, vivo) {
  for (const [de, html, extra] of roteiro) {
    if (!vivo()) return;
    if (de === "bot") await digitando(caixa, 1100); else await espera(700);
    if (!vivo()) return;
    msg(caixa, de, html); if (extra) extra();
    await espera(de === "bot" ? 1700 : 500);
  }
}
const ALMOCO_AJUSTADO = `<b>Plano ajustado</b> ✅<ul><li>Feijão, carioca — <span class="g">80 g</span></li><li>Patinho, grelhado — <span class="g">125 g</span></li>
  <li>Brócolis e tomate — <span class="g">75 g</span></li><li><b>Batata doce, cozida</b> — <span class="g">198 g</span></li></ul>
  <b>Total:</b> 1990 kcal · P 150 · C 200 · G 66`;
const conversas = {
  planejar: [
    ["eu", "2312 kcal, 170 g de proteína, 255 g de carboidrato e 68 g de gordura, 4 refeições"],
    ["bot", `<b>Almoço</b><ul><li>Arroz, tipo 1, cozido — <span class="g">255 g</span></li><li>Feijão, carioca — <span class="g">76 g</span></li>
      <li>Patinho, grelhado — <span class="g">135 g</span></li><li>Alface e tomate — <span class="g">90 g</span></li></ul>
      … e café, lanche e jantar.<br><b>Total do dia:</b> 2308 kcal · P 170 · C 255 · G 68 ✅`],
  ],
  registrar: [
    ["eu", "comi duas fatias de queijo e dois pães franceses no café"],
    ["bot", "Antes de registrar, qual <b>queijo</b>?<br>1) minas, frescal 2) mozarela<br>3) prato 4) minas, meia cura"],
    ["eu", "1"],
    ["bot", `Entendi, no <b>café da manhã</b>:<ul><li>Queijo minas frescal — <span class="g">90 g</span> (2 × fatia)</li>
      <li>Pão francês — <span class="g">100 g</span> (2 × unidade)</li></ul>Está certo? Responda <b>sim</b> ou <b>não</b>.`],
    ["eu", "sim"],
    ["bot", `<b>Registrei o café.</b> Resto do dia recalculado ✅<br><b>Total:</b> 1993 kcal · P 150 · C 200 · G 65`],
  ],
  ajustar: [
    ["eu", "troca o arroz do almoço por batata doce"],
    ["bot", "Entendi: trocar <b>Arroz, tipo 1, cozido</b> por <b>Batata, doce, cozida</b> no almoço. Está certo?"],
    ["eu", "sim"],
    ["bot", ALMOCO_AJUSTADO],
  ],
};

/* abertura: conversa em laço, com as metas fechando */
const metas = $("#heroMetas"), barras = $$("b", metas);
const poeMetas = (vs, ok) => { barras.forEach((b, i) => b.style.width = vs[i] + "%"); metas.classList.toggle("ok", ok); };
async function laçoHero() {
  const caixa = $("#heroMsgs");
  if (calmo) { msg(caixa, "eu", conversas.ajustar[0][1]); msg(caixa, "bot", ALMOCO_AJUSTADO); poeMetas([89, 90, 90, 91], true); return; }
  for (;;) {
    caixa.innerHTML = ""; poeMetas([88, 90, 82, 91], false);
    await tocar(caixa, [
      conversas.ajustar[0],
      ["bot", conversas.ajustar[1][1], () => poeMetas([86, 90, 64, 93], false)],
      conversas.ajustar[2],
      ["bot", ALMOCO_AJUSTADO, () => poeMetas([89, 90, 90, 91], true)],
    ], () => true);
    await espera(5000);
  }
}
laçoHero();

/* uso: abas, cada uma com a sua conversa */
let versao = 0, auto = true;
const abas = $$(".abas button");
async function mostra(nome) {
  const v = ++versao, caixa = $("#usoMsgs");
  abas.forEach(b => b.classList.toggle("on", b.dataset.aba === nome));
  caixa.innerHTML = "";
  await tocar(caixa, conversas[nome], () => v === versao);
  if (v !== versao || !auto) return;
  await espera(4500);
  if (v === versao && auto) mostra(abas[(abas.findIndex(b => b.dataset.aba === nome) + 1) % abas.length].dataset.aba);
}
abas.forEach(b => b.addEventListener("click", () => { auto = false; mostra(b.dataset.aba); }));
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); mostra("planejar"); } }, {threshold: .3}).observe($("#usoMsgs"));
