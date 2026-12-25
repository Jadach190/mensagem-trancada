"use strict";

/* ============================================================
   PERSONALIZE AQUI
   ============================================================ */
const CONFIG = {
  // Nome de quem vai receber.
  para: "Isis",

  // Data do começo do namoro (dia/mês). É a senha que abre a mensagem.
  // Vazio: a mensagem abre sem senha.
  data: "27/09",

  // Sua assinatura. Vazio: a carta fica sem assinatura.
  de: "",

  // Cada item é um parágrafo da declaração.
  mensagem: [
    "Tentei invadir o seu coração e descobri que você já estava dentro do meu.",
    "Entrou sem senha, mudou meus planos de lugar e deixou tudo melhor do que encontrou. Não vou procurar antivírus. Pode ficar.",
  ],
};

/* ============================================================
   Utilidades
   ============================================================ */
const $ = (id) => document.getElementById(id);
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SIGNOS = "01<>{}[]/=+*#$%&?;:ABCDEFHKMNRTXYZ";
const sorteio = () => SIGNOS[Math.floor(Math.random() * SIGNOS.length)];

let pulando = false;
let acordar = null;

// Espera que pode ser interrompida pelo botão "Pular"
function pausa(ms) {
  if (pulando) return Promise.resolve();
  return new Promise((pronto) => {
    const fim = () => {
      clearTimeout(relogio);
      acordar = null;
      pronto();
    };
    const relogio = setTimeout(fim, ms);
    acordar = fim;
  });
}

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

// Embaralha as letras e trava uma a uma até o texto aparecer
async function decifrar(el, texto, duracao) {
  const visivel = criar("span");
  visivel.setAttribute("aria-hidden", "true");
  el.replaceChildren(criar("span", "so-leitor", texto), visivel);

  const quadros = semMovimento ? 0 : Math.round(duracao / 45);
  for (let q = 0; q < quadros && !pulando; q++) {
    const certas = Math.floor((q / quadros) * texto.length);
    visivel.textContent = [...texto]
      .map((letra, i) => (i < certas || letra === " " ? letra : sorteio()))
      .join("");
    await pausa(45);
  }
  visivel.textContent = texto;
}

/* ============================================================
   Terminal
   ============================================================ */
const registro = $("registro");

function adicionar(el) {
  registro.append(el);
  registro.scrollTop = registro.scrollHeight;
  return el;
}

const linha = (texto, classe) => adicionar(criar("p", classe, texto));

async function comando(texto) {
  const p = criar("p", "comando");
  const visto = criar("span");
  const cursor = criar("i", "cursor");
  // O texto inteiro já ocupa o lugar dele, então nada pula ao quebrar a linha
  const porVir = criar("span", "por-vir", texto);
  p.append(visto, cursor, porVir);
  adicionar(p);

  await pausa(450);
  for (let i = 1; i <= texto.length && !pulando && !semMovimento; i++) {
    visto.textContent = texto.slice(0, i);
    porVir.textContent = texto.slice(i);
    await pausa(texto[i - 1] === " " ? 70 : 32);
  }
  visto.textContent = texto;
  porVir.remove();
  await pausa(380);
  cursor.remove();
}

async function item(nome, valor) {
  const p = criar("p", "item");
  p.append(criar("span", "", nome), criar("span", "", valor));
  adicionar(p);
  await pausa(420);
}

async function barraAte(limite) {
  const barra = criar("div", "barra");
  const trilho = criar("div");
  const cheio = criar("i");
  const numero = criar("span", "", "0%");
  trilho.append(cheio);
  barra.append(trilho, numero);
  adicionar(barra);

  let valor = 0;
  while (valor < limite) {
    valor = Math.min(limite, valor + 2 + Math.floor(Math.random() * 7));
    cheio.style.width = valor + "%";
    numero.textContent = valor + "%";
    await pausa(valor > 85 ? 170 : 75);
  }
  return barra;
}

