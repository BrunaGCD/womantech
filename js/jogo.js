// =================================================================================================
//                                               JOGO
// =================================================================================================
// Amarra tudo: carrega a fase, liga a HUD e dispara a execução.
"use strict";

let indiceDaFase = 0;       // fase aberta agora, contando do zero
let faseAtual = null;       // a fase já com o mapa lido (pista, largada, chegada, semáforos)
let cenarioAtual = null;    // manchas, árvores e flores da fase
let carro = null;           // onde o carro está e para onde aponta
let sinais = [];            // quanto o vermelho de cada semáforo está aceso, de 0 a 1 (fracionário na troca de cor)

function sortearSinais() {
  return faseAtual.semaforos.map(() => Math.random() < 0.5);    // cor da tela parada (true = vermelho): sorteada, para não sugerir uma cor fixa
}

function carroNaLargada(fase) {
  return {
    c: fase.largada.c,                 // casa em que o carro está, para as regras do jogo
    r: fase.largada.r,
    x: fase.largada.c,                 // posição desenhada: igual à casa, fracionária no meio de um Andar
    y: fase.largada.r,
    dir: fase.dir,                     // 0 norte, 1 leste, 2 sul, 3 oeste
    angulo: fase.dir * Math.PI / 2,    // ângulo desenhado: anda junto com dir, fracionário no meio de um Virar
    tremida: 0,                        // de 1 a 0 quando o carro sai da pista
  };
}

const inicio = document.getElementById("inicio");
const fim = document.getElementById("fim");
const cenarioDaCapa = gerarCenario(PAISAGEM_DA_CAPA, 2026);

function desenharTudo() {
  if (!inicio.hidden || !fim.hidden) return desenharPaisagem(cenarioDaCapa);    // tela inicial e parabéns: sem pista e sem carro atrás do cartão
  desenharMundo(faseAtual, cenarioAtual, sinais);
  desenharCarro(carro);                                                         // por último, por cima de tudo
}

// -------------------------------------------------------------------------------------------------
//                                      MEDIDOR DE INSTRUÇÕES
// -------------------------------------------------------------------------------------------------
function atualizarMedidor() {
  const usadas = contarInstrucoes(programa);
  const meta = faseAtual.meta;
  document.getElementById("usadas").textContent = usadas;
  document.getElementById("meta").textContent = meta;
  document.getElementById("medidor").classList.toggle("dentro", usadas > 0 && usadas <= meta);    // verde dentro da meta
  document.getElementById("medidorFalado").textContent = usadas + " de " + meta + " comandos";    // o "7 / 7" lido em voz alta
}

function programaMudou() {
  esconderMensagem();                                              // mexeu no programa: a dica ou o recado da rodada anterior sai da frente
  mostrarChamada(null);                                            // e o botão de checar ou de próxima fase também
  atualizarMedidor();                                              // antes da fita: o número muda de largura, e a fita rola já na largura certa
  desenharFita();
  botaoExecutar.disabled = programa.length === 0 || executando;    // fita vazia não tem o que executar
}

// -------------------------------------------------------------------------------------------------
//                                        PALETA DE COMANDOS
// -------------------------------------------------------------------------------------------------
// Todos os botões são criados uma vez; cada fase só esconde os que ela ainda não usa (fases.js).
const botoesDaPaleta = {};    // um botão por tipo de comando

function montarPaleta() {
  const paleta = document.getElementById("paleta");
  Object.keys(COMANDOS).forEach(tipo => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao cat-" + COMANDOS[tipo].categoria;
    botao.innerHTML = iconeDoComando(tipo);                   // só o ícone: a seta já diz o que o comando faz
    botao.title = COMANDOS[tipo].nome;                        // o nome aparece ao passar o mouse
    botao.setAttribute("aria-label", COMANDOS[tipo].nome);    // e é o que o leitor de tela fala
    botao.addEventListener("click", () => adicionarComando(tipo));
    paleta.appendChild(botao);
    botoesDaPaleta[tipo] = botao;
  });
}

function mostrarComandosDaFase() {
  Object.entries(botoesDaPaleta).forEach(([tipo, botao]) => botao.hidden = !faseAtual.comandos.includes(tipo));
}

