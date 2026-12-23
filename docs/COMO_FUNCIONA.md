# Como funciona o jogo — Vila da Paz

> Guia para jogadores e para a tela de "Como jogar" do app.

## 1. A ideia

Na **Vila da Paz**, um crime aconteceu e o assassino está entre os moradores. Cada jogador recebe um papel secreto:

- **1 Assassino** — quer matar o Detetive.
- **1 Detetive** — quer descobrir e apontar o Assassino.
- **Todos os outros** — aldeões comuns (Padeiro, Pastor, Camponês, Ferreiro, Curandeira…). Eles não têm poderes: só têm a voz, a opinião e o voto.

Ninguém sabe o papel de ninguém. Ganha quem descobrir o Assassino — ou quem conseguir enganar a vila até o fim.

## 2. Papéis

| Papel | O que faz | Como ganha |
|---|---|---|
| **Assassino** | Toda noite (a partir da 2ª) escolhe alguém para matar. De dia, finge ser aldeão. | O Detetive morre — pela faca dele ou condenado pela vila por engano |
| **Detetive** | Toda noite investiga 1 pessoa e descobre se é INOCENTE ou o ASSASSINO. De dia, é o único que pode **APONTAR**. | Aponta o Assassino corretamente |
| **Aldeão** (Padeiro, Pastor, Camponês, Ferreiro, Curandeira, Taverneiro, Moleiro, Tecelã, Lenhador, Pescador, Boticário, Lavadeira) | Não tem poder. Durante o dia pode **opinar** (marcar "desconfio" ou "confio") e **votar**. | A vila condena o Assassino na votação |

> O Detetive também pode blefar, esconder o papel ou mentir. O Assassino também pode fingir ser o Detetive. Só o Detetive de verdade tem o botão **APONTAR** — e o app nunca mostra o papel de ninguém antes do fim.

## 3. Entrando na partida

1. **Admin cria a sala** e recebe um **código de 6 caracteres** (ex.: `VDP4K9`).
2. Os outros abrem o app, digitam o **código**, escolhem um **nome** e um **avatar**.
3. Todos ficam no **lobby** aguardando. O admin vê a lista de jogadores e configura o ritmo (Rápido, Normal ou Longo) e o limite de noites.
4. Quando o admin toca em **Iniciar**, o jogo começa.

### Jogadores automáticos (bots)

- A partida precisa de **no mínimo 6 personagens**.
- Se houver menos de 6 jogadores humanos, o servidor completa a sala com **jogadores automáticos** até chegar a 6.
- Bots aparecem com um selo **Automático**, têm nome e avatar próprios, e podem receber qualquer papel (inclusive Assassino ou Detetive).
- Se houver 6 ou mais humanos, nenhum bot entra.
- O admin pode desligar o preenchimento com bots; nesse caso só inicia com 6 humanos ou mais.
- Máximo: **12 personagens** por partida.

## 4. Passo a passo de uma partida

### 4.1 Prólogo
Todos leem a história da Vila da Paz em 4 telas ilustradas: o sino que tocou tarde, a porta aberta, o homem que enxerga e a praça em silêncio. O texto só avança quando o admin clica; ele também pode voltar ao capítulo anterior. Toque nos parágrafos para revelá-los e leia com calma.

### 4.2 Revelação do papel
Cada jogador abre sua própria carta e vê **apenas o seu papel** e o que deve fazer. Ao fechar, o papel fica guardado no aparelho (botão "Guardar segredo").

### 4.3 Noite 1 — A Noite do Presságio
- **Ninguém morre** nesta noite.
- O **Detetive** escolhe uma pessoa para observar e recebe em segredo: `INOCENTE` ou `ASSASSINO`.
- O **Assassino** ainda não age: apenas espera, com a faca sendo afiada.
- Os **aldeões** dormem (veem a narração da noite).

### 4.4 Amanhecer
Todos veem a narração do amanhecer; o texto só avança quando o admin clica. O Detetive recebe o resultado da investigação em particular (só se estiver vivo).

