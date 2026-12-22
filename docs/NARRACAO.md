# Narrações — Vila da Paz

> Texto final de todas as narrações. Fonte única: este arquivo é copiado para `server/src/game/narration.ts` e enviado aos clientes como `{ id, title, paragraphs[], artKey }`.  
> Parâmetros entre colchetes (`[Nome]`, `[Papel]`) são interpolados pelo servidor.

---

## 1. Prólogo (4 slides)

### `prologo_1` — A Vila da Paz · artKey `prologo_1`
Havia, entre as montanhas, um lugar chamado Vila da Paz. Não porque a dor não chegasse até lá — mas porque todos haviam jurado, diante do altar, nunca pronunciar o nome dela em voz alta. As casas eram de pedra. O sino tocava às seis. E o pão do Padeiro era o único relógio que a vila precisava.

### `prologo_2` — A manhã em que tudo mudou · artKey `prologo_2`
Até aquela manhã. O sino tocou tarde. O pão não cresceu. E a porta da casa na esquina amanheceu aberta, balançando ao vento como uma boca que já não sabia o que dizer. Dentro, ninguém. Sobre a mesa, um copo ainda pela metade. Na lama do quintal, pegadas que iam até a praça — e não voltavam.

### `prologo_3` — O homem que enxerga · artKey `prologo_3`
Dizem que, entre os moradores, há um homem que vê o que os outros desviam os olhos. Um homem que passou a vida inteira observando portas, sombras e mentiras. E dizem também que, naquela noite, alguém caminhou entre as casas sem fazer barulho. Alguém que conhece cada tábua, cada segredo, cada sono.

### `prologo_4` — O julgamento · artKey `prologo_4`
A vila se reuniu na praça. Ninguém confia em ninguém. Um deles carrega uma faca. Um deles carrega a verdade. E todos os outros só têm a própria voz — e o medo de errar. Que comece o julgamento. Que a noite tenha piedade de nós.

---

## 2. Noite

### `noite_1` — O Presságio · artKey `noite`
A primeira noite é a mais longa. As portas se fecham. As velas se apagam. Mas ninguém dorme de verdade. Em algum lugar, uma faca é afiada contra a pedra. Em outro, um homem acende uma lanterna e observa. A vila prende a respiração. Amanhã, alguém será lembrado — ou esquecido para sempre.

### `noite_comum` · artKey `noite`
A lua se esconde atrás da serra. Um a um, os lampiões se apagam. No silêncio, cada tábua range como um aviso. Você ouve passos. Eles param. Depois continuam — mais perto. A vila está nas mãos de quem não tem medo do escuro.

---

## 3. Amanhecer

### `amanhecer_vazio` — Noite 1 sem vítima · artKey `amanhecer_vazio`
A noite passou sem sangue. Ninguém morreu. Mas algo mudou: há olheiras em cada rosto, e os olhares já não se cruzam como antes. A faca ainda está limpa. Por enquanto.

### `amanhecer_vitima` — Vítima aldeão · artKey `amanhecer_vitima`
O galo cantou tarde demais. Quando o sol enfim subiu, a vila encontrou a porta de [Nome] aberta. Dentro, o silêncio. Sobre a mesa, um copo ainda pela metade. E na lama do quintal, pegadas que iam até a praça — e não voltavam. [Nome] era apenas um [Papel]. Não era o assassino. E agora a vila tem uma dívida a mais com a escuridão.

### `amanhecer_detetive` — Vítima Detetive · artKey `amanhecer_vitima`
O galo cantou tarde demais. A porta de [Nome] estava aberta. Sobre a mesa, uma lanterna ainda acesa — e um caderno com nomes riscados um a um. A vila não entendeu o que perdeu até ver o silêncio nos olhos de quem o encontrou. [Nome] era o Detetive. E agora, sem ninguém para enxergar o escuro, a noite já não precisa mais se esconder.

---

## 4. Investigação (privado do Detetive)

### `investigacao_inocente` · artKey `noite`
Você observou [Nome] pela fresta. A respiração calma, os gestos de sempre. Não há sangue nas mãos dele. Não esta noite.

### `investigacao_assassino` · artKey `noite`
Você observou [Nome]. E viu: a luz da vela refletindo em algo que não deveria estar ali. Uma lâmina. Um sorriso. Você encontrou o assassino — agora precisa viver o suficiente para falar.

---

## 5. Dia

