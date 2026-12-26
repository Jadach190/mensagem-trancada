"use strict";

/* ============================================================
   PERSONALIZE AQUI
   ============================================================ */
const CONFIG = {
  // Data do começo do namoro (dia/mês). É a senha de entrada.
  data: "27/09",

  // Sua assinatura. Vazio: a carta fica sem assinatura.
  de: "",

  // Parágrafos da carta final.
  carta: [
    "Toda essa bagunça foi só para te dizer uma coisa: desde 27 de setembro, você é a melhor parte dos meus dias.",
    "É com você que eu quero dividir as notícias boas, os dias difíceis e tudo o que ainda vem pela frente. Se eu pudesse voltar no tempo, escolheria você de novo.",
  ],

  // As 27 janelas do vírus: [título, texto]. São 27 por causa do dia.
  avisos: [
    ["Erro 2709", "Não consigo parar de pensar em você."],
    ["Uso do sistema", "Isis está usando 100% do coração."],
    ["Memória cheia", "Só cabe você aqui dentro."],
    ["Aviso", "Seu sorriso travou este computador."],
    ["Saudade detectada", "Única solução conhecida: te ver."],
    ["Busca concluída", "Procurando defeitos em Isis: 0 resultados."],
    ["Bateria fraca", "Precisa de um abraço para carregar."],
    ["Atualização", "Amanhã vou te amar mais. Instalar?"],
    ["Antivírus", "Removido. Ninguém aqui quer a cura."],
    ["Acesso negado", "Este coração já tem dona."],
    ["Erro ao ejetar", "Isis não sai do meu pensamento."],
    ["Rede", "Conexão com você: excelente."],
    ["Backup", "Não dá para copiar seu beijo. Só pessoalmente."],
    ["Alerta", "Coração acelerado. Causa: você."],
    ["Agenda", "Hoje: Isis. Amanhã: Isis."],
    ["Som", "Sua risada foi definida como toque principal."],
    ["Aviso", "Você é linda. OK?"],
    ["Localização", "Meu lugar favorito: do seu lado."],
    ["Impressora", "Imprimindo saudade: página 1 de infinitas."],
    ["Relógio", "O tempo passa rápido demais com você."],
    ["Erro", "Plano sem você não encontrado."],
    ["Previsão", "Chance de eu te amar hoje: 100%."],
    ["Favoritos", "1 item: Isis."],
    ["Senha fraca", "Fico fraco quando você me olha."],
    ["Download", "Baixando a coragem para dizer: 98%."],
    ["Download", "Baixando a coragem para dizer: 99%."],
    ["Pronto", "Agora vai."],
  ],
};

/* ============================================================
   Utilidades
   ============================================================ */
const $ = (id) => document.getElementById(id);
const raiz = document.documentElement;
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pausa = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto) el.textContent = texto;
  return el;
}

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

/* ============================================================
   Desenhos em pixel
   ============================================================ */
function pixels(mapa, cores) {
  let quadrados = "";
  mapa.forEach((fila, y) => {
    [...fila].forEach((cor, x) => {
      if (cores[cor]) quadrados += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${cores[cor]}"/>`;
    });
  });
  return `<svg viewBox="0 0 ${mapa[0].length} ${mapa.length}" shape-rendering="crispEdges" aria-hidden="true">${quadrados}</svg>`;
}

// O mesmo desenho serve para o ícone e para o coração de 27 janelas
const CORACAO = [
  ".XX.XX.",
  "XXXXXXX",
  "XXXXXXX",
  ".XXXXX.",
  "..XXX..",
  "...X...",
];

const LIXEIRA = [
  "....KKK....",
  "KKKKKKKKKKK",
  "KGGGGGGGGGK",
  "KKKKKKKKKKK",
  ".KGKGKGKGK.",
  ".KGKGKGKGK.",
  ".KGKGKGKGK.",
  ".KGKGKGKGK.",
  ".KGKGKGKGK.",
  ".KGGGGGGGK.",
  ".KKKKKKKKK.",
];

const ARQUIVO = [
  "KKKKKKKK...",
  "KWWWWWWKK..",
  "KWWWWWWKWK.",
  "KWWWWWWKKKK",
  "KWWWWWWWWWK",
  "KWWRRWRRWWK",
  "KWWRRRRRWWK",
  "KWWWRRRWWWK",
  "KWWWWRWWWWK",
  "KWWWWWWWWWK",
  "KKKKKKKKKKK",
];

