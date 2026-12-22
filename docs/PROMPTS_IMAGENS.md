# Imagens — SVGs placeholder e prompts para arte final

> Estratégia: cada tela usa um `artKey`. No começo existem **SVGs placeholder** feitos à mão em `app/assets/svg/<artKey>.svg`. Quando a arte final for gerada, ela entra em `app/assets/images/<artKey>.webp` e o `AssetCatalog` passa a usá-la automaticamente — nenhuma tela ou código muda.

> **Status:** arte final **já gerada e integrada** (40 WebP em `app/assets/images/`, 2,4 MB; o logo permanece em SVG). Pipeline reproduzível na raiz do repo: `node tools/generate_art.mjs` (ComfyUI + Z-Image Turbo, saída em `art_src/`) → `python tools/convert_art.py` (WebP, tamanhos finais) → `dart run tools/gen_assets.dart` (regenera `app/lib/core/asset_catalog.dart`). Os prompts deste documento são a referência de estilo; os prompts efetivamente usados estão em `tools/generate_art.mjs`.

---

## 1. Estilo visual

**Base (anexar ao final de todo prompt de cena/carta):**

```
, dark folk-horror storybook illustration, 19th-century isolated European mountain village, painterly textured brushwork, muted palette of deep teal, slate grey and warm candle-amber, thick volumetric fog, dramatic moonlight, strong silhouettes, cinematic composition, ominous suspenseful mood, intricate detail, no text, no letters, no watermark, no border
```

**Prompt negativo (usar em todos):**

```
text, letters, typography, watermark, logo, signature, modern clothing, modern objects, cars, electricity poles, bright neon colors, anime, cartoon, chibi, low detail, blurry, deformed hands, extra fingers, extra limbs, cropped face
```

**Parâmetros sugeridos:** cenas 9:16 (1080×1920), cartas 3:4 (768×1024), logo/avatares 1:1 (512×512 / 256×256). Gerar em resolução maior (ex.: 1024×1536 ou 1344×768) e reduzir depois para WebP.

---

## 2. Inventário de assets

### Cenas em tela cheia — 1080×1920 (9:16)

| artKey | Uso | Prompt |
|---|---|---|
| `logo` (512×512, 1:1) | Splash / login | P01 |
| `bg_lobby` | Lobby (fundo) | P02 |
| `prologo_1` | Prólogo slide 1 — a vila | P03 |
| `prologo_2` | Prólogo slide 2 — a porta aberta | P04 |
| `prologo_3` | Prólogo slide 3 — o vulto no beco | P05 |
| `prologo_4` | Prólogo slide 4 — a praça à noite | P06 |
| `noite` | Fase da noite | P07 |
| `amanhecer_vitima` | Amanhecer com vítima | P08 |
| `amanhecer_vazio` | Amanhecer sem vítima (noite 1) | P09 |
| `discussao` | Dia / discussão | P10 |
| `votacao` | Votação | P11 |
| `acusacao` | Apontamento do Detetive | P12 |
| `vitoria_vila` | Fim — vila vence | P13 |
| `vitoria_detetive` | Fim — detetive vence | P14 |
| `vitoria_assassino` | Fim — assassino vence | P15 |

### Cartas de papel — 768×1024 (3:4)

| artKey | Papel | Prompt |
|---|---|---|
| `role_detetive` | Detetive | P16 |
| `role_assassino` | Assassino | P17 |
| `role_padeiro` | Padeiro | P18 |
| `role_pastor` | Pastor | P19 |
| `role_campones` | Camponês | P20 |
| `role_ferreiro` | Ferreiro | P21 |
| `role_curandeira` | Curandeira | P22 |
| `role_taverneiro` | Taverneiro | P23 |
| `role_moleiro` | Moleiro | P24 |
| `role_tecela` | Tecelã | P25 |
| `role_lenhador` | Lenhador | P26 |
| `role_pescador` | Pescador | P27 |
| `role_boticario` | Boticário | P28 |
| `role_lavadeira` | Lavadeira | P29 |

### Avatares — 256×256 (1:1)

| artKey | Uso | Prompt |
|---|---|---|
| `avatar_01` … `avatar_12` | Avatar de jogador e de bot | P30 |

---

## 3. Prompts

> Em todos: acrescentar a **Base** ao final e usar o **Negativo** no campo negativo.

### P01 — Logo
Crest emblem: a cracked porcelain half-mask split vertically — one half is a detective's magnifying glass, the other half a curved assassin's dagger, a raven perched above, thin golden ring and crescent moon, flat vector emblem style, dark teal background, gold and bone-white accents, centered, symmetrical, iconic

