# Arquitetura técnica — Vila da Paz

> Complementa [PLANO_DE_JOGO.md](PLANO_DE_JOGO.md). Descreve stack, estrutura, máquina de estados, protocolo, bots, segurança e testes.

---

## 1. Stack

| Camada | Escolha | Motivo |
|---|---|---|
| App Android | **Flutter 3.27.4 / Dart 3.6** | Já instalado em `F:\flutter`; Android SDK disponível em `C:\Android` |
| Tempo real | **Socket.IO 4** (`socket_io_client` no app) | Salas, reconexão e eventos bidirecionais prontos |
| Servidor | **Node 20+ / TypeScript / Fastify / Zod / Vitest** | Servidor autoritativo; fácil de testar e hospedar |
| Estado | Em memória (`Map<code, Room>`) com TTL de 2h | Uma sala é efêmera; sem banco no MVP |
| Persistência do app | `shared_preferences` (token, nome, avatar) | Reconexão simples |
| Arte | `flutter_svg` + imagens WebP | Placeholders SVG e arte final pelo mesmo `artKey` |
| Estado no app | `provider` (ou `riverpod`) | Simples e suficiente |

**Por que servidor autoritativo:** papéis secretos e ações noturnas não podem depender do cliente. O servidor guarda o papel de cada um, valida toda ação e envia a cada jogador somente o que ele pode ver.

**Alternativa descartada:** Firebase/Firestore. Funcionaria, mas exigiria regras/Cloud Functions para esconder papéis e dificultaria testes locais. O servidor próprio dá controle total e roda no PC na mesma rede Wi-Fi durante o desenvolvimento.

---

## 2. Estrutura de pastas

```
F:\GameSE\Detetive\
├─ docs\                          # este planejamento
├─ server\
│  ├─ src\
│  │  ├─ index.ts                 # Fastify + Socket.IO
│  │  ├─ config.ts                # portas, timers padrão, MIN_PLAYERS=6, MAX_PLAYERS=12
│  │  ├─ rooms\
│  │  │  ├─ roomManager.ts        # criar, entrar, expirar, reconectar
│  │  │  └─ room.ts               # dados da sala e serialização pública
│  │  ├─ game\
│  │  │  ├─ roles.ts              # papéis, aldeões, sorteio
│  │  │  ├─ stateMachine.ts       # fases, timers, transições, opiniões e declaração
│  │  │  ├─ resolver.ts           # regras puras (noite, voto, apontamento, vitória)
│  │  │  └─ narration.ts          # textos de docs/NARRACAO.md
│  │  ├─ bots\
│  │  │  ├─ botNames.ts           # nomes e avatares dos bots
│  │  │  ├─ botLines.ts           # falas da praça
│  │  │  ├─ botBrain.ts           # decisões por papel (puro, testável)
│  │  │  └─ botScheduler.ts       # timers/jitter por fase
│  │  └─ sockets\
│  │     ├─ handlers.ts           # eventos C→S
│  │     └─ auth.ts               # token → player
│  └─ test\
│     ├─ roles.test.ts
│     ├─ resolver.test.ts
│     ├─ bots.test.ts
│     ├─ integration.test.ts
│     └─ simulation.ts
├─ app\                           # Flutter (android)
│  ├─ lib\
│  │  ├─ main.dart
│  │  ├─ core\                    # tema, config, asset_catalog
│  │  ├─ data\                    # game_controller, socket_service, models, storage
│  │  ├─ features\                # home, lobby, role_reveal, prologue, night,
│  │  │                           # dawn, discussion, voting, resolve, game_over, how_to_play
│  │  └─ shared\widgets\          # SceneArt, NarrationPlayer, TimerRing, ...
│  ├─ assets\
│  │  ├─ svg\                     # placeholders (<artKey>.svg)
│  │  └─ images\                  # arte final (<artKey>.webp)
│  ├─ test\widget_test.dart
│  └─ android\
└─ tools\                         # gerador de SVGs placeholder e do AssetCatalog
```

---

## 3. Modelo de dados (servidor)

