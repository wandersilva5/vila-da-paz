import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'art_src');
const COMFY = process.env.COMFY_URL ?? 'http://127.0.0.1:8188';

const BASE_STYLE =
  ', dark folk-horror storybook illustration, 19th-century isolated European mountain village, painterly textured brushwork, muted palette of deep teal, slate grey and warm candle-amber, thick volumetric fog, dramatic moonlight, strong silhouettes, cinematic composition, ominous suspenseful mood, intricate detail, no text, no letters, no watermark, no border';

const AVATAR_BASE =
  'Minimalist dark-folk circular avatar emblem, deep teal and amber palette, flat vector style, centered, dark background, the symbol is filled with solid warm amber-gold, bright and high contrast against the dark background, no dark silhouettes, no text, no letters';

const SCENES = {
  bg_lobby:
    'Interior of a rustic wooden tavern at night, long empty table with twelve chairs, fireplace glowing amber, hanging lanterns, fog pressing against the windows, a single raven feather on the table, cozy but uneasy atmosphere, wide angle, portrait orientation',
  prologo_1:
    'Wide establishing shot of an isolated 19th-century village at dusk, stone houses with warm lit windows, a church bell tower, cobblestone square, crows circling, low fog rolling between houses, one window completely dark, mountains behind, deep teal sky with a thin crescent moon, portrait orientation',
  prologo_2:
    'Dawn in a silent village street, a wooden door standing ajar and swinging in the wind, a half-baked loaf of bread on the windowsill, cold blue morning mist, long shadows, a single muddy footprint leading away, unsettling stillness, portrait orientation',
  prologo_3:
    'A hooded figure seen from behind walking down a narrow foggy cobblestone alley at night, holding a curved knife low at their side, lantern light on wet stones, long shadow stretching toward the viewer, village houses shuttered, portrait orientation',
  prologo_4:
    'Villagers in dark cloaks gathered in the village square at night, seen from behind, facing a stone church with a dark bell tower, lanterns and torches, fog at their feet, one figure standing apart from the crowd, tense and ominous, portrait orientation',
  noite:
    'Moonlit village square at midnight, thick fog, a single lit window, a shadowy silhouette passing between houses, raven on a lamppost, cold blue and silver palette with one warm amber lantern, very dark and suspenseful, portrait orientation',
  amanhecer_vitima:
    'A village square at cold dawn, a crowd of villagers in dark cloaks standing in a loose circle around a single open door, spilled basket of bread and muddy footprints on the cobblestones, a small dark red stain, cold blue light with first pale sun rays, tense and mournful, portrait orientation',
  amanhecer_vazio:
    'A quiet village at early morning, no people, closed doors, mist, a rooster silhouette on a fence, a knife hidden under a windowsill, peaceful surface with hidden menace, pale cold light, portrait orientation',
  discussao:
    'Villagers gathered in a circle in the village square at dusk, lit by torches and lanterns, faces half in shadow, suspicious sideways glances, an empty chair in the middle, fog at their feet, warm amber against cold blue, portrait orientation',
  votacao:
    'A crowd of villagers in a circle at night, many hands pointing toward a lone figure standing in the center, the lone figure\'s face in shadow, dramatic torchlight, tension, portrait orientation',
  acusacao:
    'A detective in a long coat and hat standing in the village square at dusk, arm extended pointing decisively at a hooded figure across the square, crowd of villagers watching in silence, one lantern between them, dramatic light, portrait orientation',
  vitoria_vila:
    'Sunrise over the village square, villagers lowering their hoods and embracing, an assassin\'s black cloak and curved knife lying abandoned on the cobblestones, first golden sunlight breaking through the clouds, hopeful but somber, portrait orientation',
  vitoria_detetive:
    'A detective in a long coat and hat standing tall in the village square at dawn, pointing decisively at a captured hooded assassin held by villagers, golden light on the detective, crowd in awe, cinematic, portrait orientation',
  vitoria_assassino:
    'An empty village at night under a blood-red moon, the assassin sitting alone on the church steps, hood down, knife gleaming, ravens everywhere, fog swallowing the houses, desolate and chilling, portrait orientation',
};

