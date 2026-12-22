import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'app', 'assets', 'svg');
mkdirSync(outDir, { recursive: true });

const C = {
  bg: '#0B1418',
  surface: '#12222A',
  elev: '#1C3440',
  bone: '#E8E1D0',
  amber: '#D99A3D',
  blood: '#8E2C2C',
  moss: '#4F8A6B',
};

function wrapSvg(artKey, title, w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <title>${title}</title>
  <!-- PLACEHOLDER: ${artKey} -->
  ${body}
</svg>\n`;
}

function sceneBase(w, h, skyTop, skyBot, moonX, moonY, moonColor = C.bone, extraDefs = '') {
  return `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}"/>
      <stop offset="65%" stop-color="${skyBot}"/>
      <stop offset="100%" stop-color="${C.bg}"/>
    </linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.elev}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${C.bone}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="${C.bg}" stop-opacity="0.88"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="48%" r="70%">
      <stop offset="55%" stop-color="${C.bg}" stop-opacity="0"/>
      <stop offset="100%" stop-color="#04080A" stop-opacity="0.85"/>
    </radialGradient>
    ${extraDefs}
  </defs>
  <rect width="${w}" height="${h}" fill="url(#sky)"/>
  <circle cx="${moonX}" cy="${moonY}" r="${Math.round(w * 0.085)}" fill="${moonColor}" opacity="0.9"/>
  <circle cx="${moonX + Math.round(w * 0.028)}" cy="${moonY - Math.round(w * 0.015)}" r="${Math.round(w * 0.078)}" fill="${skyTop}"/>
  <path d="M0 ${Math.round(h * 0.56)} L220 ${Math.round(h * 0.44)} L470 ${Math.round(h * 0.53)} L760 ${Math.round(h * 0.42)} L1080 ${Math.round(h * 0.55)} L1080 ${h} L0 ${h} Z" fill="${C.surface}"/>
  `;
}

function villageHouses(baseY) {
  return `
  <g fill="${C.bg}">
    <polygon points="40,${baseY} 40,${baseY - 220} 145,${baseY - 300} 250,${baseY - 220} 250,${baseY}"/>
    <polygon points="270,${baseY} 270,${baseY - 190} 375,${baseY - 260} 480,${baseY - 190} 480,${baseY}"/>
    <polygon points="620,${baseY} 620,${baseY - 240} 725,${baseY - 320} 830,${baseY - 240} 830,${baseY}"/>
    <polygon points="850,${baseY} 850,${baseY - 200} 960,${baseY - 275} 1050,${baseY - 200} 1050,${baseY}"/>
  </g>`;
}

function churchTower(x, baseY) {
  return `
  <g fill="${C.bg}">
    <rect x="${x - 55}" y="${baseY - 430}" width="110" height="430"/>
    <polygon points="${x - 68},${baseY - 430} ${x},${baseY - 580} ${x + 68},${baseY - 430}"/>
    <rect x="${x - 5}" y="${baseY - 625}" width="10" height="50" fill="${C.bone}" opacity="0.6"/>
    <rect x="${x - 20}" y="${baseY - 608}" width="40" height="8" fill="${C.bone}" opacity="0.6"/>
    <path d="M${x - 16} ${baseY - 340} A16 24 0 0 1 ${x + 16} ${baseY - 340} L${x + 16} ${baseY - 290} L${x - 16} ${baseY - 290} Z" fill="${C.amber}" opacity="0.75"/>
  </g>`;
}

function fogAndVignette(w, h) {
  return `
  <ellipse cx="${Math.round(w * 0.35)}" cy="${Math.round(h * 0.68)}" rx="${Math.round(w * 0.55)}" ry="90" fill="${C.bone}" opacity="0.08"/>
  <ellipse cx="${Math.round(w * 0.72)}" cy="${Math.round(h * 0.76)}" rx="${Math.round(w * 0.5)}" ry="110" fill="${C.bone}" opacity="0.07"/>
  <rect y="${Math.round(h * 0.52)}" width="${w}" height="${Math.round(h * 0.48)}" fill="url(#fog)"/>
  <rect width="${w}" height="${h}" fill="url(#vignette)"/>`;
}

// 1. LOGO (512x512)
writeFileSync(
  join(outDir, 'logo.svg'),
  wrapSvg(
    'logo',
    'Vila da Paz Emblem',
    512,
    512,
    `
    <rect width="512" height="512" fill="${C.bg}"/>
    <circle cx="256" cy="256" r="220" fill="${C.surface}" stroke="${C.amber}" stroke-width="5"/>
    <circle cx="256" cy="256" r="196" fill="none" stroke="${C.bone}" stroke-width="1.5" stroke-dasharray="6 8" opacity="0.4"/>
    <!-- Crescent moon -->
    <circle cx="256" cy="116" r="30" fill="${C.amber}" opacity="0.88"/>
    <circle cx="268" cy="110" r="26" fill="${C.surface}"/>
    <!-- Split porcelain half-mask -->
    <path d="M256 155 C195 155 156 205 156 266 C156 325 204 374 256 392 Z" fill="${C.bone}" opacity="0.92"/>
    <path d="M256 155 C317 155 356 205 356 266 C356 325 308 374 256 392 Z" fill="${C.elev}" stroke="${C.bone}" stroke-width="2"/>
    <!-- Left eye: magnifying glass -->
    <circle cx="212" cy="252" r="24" fill="${C.bg}" stroke="${C.amber}" stroke-width="5"/>
    <line x1="196" y1="268" x2="174" y2="294" stroke="${C.amber}" stroke-width="7" stroke-linecap="round"/>
    <!-- Right side: curved assassin dagger -->
    <path d="M294 205 Q324 250 288 326 Q280 272 294 205 Z" fill="${C.blood}"/>
    <rect x="276" y="322" width="24" height="7" rx="3" fill="${C.amber}"/>
    <rect x="285" y="329" width="7" height="24" rx="2" fill="${C.amber}"/>
    <!-- Crack line -->
    <polyline points="256,155 251,215 262,265 252,320 256,392" fill="none" stroke="${C.bg}" stroke-width="3.5"/>
    <!-- Raven silhouette perched -->
    <path d="M214 148 Q242 126 270 138 L294 128 L280 144 Q292 155 270 162 L226 162 Z" fill="${C.bg}"/>
    `
  )
);

// 2. SCENES (1080x1920)
const scenes = {
  bg_lobby: () =>
    sceneBase(1080, 1920, C.bg, C.surface, 860, 260) +
    `
    <rect x="80" y="360" width="920" height="1220" rx="24" fill="${C.surface}" stroke="${C.elev}" stroke-width="6"/>
    <!-- Tavern fireplace -->
    <path d="M360 1120 L360 760 Q540 620 720 760 L720 1120 Z" fill="${C.bg}"/>
    <path d="M440 1110 Q500 940 540 880 Q580 950 640 1110 Z" fill="${C.amber}" opacity="0.72"/>
    <path d="M480 1110 Q540 980 600 1110 Z" fill="${C.blood}" opacity="0.55"/>
    <!-- Hanging lanterns -->
    <line x1="250" y1="360" x2="250" y2="540" stroke="${C.bone}" stroke-width="3" opacity="0.5"/>
    <circle cx="250" cy="570" r="32" fill="${C.amber}" opacity="0.75"/>
    <line x1="830" y1="360" x2="830" y2="540" stroke="${C.bone}" stroke-width="3" opacity="0.5"/>
    <circle cx="830" cy="570" r="32" fill="${C.amber}" opacity="0.75"/>
    <!-- Long wooden table -->
    <polygon points="180,1480 280,1240 800,1240 900,1480" fill="${C.elev}"/>
    <rect x="180" y="1480" width="720" height="36" fill="${C.bg}"/>
    <!-- Raven feather on table -->
    <path d="M480 1360 Q540 1320 610 1345 Q555 1375 480 1360 Z" fill="${C.bg}"/>
    ` +
    fogAndVignette(1080, 1920),

  prologo_1: () =>
    sceneBase(1080, 1920, '#091115', C.elev, 840, 260) +
    churchTower(540, 1340) +
    villageHouses(1360) +
    `
    <!-- Warm lit windows + 1 dark -->
    <rect x="125" y="1180" width="40" height="55" fill="${C.amber}" opacity="0.85"/>
    <rect x="355" y="1210" width="40" height="50" fill="${C.amber}" opacity="0.85"/>
    <rect x="705" y="1170" width="40" height="55" fill="${C.elev}" opacity="0.9"/>
    <rect x="935" y="1200" width="40" height="50" fill="${C.amber}" opacity="0.85"/>
    <!-- Crows -->
    <path d="M220 420 Q245 400 265 418 Q285 400 310 420" fill="none" stroke="${C.bg}" stroke-width="6"/>
    <path d="M680 340 Q700 325 718 338 Q736 325 756 340" fill="none" stroke="${C.bg}" stroke-width="5"/>
    ` +
    fogAndVignette(1080, 1920),

  prologo_2: () =>
    sceneBase(1080, 1920, C.bg, C.elev, 220, 280) +
    `
    <!-- Stone house facade + open swinging door -->
    <rect x="140" y="620" width="800" height="900" fill="${C.surface}"/>
    <rect x="420" y="900" width="240" height="620" fill="${C.bg}"/>
    <polygon points="420,900 590,940 590,1490 420,1520" fill="${C.elev}" stroke="${C.bone}" stroke-width="2" opacity="0.8"/>
    <!-- Windowsill + half bread loaf -->
    <rect x="200" y="1030" width="140" height="120" fill="${C.bg}"/>
    <rect x="190" y="1150" width="160" height="20" fill="${C.elev}"/>
    <path d="M225 1150 A45 30 0 0 1 305 1150 Z" fill="${C.amber}" opacity="0.85"/>
    <!-- Muddy footprints -->
    <ellipse cx="520" cy="1590" rx="18" ry="30" fill="${C.bg}" opacity="0.85"/>
    <ellipse cx="590" cy="1680" rx="18" ry="30" fill="${C.bg}" opacity="0.85"/>
    <ellipse cx="530" cy="1770" rx="18" ry="30" fill="${C.bg}" opacity="0.85"/>
    ` +
    fogAndVignette(1080, 1920),

  prologo_3: () =>
    sceneBase(1080, 1920, C.bg, C.surface, 790, 250) +
    `
    <!-- Narrow alley walls -->
    <polygon points="0,420 390,720 390,1650 0,1920" fill="${C.surface}"/>
    <polygon points="1080,420 690,720 690,1650 1080,1920" fill="${C.surface}"/>
    <!-- Lantern glow -->
    <circle cx="380" cy="880" r="85" fill="${C.amber}" opacity="0.22"/>
    <circle cx="380" cy="880" r="18" fill="${C.amber}"/>
    <!-- Hooded silhouette -->
    <path d="M460 1500 L485 1080 Q540 960 595 1080 L625 1500 Z" fill="${C.bg}"/>
    <circle cx="540" cy="1020" r="52" fill="${C.bg}"/>
    <!-- Curved knife -->
    <path d="M615 1290 Q690 1340 655 1430 Q640 1360 615 1290 Z" fill="${C.bone}" opacity="0.9"/>
    ` +
    fogAndVignette(1080, 1920),

  prologo_4: () =>
    sceneBase(1080, 1920, C.bg, C.elev, 540, 230) +
    churchTower(540, 1180) +
    `
    <!-- Crowd in square + one figure apart -->
    <g fill="${C.bg}">
      <ellipse cx="210" cy="1460" rx="55" ry="135"/><circle cx="210" cy="1300" r="38"/>
      <ellipse cx="340" cy="1490" rx="58" ry="140"/><circle cx="340" cy="1325" r="40"/>
      <ellipse cx="480" cy="1450" rx="55" ry="135"/><circle cx="480" cy="1290" r="38"/>
      <ellipse cx="620" cy="1480" rx="56" ry="138"/><circle cx="620" cy="1315" r="39"/>
      <ellipse cx="890" cy="1490" rx="54" ry="135"/><circle cx="890" cy="1330" r="38"/>
    </g>
    <!-- Torch glow -->
    <circle cx="290" cy="1220" r="45" fill="${C.amber}" opacity="0.35"/>
    <circle cx="660" cy="1210" r="45" fill="${C.amber}" opacity="0.35"/>
    ` +
    fogAndVignette(1080, 1920),

  noite: () =>
    sceneBase(1080, 1920, '#070E12', C.surface, 800, 260) +
    villageHouses(1380) +
    `
    <!-- Single lit window -->
    <rect x="705" y="1190" width="44" height="60" fill="${C.amber}" opacity="0.88"/>
    <!-- Lamppost + raven -->
    <rect x="260" y="960" width="14" height="460" fill="${C.bg}"/>
    <circle cx="267" cy="950" r="24" fill="${C.amber}" opacity="0.8"/>
    <path d="M244 924 Q267 906 290 924 L274 934 Z" fill="${C.bg}"/>
    <!-- Shadow passing -->
    <path d="M490 1520 L515 1170 Q550 1100 585 1170 L615 1520 Z" fill="${C.bg}" opacity="0.92"/>
    <circle cx="550" cy="1125" r="38" fill="${C.bg}"/>
    ` +
    fogAndVignette(1080, 1920),

  amanhecer_vitima: () =>
    sceneBase(1080, 1920, C.surface, C.elev, 240, 260) +
    `
    <rect x="140" y="640" width="800" height="860" fill="${C.surface}"/>
    <rect x="430" y="920" width="220" height="580" fill="${C.bg}"/>
    <!-- Spilled bread basket -->
    <ellipse cx="380" cy="1540" rx="52" ry="30" fill="${C.amber}" opacity="0.72"/>
    <circle cx="450" cy="1570" r="22" fill="${C.amber}" opacity="0.75"/>
    <!-- Dark red stain -->
    <ellipse cx="555" cy="1585" rx="68" ry="26" fill="${C.blood}" opacity="0.88"/>
    <circle cx="635" cy="1610" r="14" fill="${C.blood}" opacity="0.82"/>
    ` +
    fogAndVignette(1080, 1920),

  amanhecer_vazio: () =>
    sceneBase(1080, 1920, C.surface, C.elev, 820, 280) +
    villageHouses(1360) +
    `
    <!-- Wooden fence + rooster silhouette -->
    <rect x="120" y="1380" width="840" height="16" fill="${C.bg}"/>
    <path d="M740 1380 L740 1310 Q770 1275 795 1300 L820 1295 L805 1320 Q810 1355 775 1380 Z" fill="${C.bg}"/>
    <!-- Hidden knife under windowsill -->
    <rect x="280" y="1160" width="120" height="18" fill="${C.elev}"/>
    <path d="M300 1185 L385 1185 L360 1205 Z" fill="${C.bone}" opacity="0.7"/>
    ` +
    fogAndVignette(1080, 1920),

  discussao: () =>
    sceneBase(1080, 1920, C.bg, C.elev, 540, 240) +
    villageHouses(1280) +
    `
    <!-- Villagers in circle + empty chair in center -->
    <rect x="495" y="1380" width="90" height="12" fill="${C.amber}" opacity="0.8"/>
    <rect x="505" y="1310" width="12" height="140" fill="${C.amber}" opacity="0.8"/>
    <rect x="565" y="1380" width="12" height="70" fill="${C.amber}" opacity="0.8"/>
    <g fill="${C.bg}">
      <ellipse cx="220" cy="1440" rx="60" ry="150"/><circle cx="220" cy="1270" r="42"/>
      <ellipse cx="360" cy="1370" rx="52" ry="130"/><circle cx="360" cy="1220" r="36"/>
      <ellipse cx="720" cy="1370" rx="52" ry="130"/><circle cx="720" cy="1220" r="36"/>
      <ellipse cx="860" cy="1440" rx="60" ry="150"/><circle cx="860" cy="1270" r="42"/>
    </g>
    <circle cx="290" cy="1230" r="55" fill="${C.amber}" opacity="0.28"/>
    <circle cx="790" cy="1230" r="55" fill="${C.amber}" opacity="0.28"/>
    ` +
    fogAndVignette(1080, 1920),

  votacao: () =>
    sceneBase(1080, 1920, C.bg, C.surface, 540, 240) +
    `
    <!-- Lone figure in center -->
    <ellipse cx="540" cy="1380" rx="70" ry="185" fill="${C.bg}"/>
    <circle cx="540" cy="1170" r="48" fill="${C.bg}" stroke="${C.amber}" stroke-width="2" opacity="0.9"/>
    <!-- Pointing arms from crowd -->
    <line x1="120" y1="1280" x2="430" y2="1240" stroke="${C.bone}" stroke-width="18" stroke-linecap="round" opacity="0.7"/>
    <line x1="140" y1="1420" x2="420" y2="1340" stroke="${C.bone}" stroke-width="18" stroke-linecap="round" opacity="0.65"/>
    <line x1="960" y1="1280" x2="650" y2="1240" stroke="${C.bone}" stroke-width="18" stroke-linecap="round" opacity="0.7"/>
    <line x1="940" y1="1420" x2="660" y2="1340" stroke="${C.bone}" stroke-width="18" stroke-linecap="round" opacity="0.65"/>
    <circle cx="540" cy="1240" r="190" fill="${C.blood}" opacity="0.16"/>
    ` +
    fogAndVignette(1080, 1920),

  acusacao: () =>
    sceneBase(1080, 1920, C.bg, C.elev, 260, 240) +
    `
    <!-- Detective on left pointing across square -->
    <path d="M180 1560 L220 1120 L310 1120 L350 1560 Z" fill="${C.bg}"/>
    <circle cx="265" cy="1070" r="44" fill="${C.bg}"/>
    <ellipse cx="265" cy="1040" rx="64" ry="12" fill="${C.bg}"/>
    <rect x="235" y="1002" width="60" height="38" fill="${C.bg}"/>
    <line x1="300" y1="1175" x2="540" y2="1150" stroke="${C.amber}" stroke-width="18" stroke-linecap="round"/>
    <!-- Lantern between them -->
    <circle cx="540" cy="1270" r="110" fill="${C.amber}" opacity="0.22"/>
    <circle cx="540" cy="1270" r="22" fill="${C.amber}"/>
    <!-- Hooded target on right -->
    <path d="M740 1560 L775 1130 Q825 1030 875 1130 L910 1560 Z" fill="${C.bg}" stroke="${C.blood}" stroke-width="3"/>
    <circle cx="825" cy="1085" r="42" fill="${C.bg}"/>
    ` +
    fogAndVignette(1080, 1920),

  vitoria_vila: () =>
    sceneBase(1080, 1920, C.elev, C.amber, 540, 420, C.amber) +
    churchTower(540, 1260) +
    villageHouses(1280) +
    `
    <!-- Abandoned cloak & curved knife on cobblestones -->
    <path d="M360 1560 Q520 1470 720 1560 Q640 1630 420 1610 Z" fill="${C.bg}"/>
    <path d="M560 1530 Q630 1515 680 1565 Q610 1565 560 1530 Z" fill="${C.bone}"/>
    ` +
    fogAndVignette(1080, 1920),

  vitoria_detetive: () =>
    sceneBase(1080, 1920, C.surface, C.amber, 540, 320, C.amber) +
    `
    <!-- Detective standing tall in golden light -->
    <circle cx="540" cy="1120" r="260" fill="${C.amber}" opacity="0.2"/>
    <path d="M440 1600 L485 1070 L595 1070 L640 1600 Z" fill="${C.bg}"/>
    <circle cx="540" cy="1015" r="48" fill="${C.bg}"/>
    <ellipse cx="540" cy="985" rx="74" ry="14" fill="${C.bg}"/>
    <rect x="505" y="942" width="70" height="44" fill="${C.bg}"/>
    <!-- Magnifying glass raised -->
    <circle cx="655" cy="1050" r="34" fill="none" stroke="${C.amber}" stroke-width="8"/>
    <line x1="630" y1="1076" x2="590" y2="1125" stroke="${C.amber}" stroke-width="9"/>
    ` +
    fogAndVignette(1080, 1920),

  vitoria_assassino: () =>
    sceneBase(1080, 1920, '#090608', C.blood, 540, 300, C.blood) +
    churchTower(540, 1260) +
    `
    <!-- Steps + assassin sitting alone -->
    <rect x="340" y="1260" width="400" height="40" fill="${C.surface}"/>
    <rect x="300" y="1300" width="480" height="45" fill="${C.elev}"/>
    <rect x="260" y="1345" width="560" height="50" fill="${C.surface}"/>
    <path d="M480 1345 L495 1175 Q540 1110 585 1175 L605 1345 Z" fill="${C.bg}"/>
    <circle cx="540" cy="1135" r="38" fill="${C.bg}"/>
    <!-- Gleaming knife -->
    <path d="M600 1245 Q665 1215 695 1275 Q640 1270 600 1245 Z" fill="${C.bone}"/>
    <!-- Ravens -->
    <path d="M220 1240 Q245 1215 270 1240 Z" fill="${C.bg}"/>
    <path d="M820 1280 Q845 1255 870 1280 Z" fill="${C.bg}"/>
    ` +
    fogAndVignette(1080, 1920),
};

for (const [key, builder] of Object.entries(scenes)) {
  writeFileSync(join(outDir, `${key}.svg`), wrapSvg(key, key, 1080, 1920, builder()));
}

// 3. ROLE CARDS (768x1024)
function roleCard(artKey, title, accent, silhouetteBody, emblem) {
  return wrapSvg(
    artKey,
    title,
    768,
    1024,
    `
    <defs>
      <linearGradient id="cardBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${C.elev}"/>
        <stop offset="100%" stop-color="${C.bg}"/>
      </linearGradient>
    </defs>
    <rect width="768" height="1024" fill="url(#cardBg)"/>
    <rect x="28" y="28" width="712" height="968" rx="22" fill="none" stroke="${accent}" stroke-width="4" opacity="0.75"/>
    <rect x="44" y="44" width="680" height="936" rx="14" fill="none" stroke="${C.bone}" stroke-width="1.5" opacity="0.25"/>
    <circle cx="384" cy="360" r="210" fill="${accent}" opacity="0.14"/>
    <circle cx="384" cy="220" r="95" fill="${C.bone}" opacity="0.12"/>
    ${silhouetteBody}
    <!-- Emblem badge at bottom -->
    <circle cx="384" cy="820" r="64" fill="${C.surface}" stroke="${accent}" stroke-width="4"/>
    ${emblem}
    `
  );
}

const stdBust = `<path d="M220 740 L265 480 Q384 420 503 480 L548 740 Z" fill="${C.bg}"/><circle cx="384" cy="355" r="78" fill="${C.bg}"/>`;

const roles = {
  role_detetive: [
    'Detetive',
    C.amber,
    `<path d="M210 740 L260 475 L508 475 L558 740 Z" fill="${C.bg}"/>
     <circle cx="384" cy="355" r="76" fill="${C.bg}"/>
     <ellipse cx="384" cy="300" rx="115" ry="18" fill="${C.bg}"/>
     <rect x="328" y="232" width="112" height="68" fill="${C.bg}"/>`,
    `<circle cx="374" cy="810" r="24" fill="none" stroke="${C.amber}" stroke-width="7"/>
     <line x1="392" y1="828" x2="416" y2="854" stroke="${C.amber}" stroke-width="8" stroke-linecap="round"/>`,
  ],
  role_assassino: [
    'Assassino',
    C.blood,
    `<path d="M200 740 L255 440 Q384 250 513 440 L568 740 Z" fill="${C.bg}"/>
     <circle cx="384" cy="375" r="70" fill="${C.surface}"/>
     <path d="M352 402 Q384 424 416 402" fill="none" stroke="${C.blood}" stroke-width="4"/>`,
    `<path d="M386 772 Q418 806 376 860 Q364 816 386 772 Z" fill="${C.blood}"/>
     <rect x="364" y="852" width="26" height="6" fill="${C.amber}"/>`,
  ],
  role_padeiro: [
    'Padeiro',
    C.amber,
    stdBust,
    `<path d="M342 835 A42 28 0 0 1 426 835 Z" fill="${C.amber}"/><line x1="358" y1="816" x2="368" y2="832" stroke="${C.bg}" stroke-width="4"/><line x1="384" y1="812" x2="394" y2="832" stroke="${C.bg}" stroke-width="4"/>`,
  ],
  role_pastor: [
    'Pastor',
    C.bone,
    stdBust,
    `<path d="M384 862 L384 795 A18 18 0 1 1 416 798" fill="none" stroke="${C.amber}" stroke-width="7" stroke-linecap="round"/>`,
  ],
  role_campones: [
    'Camponês',
    C.amber,
    `${stdBust}<ellipse cx="384" cy="296" rx="122" ry="18" fill="${C.elev}"/>`,
    `<line x1="384" y1="858" x2="384" y2="780" stroke="${C.amber}" stroke-width="5"/><ellipse cx="368" cy="798" rx="10" ry="6" fill="${C.amber}"/><ellipse cx="400" cy="812" rx="10" ry="6" fill="${C.amber}"/><ellipse cx="368" cy="826" rx="10" ry="6" fill="${C.amber}"/>`,
  ],
  role_ferreiro: [
    'Ferreiro',
    C.amber,
    stdBust,
    `<rect x="352" y="788" width="56" height="24" rx="4" fill="${C.bone}"/><line x1="380" y1="812" x2="380" y2="860" stroke="${C.amber}" stroke-width="8" stroke-linecap="round"/>`,
  ],
  role_curandeira: [
    'Curandeira',
    C.moss,
    stdBust,
    `<path d="M384 856 Q348 815 384 780 Q420 815 384 856 Z" fill="${C.moss}"/><line x1="384" y1="790" x2="384" y2="852" stroke="${C.bg}" stroke-width="4"/>`,
  ],
  role_taverneiro: [
    'Taverneiro',
    C.amber,
    stdBust,
    `<rect x="358" y="794" width="42" height="52" rx="6" fill="${C.amber}"/><path d="M400 806 H414 V834 H400" fill="none" stroke="${C.amber}" stroke-width="6"/>`,
  ],
  role_moleiro: [
    'Moleiro',
    C.bone,
    stdBust,
    `<circle cx="384" cy="820" r="10" fill="${C.amber}"/><line x1="354" y1="790" x2="414" y2="850" stroke="${C.bone}" stroke-width="7"/><line x1="414" y1="790" x2="354" y2="850" stroke="${C.bone}" stroke-width="7"/>`,
  ],
  role_tecela: [
    'Tecelã',
    C.bone,
    stdBust,
    `<rect x="366" y="784" width="36" height="72" rx="6" fill="${C.amber}"/><line x1="358" y1="784" x2="410" y2="784" stroke="${C.bone}" stroke-width="6"/><line x1="358" y1="856" x2="410" y2="856" stroke="${C.bone}" stroke-width="6"/>`,
  ],
  role_lenhador: [
    'Lenhador',
    C.amber,
    stdBust,
    `<line x1="364" y1="860" x2="404" y2="782" stroke="${C.amber}" stroke-width="7" stroke-linecap="round"/><path d="M388 784 L424 794 L410 822 L382 802 Z" fill="${C.bone}"/>`,
  ],
  role_pescador: [
    'Pescador',
    C.bone,
    stdBust,
    `<path d="M348 820 Q384 790 416 820 Q384 850 348 820 Z" fill="${C.bone}"/><polygon points="414,820 432,804 432,836" fill="${C.bone}"/>`,
  ],
  role_boticario: [
    'Boticário',
    C.moss,
    stdBust,
    `<rect x="374" y="782" width="20" height="16" fill="${C.amber}"/><path d="M372 798 L352 848 Q384 862 416 848 L396 798 Z" fill="${C.moss}"/>`,
  ],
  role_lavadeira: [
    'Lavadeira',
    C.blood,
    stdBust,
    `<rect x="358" y="784" width="52" height="72" rx="6" fill="none" stroke="${C.bone}" stroke-width="5"/><line x1="364" y1="804" x2="404" y2="804" stroke="${C.amber}" stroke-width="4"/><line x1="364" y1="822" x2="404" y2="822" stroke="${C.blood}" stroke-width="4"/><line x1="364" y1="840" x2="404" y2="840" stroke="${C.amber}" stroke-width="4"/>`,
  ],
};

for (const [key, [title, accent, body, emblem]] of Object.entries(roles)) {
  writeFileSync(join(outDir, `${key}.svg`), roleCard(key, title, accent, body, emblem));
}

// 4. AVATARS (256x256)
const avatarSymbols = [
  ['avatar_01', 'Avatar Pão', `<path d="M80 154 A48 34 0 0 1 176 154 Z" fill="${C.amber}"/><line x1="104" y1="130" x2="116" y2="150" stroke="${C.bg}" stroke-width="5"/><line x1="132" y1="126" x2="144" y2="150" stroke="${C.bg}" stroke-width="5"/>`],
  ['avatar_02', 'Avatar Cajado', `<path d="M128 192 L128 92 A24 24 0 1 1 170 96" fill="none" stroke="${C.amber}" stroke-width="11" stroke-linecap="round"/>`],
  ['avatar_03', 'Avatar Trigo', `<line x1="128" y1="194" x2="128" y2="74" stroke="${C.amber}" stroke-width="7"/><ellipse cx="104" cy="100" rx="16" ry="9" fill="${C.amber}"/><ellipse cx="152" cy="118" rx="16" ry="9" fill="${C.amber}"/><ellipse cx="104" cy="138" rx="16" ry="9" fill="${C.amber}"/><ellipse cx="152" cy="156" rx="16" ry="9" fill="${C.amber}"/>`],
  ['avatar_04', 'Avatar Martelo', `<rect x="82" y="76" width="92" height="36" rx="6" fill="${C.bone}"/><line x1="128" y1="112" x2="128" y2="192" stroke="${C.amber}" stroke-width="14" stroke-linecap="round"/>`],
  ['avatar_05', 'Avatar Erva', `<path d="M128 188 Q74 128 128 68 Q182 128 128 188 Z" fill="${C.moss}"/><line x1="128" y1="84" x2="128" y2="184" stroke="${C.bg}" stroke-width="6"/>`],
  ['avatar_06', 'Avatar Caneca', `<rect x="88" y="84" width="64" height="92" rx="10" fill="${C.amber}"/><path d="M152 104 H174 V154 H152" fill="none" stroke="${C.amber}" stroke-width="10" stroke-linejoin="round"/>`],
  ['avatar_07', 'Avatar Moinho', `<circle cx="128" cy="128" r="14" fill="${C.amber}"/><line x1="78" y1="78" x2="178" y2="178" stroke="${C.bone}" stroke-width="12" stroke-linecap="round"/><line x1="178" y1="78" x2="78" y2="178" stroke="${C.bone}" stroke-width="12" stroke-linecap="round"/>`],
  ['avatar_08', 'Avatar Fuso', `<rect x="102" y="76" width="52" height="104" rx="8" fill="${C.amber}"/><line x1="88" y1="76" x2="168" y2="76" stroke="${C.bone}" stroke-width="10" stroke-linecap="round"/><line x1="88" y1="180" x2="168" y2="180" stroke="${C.bone}" stroke-width="10" stroke-linecap="round"/>`],
  ['avatar_09', 'Avatar Machado', `<line x1="92" y1="188" x2="162" y2="74" stroke="${C.amber}" stroke-width="12" stroke-linecap="round"/><path d="M134 74 L184 92 L162 132 L122 102 Z" fill="${C.bone}"/>`],
  ['avatar_10', 'Avatar Peixe', `<path d="M72 128 Q128 84 172 128 Q128 172 72 128 Z" fill="${C.bone}"/><polygon points="168,128 194,102 194,154" fill="${C.bone}"/><circle cx="102" cy="122" r="5" fill="${C.bg}"/>`],
  ['avatar_11', 'Avatar Frasco', `<rect x="112" y="68" width="32" height="24" rx="4" fill="${C.amber}"/><path d="M110 92 L78 168 Q128 190 178 168 L146 92 Z" fill="${C.moss}"/>`],
  ['avatar_12', 'Avatar Tábua', `<rect x="88" y="68" width="80" height="120" rx="10" fill="none" stroke="${C.bone}" stroke-width="8"/><line x1="100" y1="100" x2="156" y2="100" stroke="${C.amber}" stroke-width="7"/><line x1="100" y1="128" x2="156" y2="128" stroke="${C.blood}" stroke-width="7"/><line x1="100" y1="156" x2="156" y2="156" stroke="${C.amber}" stroke-width="7"/>`],
];

for (const [key, title, symbol] of avatarSymbols) {
  writeFileSync(
    join(outDir, `${key}.svg`),
    wrapSvg(
      key,
      title,
      256,
      256,
      `
      <circle cx="128" cy="128" r="124" fill="${C.surface}" stroke="${C.elev}" stroke-width="8"/>
      <circle cx="128" cy="128" r="106" fill="${C.bg}" stroke="${C.amber}" stroke-width="2" opacity="0.6"/>
      ${symbol}
      `
    )
  );
}

const total = 1 + Object.keys(scenes).length + Object.keys(roles).length + avatarSymbols.length;
console.log(`Generated ${total} placeholder SVGs in`, outDir);
