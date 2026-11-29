// =================================================================================================
//                                             TUTORIAL
// =================================================================================================
// Opcional (configurações), ligado por padrão. A tela escurece, um pedaço do jogo fica aceso e uma frase
// explica o que ele faz. Só "próximo" e "pular": a jogadora não precisa fazer nada durante o tutorial.
// Os passos são dados (um alvo e um texto), como as fases. O começo do jogo tem o tour inteiro; um
// comando com passos próprios os mostra na primeira fase em que ele aparece.
"use strict";

const PASSOS_DO_COMECO = [
  { alvo: () => document.getElementById("palco"), texto: "Leve o carro até a bandeira. Ele faz exatamente o que você mandar, nem mais nem menos." },
  { alvo: () => document.getElementById("paleta"), texto: "Estes são os comandos. Clique num deles para colocá-lo no seu programa." },
  { alvo: () => document.getElementById("fita"), texto: "Aqui fica o seu programa, que roda da esquerda para a direita. Clique numa peça para tirá-la." },
  { alvo: () => document.getElementById("medidor"), texto: "A meta: para passar de fase, use no máximo este tanto de instruções." },
  { alvo: () => document.querySelector(".acoes"), texto: "O botão rosa roda o programa. Em cima dele: voltar o carro para a largada e apagar o programa." },
  { alvo: () => document.getElementById("trilha"), texto: "As fases. A próxima se libera quando você passa desta." },
  { alvo: () => document.getElementById("botaoConfiguracoes"), texto: "Nas configurações dá para ligar as <b>dicas</b> de cada fase e desligar este tutorial." },
];

const PASSOS_DE_COMANDO = {    // por comando: mostrados na primeira fase em que ele aparece
  repetir: [
    { alvo: () => botoesDaPaleta.repetir, texto: "Comando novo: <b>Repetir</b>. Ele roda várias vezes o que estiver dentro dele. O − e o + mudam quantas." },
  ],
  se: [
    { alvo: () => botoesDaPaleta.se, texto: "Comando novo: <b>Se</b>. Se o sinal estiver vermelho, o carro faz o que está no primeiro lado; senão, o do segundo." },
    { alvo: () => botoesDaPaleta.esperar, texto: "E agora o <b>Esperar</b> serve: o carro fica parado um passo, e o sinal troca de cor." },
    { alvo: () => document.getElementById("palco"), texto: "Furar o sinal é passar da <b>faixa</b> no chão com o vermelho aceso. Virar e esperar na casa do sinal pode." },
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

// Começo do jogo (botão Jogar) ou tutorial religado nas configurações: o tour inteiro.
function comecarTutorial() {
  faseAtual.comandos.forEach(tipo => comandosApresentados.add(tipo));
  if (tutorialLigado) mostrarTutorial(PASSOS_DO_COMECO);
}

// Fase nova: os passos dos comandos que aparecem pela primeira vez.
function apresentarComandosNovos() {
  const novos = faseAtual.comandos.filter(tipo => !comandosApresentados.has(tipo));
  novos.forEach(tipo => comandosApresentados.add(tipo));
  if (tutorialLigado) mostrarTutorial(novos.flatMap(tipo => PASSOS_DE_COMANDO[tipo] || []));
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
