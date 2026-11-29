// =================================================================================================
//                                             DESENHO
// =================================================================================================
// Tudo o que aparece no canvas. Nenhuma cor escrita aqui: todas vêm de PALETA (paleta.js).
// Geometria fechada (BRIEFING 4.2 a 4.7): os números são esses de propósito, não arredondar nem ajustar.
"use strict";

const tela = document.getElementById("cv");    // o canvas: ocupa a tela do jogo inteira
const ctx = tela.getContext("2d");             // pincel 2D do canvas
const COLUNAS = 16;                            // grade fixa de 16 x 10 casas
const LINHAS = 10;
const LARGURA_DO_MUNDO = 1280;                 // o mundo é desenhado sempre nessas unidades; a escala vem depois
const T = LARGURA_DO_MUNDO / COLUNAS;          // lado da casa: 1280 / 16 = 80. Tudo é proporcional a T
const ALTURA_DO_MUNDO = LINHAS * T;            // 800

// -------------------------------------------------------------------------------------------------
//                                  ENQUADRAMENTO DO MUNDO NA TELA
// -------------------------------------------------------------------------------------------------
// O canvas cobre a tela do jogo toda, de qualquer tamanho. A grade 16 x 10 é desenhada no retângulo do
// palco (o espaço que a HUD deixa livre), na maior escala que cabe; em volta, o gramado continua por baixo
// dos botões. Todo o desenho usa unidades do mundo e a escala é aplicada uma vez só, em aplicarEnquadramento.
// Câmera: em tela pequena (celular), a grade inteira deixaria a casa minúscula; aí o enquadramento mostra
// só a área da pista, com uma casa de folga (cabem a bandeira e os postes dos semáforos). Sem gesto nenhum.
let enquadramento = { pixelsPorPonto: 1, escala: 1, x: 0, y: 0 };
let palcoAtual = null;     // o último palco recebido: a troca de fase reenquadra nele
const CASA_MINIMA = 30;    // pixels de tela: abaixo disso, a câmera aproxima

function areaDaPista(fase) {
  const casas = [...fase.pista].map(chave => chave.split(",").map(Number));    // [c, r] de cada casa de pista
  const c0 = Math.min(...casas.map(([c]) => c)) - 1;                           // uma casa de folga em volta
  const c1 = Math.max(...casas.map(([c]) => c)) + 1;
  const r0 = Math.min(...casas.map(([, r]) => r)) - 1;
  const r1 = Math.max(...casas.map(([, r]) => r)) + 1;
  return { x: c0 * T, y: r0 * T, largura: (c1 - c0 + 1) * T, altura: (r1 - r0 + 1) * T };
}

function enquadrarMundo(palco) {
  palcoAtual = palco;
  const pixelsPorPonto = Math.min(window.devicePixelRatio || 1, 2);                      // nítido em tela de celular; acima de 2 só pesa
  tela.width = Math.round(tela.clientWidth * pixelsPorPonto);                            // tamanho real em pixels, não o do CSS
  tela.height = Math.round(tela.clientHeight * pixelsPorPonto);
  const casaComAGradeInteira = T * Math.min(palco.width / LARGURA_DO_MUNDO, palco.height / ALTURA_DO_MUNDO);
  const aproximar = casaComAGradeInteira < CASA_MINIMA && faseAtual;                     // faseAtual: jogo.js
  const area = aproximar ? areaDaPista(faseAtual) : { x: 0, y: 0, largura: LARGURA_DO_MUNDO, altura: ALTURA_DO_MUNDO };
  const escalaQueCabe = Math.min(palco.width / area.largura, palco.height / area.altura);
  const casaEmPixels = Math.max(1, Math.floor(T * escalaQueCabe * pixelsPorPonto));      // casa com número inteiro de pixels: bordas nítidas
  const escala = casaEmPixels / (T * pixelsPorPonto);
  const x = palco.left + (palco.width - area.largura * escala) / 2 - area.x * escala;    // centraliza a área no palco
  const y = palco.top + (palco.height - area.altura * escala) / 2 - area.y * escala;
  enquadramento = { pixelsPorPonto, escala, x: Math.round(x * pixelsPorPonto) / pixelsPorPonto, y: Math.round(y * pixelsPorPonto) / pixelsPorPonto };    // canto da grade num pixel inteiro
}

