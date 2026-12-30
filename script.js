// ============================================================
// CORES DO SITE: a primeira da lista é a que aparece ao abrir.
// c1 = destaque, c2 = segunda cor, c3 = brilho, fundo = fundo
// ============================================================
const CORES = [
  { nome: "Aurora", c1: "#3df5c0", c2: "#927dff", c3: "#e8fff8", fundo: "#04070c" },
  { nome: "Pôr do sol", c1: "#ffb03a", c2: "#ff3f6e", c3: "#fff1d6", fundo: "#0d0508" },
  { nome: "Lilás", c1: "#d3a6ff", c2: "#6a5cff", c3: "#ffd9f4", fundo: "#08050f" },
  { nome: "Prata", c1: "#f2f4f7", c2: "#76808d", c3: "#ffffff", fundo: "#060607" }
];

const pegar = id => document.getElementById(id);
let parado = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

// Cria um elemento HTML com classe e texto
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function usarCor(n) {
  const c = CORES[n] || CORES[0];
  for (const nome of ["c1", "c2", "c3", "fundo"]) document.documentElement.style.setProperty("--" + nome, c[nome]);
  Particulas.cores(c.c1, c.c2, c.c3);
  [...pegar("cores").children].forEach((b, i) => b.setAttribute("aria-pressed", CORES[i] === c));
  try { localStorage.setItem("cor", n); } catch { /* sem memória no navegador */ }
}
CORES.forEach((c, n) => {
  const b = criar("button"), bola = criar("i");
  b.type = "button";
  b.title = c.nome;
  b.setAttribute("aria-label", "Cor " + c.nome);
  bola.style.setProperty("--a", c.c1);
  bola.style.setProperty("--b", c.c2);
  b.append(bola);
  b.addEventListener("click", () => { usarCor(n); Particulas.explodir(); });
  pegar("cores").append(b);
});
let corSalva = 0;
try { corSalva = Number(localStorage.getItem("cor")) || 0; } catch { /* usa a primeira */ }
usarCor(corSalva);

// ============================================================
// 1. ABERTURA
// ============================================================
// Separa o nome em letras: elas entram uma a uma e engrossam perto do mouse
const letras = [];
[...pegar("nome").children].forEach(linha => {
  const texto = linha.textContent;
  linha.textContent = "";
  [...texto].forEach(l => {
    const i = criar("i", "", l);
    i.style.setProperty("--n", letras.length);
    linha.append(i);
    letras.push(i);
  });
});

// Escreve e apaga as palavras da frase
const PALAVRAS = ["painéis", "modelos", "apps", "decisões"];
let qual = 0, quantas = PALAVRAS[0].length, apagando = true;
function escrever() {
  let espera = 90;
  if (!parado) {
    quantas += apagando ? -1 : 1;
    if (quantas <= 0) { apagando = false; qual = (qual + 1) % PALAVRAS.length; espera = 250; }
    if (!apagando && quantas >= PALAVRAS[qual].length) { apagando = true; espera = 1900; }
    pegar("palavra").textContent = PALAVRAS[qual].slice(0, Math.max(0, quantas)) || "\u200b";
  }
  setTimeout(escrever, espera);
}
setTimeout(escrever, 2200);

// Mouse: luz que acompanha, partículas que fogem, letras que engrossam
addEventListener("pointermove", e => {
  if (parado) return;
  Particulas.mover(e.clientX, e.clientY);
  if (!temMouse) return;
  pegar("luz").style.opacity = 1;
  pegar("luz").style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  if (scrollY < innerHeight) {
    const caixas = letras.map(l => l.getBoundingClientRect());
    letras.forEach((l, i) => {
      const d = Math.hypot(e.clientX - caixas[i].left - caixas[i].width / 2, e.clientY - caixas[i].top - caixas[i].height / 2);
      l.style.fontWeight = Math.round(600 + 300 * Math.max(0, 1 - d / 260) - 380 * Math.max(0, Math.min(1, (d - 260) / 500)));
    });
  }
}, { passive: true });
pegar("inicio").addEventListener("click", e => { if (!e.target.closest("a")) Particulas.explodir(); });
pegar("contato").addEventListener("click", e => { if (!e.target.closest("a, button")) Particulas.explodir(); });