async function invadir(nome) {
  // A porta é a data do namoro (sem data: 1206, Dia dos Namorados)
  const porta = senha || "1206";
  await comando(`conectar "${nome ? `coração de ${nome}` : "seu coração"}" porta ${porta}`);
  linha("Conexão aberta. Ninguém percebeu nada.");
  await pausa(700);

  await comando("escanear defesas");
  await item("sorriso", "derruba qualquer firewall");
  await item("abraço", "aberto 24 horas");
  await item("risada", "altamente contagiosa");
  await item("coração", "protegido por senha");
  await pausa(500);

  await comando("quebrar senha do coração");
  const barra = await barraAte(99);
  await pausa(900);
  barra.classList.add("travada");
  linha("Alerta: tem alguém dentro do meu sistema.", "alerta");
  await pausa(1300);

  await comando("rastrear quem entrou");
  await item("entrada", "pelo olhar");
  await item("senha", "nem precisou");
  await item("alterou", "todos os meus planos");
  await pausa(500);

  const achado = linha("", "achado");
  const texto = `Foi ${nome || "você"}.`;
  const revelar = decifrar(achado, texto, 1500);
  registro.scrollTop = registro.scrollHeight;
  await revelar;
  await pausa(1100);
  return achado;
}

/* ============================================================
   Cena: chuva de código, contágio e coração
   ============================================================ */