function aplicarEnquadramento() {
  const { pixelsPorPonto, escala, x, y } = enquadramento;
  ctx.setTransform(pixelsPorPonto * escala, 0, 0, pixelsPorPonto * escala, pixelsPorPonto * x, pixelsPorPonto * y);    // daqui em diante, (0, 0) é o canto da grade e 80 é uma casa
}

// -------------------------------------------------------------------------------------------------
//                                     LEITURA DO MAPA DA FASE
// -------------------------------------------------------------------------------------------------
const DIRECOES = [[0, -1], [1, 0], [0, 1], [-1, 0]];    // quanto c e r mudam num Andar: norte, leste, sul, oeste

function lerMapa(fase) {
  const pista = new Set();                                                   // casas de pista, guardadas como "c,r"
  const casasDeSemaforo = [];                                                // casas de pista que têm semáforo
  let largada = null;                                                        // casa do S
  let chegada = null;                                                        // casa do G
  fase.mapa.forEach((linha, r) => {                                          // r: número da linha
    [...linha].forEach((letra, c) => {                                       // c: número da coluna
      if ("#SGT".includes(letra)) pista.add(c + "," + r);                    // largada, chegada e semáforo também são pista
      if (letra === "S") largada = { c, r };
      if (letra === "G") chegada = { c, r };
      if (letra === "T") casasDeSemaforo.push({ c, r });
    });
  });
  const distancia = distanciasAteAChegada(pista, chegada);
  const semaforos = casasDeSemaforo.map(({ c, r }) => {
    const vizinha = dir => (c + DIRECOES[dir][0]) + "," + (r + DIRECOES[dir][1]);
    const lado = [0, 2, 1, 3].find(dir => !pista.has(vizinha(dir))) ?? 0;    // BRIEFING 4.8: cima, baixo, direita, esquerda
    const saida = [0, 1, 2, 3].find(dir => distancia.get(vizinha(dir)) === distancia.get(c + "," + r) - 1);    // a vizinha mais perto da chegada
    return { c, r, lado, saida };
  });
  return { ...fase, pista, semaforos, largada, chegada };                    // a fase original mais o que foi lido do mapa
}

// Quantas casas de pista cada casa está da chegada (busca em largura a partir dela). Serve para saber por
// onde o carro sai da casa do semáforo, que é onde a linha de parada fica.
function distanciasAteAChegada(pista, chegada) {
  const distancia = new Map([[chegada.c + "," + chegada.r, 0]]);
  const fila = [chegada];
  while (fila.length) {
    const { c, r } = fila.shift();
    DIRECOES.forEach(([dc, dr]) => {
      const chave = (c + dc) + "," + (r + dr);
      if (!pista.has(chave) || distancia.has(chave)) return;    // gramado ou casa já medida
      distancia.set(chave, distancia.get(c + "," + r) + 1);
      fila.push({ c: c + dc, r: r + dr });
    });
  }
  return distancia;
}

function ehPista(fase, c, r) {
  return fase.pista.has(c + "," + r);    // casa fora da grade nunca está no Set, então também dá falso
}

// -------------------------------------------------------------------------------------------------
//                               GERAÇÃO DO CENÁRIO (DETERMINÍSTICA)
// -------------------------------------------------------------------------------------------------
// Mesma semente, mesmo cenário sempre. A ORDEM dos sorteios abaixo é o que define o cenário: trocar uma
// linha de lugar, ou sortear uma vez a mais, muda todas as árvores e flores da fase.
function criarSorteio(semente) {
  let estado = semente >>> 0;                          // inteiro de 32 bits sem sinal
  return () => {
    estado = (estado * 1664525 + 1013904223) >>> 0;    // LCG simples: próximo número da sequência
    return estado / 4294967296;                        // vira um número entre 0 e 1
  };
}