const CARDS = {
  role_detetive:
    'Portrait of a sharp-eyed detective in a worn long coat and hat, holding a glowing lantern in one hand and a magnifying glass in the other, examining a clue, warm amber light on his face, foggy village street behind, wise and vigilant expression, 3:4 portrait, centered character',
  role_assassino:
    'Portrait of an assassin in a dark hooded cloak, face half-hidden in shadow, holding a curved knife behind their back, cold moonlight, subtle smile, foggy alley behind, menacing and elegant, 3:4 portrait, centered character',
  role_padeiro:
    'Portrait of a village baker, flour on his hands and apron, holding a wooden bread peel, standing before a stone oven at pre-dawn, warm ember glow, kind but tired eyes, 3:4 portrait, centered character',
  role_pastor:
    'Portrait of a village shepherd, weathered face, wool cloak, holding a wooden staff and a small lantern, sheep and misty hills behind, moonlight, gentle and solemn, 3:4 portrait, centered character',
  role_campones:
    'Portrait of a peasant farmer, straw hat, worn hands gripping a hoe, golden wheat field at dusk, storm clouds on the horizon, honest and wary expression, 3:4 portrait, centered character',
  role_ferreiro:
    'Portrait of a blacksmith, broad shoulders, leather apron, hammer over his shoulder, forge fire and sparks behind, soot on his face, strong and suspicious, 3:4 portrait, centered character',
  role_curandeira:
    'Portrait of a village healer, shawl and herb pouches, holding a glass jar with glowing herbs and a candle, shelves of dried plants behind, soft amber light, mysterious and calm, 3:4 portrait, centered character',
  role_taverneiro:
    'Portrait of a tavern keeper, apron, wiping a wooden mug, warm tavern interior with fireplace behind, knowing smile, shadows around the eyes, 3:4 portrait, centered character',
  role_moleiro:
    'Portrait of a miller, white flour dust on his clothes, standing before a windmill at dusk, a sack over his shoulder, wind and fog, 3:4 portrait, centered character',
  role_tecela:
    'Portrait of a weaver woman at a wooden loom, threads in her hands, candlelight, patterns in the cloth subtly forming a knife shape, dark room, 3:4 portrait, centered character',
  role_lenhador:
    'Portrait of a woodsman at the forest edge, axe over shoulder, thick fog between pines, a cabin behind, wary look over his shoulder, 3:4 portrait, centered character',
  role_pescador:
    'Portrait of an old fisherman by a misty river at dawn, net over his shoulder, lantern in hand, a dark shape under the water, 3:4 portrait, centered character',
  role_boticario:
    'Portrait of an apothecary in a dim shop, rows of glass bottles and dried herbs, holding a small vial, candlelight, guarded expression, 3:4 portrait, centered character',
  role_lavadeira:
    'Portrait of a washerwoman by a river at dusk, basket of linen, wet hands, a dark red cloth in the water, reeds and mist, suspicious gaze, 3:4 portrait, centered character',
};

const AVATAR_SYMBOLS = [
  ['avatar_01', 'a loaf of bread'],
  ['avatar_02', 'a curved wooden shepherd\'s crook, simple J-shaped staff, solid warm amber-gold fill, centered, no animals, no people, no faces, no dog', 8232],
  ['avatar_03', 'a sheaf of wheat'],
  ['avatar_04', 'a solid amber-gold blacksmith hammer and anvil'],
  ['avatar_05', 'a bundle of herbs in a jar'],
  ['avatar_06', 'a wooden tankard mug'],
  ['avatar_07', 'a solid amber-gold windmill with four sails'],
  ['avatar_08', 'a spool of thread with a needle'],
  ['avatar_09', 'a single-bladed woodsman axe with a long handle, diagonal, solid amber-gold, plain dark teal background, no filled disc, no circle behind the axe', 12737],
  ['avatar_10', 'a fish and a hook'],
  ['avatar_11', 'a solid amber-gold glass potion bottle with cork'],
  ['avatar_12', 'a washboard and cloth'],
];

const ASSETS = {};
for (const [key, prompt] of Object.entries(SCENES)) {
  ASSETS[key] = { prompt: prompt + BASE_STYLE, width: 864, height: 1536, group: 'scene' };
}
for (const [key, prompt] of Object.entries(CARDS)) {
  ASSETS[key] = { prompt: prompt + BASE_STYLE, width: 768, height: 1024, group: 'card' };
}
for (const [key, symbol, seed] of AVATAR_SYMBOLS) {
  ASSETS[key] = {
    prompt: `${AVATAR_BASE}, ${symbol}, circular badge with thin golden ring`,
    ...(seed ? { seed } : {}),
    width: 1024,
    height: 1024,
    group: 'avatar',
  };
}

const args = process.argv.slice(2);
const force = args.includes('--force');
const seedBaseArg = args.find((a) => a.startsWith('--seed-base='));
const seedBase = seedBaseArg ? Number(seedBaseArg.split('=')[1]) : 7301;
const requested = args.filter((a) => !a.startsWith('--'));
const keys = requested.length ? requested : Object.keys(ASSETS);
for (const k of keys) {
  if (!ASSETS[k]) {
    console.error(`artKey desconhecido: ${k}`);
    process.exit(1);
  }
}

async function getObjectInfo() {
  const res = await fetch(`${COMFY}/object_info`);
  return res.json();
}

