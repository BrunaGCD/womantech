// =================================================================================================
//                                             PROGRAMA
// =================================================================================================
// A fita: estrutura em árvore, edição e contagem de instruções.
// Uma peça é { tipo } ou um contêiner: { tipo, n, corpo[] } (Repetir) ou { tipo, entao[], senao[] } (Se).
// Cada lista de peças é um "compartimento". O compartimento ativo é onde o próximo comando cai, e fica
// sempre à vista: contorno forte, fundo destacado e uma vaga tracejada no fim. Nada de modo invisível.
// Bloco entra em bloco (Se dentro de Repetir, Repetir dentro de Repetir...), em qualquer profundidade.
"use strict";

// -------------------------------------------------------------------------------------------------
//                                       CATÁLOGO DE COMANDOS
// -------------------------------------------------------------------------------------------------
// Cor por CATEGORIA, não por comando: esquerda e direita têm a mesma cor e se distinguem pela seta.
// Contêiner é o comando que tem "novo": a peça nasce com compartimentos vazios dentro.
const semaforoDoIcone = (acesa, apagada) => '<rect x="6.5" y="1.5" width="11" height="17" rx="3.5"/><path d="M12 18.5v4"/><circle cx="12" cy="' + acesa + '" r="2.6" fill="currentColor" stroke="none"/><circle cx="12" cy="' + apagada + '" r="2.1" stroke-width="1.4"/>';    // acesa cheia, apagada só o contorno: em cima é vermelho, embaixo é verde

const COMANDOS = {
  andar: { nome: "Andar", categoria: "mover", desenho: '<path d="M12 20V5M6 11l6-6 6 6"/>' },
  esquerda: { nome: "Virar à esquerda", categoria: "girar", desenho: '<path d="M16 20v-8a4 4 0 0 0-4-4H6M10 4L6 8l4 4"/>' },
  direita: { nome: "Virar à direita", categoria: "girar", desenho: '<path d="M8 20v-8a4 4 0 0 1 4-4h6M14 4l4 4-4 4"/>' },
  esperar: { nome: "Esperar", categoria: "mover", desenho: '<path d="M9 6v12M15 6v12"/>' },
  repetir: { nome: "Repetir", categoria: "repetir", desenho: '<path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4"/>', novo: () => ({ tipo: "repetir", n: REPETIR_INICIAL, corpo: [] }) },
  se: { nome: "Se o sinal estiver vermelho", categoria: "se", desenho: semaforoDoIcone(6.5, 13.5), novo: () => ({ tipo: "se", entao: [], senao: [] }) },
};
const ICONE_DO_SENAO = semaforoDoIcone(13.5, 6.5);    // marca o ramo "senão" do Se: o sinal com o verde aceso

const REPETIR_INICIAL = 4;    // quantas vezes um Repetir novo começa valendo
const REPETIR_MINIMO = 2;     // limites do briefing: de 2 a 20
const REPETIR_MAXIMO = 20;

function iconeDoComando(tipo) {
  return '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + COMANDOS[tipo].desenho + "</svg>";    // seta desenhada em SVG: nada de arquivo de imagem
}

// -------------------------------------------------------------------------------------------------
//                                          ESTADO DA FITA
// -------------------------------------------------------------------------------------------------
let programa = [];                    // a fita inteira: o compartimento de cima
let compartimentoAtivo = programa;    // a lista onde o próximo comando vai cair
let focoPendente = null;              // depois de remover pelo teclado, para onde o foco vai: { lista, indice }
let rolarAteOAlvo = false;            // comando novo: a fita rola até onde ele entrou
let pecaEmExecucao = null;            // a peça que o interpretador está rodando agora (execucao.js)

function esvaziarPrograma() {
  programa = [];
  compartimentoAtivo = programa;    // volta ao nível de cima
  focoPendente = null;
}

function compartimentosDe(peca) {
  if (peca.corpo) return [peca.corpo];                // Repetir: um compartimento
  if (peca.entao) return [peca.entao, peca.senao];    // Se: dois ramos
  return [];                                          // comando simples não tem nada dentro
}

function contarInstrucoes(lista) {
  let total = 0;
  lista.forEach(peca => {
    total += 1;                                                                     // toda peça conta, contêiner incluído: Repetir 12× [Andar] conta 2
    compartimentosDe(peca).forEach(dentro => total += contarInstrucoes(dentro));    // mais o que está dentro dele
  });
  return total;
}