// Botões que puxam na direção do mouse
if (temMouse) document.querySelectorAll(".botao").forEach(b => {
  b.addEventListener("pointermove", e => {
    if (parado) return;
    const c = b.getBoundingClientRect();
    b.style.translate = (e.clientX - c.left - c.width / 2) * .25 + "px " + (e.clientY - c.top - c.height / 2) * .35 + "px";
  });
  b.addEventListener("pointerleave", () => { b.style.translate = ""; });
});

// Faixa de ferramentas: anda sozinha e acelera com a rolagem
for (let volta = 0; volta < 2; volta++) FERRAMENTAS.forEach(f => pegar("faixa").append(criar("span", "", f.nome)));
let faixaX = 0, rolagemAntes = scrollY;
function andarFaixa() {
  if (parado) return;
  const metade = pegar("faixa").scrollWidth / 2;
  faixaX = (faixaX + 1.2 + Math.min(40, Math.abs(scrollY - rolagemAntes)) * .5) % metade;
  rolagemAntes = scrollY;
  pegar("faixa").style.transform = `translateX(${-faixaX}px)`;
  requestAnimationFrame(andarFaixa);
}

// ============================================================
// 2. PROJETOS EM RODA 3D
// ============================================================
const roda = pegar("roda"), secaoProjetos = pegar("projetos");
const telaPequena = matchMedia("(max-width: 900px)");
secaoProjetos.style.setProperty("--total", PROJETOS.length - 1);
let noCentro = -1, posicao = 0, inclinaX = 0, inclinaY = 0;

// Leva a página até o projeto escolhido
function irPara(n) {
  if (telaPequena.matches) {
    roda.scrollTo({ left: cartoes[n].offsetLeft - (roda.clientWidth - cartoes[n].offsetWidth) / 2, behavior: parado ? "auto" : "smooth" });
  } else {
    const topo = secaoProjetos.getBoundingClientRect().top + scrollY;
    const caminho = secaoProjetos.offsetHeight - innerHeight;
    scrollTo({ top: topo + caminho * n / (PROJETOS.length - 1), behavior: parado ? "auto" : "smooth" });
  }
}

const cartoes = PROJETOS.map((p, n) => {
  const b = criar("button", "cartao");
  b.type = "button";
  const img = criar("img");
  img.src = p.imagem;
  img.alt = p.nome;
  b.append(img, criar("span", "abrir", "Ver detalhes"));
  b.addEventListener("click", () => n === noCentro ? abrirDetalhe(p) : irPara(n));
  b.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" && cartoes[n + 1]) cartoes[n + 1].focus();
    if (e.key === "ArrowLeft" && cartoes[n - 1]) cartoes[n - 1].focus();
  });
  b.addEventListener("focus", () => { if (b.matches(":focus-visible")) irPara(n); });
  b.addEventListener("pointermove", e => {
    if (parado || !temMouse || n !== noCentro) return;
    const c = b.getBoundingClientRect(), x = (e.clientX - c.left) / c.width, y = (e.clientY - c.top) / c.height;
    inclinaX = (x - .5) * 18; inclinaY = (.5 - y) * 14;
    b.style.setProperty("--bx", x * 100 + "%");
    b.style.setProperty("--by", y * 100 + "%");
  });
  b.addEventListener("pointerleave", () => { inclinaX = inclinaY = 0; });
  roda.append(b);

  const traco = criar("button");
  traco.type = "button";
  traco.setAttribute("aria-label", "Ir para " + p.nome);
  traco.addEventListener("click", () => irPara(n));
  pegar("barra").append(traco);
  return b;
});

