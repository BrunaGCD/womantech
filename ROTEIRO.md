# Roteiro da oficina Rota Exata

Passo a passo para a monitora que vai aplicar a oficina: siga na ordem, do 1 ao 15. Os passos 1 e 2
são antes da oficina. As frases entre aspas são sugestões do que falar, e você pode usar as suas
próprias palavras.

> **LEMBRETES: TENHA EM MENTE O TEMPO TODO**
>
> **O objetivo da aula.** O que as meninas fazem no jogo é programar de verdade, e a oficina existe
> para elas saírem sabendo disso. Programar de verdade envolve três coisas, e o jogo cobra as três:
>
> 1. **A máquina obedece ao pé da letra.** Programas de verdade são exatamente assim: uma lista de
>    instruções literais, que a máquina segue sem adivinhar o que a pessoa quis dizer, então se a
>    instrução está errada a máquina erra junto, e se falta uma instrução, falta um passo.
> 2. **Usar só as instruções necessárias.** Cada instrução a mais é trabalho e energia gastos à toa,
>    e é por isso que cada fase tem um limite de comandos.
> 3. **A solução precisa dar certo em todos os casos**, e não só no caso que apareceu na hora. É isso
>    que as fases com semáforo cobram: como a cor do sinal é sorteada, um programa que só deu certo
>    com uma cor funcionou por sorte, e um programa de verdade não pode depender de sorte.
>
> Por isso, deixe claro desde o começo que elas estão aprendendo a programar, e a cada fase puxe essas
> ideias em cima do que acabou de acontecer no jogo: o carro que saiu da pista, o programa que passou do
> limite, o programa que só funcionou por sorte.
>
> **Como a oficina funciona.** Cerca de uma hora, com meninas de 12 a 17 anos que nunca programaram.
> As fases 1 a 8 são a aula, e você conduz a turma fase por fase. As fases 9 a 16 são desafios, só se
> sobrar tempo: não ensinam nada novo e servem para fechar a oficina com uma competição de quem vai mais
> longe. Ninguém precisa terminar os desafios, já que eles são 8 justamente para o jogo nunca acabar
> antes da oficina.
>
> **Como agir com as meninas.**
> - Deixe tentar antes de explicar.
> - Carro fora da pista: não conserte o programa por ela, porque esse erro é a hora em que a lição
>   acontece. Pergunte o que o carro fez e o que estava na barra, e deixe ela achar o comando errado.
> - Menina presa: primeiro uma pergunta, depois a dica da fase (ligue as dicas na engrenagem) e só no
>   fim a solução.
> - Incentive combinações malucas de comandos.
> - Passe para a próxima fase quando a maioria tiver passado. Quem terminar antes pode seguir sozinha.
>
> **Quando acontecer...**
> - **"O carro saiu da pista":** peça para ela seguir a barra com o dedo, comando por comando.
> - **O carro virou para o lado errado:** esquerda e direita são do carro, não da tela.
> - **"Chegou! Mas para passar de fase...":** comandos demais. Pergunte o que se repete.
> - **"O carro passou da faixa no vermelho":** só pode passar da faixa no verde. Virar e esperar na casa
>   do sinal pode.
> - **"Chegou, mas foi sorte!":** falta olhar o sinal com o Se.
> - **"Gire o aparelho para jogar":** deite o celular.
> - **A página recarregou e voltou para a fase 1:** ligue "Liberar todas as fases" na engrenagem e
>   clique na fase em que ela estava.

## Antes da oficina

### 1. Aprenda o jogo jogando

1. Leia os lembretes acima.
2. Jogue as fases 1 a 8, com o tutorial, como se fosse uma das meninas. Como abrir o jogo está no
   [README](README.md).
3. Erre de propósito (saia da pista, fure o sinal, use comandos demais) para conhecer as mensagens do
   jogo.
4. Se travar, a solução de cada fase está no passo dela. Nas soluções, o que está entre colchetes vai
   dentro do bloco.
5. (Opcional) Experimente alguns desafios (fases 9 a 16).

