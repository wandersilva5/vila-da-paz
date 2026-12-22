export const DISTRUST_LINES = [
  'Tem algo de errado com [X]. Não sei explicar, mas sinto.',
  'Não confio em [X]. Desculpa.',
  '[X] está quieto demais para quem não deve nada.',
  'Eu vi [X] olhando demais para a porta da capela.',
  'Se eu tivesse que apostar, apostaria em [X].',
  '[X] mudou de assunto rápido demais quando o nome do crime apareceu.',
  'O jeito de [X] falar me arrepia.',
  'Acho que [X] sabe mais do que diz.',
  'Fique de olho em [X]. Só isso.',
] as const;

export const TRUST_LINES = [
  'Eu confio em [X]. Por enquanto.',
  '[X] não tem cara de quem carrega uma faca.',
  'Se [X] for o assassino, eu juro que nunca mais durmo.',
  'Deixem [X] em paz. Ele está tão perdido quanto nós.',
  'Não vejo mal em [X].',
  'Prefiro ouvir [X] do que acusar.',
] as const;

export const DEFENSE_LINES = [
  'Eu? Eu estava em casa a noite toda. Como todo mundo aqui.',
  'Apontar para mim é fácil. Difícil é olhar para quem está calado.',
  'Se eu fosse o assassino, vocês já estariam mortos.',
  'Tudo bem. Desconfiem de mim. Mas não esqueçam de quem não fala nada.',
] as const;

export const BLUFF_CLAIM_LINES = [
  'Chega. Eu sou o Detetive. E já sei quem é o assassino.',
  'Podem me odiar depois. Sou o Detetive, e [X] é quem vocês procuram.',
] as const;

export function pickBotLine(
  lines: readonly string[],
  rngFloat: () => number,
  targetName?: string
): string {
  const idx = Math.floor(rngFloat() * lines.length) % lines.length;
  const line = lines[idx];
  return targetName ? line.replaceAll('[X]', targetName) : line;
}
