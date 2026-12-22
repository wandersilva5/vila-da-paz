export type Pace = 'rapido' | 'normal' | 'longo';

export const MIN_PLAYERS = 6;
export const MAX_PLAYERS = 12;
export const CODE_LENGTH = 6;
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const ROOM_TTL_MS = 2 * 60 * 60 * 1000;
export const LOBBY_DISCONNECT_GRACE_MS = 60 * 1000;

export const ROLE_REVEAL_SECONDS = 30;
export const PROLOGUE_SLIDE_SECONDS = 12;
export const PROLOGUE_SLIDE_COUNT = 4;
export const DAWN_SECONDS = 15;
export const RESOLVE_SECONDS = 12;

export const MAX_OPINIONS_PER_DAY = 3;

export const PACE_PRESETS: Record<
  Pace,
  { nightSeconds: number; discussionSeconds: number; voteSeconds: number }
> = {
  rapido: { nightSeconds: 20, discussionSeconds: 90, voteSeconds: 30 },
  normal: { nightSeconds: 30, discussionSeconds: 150, voteSeconds: 45 },
  longo: { nightSeconds: 45, discussionSeconds: 240, voteSeconds: 60 },
};

export const AVATAR_IDS = [
  'avatar_01',
  'avatar_02',
  'avatar_03',
  'avatar_04',
  'avatar_05',
  'avatar_06',
  'avatar_07',
  'avatar_08',
  'avatar_09',
  'avatar_10',
  'avatar_11',
  'avatar_12',
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export const SERVER_PORT = Number(process.env.PORT ?? 3000);
export const SERVER_HOST = process.env.HOST ?? '0.0.0.0';