function contemCompartimento(peca, lista) {
  return compartimentosDe(peca).some(dentro => dentro === lista || dentro.some(filha => contemCompartimento(filha, lista)));    // em qualquer profundidade
}

// -------------------------------------------------------------------------------------------------
//                                              EDIÇÃO
// -------------------------------------------------------------------------------------------------
// Toda edição termina em programaMudou() (jogo.js), que redesenha a fita e o medidor.
function adicionarComando(tipo) {
  const peca = COMANDOS[tipo].novo ? COMANDOS[tipo].novo() : { tipo };
  compartimentoAtivo.push(peca);
  rolarAteOAlvo = true;                                                       // cai sempre no compartimento ativo, que está à vista, até dentro de outro bloco
  if (COMANDOS[tipo].novo) compartimentoAtivo = compartimentosDe(peca)[0];    // bloco novo: os próximos comandos já caem dentro dele, e o contorno mostra isso
  programaMudou();
}

function removerPeca(lista, indice) {
  const [removida] = lista.splice(indice, 1);                                           // um bloco sai com tudo o que tem dentro
  if (contemCompartimento(removida, compartimentoAtivo)) compartimentoAtivo = lista;    // o compartimento ativo sumiu junto: o alvo passa a ser onde o bloco estava
  focoPendente = { lista, indice: Math.min(indice, lista.length) };                     // a peça que tomou o lugar dela, ou a vaga se era a última
  programaMudou();
}

function ativarCompartimento(lista) {
  compartimentoAtivo = lista;
  programaMudou();
}

function mudarRepeticoes(bloco, diferenca) {
  bloco.n = Math.min(REPETIR_MAXIMO, Math.max(REPETIR_MINIMO, bloco.n + diferenca));
  programaMudou();
}

// -------------------------------------------------------------------------------------------------
//                                         DESENHO DA FITA
// -------------------------------------------------------------------------------------------------
const fita = document.getElementById("fita");
let elementoParaFocar = null;    // achado durante a montagem, focado depois que a fita está na tela

fita.addEventListener("click", evento => {
  if (evento.target === fita) ativarCompartimento(programa);    // clique na fita, fora dos blocos: volta ao nível de cima
});

function criarBotao(classe, html, rotulo, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  botao.innerHTML = html;
  botao.setAttribute("aria-label", rotulo);
  botao.title = rotulo;    // aparece ao passar o mouse
  botao.addEventListener("click", aoClicar);
  return botao;
}

function montarPeca(lista, indice) {
  const peca = lista[indice];
  if (COMANDOS[peca.tipo].novo) return montarBloco(lista, indice);
  const classe = "botao peca cat-" + COMANDOS[peca.tipo].categoria + (peca === pecaEmExecucao ? " agora" : "");    // "agora": destacada enquanto roda
  const html = iconeDoComando(peca.tipo) + '<span class="remover" aria-hidden="true">✕</span>';    // o ✕ aparece ao passar o mouse
  const botao = criarBotao(classe, html, "Remover " + COMANDOS[peca.tipo].nome, () => removerPeca(lista, indice));
  botao.title = COMANDOS[peca.tipo].nome;
  return botao;
}

// Um bloco é a cabeça (o ícone, que remove o bloco como uma peça) e o que vem depois dela, numa linha só:
// Repetir tem o contador e o corpo; Se tem o ramo "então", a marca do senão e o ramo "senão".
function montarBloco(lista, indice) {
  const bloco = lista[indice];
  const elemento = document.createElement("div");
  elemento.className = "bloco cat-" + COMANDOS[bloco.tipo].categoria;
  elemento.setAttribute("role", "group");
  elemento.setAttribute("aria-label", bloco.tipo === "repetir" ? "Repetir " + bloco.n + " vezes" : COMANDOS[bloco.tipo].nome);

  const cabeca = criarBotao("botao peca cabeca", iconeDoComando(bloco.tipo) + '<span class="remover" aria-hidden="true">✕</span>', "Remover este bloco e o que está dentro dele", () => removerPeca(lista, indice));
  cabeca.title = COMANDOS[bloco.tipo].nome;
  elemento.append(cabeca);

  if (bloco.tipo === "repetir") elemento.append(montarContador(bloco), montarCorpo(bloco.corpo, "Dentro do Repetir"));
  if (bloco.tipo === "se") {
    const marca = document.createElement("span");
    marca.className = "marca";
    marca.title = "Senão";
    marca.innerHTML = '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONE_DO_SENAO + "</svg>";
    elemento.append(montarCorpo(bloco.entao, "Se estiver vermelho"), marca, montarCorpo(bloco.senao, "Senão"));
  }
  return elemento;
}

