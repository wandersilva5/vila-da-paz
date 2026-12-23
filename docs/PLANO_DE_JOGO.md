# Plano de jogo — Vila da Paz

> **Assassino, Detetive e Vítima** · Android (Flutter) + servidor Node/TypeScript/Socket.IO.  
> Documento de game design. Para a explicação voltada ao jogador, veja [COMO_FUNCIONA.md](COMO_FUNCIONA.md).

---

## 1. Visão geral

| Item | Definição |
|---|---|
| Gênero | Dedução social / party game (estilo Mafia/Werewolf, com regra própria) |
| Plataforma | Android (Flutter), retrato, 1 celular por jogador |
| Jogadores | **6 a 12 personagens por partida** (mínimo 6; 1 a 12 humanos; bots completam até 6) |
| Duração | 10–15 min por partida |
| Tom | Suspense folk-horror: vila isolada, noite, névoa, vela, faca, sino |
| Sessão | Código da sala + nome + avatar (sem cadastro) |
| Admin | Quem criou a sala; joga junto e controla configurações, início e avanço de narração |
| Stack | Flutter 3.27 (Android) + Node 20/TypeScript + Socket.IO (servidor autoritativo) |

**Pitch:** na Vila da Paz, um crime aconteceu. Entre os moradores há **um Assassino** e **um Detetive**; todos os outros são aldeões que só têm a voz e o voto. A vila vence se condenar o Assassino pela votação. O Detetive vence se descobrir e apontar o Assassino. O Assassino vence se matar o Detetive. Ninguém sabe o papel de ninguém.

---

## 2. Pilares de design

1. **Informação é poder.** Papéis e ações noturnas são secretos e vivem só no servidor; o app nunca entrega o papel de outro jogador.
2. **Falar é jogar.** O coração da partida é a discussão. O app dá cronômetro, opiniões públicas e votação — a conversa acontece por voz ou pessoalmente.
3. **Cada papel tem um verbo.** O Assassino **mata**, o Detetive **investiga e aponta**, os aldeões **opinam e votam**. Nenhum aldeão tem poder mecânico.
4. **Sempre dá para jogar.** Com menos de 6 humanos, bots completam a mesa; a partida nunca fica vazia ou travada.
5. **Atmosfera antes de tudo.** Narração literária, arte sombria e transições lentas criam o suspense que faz a dedução valer a pena.

---

## 3. Papéis

### 3.1 Distribuição

Para **N** personagens na partida (6 ≤ N ≤ 12):

- **1 Assassino**
- **1 Detetive**
- **N − 2 Aldeões**, com papéis únicos sorteados sem repetição entre: Padeiro, Pastor, Camponês, Ferreiro, Curandeira, Taverneiro, Moleiro, Tecelã, Lenhador, Pescador, Boticário, Lavadeira.

O sorteio usa aleatoriedade criptográfica (`crypto.randomInt`) e inclui humanos e bots igualmente. Todos os papéis são secretos: cada jogador recebe apenas o seu.

### 3.2 Cartas de papel (texto exibido na revelação)

**DETETIVE** — *"Você sempre foi o estranho da vila: o que repara onde os outros desviam os olhos."*  
Toda noite, escolha uma pessoa para observar. Se for inocente, você saberá. Se for o assassino, terá a certeza que vale uma vida. Durante o dia, você é o único que pode **APONTAR** — e encerrar o pesadelo com uma palavra. Mas cuidado: se apontar errado, a vila inteira saberá quem você é. E o assassino também.

**ASSASSINO** — *"Você sorriu pela última vez na manhã em que o sino tocou tarde."*  
Toda noite, escolha quem não verá o próximo amanhecer. Não é a vila que você precisa vencer: é o detetive. Se a lâmina encontrar o coração certo, a Vila da Paz será sua. Fale pouco. Ouça muito. E nunca deixe que percebam o quanto você gosta de observar.

**Aldeões** — modelo: *"Você é o [PAPEL]. [Frase]. Não tem poderes nem segredos — só a sua voz, o seu voto e o que viu. A vila precisa descobrir o assassino. E você precisa decidir em quem confiar. Lembre-se: o assassino também vota. E também sabe mentir."*