### P02 — Lobby
Interior of a rustic wooden tavern at night, long empty table with twelve chairs, fireplace glowing amber, hanging lanterns, fog pressing against the windows, a single raven feather on the table, cozy but uneasy atmosphere, wide angle, portrait orientation

### P03 — Prólogo 1
Wide establishing shot of an isolated 19th-century village at dusk, stone houses with warm lit windows, a church bell tower, cobblestone square, crows circling, low fog rolling between houses, one window completely dark, mountains behind, deep teal sky with a thin crescent moon, portrait orientation

### P04 — Prólogo 2
Dawn in a silent village street, a wooden door standing ajar and swinging in the wind, a half-baked loaf of bread on the windowsill, cold blue morning mist, long shadows, a single muddy footprint leading away, unsettling stillness, portrait orientation

### P05 — Prólogo 3
A hooded figure seen from behind walking down a narrow foggy cobblestone alley at night, holding a curved knife low at their side, lantern light on wet stones, long shadow stretching toward the viewer, village houses shuttered, portrait orientation

### P06 — Prólogo 4
Villagers in dark cloaks gathered in the village square at night, seen from behind, facing a stone church with a dark bell tower, lanterns and torches, fog at their feet, one figure standing apart from the crowd, tense and ominous, portrait orientation

### P07 — Noite
Moonlit village square at midnight, thick fog, a single lit window, a shadowy silhouette passing between houses, raven on a lamppost, cold blue and silver palette with one warm amber lantern, very dark and suspenseful, portrait orientation

### P08 — Amanhecer com vítima
A village square at cold dawn, a crowd of villagers in dark cloaks standing in a loose circle around a single open door, spilled basket of bread and muddy footprints on the cobblestones, a small dark red stain, cold blue light with first pale sun rays, tense and mournful, portrait orientation

### P09 — Amanhecer sem vítima
A quiet village at early morning, no people, closed doors, mist, a rooster silhouette on a fence, a knife hidden under a windowsill, peaceful surface with hidden menace, pale cold light, portrait orientation

### P10 — Discussão
Villagers gathered in a circle in the village square at dusk, lit by torches and lanterns, faces half in shadow, suspicious sideways glances, an empty chair in the middle, fog at their feet, warm amber against cold blue, portrait orientation

### P11 — Votação
A crowd of villagers in a circle at night, many hands pointing toward a lone figure standing in the center, the lone figure's face in shadow, dramatic torchlight, tension, portrait orientation

### P12 — Acusação
A detective in a long coat and hat standing in the village square at dusk, arm extended pointing decisively at a hooded figure across the square, crowd of villagers watching in silence, one lantern between them, dramatic light, portrait orientation

### P13 — Vitória da vila
Sunrise over the village square, villagers lowering their hoods and embracing, an assassin's black cloak and curved knife lying abandoned on the cobblestones, first golden sunlight breaking through the clouds, hopeful but somber, portrait orientation

### P14 — Vitória do detetive
A detective in a long coat and hat standing tall in the village square at dawn, pointing decisively at a captured hooded assassin held by villagers, golden light on the detective, crowd in awe, cinematic, portrait orientation

### P15 — Vitória do assassino
An empty village at night under a blood-red moon, the assassin sitting alone on the church steps, hood down, knife gleaming, ravens everywhere, fog swallowing the houses, desolate and chilling, portrait orientation

### P16 — Carta: Detetive
Portrait of a sharp-eyed detective in a worn long coat and hat, holding a glowing lantern in one hand and a magnifying glass in the other, examining a clue, warm amber light on his face, foggy village street behind, wise and vigilant expression, 3:4 portrait, centered character

### P17 — Carta: Assassino
Portrait of an assassin in a dark hooded cloak, face half-hidden in shadow, holding a curved knife behind their back, cold moonlight, subtle smile, foggy alley behind, menacing and elegant, 3:4 portrait, centered character

### P18 — Carta: Padeiro
Portrait of a village baker, flour on his hands and apron, holding a wooden bread peel, standing before a stone oven at pre-dawn, warm ember glow, kind but tired eyes, 3:4 portrait, centered character

### P19 — Carta: Pastor
Portrait of a village shepherd, weathered face, wool cloak, holding a wooden staff and a small lantern, sheep and misty hills behind, moonlight, gentle and solemn, 3:4 portrait, centered character

### P20 — Carta: Camponês
Portrait of a peasant farmer, straw hat, worn hands gripping a hoe, golden wheat field at dusk, storm clouds on the horizon, honest and wary expression, 3:4 portrait, centered character

### P21 — Carta: Ferreiro
Portrait of a blacksmith, broad shoulders, leather apron, hammer over his shoulder, forge fire and sparks behind, soot on his face, strong and suspicious, 3:4 portrait, centered character

