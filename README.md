# Rota Exata

Fiz o Rota Exata para a oficina WomanTech, como um primeiro contato com programação. A jogadora monta
uma lista de comandos (andar, virar, esperar, etc) e o carro segue essa lista na ordem até a bandeira
de chegada. Como ele faz exatamente o que está na lista, quando a lista está errada ele erra junto, e a
graça do jogo está em descobrir a lista certa.

O jogo abre no navegador (o programa que você usa para entrar na internet, como o Chrome, o Safari ou
o Edge), então não precisa instalar nada.

## Para quem vai aplicar a oficina

O passo a passo da oficina, com o que falar em cada fase e a solução de todas elas, está no
[ROTEIRO.md](ROTEIRO.md).

## Como abrir o jogo

### No computador

1. Abra o link [brunagcd.github.io/womantech](https://brunagcd.github.io/womantech/).

   <img src="imagens/computador/1-link.jpg" alt="O jogo aberto no navegador do computador, com o link na barra de endereço" width="600">

2. Clique no botão rosa de jogar.
3. Para o jogo ocupar a tela inteira (num telão, por exemplo), clique no botão de tela cheia, no canto
   de cima à direita.

### No celular ou tablet Android

1. Abra o link no celular.
2. Deite o celular, já que o jogo só funciona com ele deitado (com o celular em pé, aparece um aviso
   pedindo para girar).

   <img src="imagens/android/1-gire.jpg" alt="Com o celular em pé, o jogo mostra o aviso: Gire o aparelho para jogar" width="180">

3. Toque no botão rosa de jogar.

   <img src="imagens/android/2-jogar.jpg" alt="A tela inicial do jogo no celular deitado, com o botão rosa de jogar" width="500">

4. Se o jogo não ocupar a tela inteira sozinho, toque no botão de tela cheia, no canto de cima à
   direita, e a barra do navegador some.

   <img src="imagens/android/3-botao-tela-cheia.jpg" alt="Uma seta mostrando o botão de tela cheia, no canto de cima à direita" width="500">
   <img src="imagens/android/4-tela-cheia.jpg" alt="O jogo ocupando a tela inteira do celular" width="500">

### No iPhone

O iPhone não deixa nenhum site ocupar a tela inteira, então a barra do navegador fica aparecendo e
ocupa parte do jogo. Para resolver isso, dá para colocar o jogo na tela do iPhone como um ícone, igual
a um aplicativo:

1. Abra o link no Safari (o navegador que já vem no iPhone, com o desenho de uma bússola).
2. Toque no botão de compartilhar, que é um quadrado com uma seta para cima. Com o iPhone em pé ele
   fica embaixo, e com o iPhone deitado ele fica em cima.

   <img src="imagens/iphone/1-em-pe.jpg" alt="O Safari com o iPhone em pé, com o botão de compartilhar embaixo" width="180">
   <img src="imagens/iphone/2-compartilhar.jpg" alt="O Safari com o iPhone deitado, com o botão de compartilhar circulado em cima" width="500">

3. Toque em "Adicionar à Tela de Início".

   <img src="imagens/iphone/3-adicionar-a-tela-de-inicio.jpg" alt="O menu de compartilhar, com uma seta na opção Adicionar à Tela de Início" width="500">

4. Toque em "Adicionar", no canto de cima à direita.

   <img src="imagens/iphone/4-confirmar.jpg" alt="A tela Adicionar à Tela de Início, com uma seta no botão Adicionar" width="500">

5. O jogo vai aparecer como um ícone junto com os seus aplicativos, e quando você abre por ele, o jogo
   ocupa a tela inteira.

   <img src="imagens/iphone/5-icone.jpg" alt="O ícone do Rota Exata na tela do iPhone" width="84">
   <img src="imagens/iphone/6-tela-cheia.jpg" alt="O jogo ocupando a tela inteira do iPhone, sem a barra do navegador" width="500">

No iPad, se o jogo não ocupar a tela inteira sozinho, faça o mesmo que no iPhone.

### Sem internet

Também dá para baixar o jogo e jogar no computador sem internet:

1. Nesta página do GitHub, clique no botão verde "Code" e depois em "Download ZIP".

   <img src="imagens/offline/1-download-zip.png" alt="O menu do botão Code, com uma seta em Download ZIP">

2. Isso baixa uma pasta compactada (um arquivo .zip). Para achar o arquivo, abra os downloads do
   navegador e clique em "Mostrar na pasta".

   <img src="imagens/offline/2-mostrar-na-pasta.png" alt="Os downloads do navegador, com uma seta no botão Mostrar na pasta">

3. Clique no arquivo com o botão direito e escolha "Extrair tudo" (ou "Extrair aqui", se você tiver o
   WinRAR, como na imagem). No Mac, é só dar dois cliques nele.

   <img src="imagens/offline/3-extrair.png" alt="O menu do botão direito, com uma seta em Extrair aqui">

4. Entre na pasta nova que apareceu, chamada `womantech-main`.

   <img src="imagens/offline/4-pasta-nova.png" alt="A pasta womantech-main ao lado do arquivo zip">

5. Dê dois cliques no arquivo `index.html`, e o jogo abre no navegador, mesmo sem internet.

   <img src="imagens/offline/5-index.png" alt="Os arquivos dentro da pasta, com uma seta no index.html">
   <img src="imagens/offline/6-jogo.png" alt="O jogo aberto no navegador a partir do arquivo, sem internet" width="600">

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