### `discussao` · artKey `discussao`
A praça está em silêncio. Alguém aqui sabe. Alguém aqui viu. Alguém aqui mentiu. Olhe nos olhos de cada um. Pergunte. Duvide. Porque hoje a vila precisa escolher em quem confiar — antes que a noite escolha por vocês.

### `votacao` · artKey `votacao`
Chegou a hora. Um por um, os dedos se levantam. Não há juiz, não há tribunal. Só o medo e a memória do que viram. Que a vila decida — e que Deus tenha piedade de quem ela condenar.

---

## 6. Resultado da votação

### `voto_empate` · artKey `votacao`
Ninguém teve coragem de apontar. Ou todos tiveram medo. A praça se dissolveu em murmúrios, e a noite caiu mais cedo do que o costume. O assassino agradeceu em silêncio.

### `voto_aldeao` · artKey `votacao`
A vila apontou. A vila condenou. E a vila errou. [Nome] morreu com o nome de [Papel] nos lábios e o espanto nos olhos. A praça se esvaziou em silêncio. Em algum lugar, uma porta se fechou devagar. O assassino ainda está aqui — e agora ri sozinho no escuro.

### `voto_detetive` · artKey `votacao`
A vila levantou as mãos contra o único homem que podia salvá-la. [Nome] não lutou. Olhou para cada rosto, um por um, como quem guarda uma imagem para depois. E então a luz se apagou. A vila da Paz acabara de entregar a própria chave ao assassino.

### `voto_assassino` · artKey `votacao`
O silêncio durou o tempo de uma respiração. Depois, o grito. [Nome] não negou. Não correu. Apenas sorriu — e o sorriso era pior que a faca. A vila da Paz tinha, enfim, encontrado o mal que dormia entre suas paredes. Mas ninguém conseguiu dormir naquela noite. Porque agora sabiam do que eram capazes.

---

## 7. Apontamento do Detetive

### `acusacao_certa` · artKey `acusacao`
O detetive se levantou. A praça inteira se calou. Ele não tinha exércitos, não tinha provas nas mãos — só a certeza de quem viu o que não devia. "Foi ele." E, pela primeira vez em muitos dias, o assassino sentiu medo. [Nome] tentou correr. A vila já não deixou. A verdade, quando enfim dita em voz alta, tem o peso de uma sentença.

### `acusacao_errada` · artKey `acusacao`
O dedo do detetive apontou. O silêncio se rompeu em risos. Depois, em fúria. [Nome] era inocente — e a vila viu, naquele gesto, apenas um homem desesperado. O detetive baixou a mão. Tinha acabado de entregar a própria identidade ao inimigo. Escondido entre os rostos, o assassino sorriu. Agora sabia exatamente quem matar.

---

## 8. Finais

### `fim_vila` — Vitória da Vila · artKey `vitoria_vila`
Ao amanhecer, a vila da Paz enterrou o assassino fora dos muros. O sino voltou a tocar às seis. O pão voltou a crescer. Mas há noites em que o vento ainda traz o som de uma faca sendo afiada — e ninguém, em toda a vila, tem coragem de dizer que ouviu.

### `fim_detetive` — Vitória do Detetive · artKey `vitoria_detetive`
Chamaram-no de louco. De desconfiado. De estranho. Mas foi ele quem viu. Foi ele quem apontou. E foi a sua voz que devolveu o amanhecer à vila da Paz. Que os poetas cantem o nome de [Nome], o detetive — o homem que enxergou o escuro.

### `fim_assassino_detetive` — Assassino matou o Detetive · artKey `vitoria_assassino`
A vila da Paz nunca mais amanheceu igual. As portas ficaram abertas. O sino parou de tocar. O pão nunca mais cresceu. Dizem que o assassino ainda caminha entre as casas vazias, à espera de que outra vila se esqueça de trancar a porta. Ele não venceu pela força. Venceu porque a vila o deixou vencer.

### `fim_assassino_voto` — A vila condenou o Detetive · artKey `vitoria_assassino`
O sino tocou uma última vez, e não era para chamar ninguém à capela. A vila havia condenado o próprio protetor — e o assassino nem precisou sujar as mãos. Dizem que ele deixou a faca na praça, como quem devolve algo que não vai mais usar. A Vila da Paz dormiu em silêncio. E o silêncio era dele.