function escolherCentro(n) {
  if (n === noCentro) return;
  noCentro = n;
  cartoes.forEach((c, i) => c.classList.toggle("centro", i === n));
  [...pegar("barra").children].forEach((b, i) => b.setAttribute("aria-current", i === n));
  pegar("l-nome").textContent = PROJETOS[n].nome;
  pegar("l-resumo").textContent = PROJETOS[n].resumo;
  const l = pegar("legenda");
  l.classList.remove("troca");
  void l.offsetWidth;            // reinicia a animação do texto
  l.classList.add("troca");
}

let giroX = 0, giroY = 0;
function girarRoda() {
  const ultimoN = PROJETOS.length - 1;
  if (telaPequena.matches) {
    const passo = cartoes[1].offsetLeft - cartoes[0].offsetLeft;
    escolherCentro(Math.max(0, Math.min(ultimoN, Math.round(roda.scrollLeft / passo))));
    return;
  }
  const caixa = secaoProjetos.getBoundingClientRect();
  const alvo = Math.max(0, Math.min(1, -caixa.top / (caixa.height - innerHeight))) * ultimoN;
  posicao += (alvo - posicao) * (parado ? 1 : .12);
  giroX += (inclinaX - giroX) * .15;
  giroY += (inclinaY - giroY) * .15;
  cartoes.forEach((c, i) => {
    const d = i - posicao, longe = Math.abs(d);
    const lado = Math.sign(d) * Math.min(1, longe);
    const x = lado * 62 + (d - lado) * 30;
    const meu = i === noCentro ? 1 : 0;
    c.style.transform = `translateX(-50%) translateX(${x}%) translateZ(${-Math.min(longe, 3) * 260}px) rotateY(${-lado * 48 + giroX * meu}deg) rotateX(${giroY * meu}deg)`;
    c.style.opacity = Math.max(0, Math.min(1, 3 - longe));
    c.style.filter = `brightness(${Math.max(.25, 1 - longe * .4)})`;   // os de trás ficam mais escuros
    c.style.zIndex = 20 - Math.round(longe * 2);
    c.style.pointerEvents = longe > 2.6 ? "none" : "";
  });
  escolherCentro(Math.round(posicao));
}
roda.addEventListener("scroll", girarRoda, { passive: true });
telaPequena.addEventListener("change", girarRoda);
function animarRoda() {
  if (parado) return;
  const c = secaoProjetos.getBoundingClientRect();
  if (c.top < innerHeight && c.bottom > 0) girarRoda();
  requestAnimationFrame(animarRoda);
}
girarRoda();

const janela = pegar("detalhe");
function abrirDetalhe(p) {
  pegar("d-imagem").src = p.imagem;
  pegar("d-nome").textContent = p.nome;
  pegar("d-problema").textContent = p.problema;
  pegar("d-solucao").textContent = p.solucao;
  pegar("d-tags").replaceChildren(...p.tecnologias.map(t => criar("li", "", t)));
  pegar("d-site").href = p.site;
  pegar("d-codigo").href = p.codigo;
  janela.showModal();
  janela.scrollTop = 0;
}
pegar("fechar").addEventListener("click", () => janela.close());
janela.addEventListener("click", e => { if (e.target === janela) janela.close(); });

// ============================================================
// 3. MAPA DE HUBS
// Versão simplificada do projeto Hubs de Entrega: cada bairro
// é atendido pelo hub aberto mais próximo, em até 30 minutos.
// ============================================================
const TEMPO_MAXIMO = 30;   // minutos
const PREPARO = 10;        // minutos antes de sair do hub
const VELOCIDADE = 22;     // km/h
const CUSTO_KM = 1.2;      // reais por km
const FATOR_RUA = 1.35;    // a rua não é linha reta
const MULTA = 1000;        // custo de cada pedido não atendido

// Transforma latitude e longitude em posição na tela
const tela = (lat, lon) => [(lon + 46.735) * 3000 + 25, (-23.474 - lat) * 3000 + 18];

function distanciaKm(lat1, lon1, lat2, lon2) {
  const rad = g => g * Math.PI / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a)) * FATOR_RUA;
}