const cena = (() => {
  const tela = $("cena");
  const ctx = tela.getContext("2d");
  const lugar = $("lugar-do-coracao");
  const FONTE = '"VT323", Consolas, monospace';
  const PASSO_X = 17;
  const PASSO_Y = 23;
  const TONS = ["#fff0ea", "#ff9dab", "#ff5674", "#dd2550"];

  let largura = 0;
  let altura = 0;
  let gotas = [];
  let contagio = null;
  let coracao = null;
  let festa = -Infinity;
  let anterior = 0;

  function novaGota(espalhada) {
    const linhas = altura / PASSO_Y;
    return {
      y: espalhada ? Math.random() * linhas * 1.6 - linhas * 0.3 : -Math.random() * 12,
      v: 5 + Math.random() * 11,
      n: 8 + Math.floor(Math.random() * 16),
    };
  }

  function medir() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    largura = innerWidth;
    altura = innerHeight;
    tela.width = Math.round(largura * dpr);
    tela.height = Math.round(altura * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gotas = Array.from({ length: Math.ceil(largura / PASSO_X) }, () => novaGota(true));
  }

  // Equação do coração: (x² + y² - 1)³ - x²y³ <= 0
  function dentro(x, y) {
    const q = x * x + y * y - 1;
    return q * q * q - x * x * y * y * y <= 0;
  }

  const DESVIO = 0.118; // centraliza o desenho na vertical

  function montar(area) {
    const escala = Math.min(area.width / 2.4, area.height / 2.32);
    const corpo = Math.max(14, Math.min(25, escala / 10.5));
    const dx = corpo * 0.46;
    const dy = corpo * 0.74;
    const texto = coracao.texto;
    const pontos = [];
    let letra = 0;

    for (let y = -1.2 * escala; y <= 1.2 * escala; y += dy) {
      for (let x = -1.2 * escala; x <= 1.2 * escala; x += dx) {
        const nx = x / escala;
        const ny = -y / escala + DESVIO;
        if (!dentro(nx, ny)) continue;
        const signo = texto[letra++ % texto.length];
        if (signo === " ") continue;
        const luz = Math.hypot(nx + 0.48, ny - 0.62);
        pontos.push({
          x, y, signo,
          raio: Math.hypot(nx, ny),
          tom: luz < 0.3 ? 0 : luz < 0.72 ? 1 : luz < 1.4 ? 2 : 3,
          deX: Math.random() * largura,
          deY: Math.random() * altura,
          atraso: Math.random() * 900,
        });
      }
    }
    Object.assign(coracao, { pontos, corpo, escala, medida: `${area.width}x${area.height}` });
  }

  // Batida dupla: tum-tum
  function batida(s) {
    const t = ((s % 1.25) + 1.25) % 1.25;
    const pico = (centro, forca) => forca * Math.exp(-(((t - centro) / 0.07) ** 2));
    return pico(0.15, 1) + pico(0.42, 0.6);
  }

  function desenharChuva(agora, raio, area) {
    ctx.font = `22px ${FONTE}`;
    const largo = largura > 760;
    const calma = coracao ? 0.45 : 1;
    const cx = area ? area.left + area.width / 2 : 0;
    const cy = area ? area.top + area.height / 2 : 0;

    gotas.forEach((gota, c) => {
      const x = c * PASSO_X;
      // Mais fraca sobre o texto, mais forte à direita
      const p = Math.min(1, Math.max(0, (x / largura - 0.4) / 0.45));
      const forca = (largo ? 0.13 + 0.55 * p : 0.2) * calma;
      const cabeca = Math.floor(gota.y);

      for (let k = 0; k < gota.n; k++) {
        const fila = cabeca - k;
        const y = fila * PASSO_Y;
        if (y < -PASSO_Y || y > altura + PASSO_Y) continue;
        if (coracao && dentro((x - cx) / coracao.escala / 1.12, (-(y - cy) / coracao.escala + DESVIO) / 1.12)) continue;

        const tomado = contagio && Math.hypot(x - contagio.x, y - contagio.y) < raio;
        // Cada célula tem seu próprio caractere, que muda de vez em quando
        const semente = Math.sin(c * 127.1 + fila * 311.7 + Math.floor(agora / 1400 + c * 0.37) * 74.7) * 43758.5453;
        const signo = SIGNOS[Math.floor((semente - Math.floor(semente)) * SIGNOS.length)];
        ctx.globalAlpha = forca * (k === 0 ? 1.3 : 1 - k / gota.n);
        ctx.fillStyle = tomado ? "#ff5674" : "#4be08f";
        ctx.fillText(signo, x, y);
      }
    });
    ctx.globalAlpha = 1;
  }

  function desenharCoracao(agora, area) {
    const cx = area.left + area.width / 2;
    const cy = area.top + area.height / 2;
    const idade = agora - coracao.inicio;
    const tempoFesta = (agora - festa) / 1700;
    const abrir = tempoFesta >= 0 && tempoFesta < 1 && !semMovimento ? Math.sin(Math.PI * Math.sqrt(tempoFesta)) : 0;

    ctx.font = `${coracao.corpo}px ${FONTE}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let tom = 0; tom < TONS.length; tom++) {
      ctx.fillStyle = TONS[tom];
      for (const p of coracao.pontos) {
        if (p.tom !== tom) continue;
        const chegou = semMovimento ? 1 : Math.min(1, Math.max(0, (idade - p.atraso) / 1500));
        const e = 1 - (1 - chegou) ** 3;
        // A batida sai do centro e chega à borda um instante depois
        const pulso = semMovimento ? 0 : batida(agora / 1000 - p.raio * 0.09);
        const k = 1 + pulso * 0.055 + abrir * (0.5 + p.raio);
        ctx.globalAlpha = 0.25 + 0.75 * e;
        ctx.fillText(p.signo, p.deX + (cx + p.x * k - p.deX) * e, p.deY + (cy + p.y * k - p.deY) * e);
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }

  function quadro(agora) {
    const dt = Math.min(0.05, (agora - anterior) / 1000);
    anterior = agora;

    if (!semMovimento) {
      gotas.forEach((gota, i) => {
        gota.y += gota.v * dt;
        if ((gota.y - gota.n) * PASSO_Y > altura) gotas[i] = novaGota(false);
      });
    }

    ctx.fillStyle = "#04140d";
    ctx.fillRect(0, 0, largura, altura);

    let raio = 0;
    if (contagio) {
      const t = semMovimento ? 1 : Math.min(1, (agora - contagio.inicio) / 1500);
      raio = t * t * Math.hypot(largura, altura) * 1.05;
      ctx.fillStyle = "#2b0412";
      ctx.beginPath();
      ctx.arc(contagio.x, contagio.y, raio, 0, Math.PI * 2);
      ctx.fill();
    }

    let area = null;
    if (coracao) {
      area = lugar.getBoundingClientRect();
      if (coracao.medida !== `${area.width}x${area.height}`) montar(area);
    }
    desenharChuva(semMovimento ? 0 : agora, raio, area);
    if (coracao) desenharCoracao(agora, area);

    requestAnimationFrame(quadro);
  }

  addEventListener("resize", medir);
  medir();
  requestAnimationFrame(quadro);

  return {
    contagiar(x, y) {
      contagio = { x, y, inicio: performance.now() };
    },
    formarCoracao(texto) {
      coracao = { texto, inicio: performance.now(), pontos: [], medida: "" };
    },
    comemorar() {
      festa = performance.now();
    },
    limpar() {
      contagio = null;
      coracao = null;
      festa = -Infinity;
    },
  };
})();

/* ============================================================
   Roteiro
   ============================================================ */
const raiz = document.documentElement;
const nome = CONFIG.para.trim();

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// Lê "27/09", "27/9/2023", "2709" ou "27 de setembro" e devolve "2709".
// O ano, se vier, é ignorado. Devolve "" quando não entende.
function lerData(texto) {
  const t = texto.trim().toLowerCase();
  let dia, mes;
  let partes = t.match(/^(\d{1,2})\s*(?:de\s+)?([a-zç]{3})/);
  if (partes) {
    dia = Number(partes[1]);
    mes = MESES.indexOf(partes[2]) + 1;
  } else {
    partes = t.match(/^(\d{1,2})\D+(\d{1,2})(?!\d)/) || t.match(/^(\d{2})(\d{2})/);
    if (!partes) return "";
    dia = Number(partes[1]);
    mes = Number(partes[2]);
  }
  if (dia < 1 || dia > 31 || mes < 1 || mes > 12) return "";
  return String(dia).padStart(2, "0") + String(mes).padStart(2, "0");
}

const senha = lerData(CONFIG.data);

function mostrar(id) {
  for (const secao of ["abertura", "terminal", "declaracao"]) $(secao).hidden = secao !== id;
  scrollTo(0, 0);
}

async function declarar() {
  mostrar("declaracao");
  cena.formarCoracao(`EU TE AMO ${nome ? nome.toUpperCase() + " " : ""}`);

  $("titulo-nome").classList.toggle("comprido", nome.length > 9);
  $("titulo-amor").textContent = "";
  $("titulo-nome").textContent = "";
  $("corpo").classList.add("esperando");
  $("titulo").focus({ preventScroll: true });

  await decifrar($("titulo-amor"), nome ? "Eu te amo," : "Eu te amo.", 1500);
  if (nome) await decifrar($("titulo-nome"), `${nome}.`, 900);
  await pausa(300);
  $("corpo").classList.remove("esperando");
}

async function comecar() {
  pulando = false;
  registro.replaceChildren();
  raiz.classList.remove("apaixonado");
  cena.limpar();
  prepararPedido();
  mostrar("terminal");

  const achado = await invadir(nome);
  pulando = false;

  const onde = achado.getBoundingClientRect();
  cena.contagiar(onde.left + 90, onde.top + onde.height / 2);
  raiz.classList.add("apaixonado");
  $("pular").hidden = true;
  await pausa(semMovimento ? 600 : 1500);
  $("pular").hidden = false;

  await declarar();
}

function prepararPedido() {
  $("pergunta").textContent = "Permitir acesso permanente?";
  $("permitir").hidden = false;
  $("negar").hidden = false;
  $("negar").disabled = false;
  $("negar").textContent = "Negar";
  $("repetir").hidden = true;
}

/* Conteúdo que vem do CONFIG */
$("mensagem").replaceChildren(...CONFIG.mensagem.map((texto) => criar("p", "", texto)));
if (CONFIG.de.trim()) {
  $("assinatura").textContent = `Com amor, ${CONFIG.de.trim()}`;
  $("assinatura").hidden = false;
}
if (nome) $("chamada").textContent = `${nome}, alguém deixou uma mensagem trancada para você.`;
if (!senha) for (const id of ["rotulo-data", "data", "erro"]) $(id).hidden = true;

/* Botões */
$("entrada").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const tentativa = lerData($("data").value);
  if (tentativa === senha) return comecar();

  $("erro").textContent = tentativa
    ? "Acesso negado: não foi nesse dia. Tente de novo."
    : "Escreva o dia e o mês, como 05/03.";
  $("data").setAttribute("aria-invalid", "true");
  $("data").focus();
  $("data").select();
});

// Coloca as barras sozinho: o teclado numérico do celular não tem "/"
$("data").addEventListener("input", (evento) => {
  const campo = evento.target;
  $("erro").textContent = "";
  campo.removeAttribute("aria-invalid");
  campo.value = campo.value
    .replace(/^(\d{2})(\d+)$/, "$1/$2")
    .replace(/^(\d{2}\/\d{2})(\d+)$/, "$1/$2");
});

function pular() {
  if ($("terminal").hidden || $("pular").hidden) return;
  pulando = true;
  if (acordar) acordar();
}
$("pular").addEventListener("click", pular);
addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") pular();
});

$("negar").addEventListener("click", () => {
  $("negar").textContent = "Essa opção não existe mais.";
  $("negar").disabled = true;
  $("permitir").focus();
});

$("permitir").addEventListener("click", () => {
  $("pergunta").textContent = "Acesso permitido. Validade: para sempre.";
  $("permitir").hidden = true;
  $("negar").hidden = true;
  $("repetir").hidden = false;
  $("repetir").focus();
  cena.comemorar();
});

$("repetir").addEventListener("click", comecar);
