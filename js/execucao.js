// =================================================================================================
//                                             EXECUÇÃO
// =================================================================================================
// Interpretador: passos, animação, semáforo, vitória e erro.
// Ele anda pela fita do jeito que ela está (uma árvore), peça por peça, e nunca conserta o programa:
// se o Andar leva o carro para fora da pista, o carro vai, e só depois a rodada termina em erro.
// A regra e a animação ficam separadas. percorrer() só calcula, passo a passo; executarPrograma() anima
// cada passo calculado. Assim a mesma regra roda sem desenhar nada, para saber se a vitória foi sorte.
// Cada passo termina em "continua", "chegou", "saiu" ou "furou" (andou no vermelho); a fita pode ainda
// terminar em "acabou" (parou antes da chegada).
"use strict";

const LIMITE_DE_PASSOS = 400;                                                        // trava contra programa que não acaba nunca
const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;    // quem pede menos movimento no sistema

let executando = false;
let rodadaAtual = 0;    // muda a cada execução e a cada interrupção: uma rodada velha percebe que acabou

// -------------------------------------------------------------------------------------------------
//                                      A REGRA (SEM DESENHO)
// -------------------------------------------------------------------------------------------------
// O sinal tem três momentos, e só o do meio é sorte:
//   longe do carro: troca sozinho a cada 1, 2 ou 3 passos, sorteado. Não dá para contar;
//   quando o carro chega na casa: a cor é sorteada de novo, meio a meio. É a cor que o Se pergunta;
//   com o carro parado na casa: cada passo troca a cor. Esperar uma vez sempre basta, e é por isso que o
//   jogo não precisa de "enquanto". Se aqui também fosse sorte, nenhum programa resolveria a fase.
// Meio a meio de propósito: com mais chance de vermelho na chegada, esperar sem perguntar passava quase
// sempre. Assim, quem espera sem Se fura o sinal na metade das vezes (esperou no verde, virou vermelho).
function vermelhoAoChegar(indice) {
  return Math.random() < 0.5;    // indice: qual semáforo (a simulação usa, o sorteio não)
}

// O estado de uma rodada: onde o carro está, para onde aponta, a cor de cada sinal, quantos passos faltam
// para cada sinal trocar sozinho e quantos passos já gastou. "sortear" e "vermelhoNaChegada" são os dados
// da rodada: sorteio de verdade quando ela roda na tela, valores fixos quando é simulada.
function estadoNaLargada(fase, vermelhoNaChegada, sortear) {
  return {
    c: fase.largada.c, r: fase.largada.r, dir: fase.dir, passos: 0,
    vermelhos: fase.semaforos.map(() => sortear() < 0.5),               // um true/false por semáforo
    faltam: fase.semaforos.map(() => 1 + Math.floor(sortear() * 3)),    // de 1 a 3 passos até a próxima troca sozinho
    vermelhoNaChegada, sortear,
  };
}

function semaforoDaCasa(fase, estado) {
  return fase.semaforos.findIndex(semaforo => semaforo.c === estado.c && semaforo.r === estado.r);    // -1: casa sem semáforo
}

function sinalVermelho(fase, estado) {
  const indice = semaforoDaCasa(fase, estado);
  return indice >= 0 && estado.vermelhos[indice];    // casa sem semáforo não tem sinal vermelho
}

function passarOTempo(fase, estado, semaforoDeAntes) {
  const semaforoDeAgora = semaforoDaCasa(fase, estado);
  const vermelhos = [...estado.vermelhos];    // listas novas: a foto de "antes" guarda as velhas
  const faltam = [...estado.faltam];
  fase.semaforos.forEach((semaforo, indice) => {
    if (indice === semaforoDeAgora && indice === semaforoDeAntes) vermelhos[indice] = !vermelhos[indice];    // parado no semáforo: troca a cada passo
    else if (indice === semaforoDeAgora) vermelhos[indice] = estado.vermelhoNaChegada(indice);    // acabou de chegar: quase sempre vermelho
    else if (--faltam[indice] === 0) {        // longe do carro: troca quando a conta chega a zero
      vermelhos[indice] = !vermelhos[indice];
      faltam[indice] = 1 + Math.floor(estado.sortear() * 3);
    }
  });
  estado.vermelhos = vermelhos;
  estado.faltam = faltam;
}