### `fim_assassino_tempo` — O Assassino escapou · artKey `vitoria_assassino`
A lua cheia passou. E o nome do assassino nunca saiu de boca alguma. A vila da Paz cansou de ter medo — e o medo, quando cansa, vira silêncio. O assassino escapou entre os dedos da justiça. E levou a luz embora.

---

## 9. Cartas de papel

### `role_detetive` — DETETIVE · artKey `role_detetive`
Você sempre foi o estranho da vila: o que repara onde os outros desviam os olhos. Toda noite, escolha uma pessoa para observar. Se for inocente, você saberá. Se for o assassino, terá a certeza que vale uma vida. Durante o dia, você é o único que pode **APONTAR** — e encerrar o pesadelo com uma palavra. Mas cuidado: se apontar errado, a vila inteira saberá quem você é. E o assassino também.

### `role_assassino` — ASSASSINO · artKey `role_assassino`
Você sorriu pela última vez na manhã em que o sino tocou tarde. Desde então, cada rosto na praça é uma máscara — e a sua é a melhor de todas. Toda noite, escolha quem não verá o próximo amanhecer. Não é a vila que você precisa vencer: é o detetive. Se a lâmina encontrar o coração certo, a Vila da Paz será sua. Fale pouco. Ouça muito. E nunca deixe que percebam o quanto você gosta de observar.

### Aldeões (modelo) · artKey `role_<papel>`
Você é o [PAPEL]. [Frase]. Não tem poderes nem segredos — só a sua voz, o seu voto e o que viu. A vila precisa descobrir o assassino. E você precisa decidir em quem confiar. Lembre-se: o assassino também vota. E também sabe mentir.

| Papel | artKey | Frase |
|---|---|---|
| Padeiro | `role_padeiro` | "Sabe quem sai de casa antes do sol." |
| Pastor | `role_pastor` | "Guia as ovelhas. E observa os lobos." |
| Camponês | `role_campones` | "Trabalha a terra. Ouve o que ela conta." |
| Ferreiro | `role_ferreiro` | "Conhece o peso do ferro. E o som de uma lâmina." |
| Curandeira | `role_curandeira` | "Cura feridas. Reconhece as que foram feitas por mãos humanas." |
| Taverneiro | `role_taverneiro` | "Ouve tudo. Diz metade." |
| Moleiro | `role_moleiro` | "Vê quem passa pela estrada. E quem volta tarde." |
| Tecelã | `role_tecela` | "Fia histórias. E desfia mentiras." |
| Lenhador | `role_lenhador` | "Entra na mata. Sabe o que se esconde nela." |
| Pescador | `role_pescador` | "Lê o rio. E os olhos de quem mente." |
| Boticário | `role_boticario` | "Conhece venenos. E por isso todos desconfiam dele." |
| Lavadeira | `role_lavadeira` | "Lava a roupa da vila. E as manchas que ninguém quer explicar." |

---

## 10. Falas dos bots (praça)

Frases curtas publicadas como opinião/reação. `[X]` é substituído pelo nome do alvo.

### Desconfiança (`distrust`)
- "Tem algo de errado com [X]. Não sei explicar, mas sinto."
- "Não confio em [X]. Desculpa."
- "[X] está quieto demais para quem não deve nada."
- "Eu vi [X] olhando demais para a porta da capela."
- "Se eu tivesse que apostar, apostaria em [X]."
- "[X] mudou de assunto rápido demais quando o nome do crime apareceu."
- "O jeito de [X] falar me arrepia."
- "Acho que [X] sabe mais do que diz."
- "Fique de olho em [X]. Só isso."

### Confiança (`trust`)
- "Eu confio em [X]. Por enquanto."
- "[X] não tem cara de quem carrega uma faca."
- "Se [X] for o assassino, eu juro que nunca mais durmo."
- "Deixem [X] em paz. Ele está tão perdido quanto nós."
- "Não vejo mal em [X]."
- "Prefiro ouvir [X] do que acusar."

### Defesa (quando o bot é acusado)
- "Eu? Eu estava em casa a noite toda. Como todo mundo aqui."
- "Apontar para mim é fácil. Difícil é olhar para quem está calado."
- "Se eu fosse o assassino, vocês já estariam mortos."
- "Tudo bem. Desconfiem de mim. Mas não esqueçam de quem não fala nada."

### Assassino bot blefando (declaração de Detetive)
- "Chega. Eu sou o Detetive. E já sei quem é o assassino."
- "Podem me odiar depois. Sou o Detetive, e [X] é quem vocês procuram."