function temPistaEmVolta(fase, c, r) {
  for (let dc = -1; dc <= 1; dc++) {                     // coluna de antes, a mesma e a de depois
    for (let dr = -1; dr <= 1; dr++) {                   // idem para as linhas
      if (ehPista(fase, c + dc, r + dr)) return true;    // qualquer uma das 8 vizinhas
    }
  }
  return false;
}

// Caixa feita à mão em volta da bandeira (BRIEFING 4.7): se a bandeira mudar de tamanho ou lugar,
// esta caixa precisa mudar junto.
function areaLivreDaBandeira(chegada) {
  const gx = chegada.c * T + T / 2;    // mesmo ponto de referência de desenharBandeira
  const gy = chegada.r * T - T * 0.1;
  return { x0: gx - T * 0.62, x1: gx + T * 0.62, y0: gy - T * 0.78, y1: gy + T * 0.58 };    // folga maior em cima, onde fica o pano
}

// Mesma ideia para o semáforo: árvore ou flor atrás dele esconderia as lâmpadas.
function areaLivreDoSemaforo(semaforo) {
  const { x, y } = posicaoDoSemaforo(semaforo);
  return { x0: x - T * 0.4, x1: x + T * 0.4, y0: y - T * 1.0, y1: y + T * 0.2 };    // do topo da caixa até a sombra do poste
}

function dentroDe(area, x, y) {
  return x > area.x0 && x < area.x1 && y > area.y0 && y < area.y1;
}

function gerarCenario(fase, semente) {
  const sorteio = criarSorteio(semente);    // cada chamada devolve o próximo número da sequência

  const manchas = [];                                        // 4 manchas de grama, cada uma um aglomerado de elipses
  for (let i = 0; i < 4; i++) {
    const centroX = sorteio() * LARGURA_DO_MUNDO;            // centro da mancha, em qualquer lugar da grade
    const centroY = sorteio() * ALTURA_DO_MUNDO;
    const base = 150 + sorteio() * 170;                      // tamanho geral da mancha
    const quantosLobulos = 5 + Math.floor(sorteio() * 4);    // de 5 a 8 elipses: é o aglomerado que dá a silhueta irregular
    const lobulos = [];
    for (let j = 0; j < quantosLobulos; j++) {
      const angulo = sorteio() * 6.283;                      // 6.283 e não 2π: é o valor do protótipo, mantém o cenário igual
      const distancia = sorteio() * base * 0.72;             // quão longe do centro da mancha
      const rx = base * (0.42 + sorteio() * 0.50);           // raio na horizontal
      const ry = base * (0.36 + sorteio() * 0.44);           // raio na vertical, um pouco menor
      const rotacao = sorteio() * Math.PI;                   // elipse deitada em qualquer ângulo
      lobulos.push({ x: centroX + Math.cos(angulo) * distancia, y: centroY + Math.sin(angulo) * distancia, rx, ry, rotacao });
    }
    manchas.push({ clara: i % 2 === 0, lobulos });           // alterna clara e escura, começando pela clara
  }

  const areasLivres = [areaLivreDaBandeira(fase.chegada), ...fase.semaforos.map(areaLivreDoSemaforo)];
  const itens = [];                                                               // árvores e flores
  for (let tentativa = 0; tentativa < 120; tentativa++) {                         // 120 tentativas; as descartadas simplesmente não viram nada
    const c = Math.floor(sorteio() * COLUNAS);                                    // casa sorteada
    const r = Math.floor(sorteio() * LINHAS);
    if (ehPista(fase, c, r)) continue;                                            // nada nasce em cima da pista
    const pertoDaPista = temPistaEmVolta(fase, c, r);
    const x = (c + 0.18 + sorteio() * 0.64) * T;                                  // um ponto dentro da casa, longe da borda
    const y = (r + 0.18 + sorteio() * 0.64) * T;
    if (itens.some(item => Math.hypot(item.x - x, item.y - y) < 54)) continue;    // colado demais em outro item
    if (areasLivres.some(area => dentroDe(area, x, y))) continue;                 // flor branca no xadrez branco some; atrás do semáforo, esconde a lâmpada
    const ehArvore = !pertoDaPista && sorteio() < 0.42;                           // árvore só longe da pista; perto já é flor e nem gasta sorteio
    const escala = 0.78 + sorteio() * 0.46;                                       // tamanho, para não ficar tudo igual
    const tom = sorteio();                                                        // escolhe a cor e o giro da flor
    itens.push({ x, y, tipo: ehArvore ? "arvore" : "flor", escala, tom });
  }

  const itensDaMoldura = gerarCenarioDaMoldura(semente + 7919, itens);    // sorteio separado: o de dentro fica intacto
  return { manchas, itens, itensDaMoldura };
}

