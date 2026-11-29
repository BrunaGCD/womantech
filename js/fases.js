// =================================================================================================
//                                              FASES
// =================================================================================================
// Só dados, nada de lógica. Criar uma fase nova é colar um bloco destes no fim da lista e mais nada.
//
// Mapa: 10 linhas de 16 letras.
//   S largada    G chegada    # pista    T pista com semáforo    . gramado
// dir: para onde o carro começa virado. 0 norte, 1 leste, 2 sul, 3 oeste.
// meta: número de instruções da solução mais curta (Repetir e Se contam como uma peça cada).
// comandos: os botões que aparecem na paleta nesta fase. Eles chegam aos poucos: o Repetir só quando a
// fase pede repetição, o Se só quando aparece semáforo. O Esperar existe desde a primeira, inútil de
// propósito, como um aviso do que vem.
"use strict";

const FASES = [
  {
    meta: 7, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar"],
    dica: "Cada casa da pista precisa do seu próprio <b>Andar</b>. Clique 7 vezes.",
    mapa: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "..S######G......",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    meta: 11, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar"],
    dica: "<b>Esquerda</b> e <b>direita</b> são do carro, não da tela. Repare para que lado ele está virado.",
    mapa: [
      "................",
      "................",
      "................",
      "........G.......",
      "........#.......",
      "........#.......",
      "........#.......",
      "..S######.......",
      "................",
      "................",
    ],
  },
  {
    meta: 2, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "repetir"],
    dica: "Doze <b>Andar</b> funcionam. Mas dá para fazer a mesma coisa com 2 instruções usando <b>Repetir</b>.",
    mapa: [
      "................",
      "................",
      "................",
      "................",
      "................",
      "..S###########G.",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    meta: 5, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "repetir"],
    dica: "Procure o trecho que se repete. Um <b>Repetir</b> pode guardar mais de um comando dentro.",
    mapa: [
      "................",
      "................",
      "................",
      ".......#G.......",
      "......##........",
      ".....##.........",
      "....##..........",
      "...##...........",
      "..S#............",
      "................",
    ],
  },
  {
    meta: 8, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "repetir"],
    dica: "Três retas e duas curvas. Use um <b>Repetir</b> para cada reta.",
    mapa: [
      "................",
      "................",
      "..S######.......",
      "........#.......",
      "........#.......",
      "........#.......",
      "........#.......",
      "........#####G..",
      "................",
      "................",
    ],
  },
  {
    meta: 18, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "se"],
    dica: "Não dá para saber a cor do sinal antes de o carro chegar. Em cada semáforo, use <b>Se</b> para ele decidir na hora.",
    mapa: [
      "................",
      "................",
      "................",
      "................",
      "................",
      ".S##T##T##T##G..",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    meta: 4, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "repetir", "se"],
    dica: "A mesma pista, agora com <b>Repetir</b>. E se o carro perguntar a cor em toda casa? O <b>Se</b> também tem um lado para o verde.",
    mapa: [
      "................",
      "................",
      "................",
      "................",
      "................",
      ".S##T##T##T##G..",
      "................",
      "................",
      "................",
      "................",
    ],
  },
  {
    meta: 11, dir: 1,
    comandos: ["andar", "esquerda", "direita", "esperar", "repetir", "se"],
    dica: "Dois semáforos: pergunte a cor em cada um. Parado no sinal, todo passo troca a cor, até <b>Virar</b>.",
    mapa: [
      "................",
      "................",
      "................",
      ".......G........",
      ".......#........",
      ".......T........",
      ".......#........",
      "..S#T###........",
      "................",
      "................",
    ],
  },
];