// Tabela pronta: distância de cada bairro até cada hub
const KM = BAIRROS.map(b => HUBS.map(h => distanciaKm(b[1], b[2], h[1], h[2])));
const minutos = km => PREPARO + km / VELOCIDADE * 60;

// Calcula o custo de uma rede. "abertos" é uma lista de true/false.
function calcular(abertos) {
  const destino = [];
  const carga = HUBS.map(() => 0);
  let custo = 0, fora = 0, somaTempo = 0, atendidos = 0;

  HUBS.forEach((h, j) => { if (abertos[j]) custo += h[3]; });

  BAIRROS.forEach((b, i) => {
    let melhor = -1;
    for (let j = 0; j < HUBS.length; j++) {
      if (abertos[j] && (melhor < 0 || KM[i][j] < KM[i][melhor])) melhor = j;
    }
    if (melhor < 0 || minutos(KM[i][melhor]) > TEMPO_MAXIMO) {
      destino.push(-1);
      fora += b[3];
    } else {
      destino.push(melhor);
      carga[melhor] += b[3];
      custo += 2 * b[3] * KM[i][melhor] * CUSTO_KM;   // ida e volta
      somaTempo += b[3] * minutos(KM[i][melhor]);
      atendidos += b[3];
    }
  });
  const lotados = HUBS.map((h, j) => j).filter(j => carga[j] > HUBS[j][4]);
  return { destino, custo, fora, lotados, tempo: atendidos ? somaTempo / atendidos : 0 };
}

// Testa todas as combinações de hubs (2 elevado a 14) e guarda a melhor
function acharMelhor() {
  let melhor = null, menor = Infinity;
  for (let n = 1; n < 2 ** HUBS.length; n++) {
    const abertos = HUBS.map((h, j) => (n >> j & 1) === 1);
    const r = calcular(abertos);
    if (r.lotados.length) continue;                 // passou da capacidade
    const nota = r.custo + r.fora * MULTA;
    if (nota < menor) { menor = nota; melhor = abertos; }
  }
  return melhor;
}

const svg = pegar("mapa");
function criarSvg(tag, atributos, pai) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const nome in atributos) el.setAttribute(nome, atributos[nome]);
  pai.append(el);
  return el;
}

const reais = v => "R$ " + Math.round(v).toLocaleString("pt-BR");
let abertos = HUBS.map(h => ["Pinheiros", "Santana", "Tatuapé", "Saúde", "Santo Amaro"].includes(h[0]));
let rede = calcular(abertos);

const linhas = BAIRROS.map(() => criarSvg("line", { class: "linha" }, svg));
const motos = BAIRROS.map(() => criarSvg("circle", { class: "moto", r: 4.5 }, svg));
const pontos = BAIRROS.map(b => {
  const [x, y] = tela(b[1], b[2]);
  const c = criarSvg("circle", { class: "bairro", cx: x, cy: y, r: 2.5 + b[3] / 32 }, svg);
  criarSvg("title", {}, c).textContent = b[0] + ": " + b[3] + " pedidos por dia";
  return { x, y, c, px: x, py: y };   // px e py: ponta da linha, que anda até o hub
});
const casas = HUBS.map((h, j) => {
  const [x, y] = tela(h[1], h[2]);
  const g = criarSvg("g", { class: "hub", tabindex: 0, role: "button", transform: `translate(${x} ${y})` }, svg);
  criarSvg("rect", { class: "toque", x: -24, y: -24, width: 48, height: 48 }, g);
  criarSvg("rect", { class: "casa", x: -10, y: -10, width: 20, height: 20 }, g);
  criarSvg("circle", { class: "onda", r: 10 }, g);
  criarSvg("text", { y: 32 }, g).textContent = h[0];
  g.addEventListener("click", () => alternar(j));
  g.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alternar(j); }
  });
  return { x, y, g };
});

