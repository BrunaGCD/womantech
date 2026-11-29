// =================================================================================================
//                                              PALETA
// =================================================================================================
// As cores do mundo moram no :root do index.html e são lidas daqui, para o canvas e a página nunca
// discordarem. As poucas cores que só existem no canvas ficam fixas no fim da lista.
// Paleta fechada (BRIEFING 4.1): não "melhorar" nem dessaturar.
"use strict";

const estiloDaRaiz = getComputedStyle(document.documentElement);    // onde o CSS guarda os tokens

function lerToken(nome) {
  return estiloDaRaiz.getPropertyValue(nome).trim();    // "#6FBF43", sem o espaço que o CSS deixa
}

const FLOR_AMARELA = "#FFE98A";    // tem nome porque o miolo dela é diferente

const PALETA = {
  grama: lerToken("--grass"),                            // fundo do gramado
  gramaClara: lerToken("--grass-hi"),                    // manchas claras
  gramaEscura: lerToken("--grass-lo"),                   // manchas escuras
  arvore: lerToken("--tree"),                            // copa
  arvoreEscura: lerToken("--tree-lo"),                   // base da copa, dá o volume
  tronco: lerToken("--trunk"),                           // marrom do tronco
  pista: lerToken("--road"),                             // ameixa: a coisa mais escura da tela
  faixa: lerToken("--dash"),                             // faixa central e linha de parada
  carro: lerToken("--car"),                              // rosa do carro
  carroEscuro: lerToken("--car-lo"),                     // borda do corpo
  vidro: lerToken("--glass"),                            // para-brisa
  bandeira: lerToken("--flag"),                          // mesmo rosa do carro, de propósito
  semaforoCaixa: lerToken("--sem-body"),                 // caixa das lâmpadas
  semaforoVermelho: lerToken("--sem-red"),               // lâmpada de cima, acesa
  semaforoVermelhoApagado: lerToken("--sem-red-off"),    // lâmpada de cima, apagada
  semaforoVerde: lerToken("--sem-green"),                // lâmpada de baixo, acesa
  semaforoVerdeApagado: lerToken("--sem-green-off"),     // lâmpada de baixo, apagada

  sombra: "#1E3F12",                                                        // verde bem escuro: sombra no gramado, nunca preto
  rodas: "#2B2B31",                                                         // quase preto, puxado para o roxo
  vidroTraseiro: "#F2F2F7",                                                 // vidro de trás, mais claro que o da frente
  farol: "#FFF3B0",                                                         // amarelinho dos faróis
  mastro: "#C9C9D2",                                                        // mastros da bandeira
  xadrezClaro: "#FFFFFF",                                                   // casas brancas do xadrez
  poste: "#6B6B76",                                                         // poste do semáforo
  florCores: ["#FFFFFF", "#E84A92", FLOR_AMARELA, "#FFFFFF", "#A855E0"],    // branco duas vezes: peso dobrado. Só claro ou saturado, pastel some
  florAmarela: FLOR_AMARELA,                                                // para saber qual miolo usar
  miolo: "#FFC861",                                                         // miolo das flores
  mioloDaAmarela: "#E8A33D",                                                // na amarela, miolo mais escuro para aparecer
};