function darPasso(tipo, fase, estado) {
  estado.passos++;
  const semaforoDeAntes = semaforoDaCasa(fase, estado);
  let resultado = "continua";
  if (tipo === "andar") {
    const furou = sinalVermelho(fase, estado);                   // na casa do semáforo, com o vermelho aceso
    const [dc, dr] = DIRECOES[estado.dir];
    estado.c += dc;                                              // o carro vai, seja para onde for: o jogo não conserta o programa
    estado.r += dr;
    if (furou) return "furou";                                   // rodada que acaba em erro não mexe no sinal: fica a cor que importou
    if (!ehPista(fase, estado.c, estado.r)) return "saiu";
    if (estado.c === fase.chegada.c && estado.r === fase.chegada.r) resultado = "chegou";
  }
  if (tipo === "esquerda") estado.dir = (estado.dir + 3) % 4;    // gira sem sair do lugar
  if (tipo === "direita") estado.dir = (estado.dir + 1) % 4;
  passarOTempo(fase, estado, semaforoDeAntes);                   // todo passo gasto é tempo passando, até Virar e Esperar
  return resultado;
}

// Um gerador: a cada passo gasto ele para e entrega o que aconteceu ({ peca, antes, depois, resultado }).
// Quem chama decide se anima o passo ou só pede o próximo. Repetir e Se não gastam passo.
function* percorrer(lista, fase, estado) {
  for (const peca of lista) {
    let resultado = "continua";
    if (peca.tipo === "repetir") {
      for (let volta = 0; volta < peca.n && resultado === "continua"; volta++) resultado = yield* percorrer(peca.corpo, fase, estado);
    }
    else if (peca.tipo === "se") {
      if (sinalVermelho(fase, estado)) resultado = yield* percorrer(peca.corpo, fase, estado);    // consulta o sinal sem mudar nada; no verde, segue em frente
    }
    else {
      if (estado.passos >= LIMITE_DE_PASSOS) return "acabou";
      const antes = { ...estado };
      resultado = darPasso(peca.tipo, fase, estado);
      yield { peca, antes, depois: { ...estado }, resultado };
    }
    if (resultado !== "continua") return resultado;    // chegou ou errou: para aqui
  }
  return "continua";
}

// A rodada inteira calculada de uma vez, sem animar: os passos e como ela termina.
function calcularRodada(lista, fase, estado) {
  const passos = [];
  const gerador = percorrer(lista, fase, estado);
  let passo = gerador.next();
  while (!passo.done) {
    passos.push(passo.value);
    passo = gerador.next();
  }
  return { passos, resultado: passo.value };
}

function simular(lista, fase, vermelhosNaChegada) {
  return calcularRodada(lista, fase, estadoNaLargada(fase, indice => vermelhosNaChegada[indice], () => 0.5)).resultado;    // a troca longe do carro não muda o resultado
}

// Todas as possibilidades de uma fase: cada sinal chegando vermelho ou verde (2 sinais = 4). Só a cor na
// chegada decide alguma coisa: longe do carro o sinal não importa, e parado nele a troca é certa. Fase
// sem semáforo tem uma possibilidade só.
function todasAsPossibilidades(fase) {
  return Array.from({ length: 2 ** fase.semaforos.length }, (vazio, combinacao) =>
    fase.semaforos.map((semaforo, indice) => Boolean((combinacao >> indice) & 1)));    // cada bit é a cor de um sinal
}

// -------------------------------------------------------------------------------------------------
//                                             ANIMAÇÃO
// -------------------------------------------------------------------------------------------------
function suavizar(k) {
  return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;    // começa devagar, acelera, chega devagar
}

function animar(duracao, aCadaQuadro, rodada) {
  if (movimentoReduzido) duracao = Math.min(duracao, 90);    // quase instantâneo, mas ainda dá para ver o que mudou
  return new Promise(terminar => {
    const inicio = performance.now();
    function quadro(agora) {
      if (rodada !== rodadaAtual) return terminar();         // alguém interrompeu: para de mexer no carro
      const k = Math.min(1, (agora - inicio) / duracao);     // de 0 a 1 ao longo da duração
      aCadaQuadro(suavizar(k), k);
      desenharTudo();
      if (k < 1) requestAnimationFrame(quadro);
      else terminar();
    }
    requestAnimationFrame(quadro);
  });
}

