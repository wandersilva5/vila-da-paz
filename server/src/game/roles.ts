import { randomInt } from 'node:crypto';

export type VillagerRoleId =
  | 'padeiro'
  | 'pastor'
  | 'campones'
  | 'ferreiro'
  | 'curandeira'
  | 'taverneiro'
  | 'moleiro'
  | 'tecela'
  | 'lenhador'
  | 'pescador'
  | 'boticario'
  | 'lavadeira';

export type RoleId = 'assassino' | 'detetive' | VillagerRoleId;

export interface RoleCardInfo {
  roleId: RoleId;
  title: string;
  artKey: string;
  text: string;
  objective: string;
}

export const VILLAGER_ROLES: readonly VillagerRoleId[] = [
  'padeiro',
  'pastor',
  'campones',
  'ferreiro',
  'curandeira',
  'taverneiro',
  'moleiro',
  'tecela',
  'lenhador',
  'pescador',
  'boticario',
  'lavadeira',
] as const;

interface VillagerMeta {
  title: string;
  phrase: string;
}

const VILLAGER_META: Record<VillagerRoleId, VillagerMeta> = {
  padeiro: { title: 'Padeiro', phrase: 'Sabe quem sai de casa antes do sol.' },
  pastor: { title: 'Pastor', phrase: 'Guia as ovelhas. E observa os lobos.' },
  campones: { title: 'Camponês', phrase: 'Trabalha a terra. Ouve o que ela conta.' },
  ferreiro: {
    title: 'Ferreiro',
    phrase: 'Conhece o peso do ferro. E o som de uma lâmina.',
  },
  curandeira: {
    title: 'Curandeira',
    phrase: 'Cura feridas. Reconhece as que foram feitas por mãos humanas.',
  },
  taverneiro: { title: 'Taverneiro', phrase: 'Ouve tudo. Diz metade.' },
  moleiro: {
    title: 'Moleiro',
    phrase: 'Vê quem passa pela estrada. E quem volta tarde.',
  },
  tecela: { title: 'Tecelã', phrase: 'Fia histórias. E desfia mentiras.' },
  lenhador: {
    title: 'Lenhador',
    phrase: 'Entra na mata. Sabe o que se esconde nela.',
  },
  pescador: {
    title: 'Pescador',
    phrase: 'Lê o rio. E os olhos de quem mente.',
  },
  boticario: {
    title: 'Boticário',
    phrase: 'Conhece venenos. E por isso todos desconfiam dele.',
  },
  lavadeira: {
    title: 'Lavadeira',
    phrase: 'Lava a roupa da vila. E as manchas que ninguém quer explicar.',
  },
};

export function getRoleTitle(roleId: RoleId): string {
  if (roleId === 'detetive') return 'Detetive';
  if (roleId === 'assassino') return 'Assassino';
  return VILLAGER_META[roleId].title;
}

export function getRoleCard(roleId: RoleId): RoleCardInfo {
  if (roleId === 'detetive') {
    return {
      roleId,
      title: 'DETETIVE',
      artKey: 'role_detetive',
      text:
        'Você sempre foi o estranho da vila: o que repara onde os outros desviam os olhos. ' +
        'Toda noite, escolha uma pessoa para observar. Se for inocente, você saberá. ' +
        'Se for o assassino, terá a certeza que vale uma vida. Durante o dia, você é o único ' +
        'que pode APONTAR — e encerrar o pesadelo com uma palavra. Mas cuidado: se apontar errado, ' +
        'a vila inteira saberá quem você é. E o assassino também.',
      objective: 'Investigar à noite e APONTAR o Assassino durante a discussão.',
    };
  }

  if (roleId === 'assassino') {
    return {
      roleId,
      title: 'ASSASSINO',
      artKey: 'role_assassino',
      text:
        'Você sorriu pela última vez na manhã em que o sino tocou tarde. Desde então, cada rosto na praça é uma máscara — e a sua é a melhor de todas. ' +
        'Toda noite, escolha quem não verá o próximo amanhecer. Não é a vila que você precisa vencer: é o detetive. ' +
        'Se a lâmina encontrar o coração certo, a Vila da Paz será sua. Fale pouco. Ouça muito. E nunca deixe que percebam o quanto você gosta de observar.',
      objective: 'Matar o Detetive à noite ou fazer a vila condená-lo na votação.',
    };
  }

  const meta = VILLAGER_META[roleId];
  return {
    roleId,
    title: meta.title.toUpperCase(),
    artKey: `role_${roleId}`,
    text:
      `Você é o ${meta.title}. ${meta.phrase} Não tem poderes nem segredos — só a sua voz, o seu voto e o que viu. ` +
      'A vila precisa descobrir o assassino. E você precisa decidir em quem confiar. Lembre-se: o assassino também vota. E também sabe mentir.',
    objective: 'Observar, opinar e condenar o Assassino na votação.',
  };
}

export type IntRng = (maxExclusive: number) => number;

const cryptoIntRng: IntRng = (maxExclusive) => randomInt(0, maxExclusive);

function shuffle<T>(items: T[], rng: IntRng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function assignRoles<T extends { id: string }>(
  players: readonly T[],
  rng: IntRng = cryptoIntRng
): Map<string, RoleId> {
  if (players.length < 6 || players.length > 12) {
    throw new Error(`Invalid player count for role assignment: ${players.length}`);
  }

  const villagersNeeded = players.length - 2;
  const shuffledVillagers = shuffle([...VILLAGER_ROLES], rng).slice(0, villagersNeeded);
  const rolePool: RoleId[] = shuffle(['assassino', 'detetive', ...shuffledVillagers], rng);

  const assignment = new Map<string, RoleId>();
  players.forEach((p, idx) => {
    assignment.set(p.id, rolePool[idx]);
  });
  return assignment;
}
