export type NarrationId =
  | 'prologo_1'
  | 'prologo_2'
  | 'prologo_3'
  | 'prologo_4'
  | 'noite_1'
  | 'noite_comum'
  | 'amanhecer_vazio'
  | 'amanhecer_vitima'
  | 'amanhecer_detetive'
  | 'investigacao_inocente'
  | 'investigacao_assassino'
  | 'discussao'
  | 'votacao'
  | 'voto_empate'
  | 'voto_aldeao'
  | 'voto_detetive'
  | 'voto_assassino'
  | 'acusacao_certa'
  | 'acusacao_errada'
  | 'fim_vila'
  | 'fim_detetive'
  | 'fim_assassino_detetive'
  | 'fim_assassino_voto'
  | 'fim_assassino_tempo';

export interface NarrationPayload {
  id: NarrationId;
  title: string;
  paragraphs: string[];
  artKey: string;
}

interface NarrationTemplate {
  title: string;
  artKey: string;
  paragraphs: string[];
}

const NARRATIONS: Record<NarrationId, NarrationTemplate> = {
  prologo_1: {
    title: 'A Vila da Paz',
    artKey: 'prologo_1',
    paragraphs: [
      'Havia, entre as montanhas, um lugar chamado Vila da Paz. Não porque a dor não chegasse até lá — mas porque todos haviam jurado, diante do altar, nunca pronunciar o nome dela em voz alta.',
      'As casas eram de pedra. O sino tocava às seis. E o pão do Padeiro era o único relógio que a vila precisava.',
    ],
  },
  prologo_2: {
    title: 'A manhã em que tudo mudou',
    artKey: 'prologo_2',
    paragraphs: [
      'Até aquela manhã. O sino tocou tarde. O pão não cresceu. E a porta da casa na esquina amanheceu aberta, balançando ao vento como uma boca que já não sabia o que dizer.',
      'Dentro, ninguém. Sobre a mesa, um copo ainda pela metade. Na lama do quintal, pegadas que iam até a praça — e não voltavam.',
    ],
  },
  prologo_3: {
    title: 'O homem que enxerga',
    artKey: 'prologo_3',
    paragraphs: [
      'Dizem que, entre os moradores, há um homem que vê o que os outros desviam os olhos. Um homem que passou a vida inteira observando portas, sombras e mentiras.',
      'E dizem também que, naquela noite, alguém caminhou entre as casas sem fazer barulho. Alguém que conhece cada tábua, cada segredo, cada sono.',
    ],
  },
  prologo_4: {
    title: 'O julgamento',
    artKey: 'prologo_4',
    paragraphs: [
      'A vila se reuniu na praça. Ninguém confia em ninguém. Um deles carrega uma faca. Um deles carrega a verdade. E todos os outros só têm a própria voz — e o medo de errar.',
      'Que comece o julgamento. Que a noite tenha piedade de nós.',
    ],
  },
  noite_1: {
    title: 'Noite 1 — O Presságio',
    artKey: 'noite',
    paragraphs: [
      'A primeira noite é a mais longa. As portas se fecham. As velas se apagam. Mas ninguém dorme de verdade.',
      'Em algum lugar, uma faca é afiada contra a pedra. Em outro, um homem acende uma lanterna e observa. A vila prende a respiração. Amanhã, alguém será lembrado — ou esquecido para sempre.',
    ],
  },
  noite_comum: {
    title: 'A Noite Cai',
    artKey: 'noite',
    paragraphs: [
      'A lua se esconde atrás da serra. Um a um, os lampiões se apagam. No silêncio, cada tábua range como um aviso.',
      'Você ouve passos. Eles param. Depois continuam — mais perto. A vila está nas mãos de quem não tem medo do escuro.',
    ],
  },
  amanhecer_vazio: {
    title: 'Amanhecer sem Sangue',
    artKey: 'amanhecer_vazio',
    paragraphs: [
      'A noite passou sem sangue. Ninguém morreu. Mas algo mudou: há olheiras em cada rosto, e os olhares já não se cruzam como antes.',
      'A faca ainda está limpa. Por enquanto.',
    ],
  },
  amanhecer_vitima: {
    title: 'Um Amanhecer Frio',
    artKey: 'amanhecer_vitima',
    paragraphs: [
      'O galo cantou tarde demais. Quando o sol enfim subiu, a vila encontrou a porta de [Nome] aberta. Dentro, o silêncio. Sobre a mesa, um copo ainda pela metade. E na lama do quintal, pegadas que iam até a praça — e não voltavam.',
      '[Nome] era apenas um [Papel]. Não era o assassino. E agora a vila tem uma dívida a mais com a escuridão.',
    ],
  },
  amanhecer_detetive: {
    title: 'O Silêncio do Investigador',
    artKey: 'amanhecer_vitima',
    paragraphs: [
      'O galo cantou tarde demais. A porta de [Nome] estava aberta. Sobre a mesa, uma lanterna ainda acesa — e um caderno com nomes riscados um a um. A vila não entendeu o que perdeu até ver o silêncio nos olhos de quem o encontrou.',
      '[Nome] era o Detetive. E agora, sem ninguém para enxergar o escuro, a noite já não precisa mais se esconder.',
    ],
  },
  investigacao_inocente: {
    title: 'Observação da Noite',
    artKey: 'noite',
    paragraphs: [
      'Você observou [Nome] pela fresta. A respiração calma, os gestos de sempre. Não há sangue nas mãos dele. Não esta noite.',
    ],
  },
  investigacao_assassino: {
    title: 'A Verdade na Sombra',
    artKey: 'noite',
    paragraphs: [
      'Você observou [Nome]. E viu: a luz da vela refletindo em algo que não deveria estar ali. Uma lâmina. Um sorriso. Você encontrou o assassino — agora precisa viver o suficiente para falar.',
    ],
  },
  discussao: {
    title: 'Na Praça',
    artKey: 'discussao',
    paragraphs: [
      'A praça está em silêncio. Alguém aqui sabe. Alguém aqui viu. Alguém aqui mentiu.',
      'Olhe nos olhos de cada um. Pergunte. Duvide. Porque hoje a vila precisa escolher em quem confiar — antes que a noite escolha por vocês.',
    ],
  },
  votacao: {
    title: 'O Voto',
    artKey: 'votacao',
    paragraphs: [
      'Chegou a hora. Um por um, os dedos se levantam. Não há juiz, não há tribunal. Só o medo e a memória do que viram.',
      'Que a vila decida — e que Deus tenha piedade de quem ela condenar.',
    ],
  },
  voto_empate: {
    title: 'Empate na Praça',
    artKey: 'votacao',
    paragraphs: [
      'Ninguém teve coragem de apontar. Ou todos tiveram medo. A praça se dissolveu em murmúrios, e a noite caiu mais cedo do que o costume. O assassino agradeceu em silêncio.',
    ],
  },
  voto_aldeao: {
    title: 'Inocente Condenado',
    artKey: 'votacao',
    paragraphs: [
      'A vila apontou. A vila condenou. E a vila errou. [Nome] morreu com o nome de [Papel] nos lábios e o espanto nos olhos.',
      'A praça se esvaziou em silêncio. Em algum lugar, uma porta se fechou devagar. O assassino ainda está aqui — e agora ri sozinho no escuro.',
    ],
  },
  voto_detetive: {
    title: 'A Chave Entregue',
    artKey: 'votacao',
    paragraphs: [
      'A vila levantou as mãos contra o único homem que podia salvá-la. [Nome] não lutou. Olhou para cada rosto, um por um, como quem guarda uma imagem para depois.',
      'E então a luz se apagou. A vila da Paz acabara de entregar a própria chave ao assassino.',
    ],
  },
  voto_assassino: {
    title: 'A Queda da Máscara',
    artKey: 'votacao',
    paragraphs: [
      'O silêncio durou o tempo de uma respiração. Depois, o grito. [Nome] não negou. Não correu. Apenas sorriu — e o sorriso era pior que a faca.',
      'A vila da Paz tinha, enfim, encontrado o mal que dormia entre suas paredes. Mas ninguém conseguiu dormir naquela noite. Porque agora sabiam do que eram capazes.',
    ],
  },
  acusacao_certa: {
    title: 'Apontamento Certo',
    artKey: 'acusacao',
    paragraphs: [
      'O detetive se levantou. A praça inteira se calou. Ele não tinha exércitos, não tinha provas nas mãos — só a certeza de quem viu o que não devia. "Foi ele."',
      'E, pela primeira vez em muitos dias, o assassino sentiu medo. [Nome] tentou correr. A vila já não deixou. A verdade, quando enfim dita em voz alta, tem o peso de uma sentença.',
    ],
  },
  acusacao_errada: {
    title: 'Apontamento Errado',
    artKey: 'acusacao',
    paragraphs: [
      'O dedo do detetive apontou. O silêncio se rompeu em risos. Depois, em fúria. [Nome] era inocente — e a vila viu, naquele gesto, apenas um homem desesperado.',
      'O detetive baixou a mão. Tinha acabado de entregar a própria identidade ao inimigo. Escondido entre os rostos, o assassino sorriu. Agora sabia exatamente quem matar.',
    ],
  },
  fim_vila: {
    title: 'Vitória da Vila',
    artKey: 'vitoria_vila',
    paragraphs: [
      'Ao amanhecer, a vila da Paz enterrou o assassino fora dos muros. O sino voltou a tocar às seis. O pão voltou a crescer.',
      'Mas há noites em que o vento ainda traz o som de uma faca sendo afiada — e ninguém, em toda a vila, tem coragem de dizer que ouviu.',
    ],
  },
  fim_detetive: {
    title: 'Vitória do Detetive',
    artKey: 'vitoria_detetive',
    paragraphs: [
      'Chamaram-no de louco. De desconfiado. De estranho. Mas foi ele quem viu. Foi ele quem apontou. E foi a sua voz que devolveu o amanhecer à vila da Paz.',
      'Que os poetas cantem o nome de [Nome], o detetive — o homem que enxergou o escuro.',
    ],
  },
  fim_assassino_detetive: {
    title: 'Vitória do Assassino',
    artKey: 'vitoria_assassino',
    paragraphs: [
      'A vila da Paz nunca mais amanheceu igual. As portas ficaram abertas. O sino parou de tocar. O pão nunca mais cresceu.',
      'Dizem que o assassino ainda caminha entre as casas vazias, à espera de que outra vila se esqueça de trancar a porta. Ele não venceu pela força. Venceu porque a vila o deixou vencer.',
    ],
  },
  fim_assassino_voto: {
    title: 'O Silêncio Dele',
    artKey: 'vitoria_assassino',
    paragraphs: [
      'O sino tocou uma última vez, e não era para chamar ninguém à capela. A vila havia condenado o próprio protetor — e o assassino nem precisou sujar as mãos.',
      'Dizem que ele deixou a faca na praça, como quem devolve algo que não vai mais usar. A Vila da Paz dormiu em silêncio. E o silêncio era dele.',
    ],
  },
  fim_assassino_tempo: {
    title: 'O Assassino Escapou',
    artKey: 'vitoria_assassino',
    paragraphs: [
      'A lua cheia passou. E o nome do assassino nunca saiu de boca alguma. A vila da Paz cansou de ter medo — e o medo, quando cansa, vira silêncio.',
      'O assassino escapou entre os dedos da justiça. E levou a luz embora.',
    ],
  },
};

export function buildNarration(
  id: NarrationId,
  vars?: { name?: string; roleTitle?: string }
): NarrationPayload {
  const tpl = NARRATIONS[id];
  const replaceVars = (text: string) => {
    let out = text;
    if (vars?.name !== undefined) {
      out = out.replaceAll('[Nome]', vars.name);
    }
    if (vars?.roleTitle !== undefined) {
      out = out.replaceAll('[Papel]', vars.roleTitle);
    }
    return out;
  };
  return {
    id,
    title: tpl.title,
    artKey: tpl.artKey,
    paragraphs: tpl.paragraphs.map(replaceVars),
  };
}