```ts
type RoleId =
  | 'assassino' | 'detetive'
  | 'padeiro' | 'pastor' | 'campones' | 'ferreiro' | 'curandeira' | 'taverneiro'
  | 'moleiro' | 'tecela' | 'lenhador' | 'pescador' | 'boticario' | 'lavadeira';

type Phase =
  | 'LOBBY' | 'ROLE_REVEAL' | 'PROLOGUE'
  | 'NIGHT' | 'DAWN' | 'DISCUSSION' | 'VOTE' | 'RESOLVE' | 'GAME_OVER';

interface RoomConfig {
  pace: 'rapido' | 'normal' | 'longo';
  nightSeconds: number;       // 20 | 30 | 45
  discussionSeconds: number;  // 90 | 150 | 240
  voteSeconds: number;        // 30 | 45 | 60
  maxNights: number;          // 6 (0 = sem limite)
  fillWithBots: boolean;      // true
}

interface Player {
  id: string; token: string; name: string; avatar: string;
  isBot: boolean; connected: boolean; alive: boolean;
  role?: RoleId;              // NUNCA serializado no estado público
  socketId?: string;
  roleAcked: boolean;
}

interface Opinion { id: string; fromId: string; targetId: string; type: 'distrust' | 'trust'; day: number; }
interface Claim { playerId: string; day: number; }

interface GameState {
  assassinId: string; detectiveId: string;
  detectiveUsedAccuse: boolean; detectiveRevealed: boolean;
  night: { killTarget?: string; investigateTarget?: string };
  investigationResult?: { targetId: string; result: 'innocent' | 'assassin' };
  votes: Record<string, string | null>;
  opinions: Opinion[]; claims: Claim[];
  phaseEndsAt: number;
  history: RoundLog[];
}

interface Room {
  code: string; hostId: string; createdAt: number; lastActivity: number;
  config: RoomConfig; phase: Phase; round: number; // round = nº da noite atual
  players: Player[]; game?: GameState;
  timers: Set<NodeJS.Timeout>;
}
```

**Serialização pública:** `publicRoom(room)` devolve jogadores sem `role`, sem `token`, sem `socketId`; inclui `alive`, `connected`, `isBot`, `name`, `avatar`. O papel só sai em evento privado para o próprio jogador (`game:role`) e no `game:over`.

---

## 4. Máquina de estados

```
LOBBY
  └─(host inicia; completa bots até 6; sorteia papéis)→ ROLE_REVEAL
ROLE_REVEAL
  └─(todos os humanos vivos confirmam)→ PROLOGUE (sem timeout)
PROLOGUE
  └─(4 slides; host avança/volta manualmente)→ NIGHT (round=1)
NIGHT
  └─(todos agem ou timer)→ DAWN
DAWN
  └─(aplica morte; se detetive morto → GAME_OVER; senão entrega resultado; host avança)→ DISCUSSION (sem timeout)
DISCUSSION
  └─(host encerra, timer, ou APONTAR)→ VOTE  |  APONTAR correto → GAME_OVER
VOTE
  └─(todos votam ou timer)→ RESOLVE
RESOLVE
  └─(aplica voto; host avança; se assassino/detetive eliminado → GAME_OVER; se round >= maxNights → GAME_OVER; senão round+1 → NIGHT)
GAME_OVER
  └─(host: revanche)→ LOBBY (remove bots, revive todos, limpa papéis)
```

