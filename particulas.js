// ============================================================
// PARTÍCULAS 3D
// Cada seção da página tem uma forma (esfera, onda, gráfico...).
// Ao rolar, cada partícula viaja da forma atual até a próxima.
// A placa de vídeo (WebGL) faz a conta de todas ao mesmo tempo.
// ============================================================
const Particulas = (() => {
  const tela = document.getElementById("particulas");
  const gl = tela.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  const nada = { cores() {}, explodir() {}, pausar() {}, mover() {} };
  if (!gl) return nada;   // navegador sem WebGL: o site funciona sem o fundo

  const TOTAL = innerWidth < 900 ? 6000 : 14000;
  const PI2 = Math.PI * 2;
  const sorte = (min, max) => min + Math.random() * (max - min);

  // Monta uma forma chamando a função uma vez por partícula
  function forma(funcao) {
    const v = new Float32Array(TOTAL * 3);
    for (let i = 0; i < TOTAL; i++) v.set(funcao(i, i / TOTAL), i * 3);
    return v;
  }

  // 1. Planeta com anel
  const planeta = forma((i, f) => {
    if (f < 0.68) {
      const y = 1 - 2 * (f / 0.68), raio = Math.sqrt(1 - y * y), a = i * 2.39996;
      return [Math.cos(a) * raio * .72, y * .72, Math.sin(a) * raio * .72];
    }
    const a = sorte(0, PI2), r = sorte(1, 1.42);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    return [x, x * .32 + sorte(-.012, .012), z];
  });

  // 2. Mar de dados
  const lado = Math.floor(Math.sqrt(TOTAL));
  const onda = forma(i => {
    const x = (i % lado) / lado * 2 - 1, z = Math.floor(i / lado) / lado * 2 - 1;
    return [x * 2.3, Math.sin(x * 7) * .1 + Math.cos(z * 6 + x * 3) * .13 - .5, z * 1.3];
  });

  // 3. Gráfico de barras em 3D
  const alturas = Array.from({ length: 49 }, (_, k) => .25 + 1.1 * Math.abs(Math.sin(k * 1.7) * Math.cos(k * .45)));
  const barras = forma(i => {
    const k = i % 49, h = alturas[k], c = .085;
    let x = sorte(-c, c), z = sorte(-c, c), y = sorte(0, h);
    const face = Math.random();
    if (face < .4) x = Math.sign(x) * c; else if (face < .8) z = Math.sign(z) * c; else y = h;
    return [(k % 7 - 3) * .27 + x, y - .65, (Math.floor(k / 7) - 3) * .27 + z];
  });

  // 4. Banco de dados: três discos empilhados
  const banco = forma(i => {
    const d = i % 3, a = sorte(0, PI2), tampa = Math.random() < .5;
    const r = tampa ? Math.sqrt(Math.random()) * .75 : .75;
    const y = (d - 1) * .58 + (tampa ? (Math.random() < .5 ? .2 : -.2) : sorte(-.2, .2));
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });

  // 5. Dupla hélice
  const helice = forma((i, f) => {
    const y = f * 2 - 1, a = y * 8;
    if (i % 5 === 0) { const t = sorte(-1, 1), b = Math.round(a * 2.5) / 2.5; return [Math.cos(b) * t * .42, b / 8 * 1.5, Math.sin(b) * t * .42]; }
    const s = i % 2 ? 0 : Math.PI;
    return [Math.cos(a + s) * .42 + sorte(-.035, .035), y * 1.5, Math.sin(a + s) * .42 + sorte(-.035, .035)];
  });

  // 6. A palavra "oi!", lida de um texto desenhado em um canvas escondido
  const rascunho = document.createElement("canvas");
  rascunho.width = 400; rascunho.height = 240;
  const lapis = rascunho.getContext("2d", { willReadFrequently: true });
  lapis.font = "900 230px Arial, sans-serif";
  lapis.textAlign = "center"; lapis.textBaseline = "middle";
  lapis.fillText("oi!", 200, 112);
  const pixels = lapis.getImageData(0, 0, 400, 240).data, cheios = [];
  for (let p = 0; p < 400 * 240; p++) if (pixels[p * 4 + 3] > 128) cheios.push(p);
  const palavra = forma(() => {
    const p = cheios[Math.floor(Math.random() * cheios.length)] || 0;
    return [(p % 400 - 200) / 130, (120 - Math.floor(p / 400)) / 130, sorte(-.12, .12)];
  });

  // Onde cada forma fica: x, y, tamanho, brilho, giro (1 = gira, 0 = só balança), inclinação
  const grande = [
    { v: planeta, x: .85, y: .02, s: .86, b: 1, g: 1, i: .22 },
    { v: onda, x: 0, y: -.1, s: 1.1, b: .75, g: 0, i: .32 },
    { v: barras, x: -.95, y: -.1, s: .85, b: .34, g: 1, i: .45 },
    { v: banco, x: 1, y: 0, s: .85, b: .34, g: 1, i: .4 },
    { v: helice, x: 0, y: 0, s: .95, b: .38, g: 1, i: 0 },
    { v: palavra, x: 0, y: .3, s: .5, b: 1, g: 0, i: 0 }
  ];
  const pequeno = [[0, .36, .42, 1], [0, -.2, .8, .6], [0, .2, .45, .3], [0, .2, .45, .3], [.2, 0, .8, .35], [0, .3, .32, 1]];

  const vertice = `
    attribute vec3 a, b; attribute float r;
    uniform float m, t, giro, incl, tam, prop, estouro, dpr, solto; uniform vec2 pos, mouse;
    varying float vr, vy, vz;
    void main() {
      float k = smoothstep(0., 1., clamp(m * 1.7 - r * .7, 0., 1.));
      vec3 p = mix(a, b, k);
      float meio = sin(k * 3.14159);
      p += meio * .45 * vec3(sin(r * 91. + t), cos(r * 57. + t * .8), sin(r * 133.));
      p += .022 * vec3(sin(t + r * 40.), cos(t * 1.2 + p.x * 5.), sin(t * .9 + p.y * 5.));
      p.y += solto * .09 * sin(p.x * 4. + t * 1.4) * cos(p.z * 3. + t);
      vec3 dir = vec3(sin(r * 311.), cos(r * 173.), sin(r * 97. + 1.));
      p += dir * estouro * (.4 + r * 1.5);
      float c = cos(giro), s = sin(giro);
      p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
      c = cos(incl); s = sin(incl);
      p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
      float z = 3.2 / max(3.2 - p.z, .4);
      vec2 q = p.xy * tam * z + pos;
      vec2 d = q - mouse;
      q += normalize(d + .0001) * exp(-dot(d, d) * 16.) * .2;
      gl_Position = vec4(q.x / prop, q.y, 0., 1.);
      gl_PointSize = (1.3 + r * r * 2.6) * z * dpr;
      vr = r; vy = p.y; vz = z;
    }`;
  const fragmento = `
    precision mediump float;
    uniform vec3 c1, c2, c3; uniform float brilho; varying float vr, vy, vz;
    void main() {
      float d = length(gl_PointCoord - .5);
      float alfa = smoothstep(.5, .1, d) * brilho * clamp(vz * vz * .75, .2, 1.);
      vec3 cor = mix(c2, c1, smoothstep(-.7, .7, vy + (vr - .5) * .5));
      cor = mix(cor, c3, step(.93, vr));
      gl_FragColor = vec4(cor * alfa, alfa * .5);
    }`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]].forEach(([tipo, fonte]) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return nada;
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = {};
  ["m", "t", "giro", "incl", "tam", "prop", "estouro", "dpr", "solto", "pos", "mouse", "c1", "c2", "c3", "brilho"]
    .forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
  const guardar = dados => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, dados, gl.STATIC_DRAW);
    return buf;
  };
  const ligar = (nome, buf, n) => {
    const onde = gl.getAttribLocation(prog, nome);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(onde);
    gl.vertexAttribPointer(onde, n, gl.FLOAT, false, 0, 0);
  };
  grande.forEach(f => { f.buf = guardar(f.v); });
  ligar("r", guardar(new Float32Array(TOTAL).map(Math.random)), 1);

  let prop = 1, dpr = 1, tempo = 0, ultimo = 0, parado = false, rolagem = 0, estouro = 0;
  const mouse = { x: 9, y: 9, ax: 9, ay: 9 };

  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    tela.width = innerWidth * dpr; tela.height = innerHeight * dpr;
    prop = innerWidth / innerHeight;
    gl.viewport(0, 0, tela.width, tela.height);
  }
  addEventListener("resize", () => { medir(); desenhar(); });

  // Descobre entre quais seções a tela está: 0 = primeira, 1 = segunda, 1.5 = no meio do caminho
  const cenas = [...document.querySelectorAll(".cena")];
  function lerRolagem() {
    let v = 0;
    cenas.slice(1).forEach(c => {
      const topo = c.getBoundingClientRect().top / innerHeight;
      v += Math.max(0, Math.min(1, (.95 - topo) / .8));
    });
    return v;
  }

  function desenhar() {
    const i = Math.min(Math.floor(rolagem), grande.length - 2), m = rolagem - i;
    const A = grande[i], B = grande[i + 1];
    const local = (f, k) => innerWidth < 900 ? pequeno[k] : [f.x * prop / 1.78, f.y, f.s, f.b];
    const la = local(A, i), lb = local(B, i + 1);
    const mix = (x, y) => x + (y - x) * m;
    const giro = f => f.g ? tempo * .22 % PI2 : Math.sin(tempo * .5) * .22;
    ligar("a", A.buf, 3); ligar("b", B.buf, 3);
    gl.uniform1f(u.m, m); gl.uniform1f(u.t, tempo);
    gl.uniform1f(u.giro, mix(giro(A), giro(B)) + (mouse.ax < 5 ? mouse.ax * .25 : 0));
    gl.uniform1f(u.incl, mix(A.i, B.i) - (mouse.ax < 5 ? mouse.ay * .18 : 0));
    gl.uniform1f(u.tam, mix(la[2], lb[2]));
    gl.uniform2f(u.pos, mix(la[0], lb[0]), mix(la[1], lb[1]));
    gl.uniform1f(u.brilho, mix(la[3], lb[3]));
    gl.uniform1f(u.solto, i === 0 ? m : i === 1 ? 1 - m : 0);
    gl.uniform1f(u.prop, prop); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.estouro, estouro);
    gl.uniform2f(u.mouse, mouse.ax, mouse.ay);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, TOTAL);
  }

  function quadro(agora) {
    if (parado) return;
    const dt = Math.min((agora - ultimo) / 1000, .05); ultimo = agora;
    tempo += dt;
    rolagem += (lerRolagem() - rolagem) * .09;
    estouro *= .955;
    mouse.ax += (mouse.x - mouse.ax) * .12; mouse.ay += (mouse.y - mouse.ay) * .12;
    desenhar();
    requestAnimationFrame(quadro);
  }
  // Com a animação pausada, as formas ainda acompanham a rolagem
  addEventListener("scroll", () => { if (parado) { rolagem = Math.round(lerRolagem()); desenhar(); } }, { passive: true });

  medir();
  requestAnimationFrame(quadro);

  const rgb = hex => [1, 3, 5].map(p => parseInt(hex.slice(p, p + 2), 16) / 255);
  return {
    cores(a, b, c) { gl.uniform3fv(u.c1, rgb(a)); gl.uniform3fv(u.c2, rgb(b)); gl.uniform3fv(u.c3, rgb(c)); desenhar(); },
    explodir() { if (!parado) estouro = .9; },
    pausar(sim) {
      if (sim === parado) return;
      parado = sim;
      if (sim) { estouro = 0; rolagem = Math.round(lerRolagem()); desenhar(); }
      else requestAnimationFrame(t => { ultimo = t; quadro(t); });
    },
    mover(x, y) {
      mouse.x = (x / innerWidth * 2 - 1) * prop; mouse.y = 1 - y / innerHeight * 2;
      if (mouse.ax > 5) { mouse.ax = mouse.x; mouse.ay = mouse.y; }
    }
  };
})();