// -------------------------------------------------------------------------------------------------
//                                         TRILHA DE FASES
// -------------------------------------------------------------------------------------------------
// Uma pastilha por fase: a atual maior e rosa, as concluídas com estrela, as liberadas com o número, as
// bloqueadas com cadeado. Uma fase se libera quando a anterior é concluída (estrela). "Liberar todas as
// fases", nas configurações, abre todas: para a monitora pular de fase e para testar.
const estrelasGanhas = FASES.map(() => false);    // vira true quando a fase é concluída: dentro da meta e em todas as possibilidades
let todasLiberadas = false;
const CADEADO = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

function faseLiberada(indice) {
  return todasLiberadas || indice === 0 || estrelasGanhas[indice - 1];
}
const ESTRELA = '<svg class="icone cheio" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>';

// A trilha mostra uma linha de 8 fases por vez. A linha seguinte só aparece (seta › no fim) quando a
// primeira fase dela é liberada: as fases desafio surgem depois da 8. A seta ‹ volta.
const FASES_POR_LINHA = 8;
let linhaDaTrilha = 0;    // a linha que a trilha está mostrando (muda ao abrir uma fase, ou pelas setas)

function montarTrilha() {
  const trilha = document.getElementById("trilha");
  trilha.replaceChildren();
  const primeira = linhaDaTrilha * FASES_POR_LINHA;
  const temProximaLinha = primeira + FASES_POR_LINHA < FASES.length && faseLiberada(primeira + FASES_POR_LINHA);
  if (linhaDaTrilha > 0) trilha.appendChild(montarSeta(-1));
  FASES.slice(primeira, primeira + FASES_POR_LINHA).forEach((fase, posicao) => {
    const indice = primeira + posicao;
    const pastilha = document.createElement("button");
    pastilha.type = "button";
    pastilha.className = "botao pastilha" + (estrelasGanhas[indice] ? " vencida" : "");
    const bloqueada = !faseLiberada(indice) && indice !== indiceDaFase;
    pastilha.innerHTML = bloqueada ? CADEADO : estrelasGanhas[indice] && indice !== indiceDaFase ? ESTRELA : String(indice + 1);    // a atual mostra o número mesmo se já venceu
    pastilha.setAttribute("aria-label", "Fase " + (indice + 1) + (estrelasGanhas[indice] ? ", com estrela" : bloqueada ? ", bloqueada" : ""));
    pastilha.disabled = bloqueada;
    if (bloqueada) pastilha.title = "Conclua a fase " + indice + " para liberar";
    if (indice === indiceDaFase) pastilha.setAttribute("aria-current", "step");
    pastilha.addEventListener("click", () => carregarFase(indice));
    trilha.appendChild(pastilha);
  });
  if (temProximaLinha) trilha.appendChild(montarSeta(1));
}

