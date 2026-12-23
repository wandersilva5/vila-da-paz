const BLOCKED_PATTERNS: RegExp[] = [
  /\b(merda|merdinha|bosta|porra|caralho|caralhinho|cacete|desgra[cç]a)\b/,
  /\b(foda|foder|fodase|fodido|fodida|fuder|fodam-se)\b/,
  /\b(puta|puto|putinha|prostitut[ao]|vai tomar no cu|vai se fuder|vai se foder)\b/,
  /\b(filho da puta|filha da puta|pnc)\b/,
  /\b(viado|viada|bicha|boiola|traveco|marica|maricas|sapat[aã]o)\b/,
  /\b(pica|piroca|rola|buceta|xoxota|pau no cu|punheta|gozada)\b/,
  /\b(neg[oa] de merda|macaco de merda|volta pra [aá]frica)\b/,
  /\b(vou te matar|vou te bater|vou te pegar|te mando pra cadeia)\b/,
];

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isMessageAllowed(text: string | undefined): boolean {
  if (!text) return true;
  const normalized = normalize(text);
  if (!normalized) return true;
  return !BLOCKED_PATTERNS.some((pattern) => pattern.test(normalized));
}