function montarContador(bloco) {
  const contador = document.createElement("div");
  contador.className = "contador";
  const menos = criarBotao("botao", '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12h12"/></svg>', "Repetir menos vezes", () => mudarRepeticoes(bloco, -1));
  const mais = criarBotao("botao", '<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 12h12M12 6v12"/></svg>', "Repetir mais vezes", () => mudarRepeticoes(bloco, 1));
  menos.disabled = bloco.n <= REPETIR_MINIMO;
  mais.disabled = bloco.n >= REPETIR_MAXIMO;
  const numero = document.createElement("span");
  numero.textContent = bloco.n + "×";
  contador.append(menos, numero, mais);
  return contador;
}

function montarCorpo(lista, rotulo) {                           // um compartimento dentro de um bloco
  const corpo = document.createElement("div");
  corpo.className = "corpo" + (lista === compartimentoAtivo ? " ativo" : "");
  corpo.setAttribute("role", "group");
  corpo.setAttribute("aria-label", rotulo);
  corpo.append(...montarCompartimento(lista));
  corpo.addEventListener("click", evento => {
    if (evento.target === corpo) ativarCompartimento(lista);    // clique no vão do corpo: os próximos comandos entram aqui
  });
  return corpo;
}

function montarVaga(lista) {
  const rotulo = lista === compartimentoAtivo ? "Os próximos comandos entram aqui" : "Colocar os próximos comandos aqui";
  return criarBotao("botao vaga", "", rotulo, () => ativarCompartimento(lista));
}

function montarCompartimento(lista) {
  const elementos = lista.map((peca, indice) => montarPeca(lista, indice));
  elementos.push(montarVaga(lista));    // a vaga sempre no fim: é onde o próximo comando vai cair
  if (focoPendente && focoPendente.lista === lista) elementoParaFocar = elementos[focoPendente.indice];
  return elementos;
}

function desenharFita() {
  elementoParaFocar = null;
  fita.replaceChildren(...montarCompartimento(programa));
  fita.classList.toggle("ativo", compartimentoAtivo === programa);
  if (elementoParaFocar) elementoParaFocar.focus();    // quem remove pelo teclado não perde o lugar
  focoPendente = null;
  if (pecaEmExecucao) acompanharExecucao();
  if (rolarAteOAlvo) rolarAteOComandoNovo();
}

// Durante a execução a fita anda da esquerda para a direita junto com o programa: mostra inteiro o item
// do nível de cima que está rodando (a peça, ou o bloco todo em que ela está) e, no último item, vai até
// o final. Bloco mais largo que a fita: pelo menos a peça da vez fica à vista.
function acompanharExecucao() {
  const agora = fita.querySelector(".agora");
  if (!agora) return;    // um Se ou Repetir vazio não tem peça para mostrar
  const itemDeCima = [...fita.children].find(item => item === agora || item.contains(agora));
  if (itemDeCima === fita.lastElementChild.previousElementSibling) fita.scrollLeft = fita.scrollWidth;    // último item (o último filho é a vaga): até o final
  else itemDeCima.scrollIntoView({ block: "nearest", inline: "nearest" });
  agora.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// Comando novo no fim do programa (no nível de cima ou dentro do último bloco, em qualquer profundidade):
// a fita vai até o final, para a ponta do programa ficar sempre à vista. Comando novo dentro de um bloco
// lá do começo: rola só o mínimo para a vaga aparecer, sem puxar a fita para longe do que está sendo
// mexido. Nos dois casos a vaga do alvo termina visível.
function rolarAteOComandoNovo() {
  rolarAteOAlvo = false;
  const ultimo = programa[programa.length - 1];
  const noFim = compartimentoAtivo === programa || (ultimo && contemCompartimento(ultimo, compartimentoAtivo));
  if (noFim) fita.scrollLeft = fita.scrollWidth;                   // até o final da fita
  const vaga = fita.querySelector(":scope.ativo > .vaga, .corpo.ativo > .vaga");
  vaga.scrollIntoView({ block: "nearest", inline: "nearest" });    // não mexe se ela já está à vista
}