**Regras de transição:**
- `NIGHT`, `DISCUSSION` e `VOTE` têm `phaseEndsAt` (relógio do servidor) e timeout; o cliente usa para desenhar o cronômetro.
- `ROLE_REVEAL`, `PROLOGUE`, `DAWN` e `RESOLVE` não têm timeout (`phaseEndsAt = 0`): a leitura fica no ritmo do usuário; o host avança manualmente (no prólogo também pode voltar um slide). A revelação do papel espera todos os humanos conectados confirmarem (bots e desconectados contam como prontos; jogador removido/reconectado reavalia o avanço).
- Ao entrar em uma fase, o servidor limpa timers da fase anterior.
- `NIGHT` com `round === 1`: Assassino sem ação; Detetive investiga.
- `NIGHT` com `round >= 2`: ambos agem; `resolver.ts` aplica a ordem do item 4.3 do plano.
- `APONTAR` durante `DISCUSSION`: resolve na hora. Correto → `GAME_OVER` (detetive). Errado → marca `detectiveRevealed`, narra, segue para `VOTE`.
- `RESOLVE` de voto: empate → ninguém eliminado; único mais votado → eliminado.
- `maxNights > 0` e `round >= maxNights` sem vencedor → `GAME_OVER` (assassino por tempo).

**Resolução (funções puras em `resolver.ts`):**
```ts
resolveNight(game, room): { detectiveDied: boolean; victimId?: string; investigation?: ... }
resolveAccusation(game, targetId): { correct: boolean; winner?: 'detetive' }
resolveVote(game, votes): { eliminatedId?: string; tie: boolean }
checkWinner(game, room): { winner: 'vila'|'detetive'|'assassino'; reason: string } | null
```
Tudo puro, sem I/O, para teste unitário direto.

---

## 5. Protocolo Socket.IO

### Cliente → Servidor

| Evento | Payload | Quem pode | Resposta |
|---|---|---|---|
| `room:create` | `{ name, avatar }` | qualquer | ack `{ code, playerId, token }` |
| `room:join` | `{ code, name, avatar }` | qualquer | ack `{ playerId, token }` ou `error` |
| `room:config` | `Partial<RoomConfig>` | host, LOBBY | `room:state` |
| `room:start` | — | host, LOBBY | inicia partida |
| `room:rematch` | — | host, GAME_OVER | volta ao lobby |
| `room:leave` | — | qualquer | atualiza sala |
| `game:ackRole` | — | jogador, ROLE_REVEAL | marca confirmado |
| `game:advance` | `{ direction?: 'next' \| 'back' }` | host, PROLOGUE/DAWN/RESOLVE | próximo slide/fase (voltar só no prólogo) |
| `night:act` | `{ targetId }` | Assassino (round≥2) ou Detetive, NIGHT | valida e registra |
| `day:opinion` | `{ targetId, type: 'distrust'\|'trust', line?: string }` | vivo, DISCUSSION, máx. 3/dia; `line` até 160 caracteres | `game:opinion` |
| `day:claimDetective` | — | vivo, DISCUSSION, 1x por partida | `game:claim` |
| `day:accuse` | `{ targetId }` | Detetive, DISCUSSION, 1x por partida | `game:accusation:result` |
| `day:vote` | `{ targetId \| null }` | vivo, VOTE | `game:vote:cast` |
| `day:endDiscussion` | — | host, DISCUSSION | vai para VOTE |

### Servidor → Cliente

| Evento | Payload | Destinatários |
|---|---|---|
| `room:state` | sala pública (jogadores, host, config, fase) | todos da sala |
| `game:role` | `{ roleId, title, text, artKey, objective }` | **somente** o jogador |
| `game:phase` | `{ phase, round, endsAt, artKey, narrationId? }` | todos |
| `game:narration` | `{ id, title, paragraphs[], artKey }` | todos |
| `game:private` | `{ kind: 'investigation', targetId, result }` | **somente** o Detetive |
| `game:opinion` | `{ fromId, targetId, type, line? }` | todos |
| `game:claim` | `{ playerId }` | todos |
| `game:vote:cast` | `{ voterId }` | todos (sem revelar o alvo) |
| `game:vote:result` | `{ counts, eliminatedId, tie, narrationId }` | todos |
| `game:accusation:result` | `{ byId, targetId, correct, revealedId? }` | todos |
| `game:over` | `{ winner, reason, roles: Record<playerId, RoleId>, narrationId }` | todos |
| `error` | `{ code, message }` | solicitante |

### Regras de autorização (servidor)

