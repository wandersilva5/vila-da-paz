import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

const CONTACT_EMAIL = 'wandersilva5@gmail.com';
const UPDATED_AT = '23 de dezembro de 2026';

const STYLES = `
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #0e0b14;
    color: #ece5d8;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    line-height: 1.65;
  }
  main {
    max-width: 820px;
    margin: 0 auto;
    padding: 40px 22px 64px;
  }
  a { color: #e0b45c; }
  h1 { font-size: 2rem; line-height: 1.2; margin: 0 0 6px; color: #f5e6c8; }
  h2 { font-size: 1.25rem; margin: 32px 0 8px; color: #e0b45c; }
  p, li { color: #d9d1c4; }
  ul { padding-left: 22px; }
  .meta { color: #a69c8c; font-size: 0.95rem; margin-bottom: 28px; }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 28px;
    padding-bottom: 16px;
    border-bottom: 1px solid #2f2738;
  }
  .card {
    background: #171220;
    border: 1px solid #2f2738;
    border-radius: 14px;
    padding: 22px 24px;
    margin-top: 22px;
  }
  footer {
    margin-top: 44px;
    padding-top: 18px;
    border-top: 1px solid #2f2738;
    color: #a69c8c;
    font-size: 0.9rem;
  }
  .tag {
    display: inline-block;
    background: #2a1f12;
    border: 1px solid #6b4d1f;
    color: #e0b45c;
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 0.8rem;
    margin-bottom: 12px;
  }
`;

function layout(title: string, content: string): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#0e0b14" />
  <title>${title} — Vila da Paz</title>
  <style>${STYLES}</style>
</head>
<body>
  <main>
    <nav>
      <a href="/">Vila da Paz</a>
      <a href="/privacidade">Política de Privacidade</a>
      <a href="/termos">Termos de Uso</a>
    </nav>
    ${content}
    <footer>
      <p>Vila da Paz — jogo social de dedução. Contato: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
    </footer>
  </main>