### 4.5 Discussão
- Abre um cronômetro. Todos conversam (por voz, pessoalmente ou por chamada) e podem **Acusar** (desconfiar) ou **Defender** (confiar) outro morador, escrevendo uma mensagem curta que aparece no feed "Vozes da Praça" durante a discussão e também na votação. A opinião é pública, mas não obriga o voto; limite de 3 por jogador por dia.
- Qualquer um pode tocar em **"Sou o Detetive"** para se declarar publicamente (verdade ou blefe).
- **O Detetive** tem um botão exclusivo e vermelho: **APONTAR**.
  - **Acertou o Assassino:** a vila vence na hora, e o Detetive é o herói.
  - **Errou:** o Detetive é revelado como Detetive para todos, perde o direito de apontar, e a votação do dia continua. Se o Assassino não for condenado nesse mesmo dia, à noite ele mata o Detetive.
  - Só pode ser usado **uma vez por partida**.

### 4.6 Votação
- Todos os vivos votam em alguém (ou se abstêm). O voto fica oculto até o fim do tempo.
- **Maioria simples** condena. **Empate** = ninguém morre e a noite cai.
- O papel do condenado é revelado:
  - **Assassino** → a vila vence.
  - **Detetive** → o Assassino vence (a vila matou quem podia salvá-la).
  - **Aldeão** → o jogo continua para a próxima noite.

### 4.7 Noites seguintes
A cada nova noite:
- O **Assassino** escolhe quem morrerá. Se acertar o Detetive, vence na hora.
- O **Detetive** investiga mais uma pessoa.
- Ao amanhecer, a vila descobre quem morreu (e o papel de aldeão dele), ou o jogo termina.

O ciclo **Noite → Amanhecer → Discussão → Votação** continua até alguém vencer ou até o limite de noites (padrão: 6). Se o limite chegar sem solução, o Assassino escapa e vence.

## 5. Como se ganha (resumo)

| Vencedor | Situação |
|---|---|
| **Vila** | O Assassino é condenado pela votação |
| **Detetive** | O Detetive aponta o Assassino corretamente |
| **Assassino** | O Detetive morre (à noite ou condenado por engano) |
| **Assassino** | O limite de noites termina sem ninguém ser descoberto |

## 6. Dicas

- **Aldeões:** observe quem acusa rápido demais, quem muda de assunto, quem nunca opina. O Assassino também vota e também mente.
- **Detetive:** você não precisa dizer que é o Detetive. Investigue, limpe inocentes em silêncio e só aponte quando tiver certeza — ou quando o risco valer a pena.
- **Assassino:** fale pouco, ouça muito e descubra quem está observando demais. Matar aldeões reduz a vila; matar o Detetive encerra o jogo.
- **Todos:** o empate não salva ninguém — só entrega mais uma noite ao Assassino.

## 7. Perguntas frequentes

**E se o Detetive investigar o Assassino na mesma noite em que for morto?**  
O Detetive descobre, mas não vive para contar: o Assassino vence. "Descobriu tarde demais."

**E se a vila votar no Detetive?**  
O Assassino vence. A vila matou o próprio protetor.

**E se o Assassino não escolher ninguém no tempo?**  
Ninguém morre naquela noite.

**E se o Detetive não escolher ninguém no tempo?**  
Ele não investiga naquela noite.

**E se o voto empatar?**  
Ninguém é eliminado e a noite começa.

**E se eu cair da conexão?**  
Ao voltar, o app reconecta pelo token salvo e você retoma de onde estava. Se você morreu enquanto isso, entra como espectador.

**E se o admin sair?**  
No lobby, o comando passa para o próximo jogador. Durante a partida, os cronômetros seguem sozinhos.

**Quem pode apontar?**  
Somente o Detetive, uma vez por partida, durante a Discussão. Os outros papéis só opinam e votam.

**Bots trapaceiam?**  
Não. O cérebro dos bots roda no servidor e recebe apenas a mesma informação que um humano receberia (o próprio papel e os resultados privados dele).