- Toda ação valida: token válido → jogador da sala → fase correta → `alive` → papel correto.
- `night:act` do Assassino só em `round >= 2`; do Detetive em qualquer noite; alvo vivo, diferente de si.
- `day:accuse` só para `player.role === 'detetive'`, `!detectiveUsedAccuse`, `!detectiveRevealed`.
- `day:vote` só em `VOTE`, alvo vivo e diferente do votante (ou `null`).
- Nenhum evento público inclui `role` de ninguém.
- Rate limit por socket (ex.: 10 eventos/s) e por IP na entrada de sala.

---

## 6. Bots

### 6.1 Preenchimento

```ts
const MIN_PLAYERS = 6;
const MAX_PLAYERS = 12;

function fillBots(room: Room) {
  const humans = room.players.filter(p => !p.isBot).length;
  const missing = room.config.fillWithBots ? Math.max(0, MIN_PLAYERS - humans) : 0;
  for (let i = 0; i < missing && room.players.length < MAX_PLAYERS; i++) {
    room.players.push(createBot(pickBotName(room), pickAvatar(room)));
  }
}
```

- Chamado somente em `room:start`.
- Bots entram no sorteio de papéis como qualquer jogador.
- `isBot: true` aparece no estado público (selo "Automático").

### 6.2 Cérebro (`botBrain.ts`)

Funções puras: recebem `BotContext` (papel do bot, estado público, memória do bot, RNG injetado) e devolvem uma decisão.

```ts
interface BotMemory {
  suspicion: Record<string, number>;
  investigated: string[];
  opinionDoneToday: boolean;
  claimedDetective: boolean;
  lastDay: number;
}
```

| Papel | Noite | Discussão | Voto |
|---|---|---|---|
| Aldeão | — | 1 opinião (após 5–25% do tempo): desconfia do mais suspeito ou confia no mais confiável | Mais suspeito; 25% de chance de escolher entre os 3 primeiros |
| Detetive | Investiga vivo não investigado (se possível) | Se achou o Assassino: `day:accuse` após 3–8s. Senão: age como aldeão | Igual aldeão |
| Assassino | Mata por pontuação (round≥2): declarado Detetive +3, acusou/desconfiou dele +2, votou nele +1,5, desconfiou +1, ativo +0,5, ruído 0–1 | Finge ser aldeão; se muito acusado, desconfia de quem o acusou; 30% de chance de se declarar Detetive | Nunca em si; segue a suspeita fabricada |

**Atualização de suspeita (sinais públicos):** opiniões, votos revelados, acusações, eliminações, declarações de Detetive. O Detetive publicamente revelado tem suspeita `−∞` para bots aldeões.

**Aleatoriedade:** RNG com seed injetável (`mulberry32`) para testes determinísticos; em produção, seed aleatória.

### 6.3 Agendamento (`botScheduler.ts`)

- Ao entrar em `NIGHT`, `DISCUSSION` e `VOTE`, o scheduler agenda as ações dos bots com jitter (ex.: noite 3–12s, discussão 5–25% do tempo, voto 20–70% do tempo).
- Timers são cancelados na troca de fase; timers de bots não bloqueiam a transição (se o tempo acabar antes, a ação simplesmente não ocorre).
- Tudo no servidor; o cliente nunca sabe quem é bot além do selo.

---

## 7. Segurança e robustez

- **Tokens:** 128 bits aleatórios por jogador; usados para reconectar; nunca expostos a outros jogadores.
- **Entrada:** nome 2–20 caracteres, trim, remoção de caracteres de controle; avatar de uma lista fixa; código normalizado em maiúsculas.
- **Sala:** código de 6 caracteres sem ambíguos; expiração por inatividade (2h); limite de 12 jogadores; limite de tentativas de entrada por IP.
- **Sem PII:** não há e-mail, senha ou telefone. O token fica só no aparelho.
- **Reconexão:** ao conectar com token, o servidor reassocia `socketId`, marca `connected: true` e reenvia `room:state` + `game:phase` + `game:role` (se houver) + resultado privado pendente do Detetive.
- **Queda:** jogador desconectado continua na partida; se não voltar, timers seguem e ele perde as ações daquele tempo. No lobby, é removido após 60s.
- **Host ausente:** no lobby, passa ao próximo humano conectado; em partida, avanços viram automáticos.
- **Crash/restart do servidor:** salas em memória são perdidas; o app mostra "sala encerrada" e volta ao início. (Persistência opcional em SQLite/Redis fica para depois.)
- **Anti-cheat:** o cliente não calcula regra nenhuma; só envia intenções. O servidor valida papel, fase, alvo e uso único.