const DURACAO_DO_PASSO = { andar: 330, esquerda: 260, direita: 260, esperar: 330 };    // Esperar não mexe nada, mas o tempo do passo passa
const ESPERA_NO_SEMAFORO = 1300;                                                       // parado no sinal, o passo demora mais: dá para sentir que o carro parou
const TROCA_DE_COR = 330;                                                              // a cor troca no fim do passo, nesse tempo
const TREMIDA = 620;                                                                   // o carro treme ao errar
const GIRO = { esquerda: -1, direita: 1 };

function duracaoDoPasso({ peca, antes }) {
  if (peca.tipo === "esperar" && semaforoDaCasa(faseAtual, antes) >= 0) return ESPERA_NO_SEMAFORO;
  return DURACAO_DO_PASSO[peca.tipo];
}                                             // -1 é esquerda do carro, +1 é direita

// escala: 1 na rodada de verdade; menor no teste das possibilidades, que roda acelerado e sem destacar a fita.
async function animarPasso({ peca, antes, depois, resultado }, rodada, escala = 1) {
  if (escala === 1) {
    pecaEmExecucao = peca;                                                         // a peça que está rodando fica destacada na fita
    desenharFita();
  }
  const giro = GIRO[peca.tipo] || 0;
  const duracao = duracaoDoPasso({ peca, antes }) * escala;
  const inicioDaTroca = 1 - Math.min(1, TROCA_DE_COR * escala / duracao);          // passo comum: a troca dura o passo inteiro; espera longa: só o fim
  await animar(duracao, (k, tempo) => {
    carro.x = antes.c + (depois.c - antes.c) * k;                                  // vai para a casa da frente, seja ela o que for
    carro.y = antes.r + (depois.r - antes.r) * k;
    carro.angulo = antes.dir * Math.PI / 2 + giro * Math.PI / 2 * k;               // gira 90° sem sair do lugar
    sinais = antes.vermelhos.map((vermelho, indice) => {
      const de = Number(vermelho);
      const para = Number(depois.vermelhos[indice]);
      if (movimentoReduzido) return tempo < 1 ? de : para;                         // sem transição: troca seca no fim
      const troca = Math.max(0, (tempo - inicioDaTroca) / (1 - inicioDaTroca));    // de 0 a 1 só no trecho final do passo
      return de + (para - de) * troca;
    });
  }, rodada);
  if (rodada !== rodadaAtual) return false;
  carro = { ...carro, c: depois.c, r: depois.r, x: depois.c, y: depois.r, dir: depois.dir, angulo: depois.dir * Math.PI / 2 };    // acerta o arredondamento
  sinais = depois.vermelhos.map(Number);
  desenharTudo();
  if (resultado === "saiu" || resultado === "furou") {                             // só depois de chegar lá o carro treme
    await animar(TREMIDA * escala, k => { carro.tremida = 1 - k; }, rodada);
    carro.tremida = 0;
    desenharTudo();
  }
  return rodada === rodadaAtual;
}

// -------------------------------------------------------------------------------------------------
//                                 TESTE DE TODAS AS POSSIBILIDADES
// -------------------------------------------------------------------------------------------------
// Quando o carro chega numa fase com semáforo, o jogo roda o mesmo programa, acelerado, em todas as
// possibilidades de sinal, para mostrar se ele resolve a fase ou se chegou por sorte. O teste inteiro
// dura uns 4 segundos, dividido entre as possibilidades. A bandeja do teste fica em jogo.js.
const TEMPO_DO_TESTE = 4000;
const PAUSA_ENTRE_POSSIBILIDADES = 150;    // um respiro para ver o resultado de cada uma