// O custo sobe ou desce contando até o valor novo
let custoNaTela = 0, contagem = 0;
function contar(alvo) {
  cancelAnimationFrame(contagem);
  if (parado) custoNaTela = alvo;
  const passo = () => {
    custoNaTela += (alvo - custoNaTela) * 0.15;
    if (Math.abs(alvo - custoNaTela) < 1) custoNaTela = alvo;
    pegar("n-custo").textContent = reais(custoNaTela);
    if (custoNaTela !== alvo) contagem = requestAnimationFrame(passo);
  };
  passo();
}

function mostrarRede() {
  rede = calcular(abertos);
  casas.forEach((c, j) => {
    c.g.classList.toggle("aberto", abertos[j]);
    c.g.setAttribute("aria-pressed", abertos[j]);
    c.g.setAttribute("aria-label", "Hub " + HUBS[j][0]);
  });
  rede.destino.forEach((d, i) => {
    linhas[i].classList.toggle("fora", d < 0);
    pontos[i].c.classList.toggle("fora", d < 0);
  });
  contar(rede.custo);
  pegar("n-hubs").textContent = abertos.filter(Boolean).length + " de " + HUBS.length;
  pegar("n-tempo").textContent = rede.tempo.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " min";
  pegar("n-fora").textContent = rede.fora.toLocaleString("pt-BR");
  if (parado) desenhar(0);
}

// Abre ou fecha um hub e conta o que mudou
function alternar(j) {
  const antes = rede;
  abertos[j] = !abertos[j];
  casas[j].g.classList.remove("clicou");
  void casas[j].g.getBoundingClientRect();   // reinicia a animação da onda
  casas[j].g.classList.add("clicou");
  mostrarRede();
  const dif = rede.custo - antes.custo;
  let aviso = (abertos[j] ? "Abrir " : "Fechar ") + HUBS[j][0] +
    (dif > 0 ? " aumenta" : " reduz") + " o custo em " + reais(Math.abs(dif)) + " por dia.";
  if (rede.fora > antes.fora) aviso += " Mais " + (rede.fora - antes.fora) + " pedidos ficam fora do prazo.";
  if (rede.fora < antes.fora) aviso += " Mais " + (antes.fora - rede.fora) + " pedidos entram no prazo.";
  if (rede.lotados.length) aviso += " Acima da capacidade: " + rede.lotados.map(k => HUBS[k][0]).join(", ") + ".";
  pegar("mapa-aviso").textContent = aviso;
}

pegar("otimizar").addEventListener("click", () => {
  abertos = acharMelhor();
  mostrarRede();
  pegar("mapa-aviso").textContent = "Testei " + (2 ** HUBS.length - 1).toLocaleString("pt-BR") +
    " combinações. Esta é a mais barata sem atrasos nem hub lotado, com cada bairro no hub mais próximo.";
});

// Move as linhas até o hub certo e faz as motos andarem
function desenhar(tempo) {
  pontos.forEach((p, i) => {
    const d = rede.destino[i];
    const alvo = d < 0 ? p : casas[d];
    const passo = parado ? 1 : 0.14;
    p.px += (alvo.x - p.px) * passo;
    p.py += (alvo.y - p.py) * passo;
    linhas[i].setAttribute("x1", p.x); linhas[i].setAttribute("y1", p.y);
    linhas[i].setAttribute("x2", p.px); linhas[i].setAttribute("y2", p.py);

    const tamanho = Math.hypot(p.x - p.px, p.y - p.py);
    const mostrar = i % 2 === 0 && d >= 0 && tamanho > 25 && !parado;
    motos[i].style.display = mostrar ? "" : "none";
    if (mostrar) {
      const volta = (tempo / 1000 * 38 / tamanho + i * 0.37) % 2;
      const t = volta < 1 ? volta : 2 - volta;         // vai e volta
      motos[i].setAttribute("cx", p.px + (p.x - p.px) * t);
      motos[i].setAttribute("cy", p.py + (p.y - p.py) * t);
    }
  });
}

// Só anima enquanto o mapa está aparecendo na tela
let mapaVisivel = false;
function animar(tempo) {
  if (!mapaVisivel || parado) return;
  desenhar(tempo);
  requestAnimationFrame(animar);
}
new IntersectionObserver(([e]) => {
  const estava = mapaVisivel;
  mapaVisivel = e.isIntersecting;
  if (mapaVisivel && !estava) requestAnimationFrame(animar);
}).observe(svg);

