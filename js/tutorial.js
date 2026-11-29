// =================================================================================================
//                                             TUTORIAL
// =================================================================================================
// Opcional (configurações), ligado por padrão. A tela escurece, um pedaço do jogo fica aceso e uma frase
// explica o que ele faz. Só "próximo" e "pular": a jogadora não precisa fazer nada durante o tutorial.
// Os passos são dados (um alvo e um texto), como as fases. O começo do jogo tem o tour inteiro; um
// comando com passos próprios os mostra na primeira fase em que ele aparece.
"use strict";

const PASSOS_DO_COMECO = [
  { alvo: () => document.getElementById("palco"), texto: "O objetivo é levar o carro até a bandeira, e ele só faz o que você mandar, na ordem em que você mandar." },
  { alvo: () => document.getElementById("paleta"), texto: "Esses são os comandos: é só clicar em um deles para colocá-lo no seu programa." },
  { alvo: () => document.getElementById("fita"), texto: "Aqui fica o seu programa, que o carro segue da esquerda para a direita. Para tirar uma peça, é só clicar nela." },
  { alvo: () => document.getElementById("medidor"), texto: "Quantos comandos você usou e o limite da fase. Para passar, não ultrapasse o limite." },
  { alvo: () => document.querySelector(".acoes"), texto: "O botão rosa roda o programa, e os dois de cima dele servem para voltar o carro para a largada e para apagar o programa inteiro." },
  { alvo: () => document.getElementById("trilha"), texto: "Essas são as fases, e a próxima só libera quando você passar desta. Há mais fases de desafio se você conseguir passar de todas estas." },
  { alvo: () => document.getElementById("botaoConfiguracoes"), texto: "<b>Travou numa fase?</b> Aqui na engrenagem dá para ligar as <b>dicas</b>, que começam desligadas (cada fase tem a sua). Também é por aqui que dá para desligar este tutorial.", importante: true },
];

const PASSOS_DE_COMANDO = {    // por comando: mostrados na primeira fase em que ele aparece
  repetir: [
    { alvo: () => botoesDaPaleta.repetir, texto: "Comando novo: <b>Repetir</b>. Ele roda o que estiver dentro dele quantas vezes você escolher." },
  ],
  se: [
    { alvo: () => botoesDaPaleta.se, texto: "Comando novo: <b>Se</b>. Ele olha o sinal da casa onde o carro está, e só faz o que está dentro dele se o sinal estiver vermelho." },
    { alvo: () => botoesDaPaleta.esperar, texto: "Agora o <b>Esperar</b> tem uso: ele deixa o carro parado por um passo, e nesse tempo o sinal troca de cor." },
    { alvo: () => document.getElementById("palco"), texto: "Furar o sinal é passar da <b>faixa</b> no chão com o vermelho aceso, então virar e esperar na casa do sinal não tem problema." },
  ],
};

let tutorialLigado = true;
const comandosApresentados = new Set();    // os que a jogadora já viu: o tour não se repete
const tutorial = document.getElementById("tutorial");
const destaque = document.getElementById("tutorialDestaque");
const balao = document.getElementById("tutorialBalao");
const botaoTutorialProximo = document.getElementById("tutorialProximo");
let passosDoTutorial = [];
let passoDoTutorial = 0;

function mostrarTutorial(passos) {
  if (!passos.length) return;
  passosDoTutorial = passos;
  passoDoTutorial = 0;
  if (!tutorial.open) tutorial.showModal();    // modal: o resto da tela não aceita clique, o foco fica aqui e Esc pula
  mostrarPassoDoTutorial();
}

function mostrarPassoDoTutorial() {
  const ultimo = passoDoTutorial === passosDoTutorial.length - 1;
  document.getElementById("tutorialTexto").innerHTML = passosDoTutorial[passoDoTutorial].texto;
  tutorial.classList.toggle("importante", Boolean(passosDoTutorial[passoDoTutorial].importante));    // balão maior e contorno pulsando
  document.getElementById("tutorialContagem").textContent = passosDoTutorial.length > 1 ? (passoDoTutorial + 1) + " / " + passosDoTutorial.length : "";
  botaoTutorialProximo.querySelector(".seguir").style.display = ultimo ? "none" : "";    // no último passo, a seta vira um ✓
  botaoTutorialProximo.querySelector(".entendi").style.display = ultimo ? "" : "none";
  botaoTutorialProximo.setAttribute("aria-label", ultimo ? "Entendi" : "Próximo");
  botaoTutorialProximo.title = ultimo ? "Entendi" : "Próximo";
  posicionarTutorial();
  botaoTutorialProximo.focus();
}

// O destaque é um retângulo vazado sobre o alvo (a sombra enorme dele escurece o resto). O balão vai
// embaixo do alvo, ou em cima, ou por dentro se o alvo ocupa a tela (o mundo).
function posicionarTutorial() {
  const elemento = passosDoTutorial[passoDoTutorial].alvo();
  const alvo = elemento.getBoundingClientRect();
  const folga = 3;                                                  // respiro entre o alvo e o contorno rosa
  Object.assign(destaque.style, {
    left: alvo.left - folga + "px", top: alvo.top - folga + "px",
    width: alvo.width + folga * 2 + "px", height: alvo.height + folga * 2 + "px",
    borderRadius: (parseFloat(getComputedStyle(elemento).borderTopLeftRadius) || 0) + folga + "px",
  });
  const margem = 12;
  const caixa = balao.getBoundingClientRect();
  let topo = alvo.bottom + folga + margem;                          // embaixo
  if (topo + caixa.height > innerHeight - margem) topo = alvo.top - folga - margem - caixa.height;    // em cima
  if (topo < margem) topo = alvo.bottom - caixa.height - margem;    // alvo do tamanho da tela: por dentro, no pé dele
  const esquerda = Math.min(Math.max(margem, alvo.left + alvo.width / 2 - caixa.width / 2), innerWidth - caixa.width - margem);
  Object.assign(balao.style, { left: esquerda + "px", top: Math.max(margem, topo) + "px" });
}

function fecharTutorial() {
  if (tutorial.open) tutorial.close();
}

// Os passos dos comandos desta fase que a jogadora ainda não viu. Com o tutorial desligado nada conta
// como visto: quem religa vê o que perdeu.
function passosDosComandosNovos() {
  const novos = faseAtual.comandos.filter(tipo => !comandosApresentados.has(tipo));
  novos.forEach(tipo => comandosApresentados.add(tipo));
  return novos.flatMap(tipo => PASSOS_DE_COMANDO[tipo] || []);
}

// Começo do jogo (botão Jogar) ou tutorial religado nas configurações: o tour inteiro.
function comecarTutorial() {
  if (tutorialLigado) mostrarTutorial([...PASSOS_DO_COMECO, ...passosDosComandosNovos()]);
}

// Fase nova: os passos dos comandos que aparecem pela primeira vez.
function apresentarComandosNovos() {
  if (tutorialLigado) mostrarTutorial(passosDosComandosNovos());
}

botaoTutorialProximo.addEventListener("click", () => {
  if (passoDoTutorial < passosDoTutorial.length - 1) {
    passoDoTutorial++;
    mostrarPassoDoTutorial();
  }
  else fecharTutorial();
});
document.getElementById("tutorialPular").addEventListener("click", fecharTutorial);
addEventListener("resize", () => { if (tutorial.open) posicionarTutorial(); });    // celular girado, tela cheia