function montarSeta(sentido) {    // -1: linha de antes; 1: linha seguinte
  const seta = document.createElement("button");
  seta.type = "button";
  seta.className = "botao seta";
  seta.innerHTML = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (sentido < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6") + '"/></svg>';
  const primeira = (linhaDaTrilha + sentido) * FASES_POR_LINHA;
  const rotulo = "Fases " + (primeira + 1) + " a " + Math.min(primeira + FASES_POR_LINHA, FASES.length);
  seta.title = rotulo;
  seta.setAttribute("aria-label", rotulo);
  seta.addEventListener("click", () => {
    linhaDaTrilha += sentido;
    montarTrilha();
  });
  return seta;
}

// -------------------------------------------------------------------------------------------------
//                                     TAMANHO DA TELA DO JOGO
// -------------------------------------------------------------------------------------------------
// A HUD (CSS) decide quanto espaço sobra para o palco; aqui o mundo é encaixado nesse espaço.
// Roda de novo sempre que a janela muda de tamanho ou o celular gira.
const palco = document.getElementById("palco");

function enquadrarEDesenhar() {
  const areaDaTela = tela.getBoundingClientRect();
  const areaDoPalco = palco.getBoundingClientRect();
  enquadrarMundo({ left: areaDoPalco.left - areaDaTela.left, top: areaDoPalco.top - areaDaTela.top, width: areaDoPalco.width, height: areaDoPalco.height });    // posição do palco dentro do canvas
  desenharTudo();    // mudar o tamanho do canvas apaga o desenho
}

// -------------------------------------------------------------------------------------------------
//                                             MENSAGEM
// -------------------------------------------------------------------------------------------------
// Um lugar só para tudo o que o jogo diz, grudado no meio do topo: a dica e o resultado da rodada.
// A dica aparece quando a fase abre e volta pelo "?"; qualquer mexida no programa tira a mensagem.
const mensagem = document.getElementById("mensagem");
const textoMensagem = document.getElementById("textoMensagem");
const botaoProxima = document.getElementById("botaoProxima");
let conteudoDaMensagem = null;    // "dica", "resultado" ou null (fechada)

function mostrarMensagem(conteudo, html) {
  conteudoDaMensagem = conteudo;
  textoMensagem.innerHTML = html;    // texto fixo do jogo ou de fases.js, com <b> para destacar comando
  mensagem.hidden = false;
}

// As chamadas: botões grandes colados em cima do console, um de cada vez. "Checar" quando o carro chegou
// numa fase com semáforo e falta o teste das possibilidades; "próxima fase" quando a fase foi concluída.
// Ficam até a jogadora mexer no programa, rodar de novo, reiniciar ou trocar de fase (fechar a mensagem
// não as tira). null esconde as duas.
const botaoChecar = document.getElementById("botaoChecar");

function mostrarChamada(botao) {
  [botaoChecar, botaoProxima].forEach(cada => cada.hidden = cada !== botao);
  if (botao) botao.focus({ preventScroll: true });    // quem joga pelo teclado já cai nele
}

function esconderMensagem() {
  conteudoDaMensagem = null;
  mensagem.hidden = true;
}

function mostrarDica() {
  if (dicasLigadas) mostrarMensagem("dica", faseAtual.dica);
}

// Chegar é uma coisa; passar de fase é outra. Para passar (estrela e próxima fase liberada), as duas
// metas: no máximo a meta de instruções e, em fase com semáforo, chegar em todas as possibilidades.
// teste: o resumo do teste das possibilidades ({ acertos, total }), ou null se a fase só tem uma.
function mostrarResultado(resultado, teste) {
  if (resultado === "saiu") mostrarMensagem("resultado", "<b>O carro saiu da pista.</b> Ele seguiu o programa direitinho, então o erro está em algum comando.");
  if (resultado === "furou") mostrarMensagem("resultado", "<b>O carro passou da faixa no vermelho.</b> Na casa do sinal ele pode virar e esperar, mas só pode passar da faixa com o verde.");
  if (resultado === "acabou") mostrarMensagem("resultado", "<b>O programa acabou antes de o carro chegar.</b> Falta comando para o resto do caminho.");
  if (resultado !== "chegou") return;
  const usadas = contarInstrucoes(programa);
  const naMeta = usadas <= faseAtual.meta;
  const emTodas = !teste || teste.acertos === teste.total;
  if (naMeta && emTodas) {
    estrelasGanhas[indiceDaFase] = true;
    montarTrilha();       // a estrela aparece e a próxima fase se libera
    const possibilidades = teste ? ", e ele funcionou nas " + teste.total + " possibilidades de sinal" : "";
    mostrarMensagem("resultado", "<b>Fase concluída!</b> O programa usou " + usadas + " comandos (o limite era " + faseAtual.meta + ")" + possibilidades + ".");
    if (indiceDaFase < FASES.length - 1) mostrarChamada(botaoProxima);
    else mostrarFim();    // passou da última: parabéns
    return;
  }
  const meta = "para passar de fase, o programa pode ter no máximo " + faseAtual.meta + " comandos (o seu tem " + usadas + ")";    // o que falta para passar
  if (emTodas) mostrarMensagem("resultado", "<b>Chegou!</b> Mas " + meta + ".");
  else mostrarMensagem("resultado", "<b>Chegou, mas foi sorte!</b> O programa funcionou em " + teste.acertos + " das " + teste.total + " possibilidades de sinal" + (naMeta ? "." : ", e " + meta + "."));
}

botaoProxima.addEventListener("click", () => carregarFase(indiceDaFase + 1));
botaoChecar.addEventListener("click", checarPossibilidades);

// -------------------------------------------------------------------------------------------------
//                                 TESTE DE TODAS AS POSSIBILIDADES
// -------------------------------------------------------------------------------------------------
// No lugar da mensagem, que fica vazio durante a execução: a fração (qual possibilidade está rodando)
// e um quadradinho por possibilidade, verde com ✓ se deu certo, vermelho com ✕ se deu errado, contorno
// rosa na que está rodando. O mundo escurece um pouco enquanto isso: é um teste, não a rodada de verdade.
const jogo = document.getElementById("jogo");
const teste = document.getElementById("teste");
const casosDoTeste = document.getElementById("testeCasos");
const CERTO = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ERRADO = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17"/></svg>';

function mostrarTeste(total) {
  document.getElementById("testeTotal").textContent = total;
  document.getElementById("testeFalado").textContent = "Testando o programa nas " + total + " possibilidades de sinal";
  casosDoTeste.replaceChildren(...Array.from({ length: total }, () => document.createElement("span")));
  jogo.classList.add("testando");
  teste.hidden = false;
}

function marcarTeste(indice, acertos) {    // indice: a possibilidade que vai rodar agora
  const casos = [...casosDoTeste.children];
  document.getElementById("testeAtual").textContent = Math.min(indice + 1, casos.length);
  casos.forEach((caso, i) => {
    const testado = i < acertos.length;
    caso.className = "caso" + (testado ? (acertos[i] ? " certo" : " errado") : "") + (i === indice ? " agora" : "");
    caso.innerHTML = testado ? (acertos[i] ? CERTO : ERRADO) : "";
  });
}

function esconderTeste() {
  teste.hidden = true;
  jogo.classList.remove("testando");
}
document.getElementById("fecharMensagem").addEventListener("click", esconderMensagem);

// -------------------------------------------------------------------------------------------------
//                                          CONFIGURAÇÕES
// -------------------------------------------------------------------------------------------------
// Cada opção é uma linha no painel e uma variável aqui. Desligar as dicas some com a dica e com o "?".
// Dicas desligadas por padrão (o tutorial mostra onde ligar); tutorial ligado (tutorial.js).
let dicasLigadas = false;
const botaoDica = document.getElementById("botaoDica");
const configuracoes = document.getElementById("configuracoes");
const interruptorDicas = document.getElementById("interruptorDicas");

botaoDica.addEventListener("click", () => {
  if (conteudoDaMensagem === "dica") esconderMensagem();    // o "?" abre e fecha a dica
  else mostrarDica();
});
document.getElementById("botaoConfiguracoes").addEventListener("click", () => configuracoes.showModal());    // modal: Esc fecha e o foco fica preso no painel
document.getElementById("fecharConfiguracoes").addEventListener("click", () => configuracoes.close());
document.getElementById("interruptorLiberar").addEventListener("click", evento => {
  todasLiberadas = !todasLiberadas;
  evento.currentTarget.setAttribute("aria-checked", String(todasLiberadas));
  montarTrilha();
});
document.getElementById("interruptorTutorial").addEventListener("click", evento => {
  tutorialLigado = !tutorialLigado;
  evento.currentTarget.setAttribute("aria-checked", String(tutorialLigado));
  if (tutorialLigado) {                                     // religou: o tour aparece na hora, com os comandos desta fase
    configuracoes.close();
    comecarTutorial();
  }
});
interruptorDicas.addEventListener("click", () => {
  dicasLigadas = !dicasLigadas;
  interruptorDicas.setAttribute("aria-checked", String(dicasLigadas));
  botaoDica.hidden = !dicasLigadas;
  if (dicasLigadas) {                                       // ligou: o painel fecha e a dica desta fase já aparece
    configuracoes.close();
    mostrarDica();
  }
  else if (conteudoDaMensagem === "dica") esconderMensagem();
});

// -------------------------------------------------------------------------------------------------
//                                   EXECUTAR, REINICIAR E LIMPAR
// -------------------------------------------------------------------------------------------------
// Durante a execução o console escurece inteiro e não aceita clique nem teclado. Só o reiniciar e a
// trilha de fases continuam valendo: são o jeito de parar um programa comprido no meio.
const botaoExecutar = document.getElementById("botaoExecutar");
const botaoLimpar = document.getElementById("botaoLimpar");

function execucaoMudou() {
  document.getElementById("paleta").inert = executando;
  fita.inert = executando;
  botaoLimpar.disabled = executando;
  botaoExecutar.disabled = executando || programa.length === 0;
  if (executando) {
    esconderMensagem();
    mostrarChamada(null);
  }
  desenharFita();    // põe ou tira o destaque da peça que está rodando
}

botaoExecutar.addEventListener("click", executarPrograma);
document.getElementById("botaoReiniciar").addEventListener("click", () => {
  interromperExecucao();
  carro = carroNaLargada(faseAtual);    // o carro volta para a largada; o programa fica
  sinais = sortearSinais().map(Number);
  execucaoMudou();
  esconderMensagem();
  mostrarChamada(null);
  desenharTudo();
});
botaoLimpar.addEventListener("click", () => {
  esvaziarPrograma();
  programaMudou();
});

// -------------------------------------------------------------------------------------------------
//                                          CARGA DA FASE
// -------------------------------------------------------------------------------------------------
function carregarFase(indice) {
  interromperExecucao();                                         // trocar de fase no meio de uma execução para tudo
  indiceDaFase = indice;
  linhaDaTrilha = Math.floor(indice / FASES_POR_LINHA);          // a trilha mostra a linha da fase aberta
  faseAtual = lerMapa(FASES[indice]);
  cenarioAtual = gerarCenario(faseAtual, 1000 + indice * 77);    // semente por fase: mesmo cenário sempre
  carro = carroNaLargada(faseAtual);
  sinais = sortearSinais().map(Number);
  mostrarComandosDaFase();                                       // os botões chegam aos poucos, fase a fase
  if (palcoAtual) enquadrarMundo(palcoAtual);                    // cada pista ocupa um pedaço da grade: a câmera do celular muda
  esvaziarPrograma();                                            // fase nova, fita vazia
  execucaoMudou();
  desenharTudo();
  programaMudou();
  montarTrilha();
  mostrarDica();                                                 // toda fase abre com a dica (se as dicas estiverem ligadas)
  if (inicio.hidden) apresentarComandosNovos();                  // comando que aparece pela primeira vez: passo do tutorial
}

// -------------------------------------------------------------------------------------------------
//                                    TELA INICIAL E TELA CHEIA
// -------------------------------------------------------------------------------------------------
// No celular e no tablet, o toque em "Jogar" já põe o jogo em tela cheia (o navegador só deixa entrar
// em tela cheia num toque da pessoa). No Android, ainda trava a tela deitada. No iPhone não existe tela
// cheia para site: lá o jogo some com a moldura quando é adicionado à Tela de Início (ver README).
const botaoTelaCheia = document.getElementById("botaoTelaCheia");
const podeTelaCheia = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const emTelaCheia = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

async function entrarEmTelaCheia() {
  const pagina = document.documentElement;
  try {
    await (pagina.requestFullscreen ? pagina.requestFullscreen({ navigationUI: "hide" }) : pagina.webkitRequestFullscreen());
    await screen.orientation.lock("landscape");    // só funciona em tela cheia, e só em alguns aparelhos
  }
  catch (erro) { /* navegador que não deixa: o jogo segue com a moldura */ }
}

function sairDaTelaCheia() {
  (document.exitFullscreen || document.webkitExitFullscreen).call(document);
}

function telaCheiaMudou() {
  const rotulo = emTelaCheia() ? "Sair da tela cheia" : "Tela cheia";
  botaoTelaCheia.title = rotulo;
  botaoTelaCheia.setAttribute("aria-label", rotulo);
}

botaoTelaCheia.hidden = !podeTelaCheia;    // iPhone: o navegador não deixa, então o botão nem aparece
botaoTelaCheia.addEventListener("click", () => emTelaCheia() ? sairDaTelaCheia() : entrarEmTelaCheia());
document.addEventListener("fullscreenchange", telaCheiaMudou);
document.addEventListener("webkitfullscreenchange", telaCheiaMudou);

// Depois da última fase: o cartão de parabéns. Continuar volta para a tela inicial com o jogo zerado
// (sem estrelas, tutorial do começo), como se fosse a primeira vez. As configurações ficam como estão.

function mostrarFim() {
  fim.hidden = false;
  desenharTudo();
  document.getElementById("botaoContinuar").focus();
}

document.getElementById("botaoContinuar").addEventListener("click", () => {
  fim.hidden = true;
  estrelasGanhas.fill(false);
  comandosApresentados.clear();
  inicio.hidden = false;
  carregarFase(0);
  document.getElementById("botaoJogar").focus();
});

document.getElementById("botaoJogar").addEventListener("click", () => {
  inicio.hidden = true;
  desenharTudo();                                                                       // a pista da fase 1 aparece
  if (podeTelaCheia && matchMedia("(pointer: coarse)").matches) entrarEmTelaCheia();    // tela de toque: celular e tablet
  botoesDaPaleta.andar.focus({ preventScroll: true });                                  // quem joga pelo teclado começa pelo primeiro comando
  comecarTutorial();
});

montarPaleta();
carregarFase(0);
enquadrarEDesenhar();
new ResizeObserver(enquadrarEDesenhar).observe(palco);    // janela redimensionada, celular girado, fonte que terminou de carregar