// Mantém os nomes dos hubs legíveis em qualquer tamanho de tela
const olhoMapa = new ResizeObserver(() => {
  const escala = Math.min(svg.clientWidth / 620, svg.clientHeight / 600);
  if (escala) svg.style.fontSize = 13 / escala + "px";
});
olhoMapa.observe(svg);
mostrarRede();

// ============================================================
// 4. CONSOLE SQL
// Entende: SELECT colunas FROM tabela
//          [WHERE coluna = / <> / > / < / LIKE valor [AND ...]]
//          [ORDER BY coluna [DESC]] [LIMIT n]   e também COUNT(*)
// ============================================================
const TABELAS = {
  projetos: PROJETOS.map(p => ({ nome: p.nome, tipo: p.tipos.join(", "), tecnologias: p.tecnologias.join(", "), resumo: p.resumo })),
  trabalhos: TRABALHOS.map(e => ({ cargo: e.cargo, lugar: e.lugar, periodo: e.periodo, inicio: e.inicio, ferramentas: e.ferramentas.join(", "), atividades: e.atividades.join("; "), aprendizado: e.aprendi })),
  participacoes: PARTICIPACOES.map(p => ({ nome: p.nome, papel: p.papel, periodo: p.periodo, habilidades: p.habilidades.join(", "), descricao: p.texto })),
  ferramentas: FERRAMENTAS,
  certificados: CERTIFICADOS
};

const CONSULTAS = [
  ["Onde ela já trabalhou?", "SELECT cargo, lugar, periodo\nFROM trabalhos\nORDER BY inicio DESC"],
  ["Que qualidades ela desenvolveu?", "SELECT nome, habilidades\nFROM participacoes"],
  ["O que ela usa no trabalho?", "SELECT nome, area\nFROM ferramentas\nWHERE onde_uso LIKE '%Bradesco%'"],
  ["Quais projetos usam Python?", "SELECT nome, tecnologias\nFROM projetos\nWHERE tecnologias LIKE '%Python%'"],
  ["Quais certificados ela tem?", "SELECT *\nFROM certificados"]
];