// Árvores e flores do gramado em volta da grade, que aparece por baixo e entre os botões da HUD. Sem elas,
// o gramado de fora fica pelado e a grade aparece como um retângulo recortado.
function gerarCenarioDaMoldura(semente, itensDeDentro) {
  const sorteio = criarSorteio(semente);
  const folga = 40;                                          // distância mínima da grade: nenhuma copa ou sombra invade o mundo
  const itens = [];
  for (let tentativa = 0; tentativa < 500; tentativa++) {
    const c = Math.floor(sorteio() * (COLUNAS + 16)) - 8;    // até 8 casas para fora de cada lado
    const r = Math.floor(sorteio() * (LINHAS + 12)) - 6;     // até 6 casas para cima e para baixo
    const x = (c + 0.18 + sorteio() * 0.64) * T;
    const y = (r + 0.18 + sorteio() * 0.64) * T;
    const pertoDaGrade = x > -folga && x < LARGURA_DO_MUNDO + folga && y > -folga && y < ALTURA_DO_MUNDO + folga;
    if (pertoDaGrade) continue;
    if ([...itensDeDentro, ...itens].some(item => Math.hypot(item.x - x, item.y - y) < 54)) continue;    // mesma regra de espaço de dentro
    const ehArvore = sorteio() < 0.42;                       // longe da pista sempre, então árvore pode
    const escala = 0.78 + sorteio() * 0.46;
    const tom = sorteio();
    itens.push({ x, y, tipo: ehArvore ? "arvore" : "flor", escala, tom });
  }
  return itens;
}

// -------------------------------------------------------------------------------------------------
//                                          FORMAS BÁSICAS
// -------------------------------------------------------------------------------------------------
function retanguloArredondado(x, y, largura, altura, raio) {
  ctx.beginPath();
  ctx.moveTo(x + raio, y);                                     // começa no topo, logo depois do canto
  ctx.arcTo(x + largura, y, x + largura, y + altura, raio);    // canto de cima à direita
  ctx.arcTo(x + largura, y + altura, x, y + altura, raio);     // canto de baixo à direita
  ctx.arcTo(x, y + altura, x, y, raio);                        // canto de baixo à esquerda
  ctx.arcTo(x, y, x + largura, y, raio);                       // canto de cima à esquerda
  ctx.closePath();
}

function elipseCheia(x, y, rx, ry, rotacao) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotacao, 0, Math.PI * 2);    // volta inteira
  ctx.fill();                                            // na cor que estiver em fillStyle
}

function sombra(x, y, rx, ry, opacidade) {
  ctx.save();       // a opacidade vale só para a sombra
  ctx.globalAlpha = opacidade;
  ctx.fillStyle = PALETA.sombra;
  elipseCheia(x, y, rx, ry, 0);
  ctx.restore();    // volta a opacidade ao normal
}

// -------------------------------------------------------------------------------------------------
//                                             GRAMADO
// -------------------------------------------------------------------------------------------------
function desenharGramado(manchas) {
  ctx.fillStyle = PALETA.grama;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);             // sem escala: pinta o canvas inteiro, não só a grade
  ctx.fillRect(0, 0, tela.width, tela.height);    // fundo verde até a borda da tela
  ctx.restore();
  manchas.forEach(mancha => {
    ctx.fillStyle = mancha.clara ? PALETA.gramaClara : PALETA.gramaEscura;
    mancha.lobulos.forEach(lobulo => elipseCheia(lobulo.x, lobulo.y, lobulo.rx, lobulo.ry, lobulo.rotacao));    // elipses sobrepostas formam a mancha
  });
}