| Papel | Frase |
|---|---|
| Padeiro | "Sabe quem sai de casa antes do sol." |
| Pastor | "Guia as ovelhas. E observa os lobos." |
| Camponês | "Trabalha a terra. Ouve o que ela conta." |
| Ferreiro | "Conhece o peso do ferro. E o som de uma lâmina." |
| Curandeira | "Cura feridas. Reconhece as que foram feitas por mãos humanas." |
| Taverneiro | "Ouve tudo. Diz metade." |
| Moleiro | "Vê quem passa pela estrada. E quem volta tarde." |
| Tecelã | "Fia histórias. E desfia mentiras." |
| Lenhador | "Entra na mata. Sabe o que se esconde nela." |
| Pescador | "Lê o rio. E os olhos de quem mente." |
| Boticário | "Conhece venenos. E por isso todos desconfiam dele." |
| Lavadeira | "Lava a roupa da vila. E as manchas que ninguém quer explicar." |

---

## 4. Regras completas

### 4.1 Ciclo da partida

```
LOBBY → ROLE_REVEAL → PRÓLOGO → NOITE 1 (sem morte) → AMANHECER → DISCUSSÃO → VOTAÇÃO → RESOLUÇÃO
                                                                                       │
                                              ┌────────────────────────────────────────┘
                                              ▼
                                     NOITE n (mata + investiga) → AMANHECER → ... → FIM
```

| Fase | O que acontece | Ações | Duração padrão |
|---|---|---|---|
| **Lobby** | Jogadores entram; admin configura; bots são adicionados ao iniciar | entrar, configurar, iniciar | livre |
| **Revelação** | Cada jogador vê só o próprio papel e confirma | confirmar | até todos os humanos confirmarem (sem timer) |
| **Prólogo** | 4 slides de narração com arte | admin avança/volta | manual (sem auto-avanço) |
| **Noite** | Ações secretas simultâneas | Assassino mata (n≥2); Detetive investiga | 30s |
| **Amanhecer** | Narração + vítima + resultado privado do Detetive | admin avança | manual (sem timer) |
| **Discussão** | Conversa, acusações/defesas com texto, declaração de Detetive, apontamento | acusar/defender, declarar-se, APONTAR | 150s (admin pode encerrar) |
| **Votação** | Todos os vivos votam; voto oculto até o fim | votar / abster | 45s |
| **Resolução** | Revela papel do condenado, narra e checa vitória | admin continua | manual (sem timer) |
| **Fim** | Vencedor, narração final, papéis revelados, revanche | jogar de novo | livre |

### 4.2 Noite 1 — "A Noite do Presságio"

- **Não há morte.** O Assassino não age (só vê a narração e espera).
- O **Detetive já investiga** uma pessoa viva (não a si mesmo) e recebe o resultado em segredo.
- Objetivo: evitar uma derrota por azar na primeira noite e dar material para o primeiro dia de discussão.

### 4.3 Noite comum (a partir da 2ª)

- **Assassino:** escolhe um jogador vivo (não a si mesmo) para matar. Tempo esgotado = ninguém morre.
- **Detetive:** escolhe um jogador vivo (não a si mesmo) para investigar. Tempo esgotado = não investiga.
- Ações são simultâneas e secretas.

**Ordem de resolução noturna:**
1. Calcula-se a investigação do Detetive.
2. Aplica-se a morte escolhida pelo Assassino.
3. Se o Detetive estiver morto → **Assassino vence** (mesmo que tenha investigado o Assassino na mesma noite: "descobriu tarde demais").
4. Se o Detetive estiver vivo → recebe o resultado (`INOCENTE` ou `ASSASSINO`).
5. Se a vítima for um aldeão → o papel dele é revelado no amanhecer.

### 4.4 Discussão (dia)