### P22 — Carta: Curandeira
Portrait of a village healer, shawl and herb pouches, holding a glass jar with glowing herbs and a candle, shelves of dried plants behind, soft amber light, mysterious and calm, 3:4 portrait, centered character

### P23 — Carta: Taverneiro
Portrait of a tavern keeper, apron, wiping a wooden mug, warm tavern interior with fireplace behind, knowing smile, shadows around the eyes, 3:4 portrait, centered character

### P24 — Carta: Moleiro
Portrait of a miller, white flour dust on his clothes, standing before a windmill at dusk, a sack over his shoulder, wind and fog, 3:4 portrait, centered character

### P25 — Carta: Tecelã
Portrait of a weaver woman at a wooden loom, threads in her hands, candlelight, patterns in the cloth subtly forming a knife shape, dark room, 3:4 portrait, centered character

### P26 — Carta: Lenhador
Portrait of a woodsman at the forest edge, axe over shoulder, thick fog between pines, a cabin behind, wary look over his shoulder, 3:4 portrait, centered character

### P27 — Carta: Pescador
Portrait of an old fisherman by a misty river at dawn, net over his shoulder, lantern in hand, a dark shape under the water, 3:4 portrait, centered character

### P28 — Carta: Boticário
Portrait of an apothecary in a dim shop, rows of glass bottles and dried herbs, holding a small vial, candlelight, guarded expression, 3:4 portrait, centered character

### P29 — Carta: Lavadeira
Portrait of a washerwoman by a river at dusk, basket of linen, wet hands, a dark red cloth in the water, reeds and mist, suspicious gaze, 3:4 portrait, centered character

### P30 — Avatares (12)
Set of twelve minimalist dark-folk portrait avatars, monochrome deep teal and amber, simple silhouettes with one distinguishing symbol each (bread, staff, wheat, hammer, herb, mug, windmill, spool, axe, fish, bottle, washboard), flat vector style, circular composition, 1:1

> Para consistência, gerar cada avatar individualmente usando o prompt do conjunto como referência: "Minimalist dark-folk circular avatar, [símbolo], deep teal and amber, flat vector, centered, 1:1".

---

## 4. SVGs placeholder

Os SVGs são desenhados à mão (sem dependências externas), com `viewBox` no tamanho final, paleta do jogo e camadas simples: céu em gradiente, lua, montanhas/casas em silhueta, névoa, figura central, vinheta. Cada arquivo tem `<title>` e um comentário `<!-- PLACEHOLDER: artKey -->`. O objetivo é que o jogo já tenha clima e hierarquia visual antes da arte final.

| Grupo | Arquivos | Tamanho |
|---|---|---|
| Logo | `logo.svg` | 512×512 |
| Cenas | `bg_lobby`, `prologo_1..4`, `noite`, `amanhecer_vitima`, `amanhecer_vazio`, `discussao`, `votacao`, `acusacao`, `vitoria_vila`, `vitoria_detetive`, `vitoria_assassino` | 1080×1920 |
| Cartas | `role_detetive`, `role_assassino`, `role_padeiro`, `role_pastor`, `role_campones`, `role_ferreiro`, `role_curandeira`, `role_taverneiro`, `role_moleiro`, `role_tecela`, `role_lenhador`, `role_pescador`, `role_boticario`, `role_lavadeira` | 768×1024 |
| Avatares | `avatar_01` … `avatar_12` | 256×256 |

**Regras dos SVGs:**
- Paleta fixa: `#0B1418`, `#12222A`, `#1C3440`, `#E8E1D0`, `#D99A3D`, `#8E2C2C`.
- Sem texto dentro da arte (o título fica na UI).
- Formas simples e reconhecíveis: silhueta + um símbolo por papel (lupa para o Detetive, faca para o Assassino, pão, cajado, trigo, martelo, erva, caneca, moinho, fuso, machado, anzol/peixe, frasco, tábua de lavar).
- Cada SVG deve ser legível em tela pequena (contraste alto entre figura e fundo).

---

## 5. Fluxo de substituição (SVG → arte final)

1. Gerar a imagem com o prompt correspondente (Midjourney, Flux, SDXL, ComfyUI etc.) e o prompt negativo.
2. Ajustar/recortar para a proporção do asset (9:16, 3:4 ou 1:1).
3. Converter para WebP (qualidade ~85) mantendo o **mesmo `artKey`**: `app/assets/images/<artKey>.webp`.
4. Rodar o script de catálogo (`tools/gen_assets.dart` ou equivalente) para regenerar o mapa `artKey → asset` — o `AssetCatalog` prefere `images/` quando existe e cai para `svg/` quando não existe.
5. Conferir nas telas: a arte final substitui o placeholder sem mudar layout, tamanho ou navegação.
6. Assets que não têm arte final ainda continuam usando o SVG placeholder normalmente.