// -------------------------------------------------------------------------------------------------
//                                              PISTA
// -------------------------------------------------------------------------------------------------
// Cada casa vira até duas faixas (horizontal e vertical), e todas entram num caminho só, preenchido uma
// vez. Numa curva as faixas se sobrepõem; com preenchimentos separados a sobra ficaria mais escura.
function caminhoDaPista(fase, deslocamentoY) {
  const pad = Math.round(T * 0.145);                                          // 12px inteiro: com 11,6 as bordas caem em meio pixel
  const caminho = new Path2D();                                               // um caminho só para a pista inteira
  fase.pista.forEach(chave => {
    const [c, r] = chave.split(",").map(Number);                              // "3,5" vira 3 e 5
    const esquerda = ehPista(fase, c - 1, r);                                 // vizinhas de pista
    const direita = ehPista(fase, c + 1, r);
    const cima = ehPista(fase, c, r - 1);
    const baixo = ehPista(fase, c, r + 1);
    const horizontal = esquerda || direita;
    const vertical = cima || baixo;
    if (horizontal) {
      const x0 = c * T + (esquerda ? 0 : pad);                                // encosta na vizinha; sem vizinha, termina reto (nada de tampa redonda)
      const x1 = c * T + T - (direita ? 0 : pad);
      caminho.rect(x0, r * T + pad + deslocamentoY, x1 - x0, T - pad * 2);    // faixa horizontal, 56px de altura
    }
    if (vertical) {
      const y0 = r * T + (cima ? 0 : pad);
      const y1 = r * T + T - (baixo ? 0 : pad);
      caminho.rect(c * T + pad, y0 + deslocamentoY, T - pad * 2, y1 - y0);    // faixa vertical, 56px de largura
    }
    if (!horizontal && !vertical) caminho.rect(c * T + pad, r * T + pad + deslocamentoY, T - pad * 2, T - pad * 2);    // casa sozinha: quadrado central
  });
  return caminho;
}

function desenharFaixaCentral(fase) {
  const comprimento = Math.round(T * 0.30);                                            // tracinho das retas
  const espessura = Math.round(T * 0.05);
  const braco = Math.round(T * 0.17);                                                  // cada perna do L nas curvas
  ctx.fillStyle = PALETA.faixa;
  fase.pista.forEach(chave => {
    const [c, r] = chave.split(",").map(Number);
    const cx = c * T + T / 2;                                                          // centro da casa
    const cy = r * T + T / 2;
    const esquerda = ehPista(fase, c - 1, r);
    const direita = ehPista(fase, c + 1, r);
    const cima = ehPista(fase, c, r - 1);
    const baixo = ehPista(fase, c, r + 1);
    const horizontal = esquerda || direita;
    const vertical = cima || baixo;
    if (horizontal && vertical) {                                                      // curva: um L, nunca um ponto
      if (esquerda) ctx.fillRect(cx - braco, cy - espessura / 2, braco, espessura);    // uma perna para cada vizinha
      if (direita) ctx.fillRect(cx, cy - espessura / 2, braco, espessura);
      if (cima) ctx.fillRect(cx - espessura / 2, cy - braco, espessura, braco);
      if (baixo) ctx.fillRect(cx - espessura / 2, cy, espessura, braco);
      ctx.fillRect(cx - espessura / 2, cy - espessura / 2, espessura, espessura);      // quadradinho que fecha a junta do L
    }
    else if (horizontal) ctx.fillRect(cx - comprimento / 2, cy - espessura / 2, comprimento, espessura);    // reta deitada
    else if (vertical) ctx.fillRect(cx - espessura / 2, cy - comprimento / 2, espessura, comprimento);    // reta em pé
  });
}