// Ignora maiúsculas e acentos na comparação
const simples = v => String(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function comparar(valor, operador, alvo) {
  const a = typeof valor === "number" ? valor : simples(valor);
  const b = typeof valor === "number" ? Number(alvo) : simples(alvo);
  if (operador === "=") return a === b;
  if (operador === "<>" || operador === "!=") return a !== b;
  if (operador === ">") return a > b;
  if (operador === "<") return a < b;
  if (operador === ">=") return a >= b;
  if (operador === "<=") return a <= b;
  // LIKE: o % vale por qualquer texto
  const partes = simples(alvo).split("%").map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp("^" + partes.join(".*") + "$").test(simples(valor));
}

function executarSql(texto) {
  const sql = texto.trim().replace(/;$/, "").replace(/\s+/g, " ");
  const m = sql.match(/^select (.+?) from (\w+)(?: where (.+?))?(?: order by (\w+)( asc| desc)?)?(?: limit (\d+))?$/i);
  if (!m) throw new Error("Não entendi a consulta. Use este formato: SELECT colunas FROM tabela WHERE coluna = 'valor'.");

  const [, colunas, nomeTabela, onde, ordem, sentido, limite] = m;
  const nome = nomeTabela.toLowerCase();
  if (!Object.hasOwn(TABELAS, nome)) throw new Error("A tabela " + nomeTabela + " não existe. Use: " + Object.keys(TABELAS).join(", ") + ".");
  const todas = Object.keys(TABELAS[nome][0]);
  const conferir = c => {
    const col = c.trim().toLowerCase();
    if (!todas.includes(col)) throw new Error("A coluna " + c.trim() + " não existe em " + nome + ". Use: " + todas.join(", ") + ".");
    return col;
  };

  let linhas = [...TABELAS[nome]];
  if (onde) {
    // Lê uma condição por vez, sem se confundir com AND dentro das aspas
    const peca = /^(\w+) ?(=|<>|!=|>=|<=|>|<|like) ?('[^']*'|[\d.]+)(?: and |$)/i;
    let resto = onde;
    while (resto) {
      const c = resto.match(peca);
      if (!c) throw new Error("Confira o WHERE. Exemplo: WHERE nome LIKE '%Power%'. Textos vão entre aspas simples, e só o AND junta condições.");
      const col = conferir(c[1]);
      const alvo = c[3].replace(/^'|'$/g, "");
      linhas = linhas.filter(l => comparar(l[col], c[2].toLowerCase(), alvo));
      resto = resto.slice(c[0].length);
    }
  }
  if (ordem) {
    const col = conferir(ordem);
    linhas.sort((a, b) => String(a[col]).localeCompare(String(b[col]), "pt-BR", { numeric: true }));
    if (/desc/i.test(sentido || "")) linhas.reverse();
  }
  if (/^count ?\( ?\* ?\)$/i.test(colunas.trim())) return { colunas: ["total"], linhas: [{ total: linhas.length }] };
  if (limite) linhas = linhas.slice(0, Number(limite));
  return { colunas: colunas.trim() === "*" ? todas : colunas.split(",").map(conferir), linhas };
}

function mostrarConsulta() {
  const saida = pegar("resultado");
  try {
    const r = executarSql(pegar("sql").value);
    pegar("sql-status").textContent = r.linhas.length + (r.linhas.length === 1 ? " linha" : " linhas");
    if (!r.linhas.length) {
      saida.replaceChildren(criar("p", "", "Nenhuma linha atende a esse filtro. Tente outro valor no WHERE."));
      return;
    }
    const tabela = criar("table"), topo = criar("tr"), corpo = criar("tbody"), cabeca = criar("thead");
    r.colunas.forEach(c => topo.append(criar("th", "", c)));
    cabeca.append(topo);
    r.linhas.forEach((l, i) => {
      const tr = criar("tr");
      tr.style.setProperty("--n", i);
      r.colunas.forEach(c => tr.append(criar("td", "", l[c])));
      corpo.append(tr);
    });
    tabela.append(cabeca, corpo);
    saida.replaceChildren(tabela);
  } catch (erro) {
    pegar("sql-status").textContent = "A consulta não rodou";
    saida.replaceChildren(criar("p", "", erro.message));
  }
}

// Escreve a consulta letra por letra e depois executa
let digitando = 0;
function digitarSql(sql) {
  clearInterval(digitando);
  let n = parado ? sql.length : 0;
  digitando = setInterval(() => {
    n += 2;
    pegar("sql").value = sql.slice(0, n);
    if (n >= sql.length) { clearInterval(digitando); mostrarConsulta(); }
  }, 18);
}
pegar("sql").addEventListener("pointerdown", () => clearInterval(digitando));

CONSULTAS.forEach(([pergunta, sql]) => {
  const b = criar("button", "", pergunta);
  b.type = "button";
  b.addEventListener("click", () => digitarSql(sql));
  pegar("prontas").append(b);
});
pegar("sql").value = CONSULTAS[0][1];
pegar("executar").addEventListener("click", mostrarConsulta);
pegar("sql").addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) mostrarConsulta();
});
mostrarConsulta();