### 2. Confira o lugar da oficina

1. Teste o jogo no computador do telão.
2. Veja se tem um aparelho para cada menina. Se não tiver, faça duplas. Se não tiver nenhum aparelho,
   só o telão, jogue com a turma toda: deixe elas irem sugerindo os comandos e monte no telão
   exatamente o que elas disserem, inclusive os erros.

## No dia da oficina

### 3. Prepare o telão

1. Abra o jogo no telão, sem apertar o botão de jogar.
2. Na engrenagem, ligue "Liberar todas as fases", só no telão.

### 4. Apresente o jogo

1. Diga: "Hoje vocês vão aprender a programar. Programar é escrever instruções para uma máquina, e a
   máquina faz exatamente o que está escrito, nem mais nem menos: se a instrução estiver errada, ela
   erra junto, porque ela não sabe o que vocês quiseram dizer, só o que vocês escreveram. Nesse jogo, a
   máquina é um carro, e tudo o que vocês fizerem aqui é programação de verdade, com as mesmas ideias
   que se usa para programar um aplicativo ou um site."
2. (Opcional) Brincadeira da porta: peça para a turma te dar instruções para chegar na porta e siga ao
   pé da letra ("anda" é um passo só, e se ninguém mandar virar, você anda até a parede). Feche com:
   "É assim que o computador funciona."
3. Peça para todas abrirem o jogo e apertarem o botão rosa. Aperte no telão também.
4. Leia em voz alta, no telão, os balões do tutorial, enquanto elas avançam junto.

### 5. Fase 1

1. Diga: "Levem o carro até a bandeira. Cada Andar anda uma casa."
2. Deixe tentar.
3. Mostre a solução e diga: "Cada casa precisou do seu próprio Andar, porque o computador não pula
   etapas nem completa o que ficou faltando. Ele faz só o que está escrito, e é assim em qualquer
   programa."

**Solução (7):** 7 Andar.

<img src="imagens/solucoes/fase-1.png" alt="A solução da fase 1 montada na barra">

### 6. Fase 2

1. Diga: "Agora tem uma curva. Esquerda e direita são do carro, não da tela."
2. Deixe tentar.
3. Se virar para o lado errado: "Imagine que você está dentro do carro."
4. Mostre a solução e diga: "O carro vira para o lado dele, porque é ele que está seguindo as
   instruções. Na programação é igual: a instrução vale do ponto de vista de quem executa, e não de
   quem está olhando."

**Solução (11):** 6 Andar, Esquerda, 4 Andar.

<img src="imagens/solucoes/fase-2.png" alt="A solução da fase 2 montada na barra">

### 7. Fase 3

1. Diga: "Mais uma reta." Não fale do limite.
2. Deixe tentar. Muitas vão usar 12 Andar e o jogo vai avisar que passou do limite de 2.
3. **Pare a turma** e diga: "Doze Andar funcionam, mas quem programa de verdade procura o jeito mais
   curto de fazer a mesma coisa, porque cada instrução a mais é mais trabalho para escrever e mais
   trabalho para a máquina. Quando a mesma instrução se repete, a gente usa o Repetir, que roda o que
   estiver dentro dele quantas vezes a gente escolher."
4. Monte no telão: Repetir, depois Andar (cai dentro), depois o + até 12.

**Solução (2):** Repetir 12× [Andar].

<img src="imagens/solucoes/fase-3.png" alt="A solução da fase 3 montada na barra">

### 8. Fase 4

1. Diga: "Uma escadinha. Procurem o pedaço que se repete."
2. Deixe tentar.
3. Se travar: "Um Repetir pode ter mais de um comando dentro."
4. Mostre a solução e diga: "Tudo o que está dentro do Repetir roda junto, na ordem, a cada volta,
   então um degrau inteiro vira uma instrução só."

**Solução (5):** Repetir 6× [Andar, Esquerda, Andar, Direita].

<img src="imagens/solucoes/fase-4.png" alt="A solução da fase 4 montada na barra">