// Linha de parada (BRIEFING 4.8): traço fino atravessando a pista na borda por onde o carro sai da casa do
// semáforo. É onde a regra vale: com o vermelho aceso, o carro não pode cruzar essa linha.
function desenharLinhasDeParada(fase) {
  const pad = Math.round(T * 0.145);               // mesma margem da pista
  const espessura = Math.round(T * 0.04);
  const recuo = Math.round(T * 0.06);              // um pouco para dentro da casa, longe da junta com a próxima
  ctx.fillStyle = PALETA.faixa;
  fase.semaforos.forEach(({ c, r, saida }) => {
    const [dc, dr] = DIRECOES[saida];
    const meio = T / 2 - recuo - espessura / 2;    // do centro da casa até o meio do traço
    if (dc) ctx.fillRect(c * T + T / 2 + dc * meio - espessura / 2, r * T + pad, espessura, T - pad * 2);    // saída para o lado: traço em pé
    else ctx.fillRect(c * T + pad, r * T + T / 2 + dr * meio - espessura / 2, T - pad * 2, espessura);    // saída para cima ou para baixo: traço deitado
  });
}

function desenharPista(fase) {
  ctx.save();                           // a opacidade vale só para a sombra
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = PALETA.sombra;
  ctx.fill(caminhoDaPista(fase, 7));    // sombra: a mesma pista, 7px para baixo
  ctx.restore();
  ctx.fillStyle = PALETA.pista;
  ctx.fill(caminhoDaPista(fase, 0));    // o asfalto, por cima da sombra
  desenharFaixaCentral(fase);           // sem tracinhos de borda: eles competiam com o carro
  desenharLinhasDeParada(fase);
}

// -------------------------------------------------------------------------------------------------
//                                       BANDEIRA DE CHEGADA
// -------------------------------------------------------------------------------------------------
function desenharBandeira(chegada) {
  const x = chegada.c * T + T / 2;                                           // centro da casa de chegada
  const y = chegada.r * T - T * 0.1;                                         // um pouco acima dela
  ctx.fillStyle = PALETA.mastro;
  ctx.fillRect(x - T * 0.38, y - T * 0.42, T * 0.07, T * 0.72);              // mastro da esquerda
  ctx.fillRect(x + T * 0.33, y - T * 0.42, T * 0.07, T * 0.72);              // mastro da direita
  const larguraDoPano = T * 0.71;
  const alturaDoPano = T * 0.34;
  const colunasDoXadrez = 4;
  const linhasDoXadrez = 2;
  const larguraDaCelula = larguraDoPano / colunasDoXadrez;
  const alturaDaCelula = alturaDoPano / linhasDoXadrez;
  for (let i = 0; i < colunasDoXadrez; i++) {
    for (let j = 0; j < linhasDoXadrez; j++) {
      ctx.fillStyle = (i + j) % 2 ? PALETA.xadrezClaro : PALETA.bandeira;    // xadrez: alterna a cada célula
      ctx.fillRect(x - T * 0.355 + i * larguraDaCelula, y - T * 0.4 + j * alturaDaCelula, larguraDaCelula + 0.5, alturaDaCelula + 0.5);    // +0.5 para não abrir fresta entre células
    }
  }
}