// ============================================================
// 5. TRAJETÓRIA: a linha acende conforme a pessoa rola a página
// ============================================================
const rota = pegar("rota");
TRABALHOS.forEach(e => {
  const li = criar("li");
  const atividades = criar("ul", "atividades"), usadas = criar("ul", "tags");
  atividades.append(...e.atividades.map((a, n) => {
    const item = criar("li", "", a);
    item.style.setProperty("--n", n);   // cada item entra um pouco depois do anterior
    return item;
  }));
  usadas.append(...e.ferramentas.map(f => criar("li", "", f)));
  const aprendi = criar("p", "aprendi");
  aprendi.append(criar("b", "", "O que levo daqui: "), e.aprendi);
  li.append(criar("time", "", e.periodo), criar("h3", "", e.cargo), criar("p", "lugar", e.lugar), criar("p", "", e.texto), atividades, aprendi, usadas);
  rota.append(li);
});
// Além do trabalho: cartões que entram ao rolar e inclinam com o mouse
PARTICIPACOES.forEach(p => {
  const c = criar("article", "extra");
  const lista = criar("ul", "tags");
  lista.append(...p.habilidades.map(h => criar("li", "", h)));
  c.append(criar("h3", "", p.nome), criar("p", "papel", p.papel), criar("p", "", p.texto), criar("p", "titulo", "O que eu desenvolvo aqui"), lista, criar("p", "quando", p.periodo));
  if (temMouse) {
    c.addEventListener("pointermove", e => {
      if (parado) return;
      const q = c.getBoundingClientRect(), x = (e.clientX - q.left) / q.width, y = (e.clientY - q.top) / q.height;
      c.style.setProperty("--bx", x * 100 + "%");
      c.style.setProperty("--by", y * 100 + "%");
      c.style.transform = `perspective(900px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 14}deg)`;
    });
    c.addEventListener("pointerleave", () => { c.style.transform = ""; });
  }
  pegar("extras").append(c);
});
const linksMenu = [...document.querySelectorAll(".topo nav a")];
function aoRolar() {
  const meio = innerHeight * .7;
  const caixa = rota.getBoundingClientRect();
  rota.style.setProperty("--andou", Math.max(0, Math.min(1, (meio - caixa.top) / caixa.height)));
  [...rota.children].forEach(li => li.classList.toggle("passou", li.getBoundingClientRect().top < meio));
  [...pegar("extras").children].forEach(c => c.classList.toggle("passou", c.offsetParent.getBoundingClientRect().top + c.offsetTop < innerHeight * .9));
  // Marca no menu a seção que está na tela
  linksMenu.forEach(a => {
    const c = document.querySelector(a.hash).getBoundingClientRect();
    a.classList.toggle("ativa", c.top <= innerHeight / 2 && c.bottom > innerHeight / 2);
  });
  if (parado) girarRoda();
}
addEventListener("scroll", aoRolar, { passive: true });
addEventListener("resize", () => { aoRolar(); girarRoda(); });
aoRolar();

// A foto inclina com o mouse
const foto = pegar("foto");
if (temMouse) {
  foto.addEventListener("pointermove", e => {
    if (parado) return;
    const c = foto.getBoundingClientRect();
    foto.style.transform = `rotateY(${((e.clientX - c.left) / c.width - .5) * 22}deg) rotateX(${(.5 - (e.clientY - c.top) / c.height) * 22}deg)`;
  });
  foto.addEventListener("pointerleave", () => { foto.style.transform = ""; });
}

// ============================================================
// 6. CONTATO E BOTÃO DE PAUSA
// ============================================================
pegar("copiar").addEventListener("click", async () => {
  const botao = pegar("copiar");
  try {
    await navigator.clipboard.writeText("isabella.ccampelo@yahoo.com");
    botao.textContent = "E-mail copiado";
    Particulas.explodir();
  } catch {
    botao.textContent = "Selecione o e-mail acima";
  }
  setTimeout(() => { botao.textContent = "Copiar e-mail"; }, 2500);
});

function aplicarPausa() {
  document.documentElement.classList.toggle("parado", parado);
  pegar("pausar").setAttribute("aria-pressed", parado);
  Particulas.pausar(parado);
  if (parado) { pegar("luz").style.opacity = 0; desenhar(0); girarRoda(); return; }
  requestAnimationFrame(andarFaixa);
  requestAnimationFrame(animarRoda);
  if (mapaVisivel) requestAnimationFrame(animar);
}
pegar("pausar").addEventListener("click", () => { parado = !parado; aplicarPausa(); });
aplicarPausa();
