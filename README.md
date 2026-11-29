# Rota Exata

Fiz o Rota Exata para a oficina WomanTech, como um primeiro contato com programação. A jogadora monta
uma lista de comandos (andar, virar, esperar, etc) e o carro segue essa lista na ordem até a bandeira
de chegada. Como ele faz exatamente o que está na lista, quando a lista está errada ele erra junto, e a
graça do jogo está em descobrir a lista certa.

O jogo abre no navegador (o programa que você usa para entrar na internet, como o Chrome, o Safari ou
o Edge), então não precisa instalar nada.

## Como abrir o jogo

### No computador

1. Abra o link [brunagcd.github.io/womantech](https://brunagcd.github.io/womantech/).
2. Clique no botão rosa de jogar.
3. Para o jogo ocupar a tela inteira (num telão, por exemplo), clique no botão de tela cheia, no canto
   de cima à direita.

### No celular ou tablet Android

1. Abra o link no celular.
2. Deite o celular, já que o jogo só funciona com ele deitado.
3. Toque no botão rosa de jogar, e o jogo ocupa a tela inteira sozinho.

### No iPhone

O iPhone não deixa nenhum site ocupar a tela inteira, então a barra do navegador fica aparecendo e
ocupa parte do jogo. Para resolver isso, dá para colocar o jogo na tela do iPhone como um ícone, igual
a um aplicativo:

1. Abra o link no Safari (o navegador que já vem no iPhone, com o desenho de uma bússola).
2. Toque no botão de compartilhar, que é um quadrado com uma seta para cima.
3. Toque em "Adicionar à Tela de Início".
4. O jogo vai aparecer como um ícone junto com os seus aplicativos, e quando você abre por ele, o jogo
   ocupa a tela inteira.

No iPad, se o jogo não ocupar a tela inteira sozinho, faça o mesmo que no iPhone.

### Sem internet

Também dá para baixar o jogo e jogar no computador sem internet:

1. Nesta página do GitHub, clique no botão verde "Code" e depois em "Download ZIP".
2. Isso baixa uma pasta compactada (um arquivo .zip). No Windows, clique nela com o botão direito e
   escolha "Extrair tudo", e no Mac, dê dois cliques nela.
3. Dentro da pasta nova, dê dois cliques no arquivo `index.html` para abrir o jogo no navegador.

## Como jogar

São 16 fases. As 8 primeiras ensinam os comandos aos poucos, e as outras 8, que aparecem depois da
fase 8, são desafios. Na primeira vez que você joga, um tutorial curto mostra o que cada parte da tela
faz, e você pode pular se quiser.

1. Os comandos ficam à esquerda. Clique em um deles para colocá-lo na barra de baixo, que é o seu
   programa, e clique num comando da barra para tirá-lo.
2. Com o programa pronto, aperte o botão rosa grande à direita, e o carro segue os comandos da barra,
   da esquerda para a direita.
3. Cada fase tem um limite de comandos, que é o número ao lado da barra. Para passar de fase, o carro
   precisa chegar na bandeira sem você usar mais comandos do que esse limite.
4. Nas fases com semáforo, a cor do sinal é sorteada, então quando o carro chega aparece um botão para
   testar o programa com todas as cores possíveis, e ele precisa funcionar em todas.

As configurações ficam na engrenagem, no canto de cima. Lá dá para ligar as dicas de cada fase (que
começam desligadas), desligar o tutorial e liberar todas as fases de uma vez, o que ajuda a monitora a
ir direto para qualquer uma.

## Como criar uma fase nova

Essa parte é para quem quer mexer no jogo. As fases ficam no arquivo [`js/fases.js`](js/fases.js), uma
depois da outra, e cada uma é um bloco de texto como este:

```js
{
  meta: 7, dir: 1,
  comandos: ["andar", "esquerda", "direita", "esperar"],
  dica: "Cada <b>Andar</b> leva o carro uma casa para frente.",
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
```

Para criar uma fase nova, copie um desses blocos, cole no fim da lista e mude o que quiser:

- `mapa` é o desenho da pista, com 10 linhas de 16 letras, e cada letra é uma casa. `S` é onde o carro
  começa, `G` é a bandeira de chegada, `#` é pista, `T` é pista com semáforo e `.` é grama. O jogo
  desenha sozinho as árvores, as flores e os semáforos.
- `dir` é para onde o carro começa virado: 0 para cima, 1 para a direita, 2 para baixo e 3 para a
  esquerda.
- `comandos` são os botões que aparecem na fase (`andar`, `esquerda`, `direita`, `esperar`, `repetir`
  e `se`).
- `meta` é o limite de comandos da fase. Para achar esse número, resolva a fase do jeito mais curto que
  conseguir e conte os comandos (um Repetir conta como um, mais o que estiver dentro dele). Vale tentar
  mais de um jeito, porque às vezes existe um caminho mais curto.
- `dica` é o texto que aparece quando as dicas estão ligadas.

Semáforo (`T`) não pode ficar num cruzamento, porque o poste dele precisa de um lado sem pista.

## Licença

O código usa a licença MIT (no arquivo [LICENSE](LICENSE)), que deixa qualquer pessoa usar, copiar e
mudar o jogo, desde que mantenha o aviso de quem fez. A fonte das letras, a Fredoka, fica na pasta
`fontes/` e é da The Fredoka Project Authors, com a licença SIL Open Font License (em
[fontes/OFL.txt](fontes/OFL.txt)), que também deixa usar livremente.