### 9. Fase 5

1. Diga: "Três retas. Como usar o Repetir aqui?"
2. Deixe tentar.
3. Se o Direita caiu dentro do Repetir: para sair do bloco, clique na barra, fora dele.
4. Mostre a solução.

**Solução (8):** Repetir 6× [Andar], Direita, Repetir 5× [Andar], Esquerda, Repetir 5× [Andar].

<img src="imagens/solucoes/fase-5.png" alt="A solução da fase 5 montada na barra">

### 10. Fase 6

1. Diga: "Agora tem semáforo, e a cor do sinal é sorteada: vocês só descobrem a cor quando o carro
   chega nele. O Repetir sumiu nessa fase, de propósito."
2. Leia junto os balões do tutorial (Se, Esperar e a faixa).
3. Deixe tentar.
4. No primeiro "Chegou, mas foi sorte!", **pare a turma** e diga: "O programa chegou dessa vez, mas o
   jogo testou com todas as cores de sinal e ele não funcionou em todas. Um programa de verdade precisa
   dar certo em todos os casos, e não só no caso que apareceu agora, já que quem escreve o programa
   não sabe o que vai acontecer na hora em que ele rodar. O Se resolve isso, porque ele olha o sinal na
   hora: se estiver vermelho, o carro faz o que está dentro dele, que aqui é o Esperar."
5. Diga também: "Furar o sinal é passar da faixa no vermelho. Virar e esperar na casa do sinal pode."
6. Mostre a solução.

**Solução (18):** 3 Andar, Se [Esperar], 3 Andar, Se [Esperar], 3 Andar, Se [Esperar], 3 Andar.

<img src="imagens/solucoes/fase-6-1.png" alt="A solução da fase 6 montada na barra, parte 1 de 2">
<img src="imagens/solucoes/fase-6-2.png" alt="A solução da fase 6 montada na barra, parte 2 de 2">

### 11. Fase 7

1. Diga: "A mesma pista, agora com Repetir e limite de 4."
2. Deixe tentar.
3. Se travar: "Numa casa sem semáforo, o Se não faz nada. E se o carro olhasse o sinal em toda casa?"
4. Monte no telão: Repetir com o + até 12, Se (cai dentro do Repetir), Esperar (cai dentro do Se),
   clique no espaço vazio do Repetir e Andar.
5. Diga: "De 18 instruções para 4, fazendo a mesma coisa. E o programa continua dando certo em todos
   os casos, porque o carro olha o sinal em toda casa e decide sozinho se precisa esperar."

**Solução (4):** Repetir 12× [Se [Esperar], Andar].

<img src="imagens/solucoes/fase-7.png" alt="A solução da fase 7 montada na barra">

### 12. Fase 8

1. Diga: "Última fase da aula. Usem tudo o que aprenderam."
2. Deixe tentar.
3. Se travar: "Lembrem do jeito da fase 7."
4. Mostre as duas soluções e diga: "As duas funcionam, mas a segunda usa menos comandos, porque
   resolve as duas retas do mesmo jeito da fase 7."

**Solução (11):** 2 Andar, Se [Esperar], Repetir 3× [Andar], Esquerda, Repetir 4× [Se [Esperar],
Andar].

<img src="imagens/solucoes/fase-8-solucao-1.png" alt="A solução da fase 8 com 11 comandos montada na barra">

**Solução mais curta (9):** Repetir 5× [Se [Esperar], Andar], Esquerda, Repetir 4× [Se [Esperar],
Andar].

<img src="imagens/solucoes/fase-8-solucao-2.png" alt="A solução da fase 8 com 9 comandos montada na barra">

### 13. Feche a aula

1. Diga: "Vocês programaram de verdade hoje. Viram que a máquina faz exatamente o que está escrito,
   então o programa precisa ter cada instrução certa, na ordem certa. Viram que um bom programa usa só
   as instruções necessárias, e que o Repetir ajuda nisso. E viram que um programa precisa funcionar
   em todos os casos, e que o Se é o jeito de ele decidir na hora o que fazer. Todo programa, de
   qualquer aplicativo que vocês usam, é feito com essas mesmas ideias."