// -------------------------------------------------------------------------------------------------
//                                         ÁRVORES E FLORES
// -------------------------------------------------------------------------------------------------
function desenharArvore(x, y, s) {
  sombra(x, y + 16 * s, 24 * s, 9 * s, 0.16);               // sombra no chão, embaixo do tronco
  ctx.fillStyle = PALETA.tronco;
  retanguloArredondado(x - 4 * s, y - 2 * s, 8 * s, 20 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = PALETA.arvoreEscura;
  elipseCheia(x, y - 6 * s, 22 * s, 19 * s, 0);             // base da copa, mais escura: dá o volume
  ctx.fillStyle = PALETA.arvore;
  elipseCheia(x - 7 * s, y - 14 * s, 15 * s, 13 * s, 0);    // três lóbulos, nunca um círculo só
  elipseCheia(x + 8 * s, y - 11 * s, 13 * s, 11 * s, 0);
  elipseCheia(x + 1 * s, y - 22 * s, 12 * s, 10 * s, 0);
}

function desenharFlor(x, y, s, tom) {
  const cor = PALETA.florCores[Math.floor(tom * 5) % 5];    // cor sorteada da lista
  ctx.fillStyle = cor;
  for (let i = 0; i < 4; i++) {
    const angulo = i * Math.PI / 2 + tom;                   // 4 pétalas em cruz, cada flor girada de um jeito
    elipseCheia(x + Math.cos(angulo) * 4 * s, y + Math.sin(angulo) * 4 * s, 3.2 * s, 3.2 * s, 0);
  }
  ctx.fillStyle = cor === PALETA.florAmarela ? PALETA.mioloDaAmarela : PALETA.miolo;
  elipseCheia(x, y, 2.3 * s, 2.3 * s, 0);                   // o miolo é o que dá contorno sobre o verde
}

function desenharCenario(itens) {
  itens.forEach(item => {
    if (item.tipo === "arvore") desenharArvore(item.x, item.y, item.escala);
    else desenharFlor(item.x, item.y, item.escala, item.tom);
  });
}

// -------------------------------------------------------------------------------------------------
//                                             SEMÁFORO
// -------------------------------------------------------------------------------------------------
// No gramado, ao lado da casa (BRIEFING 4.8), sempre em pé, como as árvores. As duas lâmpadas ficam
// sempre desenhadas: o que muda é qual está acesa. Nada de brilho em volta, para não virar estrobo.
// Tamanho: o desenho do briefing vezes 1,5. Do tamanho do briefing, a lâmpada virava um ponto de 2px
// no celular, e ela é a informação principal da fase. As lâmpadas saíram de 1/3 e 2/3 da caixa porque
// ali elas se sobrepunham.
const ALTURA_DO_POSTE = T * 0.39;
const ALTURA_DA_CAIXA = T * 0.51;

function posicaoDoSemaforo({ c, r, lado }) {                                    // onde o pé do poste encosta no chão
  if (lado === 0) return { x: c * T + T / 2, y: r * T + T * 0.08 };             // em cima: na beira da pista
  if (lado === 2) return { x: c * T + T / 2, y: (r + 1) * T + T * 0.8 };        // embaixo: baixo o bastante para a caixa não cobrir a pista
  if (lado === 1) return { x: (c + 1) * T + T * 0.22, y: r * T + T * 0.95 };    // à direita
  return { x: c * T - T * 0.22, y: r * T + T * 0.95 };                          // à esquerda
}

function desenharLampada(x, y, apagada, acesa, brilho) {
  const raio = T * 0.075;
  ctx.fillStyle = apagada;
  elipseCheia(x, y, raio, raio, 0);
  ctx.save();    // a acesa vem por cima da apagada, mais ou menos opaca
  ctx.globalAlpha = brilho;
  ctx.fillStyle = acesa;
  elipseCheia(x, y, raio, raio, 0);
  ctx.restore();
}

function desenharSemaforo(semaforo, vermelho) {          // vermelho: de 0 (verde aceso) a 1 (vermelho aceso)
  const { x, y } = posicaoDoSemaforo(semaforo);
  const topo = y - ALTURA_DO_POSTE - ALTURA_DA_CAIXA;    // a caixa fica em cima do poste
  sombra(x, y, T * 0.18, T * 0.07, 0.16);                // mesma opacidade da sombra das árvores
  ctx.fillStyle = PALETA.poste;
  retanguloArredondado(x - T * 0.0525, y - ALTURA_DO_POSTE, T * 0.105, ALTURA_DO_POSTE, T * 0.03);
  ctx.fill();
  ctx.fillStyle = PALETA.semaforoCaixa;
  retanguloArredondado(x - T * 0.165, topo, T * 0.33, ALTURA_DA_CAIXA, T * 0.105);
  ctx.fill();
  desenharLampada(x, topo + ALTURA_DA_CAIXA * 0.28, PALETA.semaforoVermelhoApagado, PALETA.semaforoVermelho, vermelho);    // vermelho em cima, como na rua
  desenharLampada(x, topo + ALTURA_DA_CAIXA * 0.72, PALETA.semaforoVerdeApagado, PALETA.semaforoVerde, 1 - vermelho);
}

// -------------------------------------------------------------------------------------------------
//                                              CARRO
// -------------------------------------------------------------------------------------------------
// Proporções fechadas (BRIEFING 4.6). As duas faixas largas de vidro são a cara simpática do carro:
// não estreitar. E nada de contorno claro em volta do corpo.
function desenharCarro(carro) {
  const x = carro.x * T + T / 2;                                               // centro da casa onde o carro está (x e y podem ser fracionários no meio do movimento)
  const y = carro.y * T + T / 2;
  sombra(x, y + T * 0.2, T * 0.26, T * 0.1, 0.2);                              // a sombra não gira nem treme
  ctx.save();
  ctx.translate(x, y);                                                         // daqui para baixo, (0, 0) é o centro do carro
  ctx.rotate(carro.angulo);                                                    // 0 = nariz para o norte, π/2 = leste...
  if (carro.tremida) ctx.translate(Math.sin(carro.tremida * 44) * 4, 0);       // tremida ao errar: vai de 1 a 0
  const L = T * 0.70;                                                          // comprimento
  const W = T * 0.45;                                                          // largura
  ctx.fillStyle = PALETA.rodas;
  retanguloArredondado(-W / 2 - 5, -L * 0.31, 6, L * 0.27, 3);                 // roda da frente, esquerda
  ctx.fill();
  retanguloArredondado(W / 2 - 1, -L * 0.31, 6, L * 0.27, 3);                  // roda da frente, direita
  ctx.fill();
  retanguloArredondado(-W / 2 - 5, L * 0.05, 6, L * 0.27, 3);                  // roda de trás, esquerda
  ctx.fill();
  retanguloArredondado(W / 2 - 1, L * 0.05, 6, L * 0.27, 3);                   // roda de trás, direita
  ctx.fill();
  ctx.fillStyle = PALETA.carroEscuro;
  retanguloArredondado(-W / 2, -L / 2, W, L, W * 0.33);                        // corpo inteiro no tom escuro...
  ctx.fill();
  ctx.fillStyle = PALETA.carro;
  retanguloArredondado(-W / 2 + 2.5, -L / 2 + 2.5, W - 5, L - 5, W * 0.30);    // ...e o rosa por cima, deixando 2,5px de borda
  ctx.fill();
  ctx.fillStyle = PALETA.vidro;
  retanguloArredondado(-W / 2 + 5, -L * 0.34, W - 10, L * 0.26, 5);            // para-brisa
  ctx.fill();
  ctx.fillStyle = PALETA.vidroTraseiro;
  retanguloArredondado(-W / 2 + 5, L * 0.04, W - 10, L * 0.20, 5);             // vidro de trás
  ctx.fill();
  ctx.fillStyle = PALETA.farol;
  elipseCheia(-W * 0.26, -L * 0.44, 4, 3, 0);                                  // farol esquerdo
  elipseCheia(W * 0.26, -L * 0.44, 4, 3, 0);                                   // farol direito
  ctx.restore();                                                               // desfaz o translate e o rotate
}

// -------------------------------------------------------------------------------------------------
//                                          MUNDO INTEIRO
// -------------------------------------------------------------------------------------------------
// Tela inicial: só o gramado, as árvores e as flores. A pista da fase 1 aparecia cortada atrás do cartão.
const PAISAGEM_DA_CAPA = { pista: new Set(), semaforos: [], chegada: { c: -9, r: -9 } };    // uma "fase" sem pista; a chegada fora da grade não reserva lugar

function desenharPaisagem(cenario) {
  aplicarEnquadramento();
  desenharGramado(cenario.manchas);
  desenharCenario(cenario.itensDaMoldura);
  desenharCenario(cenario.itens);
}

function desenharMundo(fase, cenario, sinais) {
  aplicarEnquadramento();                     // escala e posição da grade; vale também para o carro, desenhado depois
  desenharGramado(cenario.manchas);           // de baixo para cima: o que vem depois cobre o que veio antes
  desenharCenario(cenario.itensDaMoldura);    // o gramado de fora, por baixo da HUD
  desenharPista(fase);
  desenharBandeira(fase.chegada);
  desenharCenario(cenario.itens);
  fase.semaforos.forEach((semaforo, indice) => desenharSemaforo(semaforo, sinais[indice]));    // sinais: quanto cada vermelho está aceso
}