function buildWorkflow(asset, seed, names) {
  return {
    '28': { class_type: 'UNETLoader', inputs: { unet_name: names.unet, weight_dtype: 'default' } },
    '30': { class_type: 'CLIPLoader', inputs: { clip_name: names.clip, type: 'lumina2', device: 'default' } },
    '29': { class_type: 'VAELoader', inputs: { vae_name: names.vae } },
    '27': { class_type: 'CLIPTextEncode', inputs: { clip: ['30', 0], text: asset.prompt } },
    '33': { class_type: 'ConditioningZeroOut', inputs: { conditioning: ['27', 0] } },
    '13': {
      class_type: 'EmptySD3LatentImage',
      inputs: { width: asset.width, height: asset.height, batch_size: 1 },
    },
    '11': { class_type: 'ModelSamplingAuraFlow', inputs: { model: ['28', 0], shift: 3 } },
    '3': {
      class_type: 'KSampler',
      inputs: {
        model: ['11', 0],
        positive: ['27', 0],
        negative: ['33', 0],
        latent_image: ['13', 0],
        seed,
        steps: 8,
        cfg: 1,
        sampler_name: 'res_multistep',
        scheduler: 'simple',
        denoise: 1,
      },
    },
    '8': { class_type: 'VAEDecode', inputs: { samples: ['3', 0], vae: ['29', 0] } },
    '9': { class_type: 'SaveImage', inputs: { images: ['8', 0], filename_prefix: `vdp/${asset.key}` } },
  };
}

async function submit(workflow) {
  const res = await fetch(`${COMFY}/prompt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: workflow, client_id: 'vdp-art-generator' }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`POST /prompt falhou: ${JSON.stringify(json)}`);
  return json.prompt_id;
}

async function waitFor(promptId, timeoutMs = 15 * 60 * 1000) {
  const start = Date.now();
  let lastLog = 0;
  while (Date.now() - start < timeoutMs) {
    const res = await fetch(`${COMFY}/history/${promptId}`);
    const hist = await res.json();
    const entry = hist[promptId];
    if (entry) {
      if (entry.status?.status_str === 'error') {
        throw new Error(`ComfyUI erro: ${JSON.stringify(entry.status.messages)}`);
      }
      return entry;
    }
    if (Date.now() - lastLog > 20000) {
      lastLog = Date.now();
      const q = await (await fetch(`${COMFY}/queue`)).json();
      console.log(`  ...aguardando (fila: ${q.queue_running?.length ?? 0} rodando, ${q.queue_pending?.length ?? 0} pendentes)`);
    }
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error('timeout aguardando geracao');
}

async function download(image, outPath) {
  const url = `${COMFY}/view?filename=${encodeURIComponent(image.filename)}&subfolder=${encodeURIComponent(image.subfolder ?? '')}&type=${encodeURIComponent(image.type ?? 'output')}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download falhou: ${res.status}`);
  writeFileSync(outPath, Buffer.from(await res.arrayBuffer()));
}

const info = await getObjectInfo();
const pick = (list, re) => list.find((n) => re.test(n));
const names = {
  unet: pick(info.UNETLoader.input.required.unet_name[0], /z_image_turbo_bf16\.safetensors$/),
  clip: pick(info.CLIPLoader.input.required.clip_name[0], /^qwen\\qwen_3_4b\.safetensors$|^qwen_3_4b\.safetensors$/),
  vae: pick(info.VAELoader.input.required.vae_name[0], /^ae\.safetensors$/),
};
if (!names.unet || !names.clip || !names.vae) {
  console.error('Modelos do Z-Image nao encontrados no ComfyUI:', names);
  process.exit(1);
}
console.log('Modelos:', names);

mkdirSync(outDir, { recursive: true });
let index = 0;
for (const key of keys) {
  index += 1;
  const asset = { ...ASSETS[key], key };
  const outPath = join(outDir, `${key}.png`);
  if (existsSync(outPath) && !force) {
    console.log(`[${index}/${keys.length}] ${key} (ja existe, pulando)`);
    continue;
  }
  const seed = asset.seed ?? seedBase + Object.keys(ASSETS).indexOf(key) * 101;
  const t0 = Date.now();
  console.log(`[${index}/${keys.length}] ${key} ${asset.width}x${asset.height} seed=${seed}`);
  const promptId = await submit(buildWorkflow(asset, seed, names));
  const entry = await waitFor(promptId);
  const images = entry.outputs?.['9']?.images ?? [];
  if (!images.length) throw new Error(`sem imagens na saida para ${key}`);
  await download(images[0], outPath);
  console.log(`  ok em ${((Date.now() - t0) / 1000).toFixed(1)}s -> art_src/${key}.png`);
}
console.log('Concluido.');