---

## 8. App Flutter

- **Criação:** `flutter create --org com.viladapaz --project-name vila_da_paz --platforms android app`.
- **Android:** `minSdk 23`, `targetSdk` atual do Flutter, `android:screenOrientation="portrait"`, permissão `INTERNET`. Em desenvolvimento, `network_security_config` permitindo HTTP apenas para o IP do PC na rede local (remover em produção).
- **Tema:** `ThemeData.dark()` customizado com a paleta do plano; fontes empacotadas em `assets/fonts`.
- **`SceneArt(artKey)`:** resolve o asset pelo catálogo gerado (`artKey → images/<artKey>.webp` se existir, senão `svg/<artKey>.svg`); `flutter_svg` para SVG, `Image.asset` para WebP; `BoxFit.cover` com gradiente de proteção para texto.
- **`NarrationPlayer`:** recebe `{ title, paragraphs, artKey }`, revela parágrafos com fade, toque para avançar; no prólogo, o host controla (`game:advance`).
- **Estado:** `SocketService` (singleton) + `GameController` (ChangeNotifier) escutando os eventos e derivando a tela atual de `phase`.
- **Timer:** calculado a partir de `endsAt` do servidor (não de contagem local), para não dessincronizar.
- **Build:** `F:\flutter\bin\flutter.bat build apk --release` (APK em `app\build\app\outputs\flutter-apk\`).

**Ajuste de ambiente necessário:** hoje `ANDROID_HOME` aponta para `C:\sdk` (inexistente), mas o SDK está em `C:\Android`. Definir `ANDROID_HOME=C:\Android` e adicionar `F:\flutter\bin` e `C:\Android\platform-tools` ao `PATH`.

---

## 9. Testes

| Arquivo | Cobertura |
|---|---|
| `roles.test.ts` | 1 assassino, 1 detetive, N−2 aldeões únicos; bots incluídos; N de 6 a 12 |
| `resolver.test.ts` | Noite 1 sem morte; vítima aldeão; vítima detetive; investigar assassino e morrer na mesma noite; apontar certo/errado; empate; voto no detetive; limite de noites |
| `bots.test.ts` | Detetive bot aponta ao achar; Assassino bot prioriza declarado Detetive; bot nunca vota em si; bot nunca acessa papel alheio; RNG com seed reproduz a mesma decisão |
| `integration.test.ts` | Servidor real em porta efêmera + clientes Socket.IO: 1 humano + 5 bots até o fim; 6 humanos; asserção de que nenhum payload público contém `role`; reconexão com token |
| `simulation.ts` | 10.000 partidas por faixa (6–12 personagens) e mistura de humanos/bots; relatório de vitórias por vencedor e duração média |

**Critérios de aceite da v1:**
- Partida com 1 humano + 5 bots termina sozinha, sem travar, em qualquer combinação de papéis.
- Nenhum evento enviado a um cliente contém o papel de outro jogador.
- Sala com 6+ humanos não cria bots.
- Sala com bots desligados não inicia com menos de 6 humanos.
- Reconexão em qualquer fase restaura a tela correta.

---

## 10. Deploy

- **Desenvolvimento:** `server` em `http://<IP-do-PC>:3000`; celulares na mesma rede Wi-Fi; app aponta para esse IP (configurável em `core/config.dart` ou por build `--dart-define=API_URL=...`).
- **Produção:** servidor em Render/Railway/Fly.io ou VPS com HTTPS (Socket.IO sobre WSS); APK release assinado; `API_URL` via `--dart-define`.
- **Custo zero no MVP:** sala em memória, sem banco.