2. Sobrou tempo: passo 14. Não sobrou: passo 15.

### 14. Desafios (só se sobrar tempo)

1. Diga: "Agora é desafio: mais 8 fases, bem mais difíceis, e ninguém precisa terminar. Vamos ver quem
   vai mais longe!"
2. Mostre a seta que aparece no fim da trilha de fases depois da fase 8.
3. Ajude menos do que na aula. Se pedirem uma ideia, use a lista abaixo.
4. Se alguém passar da 16, deixe ela mostrar a tela de parabéns antes de apertar o botão, porque ele
   volta para o começo do jogo e apaga as estrelas.

- **Fase 9, escada de degraus maiores.** Solução (7): Repetir 4× [Andar, Andar, Esquerda, Andar,
  Andar, Direita].
  <img src="imagens/solucoes/fase-9.png" alt="A solução da fase 9 montada na barra">
- **Fase 10, o caminho mais curto em casas gasta mais comandos.** Solução (10): Andar, Direita,
  Repetir 6× [Andar], Esquerda, Repetir 10× [Andar], Esquerda, Repetir 3× [Andar].
  <img src="imagens/solucoes/fase-10.png" alt="A solução da fase 10 montada na barra">
- **Fase 11, Repetir dentro de Repetir.** Solução (13): Repetir 3× [Repetir 7× [Andar], Esquerda,
  Repetir 2× [Andar], Esquerda, Repetir 7× [Andar], Direita, Repetir 2× [Andar], Direita].
  <img src="imagens/solucoes/fase-11-1.png" alt="A solução da fase 11 montada na barra, parte 1 de 2">
  <img src="imagens/solucoes/fase-11-2.png" alt="A solução da fase 11 montada na barra, parte 2 de 2">
- **Fase 12, sinal na esquina: virar, olhar o sinal e só então andar.** Solução (11): Repetir 3×
  [Andar], Se [Esperar], Repetir 4× [Andar], Esquerda, Se [Esperar], Repetir 5× [Andar].
  <img src="imagens/solucoes/fase-12-1.png" alt="A solução da fase 12 montada na barra, parte 1 de 2">
  <img src="imagens/solucoes/fase-12-2.png" alt="A solução da fase 12 montada na barra, parte 2 de 2">
- **Fase 13, a avenida com três sinais sai mais barata que a volta sem nenhum.** Solução (7): Repetir
  3× [Andar], Esquerda, Repetir 7× [Se [Esperar], Andar].
  <img src="imagens/solucoes/fase-13.png" alt="A solução da fase 13 montada na barra">
- **Fase 14, uma cidade com um caminho que se repete.** Solução (7): Repetir 4× [Repetir 3× [Andar],
  Esquerda, Repetir 2× [Andar], Direita].
  <img src="imagens/solucoes/fase-14.png" alt="A solução da fase 14 montada na barra">
- **Fase 15, escada com um sinal em cada esquina.** Solução (9): Repetir 3× [Repetir 4× [Andar],
  Esquerda, Se [Esperar], Repetir 2× [Andar], Direita].
  <img src="imagens/solucoes/fase-15.png" alt="A solução da fase 15 montada na barra">
- **Fase 16, junta tudo.** Solução (17): Repetir 2× [Repetir 13× [Andar], Direita, Repetir 2× [Andar],
  Direita, Repetir 13× [Andar], Esquerda, Repetir 2× [Andar], Esquerda], Repetir 13× [Se [Esperar],
  Andar].
  <img src="imagens/solucoes/fase-16-1.png" alt="A solução da fase 16 montada na barra, parte 1 de 2">
  <img src="imagens/solucoes/fase-16-2.png" alt="A solução da fase 16 montada na barra, parte 2 de 2">

### 15. Encerramento

1. Se teve desafio, pergunte quem foi mais longe e comemore.
2. Diga: "O jogo continua no ar: brunagcd.github.io/womantech."