const CORES = { X: "#ff4f7d", K: "#12162b", G: "#d9dce6", W: "#ffffff", R: "#c2114c" };

/* ============================================================
   Papel de parede: céu pontilhado que muda de azul para rosa
   ============================================================ */
const papel = (() => {
  const tela = $("papel");
  const ctx = tela.getContext("2d");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const AZUL = [[30, 62, 190], [52, 98, 224], [104, 152, 247], [178, 207, 255]];
  const ROSA = [[178, 16, 72], [224, 46, 96], [255, 112, 142], [255, 190, 200]];
  const PONTO = 4;

  let largura, altura, tons, imagem;
  let nivel = 0;
  let destino = 0;
  let animando = false;

  function medir() {
    largura = Math.ceil(innerWidth / PONTO);
    altura = Math.ceil(innerHeight / PONTO);
    tela.width = largura;
    tela.height = altura;
    imagem = ctx.createImageData(largura, altura);
    tons = new Uint8Array(largura * altura);
    for (let y = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++) {
        const nuvem =
          Math.sin(x * 0.031 + Math.sin(y * 0.05) * 1.6) * Math.sin(y * 0.083 + x * 0.011) +
          0.5 * Math.sin(x * 0.077 - y * 0.06 + 2);
        const v = (y / altura) * 1.9 + Math.max(0, nuvem - 0.25) * 1.5;
        tons[y * largura + x] = Math.min(3, Math.floor(v + BAYER[(y % 4) * 4 + (x % 4)]));
      }
    }
    pintar();
  }

  function pintar() {
    const dados = imagem.data;
    for (let y = 0; y < altura; y++) {
      for (let x = 0; x < largura; x++) {
        const i = y * largura + x;
        // O rosa se espalha a partir do canto onde fica o arquivo
        const longe = Math.hypot(x / largura, y / altura) / Math.SQRT2;
        const rosa = nivel * 2.1 - longe > BAYER[(y % 4) * 4 + (x % 4)];
        const cor = (rosa ? ROSA : AZUL)[tons[i]];
        dados[i * 4] = cor[0];
        dados[i * 4 + 1] = cor[1];
        dados[i * 4 + 2] = cor[2];
        dados[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(imagem, 0, 0);
  }

  function quadro() {
    nivel += (destino - nivel) * 0.09;
    if (Math.abs(destino - nivel) < 0.004) nivel = destino;
    pintar();
    animando = nivel !== destino;
    if (animando) requestAnimationFrame(quadro);
  }

  addEventListener("resize", medir);
  medir();

  return {
    infectar(quanto) {
      destino = quanto;
      if (semMovimento) {
        nivel = quanto;
        pintar();
      } else if (!animando) {
        animando = true;
        requestAnimationFrame(quadro);
      }
    },
  };
})();

/* ============================================================
   Janelas
   ============================================================ */
const janelas = $("janelas");
let ultimos = [];

// Procura um lugar longe das últimas janelas abertas
function posicionar(janela) {
  const largura = janelas.clientWidth || $("area").clientWidth;
  const altura = $("area").clientHeight;
  const sobraX = Math.max(0, largura - janela.offsetWidth - 20);
  const sobraY = Math.max(0, altura - janela.offsetHeight - 20);
  let melhor = null;
  for (let i = 0; i < 9; i++) {
    const p = { x: 6 + Math.random() * sobraX, y: 6 + Math.random() * sobraY };
    p.folga = Math.min(...ultimos.map((u) => Math.hypot(u.x - p.x, u.y - p.y)), 9999);
    if (!melhor || p.folga > melhor.folga) melhor = p;
  }
  ultimos = [...ultimos.slice(-6), melhor];
  janela.style.left = melhor.x + "px";
  janela.style.top = melhor.y + "px";
}

function surgir(janela) {
  if (semMovimento) return;
  janela.animate([{ transform: "scale(.6)" }, { transform: "scale(1.05)" }, { transform: "none" }], { duration: 170 });
}

function abrirJanela(titulo, texto, aoFechar) {
  const janela = criar("div", "janela");
  const barra = criar("div", "barra");
  const fechar = criar("button", "fechar", "x");
  const miolo = criar("div", "miolo");
  fechar.type = "button";
  fechar.setAttribute("aria-label", "Fechar");
  fechar.addEventListener("click", () => aoFechar(janela));
  barra.append(criar("span", "", titulo), fechar);
  miolo.append(criar("p", "", texto));
  janela.append(barra, miolo);
  janelas.append(janela);
  posicionar(janela);
  surgir(janela);
  return janela;
}

// Fechar uma janela do vírus só faz ela voltar em outro lugar
function teimar(janela) {
  janela.querySelector(".barra span").textContent = "Não adianta";
  janela.querySelector(".miolo p").textContent = "Você fecha e eu continuo te amando.";
  janelas.append(janela);
  posicionar(janela);
  surgir(janela);
}

/* ============================================================
   Cenas
   ============================================================ */
function mostrar(id) {
  for (const secao of ["entrada", "area", "final"]) $(secao).hidden = secao !== id;
}

// O arquivo abre com o clique dela. Se ela esperar, o mouse vai sozinho.
function esperarAbertura() {
  const arquivo = $("arquivo");
  const mao = $("mao");
  return new Promise((abrir) => {
    let aberto = false;
    const concluir = () => {
      if (aberto) return;
      aberto = true;
      arquivo.removeEventListener("click", concluir);
      arquivo.classList.remove("apertado");
      mao.toggleAttribute("hidden", true); // em SVG, .hidden não funciona
      abrir();
    };
    arquivo.addEventListener("click", concluir);

    (async () => {
      await pausa(1500);
      if (aberto) return;
      if (!semMovimento) {
        const alvo = arquivo.getBoundingClientRect();
        const fim = `translate(${alvo.left + alvo.width / 2}px, ${alvo.top + 34}px)`;
        mao.toggleAttribute("hidden", false);
        mao.style.transform = fim;
        mao.animate(
          [
            { transform: `translate(${innerWidth * 0.82}px, ${innerHeight * 0.78}px)` },
            { transform: `translate(${innerWidth * 0.55}px, ${innerHeight * 0.36}px)`, offset: 0.55 },
            { transform: fim },
          ],
          { duration: 1700, easing: "ease-in-out" }
        );
        await pausa(1850);
      }
      arquivo.classList.add("apertado");
      await pausa(350);
      concluir();
    })();
  });
}

async function instalar() {
  const janela = criar("div", "janela instalador");
  const barra = criar("div", "barra");
  const miolo = criar("div", "miolo");
  const texto = criar("p", "", "Procurando o coração");
  const progresso = criar("div", "progresso");
  const cheio = criar("i");
  const cancelar = criar("button", "", "Cancelar");
  cancelar.type = "button";
  cancelar.addEventListener("click", () => (cancelar.textContent = "Tarde demais"));
  barra.append(criar("span", "", "nao-abra.exe"));
  progresso.append(cheio);
  miolo.append(texto, progresso, cancelar);
  janela.append(barra, miolo);
  janelas.append(janela);

  for (let p = 0; p <= 100; p += 4) {
    cheio.style.width = p + "%";
    if (p === 32) texto.textContent = "Copiando seu sorriso";
    if (p === 64) texto.textContent = "Apagando a saudade: falhou";
    await pausa(115);
  }
  texto.textContent = "Pronto. Este computador agora é seu.";
  cancelar.remove();
  await pausa(1400);
  janela.remove();
}

async function espalhar() {
  raiz.classList.add("infectado");
  $("dono").textContent = "Computador da Isis";
  $("relogio").textContent = CONFIG.data;

  const abertas = [];
  const total = CONFIG.avisos.length;
  for (let i = 0; i < total; i++) {
    const [titulo, texto] = CONFIG.avisos[i];
    abertas.push(abrirJanela(titulo, texto, teimar));
    papel.infectar((i + 1) / total);
    // As primeiras dão tempo de ler, depois sai do controle
    await pausa(i < 6 ? 1050 - i * 90 : i < total - 3 ? 190 : 650);
  }
  await pausa(900);
  return abertas;
}

// As letras seguem o desenho: ISIS / EUTEAMO / MEUAMOR / 27/09 / corações
const PALAVRAS = [["IS", "IS"], ["EU", "TE", "AMO"], ["MEU", "AMOR"], ["27", "/", "09"], ["♥♥♥"], ["♥"]];

function criarPecas() {
  const forma = $("forma");
  forma.replaceChildren();
  forma.classList.remove("batendo");
  const pecas = [];

  CORACAO.forEach((fila, y) => {
    const letras = PALAVRAS[y].flatMap((palavra, p) =>
      [...palavra].map((letra) => ({ letra, clara: y > 0 && p % 2 === 1 }))
    );
    [...fila].forEach((cor, x) => {
      if (cor !== "X") return;
      const { letra, clara } = letras.shift();
      const peca = criar("div", "peca guardada");
      if (letra === "♥") {
        peca.classList.add("cheia");
        peca.insertAdjacentHTML("beforeend", pixels(CORACAO, { X: "#ffffff" }));
      } else {
        peca.classList.toggle("clara", clara);
        peca.append(criar("span", "", letra));
      }
      peca.style.gridArea = `${y + 1} / ${x + 1}`;
      peca.style.setProperty("--d", Math.hypot(x - 3, y - 2).toFixed(2));
      forma.append(peca);
      pecas.push(peca);
    });
  });
  return pecas;
}

async function montarCoracao(abertas) {
  const final = $("final");
  final.classList.add("montando");
  final.hidden = false;
  final.scrollTop = 0;
  const pecas = criarPecas();
  const lugares = pecas.map((peca) => peca.getBoundingClientRect());

  for (let i = 0; i < pecas.length; i++) {
    const peca = pecas[i];
    const janela = abertas[i];
    peca.classList.remove("guardada");
    if (janela && !semMovimento) {
      const de = janela.getBoundingClientRect();
      const para = lugares[i];
      const x = de.left + de.width / 2 - (para.left + para.width / 2);
      const y = de.top + de.height / 2 - (para.top + para.height / 2);
      peca.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${de.height / para.height})` },
          { transform: "none" },
        ],
        { duration: 900, easing: "cubic-bezier(.5, 0, .15, 1)" }
      );
    }
    if (janela) janela.remove();
    await pausa(semMovimento ? 0 : 85);
  }
  await pausa(semMovimento ? 300 : 1100);
}

function mostrarCarta() {
  mostrar("final");
  janelas.replaceChildren();
  $("pergunta").textContent = "Remover Isis do meu coração?";
  for (const botao of document.querySelectorAll(".resposta")) botao.hidden = false;
  $("repetir").hidden = true;
  $("final").classList.remove("montando");
  $("forma").classList.add("batendo");
  surgir($("carta"));
  $("titulo").focus({ preventScroll: true });
}

async function rodar() {
  raiz.classList.remove("infectado");
  papel.infectar(0);
  janelas.replaceChildren();
  ultimos = [];
  $("dono").textContent = "Computador de quem te ama";
  acertarRelogio();
  mostrar("area");

  await esperarAbertura();
  janelas.replaceChildren();
  await instalar();
  const abertas = await espalhar();
  await montarCoracao(abertas);
  mostrarCarta();
}

function comecar() {
  rodar().catch((erro) => {
    // Se algo falhar no meio, ela ainda recebe a declaração
    console.error(erro);
    raiz.classList.add("infectado");
    papel.infectar(1);
    for (const peca of criarPecas()) peca.classList.remove("guardada");
    mostrarCarta();
  });
}

/* ============================================================
   Preparação e botões
   ============================================================ */
function acertarRelogio() {
  if (raiz.classList.contains("infectado")) return;
  $("relogio").textContent = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
acertarRelogio();
setInterval(acertarRelogio, 10000);

$("coracao").querySelector(".desenho").innerHTML = pixels(CORACAO, CORES);
$("lixeira").querySelector(".desenho").innerHTML = pixels(LIXEIRA, CORES);
$("arquivo").querySelector(".desenho").innerHTML = pixels(ARQUIVO, CORES);

$("texto").replaceChildren(...CONFIG.carta.map((texto) => criar("p", "", texto)));
if (CONFIG.de.trim()) {
  $("assinatura").textContent = `Com amor, ${CONFIG.de.trim()}`;
  $("assinatura").hidden = false;
}

$("formulario").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const tentativa = lerData($("data").value);
  if (tentativa === lerData(CONFIG.data)) {
    $("data").blur();
    comecar();
    return;
  }
  $("erro").textContent = tentativa
    ? "Data errada: não foi nesse dia. Tente de novo."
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

const fecharDeVerdade = (janela) => janela.remove();
$("coracao").addEventListener("click", () => abrirJanela("Meu coração", "Pasta protegida. Só a Isis entra.", fecharDeVerdade));
$("lixeira").addEventListener("click", () => abrirJanela("Lixeira", "Vazia. Nada nosso foi jogado fora.", fecharDeVerdade));

for (const botao of document.querySelectorAll(".resposta")) {
  botao.addEventListener("click", () => {
    $("pergunta").textContent = "Combinado. Isis fica aqui para sempre.";
    for (const outro of document.querySelectorAll(".resposta")) outro.hidden = true;
    $("repetir").hidden = false;
    $("repetir").focus();
  });
}

$("repetir").addEventListener("click", comecar);