async function testarPossibilidades(rodada) {
  const possibilidades = todasAsPossibilidades(faseAtual);
  const tempoDeCada = TEMPO_DO_TESTE / possibilidades.length;
  const acertos = [];                                                // true/false por possibilidade já testada
  let fotoDaFalha = null;                                            // como o mundo ficou na primeira que deu errado
  mostrarTeste(possibilidades.length);
  for (const [indice, vermelhosNaChegada] of possibilidades.entries()) {
    marcarTeste(indice, acertos);
    const estado = estadoNaLargada(faseAtual, sinal => vermelhosNaChegada[sinal], Math.random);
    carro = carroNaLargada(faseAtual);
    sinais = estado.vermelhos.map(Number);
    const { passos, resultado } = calcularRodada(programa, faseAtual, estado);
    const errou = resultado === "saiu" || resultado === "furou";
    const tempoNormal = passos.reduce((total, passo) => total + duracaoDoPasso(passo), 0) + (errou ? TREMIDA : 0);
    const escala = Math.min(0.5, tempoDeCada / tempoNormal);         // no mínimo o dobro da velocidade normal
    for (const passo of passos) {
      if (!await animarPasso(passo, rodada, escala)) return null;    // interrompido
    }
    acertos.push(resultado === "chegou");
    if (resultado !== "chegou" && !fotoDaFalha) fotoDaFalha = { carro: { ...carro }, sinais: [...sinais] };
    marcarTeste(indice + 1, acertos);
    await animar(PAUSA_ENTRE_POSSIBILIDADES, () => {}, rodada);
    if (rodada !== rodadaAtual) return null;
  }
  return { acertos: acertos.filter(Boolean).length, total: possibilidades.length, fotoDaFalha };
}

// -------------------------------------------------------------------------------------------------
//                                         RODAR O PROGRAMA
// -------------------------------------------------------------------------------------------------
async function executarPrograma() {
  if (executando) return;
  const rodada = ++rodadaAtual;
  executando = true;
  const estado = estadoNaLargada(faseAtual, vermelhoAoChegar, Math.random);       // sorteio de verdade: muda a cada execução
  carro = carroNaLargada(faseAtual);                                              // toda execução começa do zero, na largada
  sinais = estado.vermelhos.map(Number);
  execucaoMudou();
  fita.scrollLeft = 0;                                                            // a fita acompanha o programa desde o começo
  const passos = percorrer(programa, faseAtual, estado);
  let passo = passos.next();
  while (!passo.done) {
    if (!await animarPasso(passo.value, rodada)) return;                          // interrompida: quem interrompeu já arrumou a tela
    passo = passos.next();
  }
  executando = false;
  pecaEmExecucao = null;
  execucaoMudou();
  const resultado = passo.value === "continua" ? "acabou" : passo.value;          // a fita acabou e o carro não chegou
  if (resultado === "chegou" && todasAsPossibilidades(faseAtual).length > 1) {    // fase com mais de uma possibilidade: ainda falta checar
    mostrarMensagem("chegada", "<b>Chegou!</b> Agora falta testar se o programa funciona com qualquer cor de sinal, no botão em cima dele.");    // primeiro a comemoração; a prova vem quando ela pedir
    mostrarChamada(botaoChecar);
    return;
  }
  mostrarResultado(resultado, null);
}

// O botão de checar: roda o teste das possibilidades com o mesmo programa e, no fim, o resultado.
async function checarPossibilidades() {
  if (executando) return;
  const rodada = ++rodadaAtual;
  executando = true;
  const fotoDaChegada = { carro: { ...carro }, sinais: [...sinais] };    // o carro ainda está na chegada da rodada de verdade
  execucaoMudou();
  const teste = await testarPossibilidades(rodada);
  if (!teste) return;                                                    // interrompido
  const foto = teste.fotoDaFalha || fotoDaChegada;                       // deu errado em alguma: o mundo fica mostrando onde
  carro = foto.carro;
  sinais = foto.sinais;
  esconderTeste();
  desenharTudo();
  executando = false;
  execucaoMudou();
  mostrarResultado("chegou", teste);
}

function interromperExecucao() {
  rodadaAtual++;    // a rodada que estava rodando percebe no próximo quadro e para
  executando = false;
  pecaEmExecucao = null;
  esconderTeste();
}
