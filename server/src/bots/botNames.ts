import { AVATAR_IDS, AvatarId } from '../config.js';
import type { Player } from '../rooms/room.js';

export const BOT_NAMES = [
  'Anselmo',
  'Benta',
  'Ciro',
  'Dália',
  'Elias',
  'Frida',
  'Gideão',
  'Helena',
  'Ivo',
  'Jana',
  'Laurindo',
  'Marta',
  'Nuno',
  'Olívia',
  'Quirina',
  'Rúben',
] as const;

export function pickBotName(existingPlayers: readonly Player[]): string {
  const used = new Set(existingPlayers.map((p) => p.name.toLowerCase()));
  for (const name of BOT_NAMES) {
    if (!used.has(name.toLowerCase())) {
      return name;
    }
  }
  let idx = 1;
  while (used.has(`aldeão ${idx}`)) {
    idx++;
  }
  return `Aldeão ${idx}`;
}

export function pickBotAvatar(existingPlayers: readonly Player[]): AvatarId {
  const counts = new Map<AvatarId, number>();
  for (const id of AVATAR_IDS) {
    counts.set(id, 0);
  }
  for (const p of existingPlayers) {
    counts.set(p.avatar, (counts.get(p.avatar) ?? 0) + 1);
  }
  let best: AvatarId = AVATAR_IDS[0];
  let minCount = Infinity;
  for (const id of AVATAR_IDS) {
    const c = counts.get(id) ?? 0;
    if (c < minCount) {
      minCount = c;
      best = id;
    }
  }
  return best;
}