- Cronômetro visível para todos; o admin pode encerrar antes.
- **Acusar/Defender:** qualquer jogador vivo pode marcar outro como **"Acusar"** (desconfia) ou **"Defender"** (confia) e opcionalmente escrever uma mensagem curta (até 160 caracteres). O texto aparece no feed "Vozes da Praça" durante a discussão e na votação. É público e não obriga voto. Limite: 3 opiniões por jogador por dia. Os bots continuam publicando opiniões automaticamente.
- **Declarar-se Detetive:** qualquer jogador vivo pode tocar em "Sou o Detetive" uma vez por partida. É só uma declaração pública (verdade ou blefe) — não dá poder nenhum.
- **APONTAR (só o Detetive):** botão exclusivo, uma vez por partida, com dupla confirmação.
  - **Correto:** vitória imediata da vila com destaque para o Detetive.
  - **Errado:** o Detetive é publicamente revelado como Detetive, perde o direito de apontar e a votação do dia continua. Se o Assassino não for condenado nesse dia, à noite ele mata o Detetive revelado.
- Chat de texto livre: **opcional** (fase 2). A discussão principal é por voz/presencial; as mensagens de acusação/defesa ficam registradas no feed da praça e da votação.

### 4.5 Votação

- Todos os jogadores vivos votam em alguém vivo (não em si mesmos) ou se abstêm.
- Votos ficam ocultos até o fim do tempo; depois são revelados com animação.
- **Maioria simples** dos votos depositados condena. **Empate** = ninguém é eliminado e a noite cai.
- Voto não depositado no tempo = abstenção.

### 4.6 Condições de vitória

| Vencedor | Condição | Narração |
|---|---|---|
| **Vila** | Assassino condenado pela votação | `fim_vila` |
| **Detetive** (herói da vila) | Apontamento correto | `fim_detetive` |
| **Assassino** | Detetive morto à noite | `fim_assassino_detetive` |
| **Assassino** | Detetive condenado pela vila | `fim_assassino_detetive` (variante `fim_assassino_voto`) |
| **Assassino** | Limite de noites atingido sem solução (padrão 6; 0 = sem limite) | `fim_assassino_tempo` |

Checagem após cada resolução, nesta ordem: apontamento → morte noturna → votação → limite de noites.

### 4.7 Regras de sessão