</body>
</html>`;
}

const homePage = layout(
  'Vila da Paz',
  `
  <span class="tag">Jogo social de dedução</span>
  <h1>Vila da Paz</h1>
  <p class="meta">Assassino, Detetive e Vítima — uma vila para descobrir a verdade.</p>
  <div class="card">
    <p>Este endereço hospeda o servidor do jogo <strong>Vila da Paz</strong> e seus documentos legais.</p>
    <ul>
      <li><a href="/privacidade">Política de Privacidade</a></li>
      <li><a href="/termos">Termos de Uso</a></li>
      <li><a href="/exclusao">Exclusão de Dados</a></li>
      <li><a href="/health">Status do servidor</a></li>
    </ul>
  </div>`,
);

const privacyPage = layout(
  'Política de Privacidade',
  `
  <span class="tag">Documento legal</span>
  <h1>Política de Privacidade</h1>
  <p class="meta">Última atualização: ${UPDATED_AT}</p>

  <p>Esta Política de Privacidade explica como o aplicativo e o servidor do jogo <strong>Vila da Paz</strong>
  (doravante "Vila da Paz", "nós" ou "serviço") tratam informações quando você usa o jogo.</p>

  <h2>1. Quem somos</h2>
  <p>O Vila da Paz é um jogo social de dedução para grupos de 6 a 12 participantes, disponível para Android
  e para a web. O responsável pelo tratamento das informações descritas nesta política pode ser contatado pelo
  e-mail <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>

  <h2>2. Informações que tratamos</h2>
  <p>O Vila da Paz não exige criação de conta e não solicita e-mail, senha, telefone, documentos, contatos,
  localização, câmera ou microfone. As informações tratadas são apenas as necessárias para uma partida:</p>
  <ul>
    <li><strong>Apelido e avatar:</strong> o nome ou apelido que você digita e o personagem que escolhe ao
    entrar em uma sala.</li>
    <li><strong>Código da sala e identificadores de sessão:</strong> o código de 6 caracteres da sala, um
    identificador de jogador e um token aleatório de reconexão. O token fica salvo apenas no seu aparelho
    (armazenamento local do app) para permitir que você volte à partida caso a conexão caia.</li>
    <li><strong>Conteúdo e ações da partida:</strong> papel sorteado, votos, investigações, declarações,
    apontamentos, mensagens de acusação ou defesa, opiniões e resultados. As mensagens e opiniões são visíveis
    apenas para os participantes da mesma sala durante a partida.</li>
    <li><strong>Dados técnicos de conexão:</strong> endereço IP, horários de acesso e informações de conexão
    podem ser processados pelo servidor e pelo provedor de hospedagem para operar o serviço, aplicar limites
    contra abuso e manter a segurança.</li>
  </ul>
  <p>Não usamos anúncios, rastreadores, ferramentas de analytics ou SDKs de terceiros para publicidade ou
  perfilamento. O app solicita apenas a permissão de acesso à internet.</p>

  <h2>3. Conteúdo enviado por jogadores e moderação</h2>
  <p>As mensagens de acusação ou defesa são conteúdo enviado por você e ficam visíveis apenas para os
  participantes da mesma sala. Para manter a comunidade segura:</p>
  <ul>
    <li>Mensagens passam por um filtro automático de palavras ofensivas, termos de ódio e ameaças antes de
    serem publicadas; mensagens bloqueadas não são armazenadas nem exibidas.</li>
    <li>Qualquer participante pode tocar no ícone de denúncia ao lado de uma mensagem para denunciá-la. A
    mensagem denunciada é removida imediatamente da sala, sem necessidade de análise posterior.</li>
    <li>Não mantemos um histórico separado das denúncias nem armazenamos o texto de mensagens bloqueadas.
    Podemos registrar dados técnicos de segurança para coibir abusos.</li>
    <li>Quem publicar conteúdo proibido ou usar as denúncias de forma abusiva pode ser removido da sala ou
    impedido de usar o serviço.</li>
  </ul>

  <h2>4. Como utilizamos as informações</h2>
  <ul>
    <li>Criar e gerenciar salas, sortear papéis e conduzir a partida em tempo real.</li>
    <li>Permitir que você reconecte à sua sala e recupere o seu papel e as informações privadas da partida.</li>
    <li>Exibir, para os participantes da sala, as mensagens, acusações, defesas, votações e resultados do jogo.</li>
    <li>Prevenir abuso, fraude, uso indevido e manter a segurança e a estabilidade do serviço.</li>
    <li>Cumprir obrigações legais aplicáveis.</li>
  </ul>

  <h2>5. Base legal (LGPD)</h2>
  <p>Tratamos as informações com base na execução do serviço solicitado por você (art. 7º, V, da Lei nº
  13.709/2018 — LGPD), no legítimo interesse para segurança e prevenção a abusos (art. 7º, IX) e, quando
  aplicável, em outras hipóteses legais.</p>

  <h2>6. Compartilhamento</h2>
  <p>Não vendemos nem alugamos suas informações. As informações podem ser compartilhadas apenas:</p>
  <ul>
    <li>Com os demais participantes da mesma sala, no que diz respeito ao conteúdo público da partida
    (apelido, avatar, papel revelado ao final, opiniões, mensagens, votos e resultados).</li>
    <li>Com o provedor de infraestrutura de nuvem que hospeda o servidor (Render), atuando como operador
    para manter o serviço funcionando e seguro.</li>
    <li>Com autoridades competentes, quando houver obrigação legal ou ordem judicial.</li>
  </ul>

  <h2>7. Retenção e exclusão</h2>
  <p>O estado das salas fica armazenado em memória no servidor e é descartado automaticamente após
  <strong>2 horas de inatividade</strong>, ou quando a sala é encerrada. O token e o apelido salvos no aparelho
  permanecem no armazenamento local até que você limpe os dados do aplicativo ou solicite a remoção. Para
  solicitar a exclusão de informações ou tirar dúvidas, escreva para
  <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Você também pode seguir as instruções da página de
  <a href="/exclusao">exclusão de dados</a>.</p>

  <h2>8. Segurança</h2>
  <p>As conexões com o servidor em produção usam HTTPS/WSS (comunicação criptografada em trânsito). O acesso
  ao papel de cada jogador é enviado somente para o próprio jogador e não é incluído nas mensagens públicas
  da sala. Nenhum método de transmissão ou armazenamento é totalmente seguro, mas adotamos medidas razoáveis
  para proteger as informações.</p>

  <h2>9. Crianças e adolescentes</h2>
  <p>O Vila da Paz é destinado a maiores de 13 anos e não é direcionado a crianças menores de 13 anos. Não
  coletamos intencionalmente informações de crianças. Se um responsável acreditar que uma criança forneceu
  informações, entre em contato pelo e-mail acima para que possamos removê-las.</p>

  <h2>10. Seus direitos</h2>
  <p>Nos termos da LGPD, você pode solicitar confirmação de tratamento, acesso, correção, portabilidade,
  anonimização, eliminação de informações e informações sobre compartilhamento. Para exercer seus direitos,
  envie um pedido para <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>

  <h2>11. Alterações desta política</h2>
  <p>Podemos atualizar esta Política de Privacidade para refletir mudanças no jogo ou na legislação. A data de
  "Última atualização" no topo indica quando o documento foi revisado. Recomendamos consultá-lo periodicamente.</p>

  <h2>12. Contato</h2>
  <p>Dúvidas sobre privacidade podem ser enviadas para
  <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Veja também os
  <a href="/termos">Termos de Uso</a>.</p>`,
);

const termsPage = layout(
  'Termos de Uso',
  `
  <span class="tag">Documento legal</span>
  <h1>Termos de Uso</h1>
  <p class="meta">Última atualização: ${UPDATED_AT}</p>

  <p>Bem-vindo ao <strong>Vila da Paz</strong>. Ao criar uma sala, entrar em uma sala ou usar o aplicativo,
  você concorda com estes Termos de Uso. Se não concordar, não utilize o jogo.</p>

  <h2>1. Sobre o jogo</h2>
  <p>O Vila da Paz é um jogo social de dedução em que os participantes assumem papéis secretos (como Assassino,
  Detetive e moradores da Vila) e conversam, acusam, defendem e votam para descobrir o Assassino. O serviço é
  oferecido gratuitamente, sem compras dentro do aplicativo.</p>

  <h2>2. Elegibilidade</h2>
  <p>Você deve ter pelo menos 13 anos de idade para usar o jogo. Se você for menor de 18 anos, declare que
  possui autorização de um responsável legal. O jogo contém temática de mistério e assassinato, sem imagens
  gráficas explícitas.</p>

  <h2>3. Conduta dos jogadores</h2>
  <p>Ao usar o Vila da Paz, você se compromete a:</p>
  <ul>
    <li>Não publicar mensagens ofensivas, racistas, xenófobas, homofóbicas, ameaçadoras, assediadoras,
    difamatórias, ilegais ou sexualmente explícitas.</li>
    <li>Não usar o jogo para spam, fraude, golpes, divulgação comercial não autorizada ou perseguição a
    outros jogadores.</li>
    <li>Não tentar explorar falhas, burlar regras, acessar salas de terceiros sem autorização ou prejudicar
    o funcionamento do servidor.</li>
    <li>Respeitar os demais participantes, mantendo a brincadeira dentro do espírito do jogo.</li>
  </ul>
  <p>Podemos remover conteúdos ou impedir o acesso de jogadores que violem estas regras, sem prejuízo das
  medidas legais cabíveis.</p>

  <h2>4. Conteúdo enviado por você</h2>
  <p>Você é responsável pelo apelido, avatar escolhido, mensagens de acusação ou defesa e demais conteúdos que
  enviar. Ao enviá-los, você nos concede uma licença limitada, gratuita e temporária para armazená-los e
  exibi-los aos demais participantes da sua sala exclusivamente para operar a partida. As mensagens ficam
  visíveis apenas na sala e são descartadas com o encerramento ou a expiração da sala.</p>

  <h2>5. Moderação de conteúdo e denúncias</h2>
  <p>Não toleramos conteúdo ofensivo, discurso de ódio, assédio, ameaças ou qualquer violação destes Termos.
  Implementamos as seguintes medidas:</p>
  <ul>
    <li><strong>Filtro automático:</strong> mensagens de acusação ou defesa passam por um filtro de palavras
    ofensivas, termos de ódio e ameaças antes de serem publicadas. Mensagens bloqueadas não são exibidas e o
    jogador é avisado para revisar o texto.</li>
    <li><strong>Denúncia na tela:</strong> qualquer participante pode denunciar uma mensagem pelo ícone de
    bandeira ao lado dela. A mensagem denunciada é removida imediatamente da praça e da votação.</li>
    <li><strong>Medidas contra abuso:</strong> podemos remover jogadores ou impedir o acesso em caso de
    reincidência, uso abusivo das denúncias ou violação destes Termos.</li>
    <li><strong>Contato:</strong> para relatar problemas, solicitar revisão de uma remoção ou denunciar
    conduta grave, escreva para <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</li>
  </ul>

  <h2>6. Propriedade intelectual</h2>
  <p>O nome Vila da Paz, suas histórias, personagens, artes, textos de narração, marcas, código e demais
  elementos do jogo pertencem aos seus respectivos criadores. Você não pode copiar, redistribuir, vender ou
  criar obras derivadas sem autorização, exceto para uso pessoal e não comercial do jogo.</p>

  <h2>7. Disponibilidade do serviço</h2>
  <p>O jogo é fornecido "no estado em que se encontra". O servidor pode ficar temporariamente indisponível
  por manutenção, falhas técnicas, instabilidade da internet ou hibernação do plano gratuito de hospedagem.
  Não garantimos disponibilidade ininterrupta, ausência de erros ou preservação de partidas em andamento.
  Salas inativas são descartadas após 2 horas.</p>

  <h2>8. Limitação de responsabilidade</h2>
  <p>Na máxima extensão permitida pela lei, não seremos responsáveis por danos indiretos, incidentais ou
  consequentes decorrentes do uso ou da impossibilidade de usar o jogo, incluindo perda de partidas,
  divergências entre jogadores ou conteúdo enviado por outros participantes. Nada nestes Termos afasta
  direitos garantidos ao consumidor pela legislação brasileira.</p>

  <h2>9. Encerramento</h2>
  <p>Você pode deixar de usar o jogo a qualquer momento, sair da sala ou limpar os dados do aplicativo.
  Podemos suspender ou encerrar o acesso em caso de violação destes Termos ou para proteger o serviço e os
  demais jogadores.</p>

  <h2>10. Alterações</h2>
  <p>Podemos atualizar estes Termos de Uso. A data de "Última atualização" no topo indica a versão vigente.
  O uso contínuo do jogo após alterações representa concordância com os novos termos.</p>

  <h2>11. Lei aplicável e foro</h2>
  <p>Estes Termos são regidos pelas leis da República Federativa do Brasil, incluindo o Código de Defesa do
  Consumidor e a LGPD. Fica eleito o foro do domicílio do consumidor para dirimir eventuais controvérsias.</p>

  <h2>12. Contato</h2>
  <p>Dúvidas sobre estes Termos podem ser enviadas para
  <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Veja também a
  <a href="/privacidade">Política de Privacidade</a>.</p>`,
);

const deletionPage = layout(
  'Exclusão de Dados',
  `
  <span class="tag">Privacidade</span>
  <h1>Exclusão de Dados</h1>
  <p class="meta">Última atualização: ${UPDATED_AT}</p>

  <p>O Vila da Paz não exige criação de conta e mantém o mínimo de informações necessário para uma partida.
  Veja como excluir seus dados:</p>

  <h2>1. Dados no seu aparelho</h2>
  <ul>
    <li><strong>Apelido, avatar e token de reconexão:</strong> ficam no armazenamento local do aplicativo.
    Para apagá-los, limpe os dados do app nas configurações do Android (Configurações → Apps → Vila da Paz →
    Armazenamento → Limpar dados) ou desinstale o aplicativo.</li>
    <li><strong>Sair da sala:</strong> ao sair de uma sala, você é removido dela; o token local pode ser
    apagado ao limpar os dados do app.</li>
  </ul>

  <h2>2. Dados no servidor</h2>
  <ul>
    <li>O estado das salas (apelidos, avatares, papéis, mensagens, votos e resultados) fica apenas em memória
    e é descartado automaticamente após <strong>2 horas de inatividade</strong> ou quando a sala é encerrada.</li>
    <li>Mensagens denunciadas são removidas imediatamente da sala.</li>
    <li>Mensagens bloqueadas pelo filtro automático não são armazenadas.</li>
  </ul>

  <h2>3. Solicitar exclusão ou esclarecimentos</h2>
  <p>Se você quiser solicitar a exclusão de informações de uma sala ativa ou tirar dúvidas sobre seus dados,
  envie um e-mail para <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> com:</p>
  <ul>
    <li>o código da sala (se ainda estiver ativa);</li>
    <li>o apelido usado na partida; e</li>
    <li>a data aproximada da partida.</li>
  </ul>
  <p>Responderemos em até 15 dias, conforme a LGPD. Como não há cadastro, não conseguimos localizar dados
  antigos após a exclusão automática da sala.</p>

  <p>Veja também a <a href="/privacidade">Política de Privacidade</a> e os
  <a href="/termos">Termos de Uso</a>.</p>`,
);

export function registerLegalRoutes(fastify: FastifyInstance): void {
  const html = { type: 'text/html; charset=utf-8' };

  const sendPage =
    (page: string) => async (_req: FastifyRequest, reply: FastifyReply) =>
      reply.type(html.type).send(page);

  fastify.get('/', sendPage(homePage));
  fastify.get('/privacidade', sendPage(privacyPage));
  fastify.get('/privacy', sendPage(privacyPage));
  fastify.get('/termos', sendPage(termsPage));
  fastify.get('/terms', sendPage(termsPage));
  fastify.get('/exclusao', sendPage(deletionPage));
  fastify.get('/data-deletion', sendPage(deletionPage));
}