- **Código da sala:** 6 caracteres do alfabeto sem ambíguos (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`). Expira após 2h de inatividade.
- **Nome:** 2–20 caracteres, sem duplicidade na sala (sufixo numérico automático se repetir).
- **Reconexão:** token aleatório de 128 bits salvo no aparelho (`shared_preferences`). Ao voltar, o jogador retoma o estado atual; se morreu, entra como espectador.
- **Host:** sai no lobby → comando passa ao próximo jogador humano. Durante a partida, os timers seguem sozinhos e o avanço de narração vira automático.
- **Espectador:** jogador morto continua vendo estado público, narrações e resultado final; não opina, não vota, não age.
- **Revanche:** volta ao lobby com os mesmos humanos (bots são removidos e recriados no próximo início), todos vivos e papéis re-sorteados.
- **Configurações do admin:**
  - Ritmo: **Rápido** (noite 20s / discussão 90s / voto 30s), **Normal** (30 / 150 / 45), **Longo** (45 / 240 / 60).
  - Limite de noites: 6 (padrão), 4–10 ou sem limite.
  - Preencher com bots: ligado (padrão) / desligado.
- **Início:** permitido com **1 humano ou mais** quando bots estão ligados (bots completam até 6). Com bots desligados, exige **6 humanos ou mais**. Nunca mais de 12 personagens.

---

## 5. Jogadores automáticos (bots)

> Regra nova e obrigatória: **mínimo de 6 personagens na partida**. Se os humanos não completarem 6, entram bots só para deixar a mesa mais interessante — e jogável.

### 5.1 Regras

- **Quando entram:** apenas no momento em que o admin toca em **Iniciar**. Não aparecem no lobby.
- **Quantos:** `bots = max(0, 6 − humanos)`, respeitando o máximo de 12. Com 6+ humanos, nenhum bot entra.
- **Quem pode ser:** os bots são jogadores completos. Entram no sorteio geral e podem receber **qualquer papel** — Assassino, Detetive ou aldeão. Isso permite até partidas solo (1 humano + 5 bots) e evita que o humano seja sempre Detetive/Assassino.
- **Identidade:** nomes temáticos (Anselmo, Benta, Ciro, Dália, Elias, Frida, Gideão, Helena, Ivo, Jana, Laurindo, Marta, Nuno, Olívia, Quirina, Rúben), avatar do catálogo e selo **Automático** visível para todos.
- **Sem trapaça:** o cérebro do bot roda no servidor e recebe somente a informação que um humano daquele papel receberia (o próprio papel, resultados privados e o estado público). As mesmas validações de ação se aplicam.
- **Rematch:** bots saem no retorno ao lobby e são recriados no próximo início (mantendo os mesmos nomes quando possível).
- **Desligar bots:** configuração da sala; nesse caso o botão Iniciar só habilita com 6+ humanos.

### 5.2 Comportamento

O bot tem um "cérebro" por papel, com relógio e aleatoriedade controlada (seed em testes):

**Aldeão bot**
- No início da discussão (entre 5% e 25% do tempo), publica **1 opinião**: "Desconfio" do mais suspeito ou "Confio" no mais confiável.
- Pontuação de suspeita (por jogador vivo, exceto ele mesmo): ruído aleatório `0–1,5`; `+2` se aquele jogador o acusou/desconfiou dele; `+1,5` se votou nele; `+1` por cada "Desconfio" recebido de terceiros; `+1` se votou em alguém depois inocentado publicamente; `−∞` para o Detetive publicamente revelado.
- **Voto:** no mais suspeito; 25% de chance de escolher aleatoriamente entre os 3 mais suspeitos.

**Detetive bot**
- À noite investiga um vivo (não ele mesmo), preferindo quem ainda não investigou.
- Se descobre o Assassino, usa **APONTAR** alguns segundos após o início da discussão seguinte.
- Se ainda não descobriu, age como aldeão (opina e vota), sem revelar o papel.

**Assassino bot**
- Noite 1: não age. Noites seguintes: escolhe a vítima por pontuação — `+3` para quem se declarou Detetive, `+2` para quem o acusou/desconfiou dele hoje, `+1,5` para quem votou nele, `+1` para quem publicou "Desconfio" nele, `+0,5` para quem muito ativo, `+0–1` aleatório. Nunca escolhe a si mesmo.
- De dia: finge ser aldeão. Nunca vota em si. Se estiver sendo muito acusado, desconfia de quem o acusou e pode (30%) se declarar Detetive para confundir. Se alguém se declarou Detetive, publica "Desconfio" dessa pessoa.

**Falas dos bots:** frases curtas e temáticas ("Tem algo de errado com [X]. Não sei explicar, mas sinto.", "Eu confio em [X]. Por enquanto.", "Se eu fosse o assassino, vocês já estariam mortos."). Lista completa em [NARRACAO.md](NARRACAO.md#10-falas-dos-bots-praça).

### 5.3 Ritmo e balanceamento

- Bots agem por agendamento no servidor (timers com jitter), nunca no cliente.
- Partidas 100% bot (simulação) devem terminar em até ~2 min sem intervenção.
- A simulação de balanceamento (item 10) roda com misturas de humanos/bots e reporta taxa de vitória por vencedor e por número de personagens.

---

## 6. Fluxo de telas

| Tela | Conteúdo principal |
|---|---|
| **Splash / Início** | Logo; **Criar sala**; campo **Entrar com código**; nome e avatar |
| **Entrar na sala** | Código (6 caracteres), nome, escolha de avatar, validação |
| **Lobby** | Código grande + compartilhar; lista de jogadores; configurações (admin); contagem "x/6 mínimo"; **Iniciar** |
| **Revelação de papel** | Carta em tela cheia com arte, nome do papel, texto e objetivo; "Guardar segredo" |
| **Prólogo** | 4 slides com arte e narração; parágrafos revelados por toque; admin avança/volta manualmente |
| **Noite** | Céu escuro animado; Assassino: grade de alvos; Detetive: grade de investigação; aldeão: "durma…" + narração |
| **Amanhecer** | Narração; vítima revelada (ou "noite sem sangue"); resultado privado do Detetive |
| **Discussão** | Anel de tempo; feed "Vozes da Praça"; grade de vivos; campo de mensagem; botões **Acusar**, **Defender**, **Sou o Detetive**, **APONTAR** (só Detetive) |
| **Votação** | Feed "Vozes da Praça"; grade de vivos; confirmação; "votos recebidos"; revelação animada; resultado |
| **Resolução** | Carta do condenado virada + narração + quem morreu |
| **Fim** | Vitória/derrota, narração final, todos os papéis revelados, **Jogar de novo** |
| **Espectador** | Estado público + selo "fantasma"; sem botões de ação |

Navegação dirigida pelo estado do servidor (`game:phase`): o cliente apenas renderiza a fase atual. Nenhum estado de jogo crítico vive no app.

---

## 7. Experiência e UI

- **Paleta:** fundo `#0B1418` (azul-petróleo profundo), superfícies `#12222A`, texto `#E8E1D0` (osso), destaque `#D99A3D` (âmbar de vela), alerta `#8E2C2C` (sangue seco), sucesso `#4F8A6B`.
- **Tipografia:** títulos em serifada dramática; corpo em sem serifa legível. Fontes empacotadas no app (sem dependência de rede).
- **Componentes:** `SceneArt` (resolve SVG placeholder ou imagem final pelo `artKey`), `NarrationPlayer` (título + parágrafos com fade e toque para avançar), `TimerRing`, `PlayerGrid`, `RoleCard` (flip 3D), `FogOverlay` (névoa animada), `VoteReveal`.
- **Animações:** transição de dia/noite (escurecer/clarear), névoa à deriva, vela tremulando, carta de papel virando, votos surgindo, faca riscando no apontamento.
- **Feedback:** vibração curta em ações críticas (seu voto, seu apontamento, sua morte) e no fim de fase; sons opcionais na fase 2 (sino, vento, faca).
- **Acessibilidade:** contraste alto, textos com tamanho ajustável, botões grandes (≥ 48dp), sem depender só de cor (ícones + rótulos), narração também em texto.
- **Tela "Como jogar":** resumo de [COMO_FUNCIONA.md](COMO_FUNCIONA.md) em 4 páginas dentro do app.

---

## 8. Narrativa

Todo o texto final está em [NARRACAO.md](NARRACAO.md):

- Prólogo em 4 slides (a Vila da Paz, a manhã em que tudo mudou, o homem que enxerga, o julgamento).
- Noite 1 ("O Presságio") e noite comum.
- Amanhecer: noite sem vítima, vítima aldeão, vítima Detetive.
- Investigação privada: inocente / assassino.
- Discussão, votação, empate, aldeão/detetive/assassino eliminados.
- Apontamento certo e errado.
- Quatro finais (vila, detetive, assassino por morte do detetive, assassino por tempo).
- Cartas de papel e falas dos bots.

**Entrega:** o servidor guarda as narrações em `server/src/game/narration.ts` e envia `{ id, title, paragraphs[], artKey }` para os clientes. Assim o texto pode ser ajustado sem recompilar o APK. Parâmetros como `[Nome]` e `[Papel]` são interpolados no servidor.

---

## 9. Arte

- **Estratégia:** todo cenário, carta e avatar é referenciado por um `artKey`. No início existem **SVGs placeholder** desenhados à mão em `app/assets/svg/<artKey>.svg`; quando a arte final chega, ela entra em `app/assets/images/<artKey>.webp` e o `AssetCatalog` passa a preferir a imagem final. Nenhuma tela muda.
- **Lista de artKeys, tamanhos e prompts:** [PROMPTS_IMAGENS.md](PROMPTS_IMAGENS.md).
- **Resumo dos assets:** 15 cenas em tela cheia (1080×1920), 14 cartas de papel (768×1024), 12 avatares (256×256) e o logo (512×512).
- **Estilo visual:** ilustração folk-horror sombria, vila europeia isolada do séc. XIX, névoa volumétrica, luar, paleta azul-petróleo + cinza-ardósia + âmbar de vela, silhuetas fortes, sem texto.

---

## 10. Balanceamento e testes

### 10.1 Probabilidades de referência (6 personagens, sem blefe)

- Noite 1: Detetive descobre o Assassino com `1/5 = 20%`; se descobrir, aponta no Dia 1 e vence.
- Noite n (n≥2): Assassino acerta o Detetive por sorte com `1/(vivos−1)`.
- A cada noite sem solução, a vila perde 1 aldeão; a votação pode condenar o Assassino (vila), o Detetive (assassino) ou um aldeão.
- O Detetive tende a levar vantagem na informação (investiga e elimina suspeitos); o Assassino compensa com leitura social e manipulação do voto.

### 10.2 Ajustes disponíveis (knobs)

- Noite 1 sem morte (ligado por padrão).
- Resultado da investigação: binário (padrão) ou pista ambígua (variação futura).
- Limite de noites (padrão 6; 0 = sem limite).
- Assassino recebe aviso "alguém esteve observando você" (desligado por padrão; variação futura).
- Agressividade dos bots (ruído e probabilidade de voto aleatório).

### 10.3 Testes

| Tipo | O que cobre |
|---|---|
| Unitário — papéis | Sempre 1 Assassino, 1 Detetive, N−2 aldeões únicos; bots incluídos no sorteio |
| Unitário — regras | Matriz de resolução: noite 1, morte de aldeão, morte do Detetive, investigação + morte na mesma noite, apontamento certo/errado, empate, voto no Detetive, limite de noites |
| Unitário — bots | Detetive bot aponta ao descobrir; Assassino bot prioriza quem se declarou Detetive; bot nunca vota em si; bot não acessa papel alheio |
| Integração (Socket.IO) | 1 humano + 5 bots joga até o fim; 6 clientes humanos; nenhum payload público contém papel alheio |
| Simulação | 10.000 partidas por faixa de personagens (6–12) e mistura de humanos/bots → taxa de vitória de cada vencedor |
| Flutter | Testes de widget das telas principais (lobby, revelação, noite, votação, fim) |

---

## 11. Roadmap

| Etapa | Entrega |
|---|---|
| **M0 — Fundação** | Corrigir ambiente (`ANDROID_HOME=C:\Android`, PATH com `F:\flutter\bin` e `C:\Android\platform-tools`); criar `server/` (Fastify + Socket.IO + TS) e `app/` (Flutter Android); tema; `AssetCatalog`; SVGs placeholder; docs |
| **M1 — Sala** | Criar/entrar por código, nome e avatar, lobby em tempo real, configurações, início pelo admin, preenchimento com bots, reconexão |
| **M2 — Núcleo** | Sorteio e revelação de papéis, prólogo, noite 1, investigação, amanhecer, discussão com opiniões/declaração, votação, resolução, loop |
| **M3 — Detetive e finais** | APONTAR (certo/errado), revelação do erro, condições de vitória, telas de fim, espectador, revanche |
| **M4 — Bots completos** | Cérebro dos três papéis, falas da praça, timings, selo "Automático", modo solo 1 humano + 5 bots |
| **M5 — Polimento** | Animações (névoa, vela, flip de carta), narração com timing, tela "Como jogar", háptico/som opcional, ajustes de acessibilidade |
| **M6 — Validação** | Simulação de balanceamento, testes de integração anti-vazamento, APK release, deploy do servidor, substituição dos SVGs pelas imagens finais geradas pelos prompts |

---

## 12. Decisões em aberto

| # | Decisão | Padrão proposto |
|---|---|---|
| 1 | Stack | Flutter + Node/TS + Socket.IO (servidor autoritativo) |
| 2 | Detetive condenado pela vila | Vitória imediata do Assassino |
| 3 | Limite de noites | 6 noites; ao estourar, Assassino vence (configurável, 0 = sem limite) |
| 4 | Discussão | Por voz/presencial; chat de texto fica opcional para depois |
| 5 | Nome do jogo | **Vila da Paz** (subtítulo: Assassino, Detetive e Vítima) |
| 6 | Bots | Completam até 6; podem receber qualquer papel; selo "Automático" visível |
| 7 | Noite 1 | Sem morte; Detetive já investiga |
