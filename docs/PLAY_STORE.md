# Play Store — ficha, classificação e Data Safety

Guia de respostas para o Play Console do **Vila da Paz**. O preenchimento e o envio
precisam ser feitos na conta de desenvolvedor (não há MCP oficial do Google para o
Play Console). As respostas abaixo refletem o app e o servidor atuais.

## 1. Dados do app

| Campo | Valor |
| --- | --- |
| Nome | Vila da Paz |
| Pacote (applicationId) | `com.viladapaz.vila_da_paz` |
| Tipo | Jogo (gratuito, sem compras no app, sem anúncios) |
| Categoria sugerida | Jogos > Tabuleiro (alternativa: Jogos > Estratégia) |
| Idioma padrão | Português (Brasil) |
| Público-alvo | 13 anos ou mais (não incluir na família) |
| E-mail de contato | `wandersilva5@gmail.com` |
| Política de Privacidade | `https://vila-da-paz.onrender.com/privacidade` |
| Termos de Uso | `https://vila-da-paz.onrender.com/termos` |
| Exclusão de dados | `https://vila-da-paz.onrender.com/exclusao` |
| Site | `https://vila-da-paz.onrender.com` |
| Conta/login | Não exige conta; apelido e avatar são escolhidos na hora de jogar |
| AAB de upload | `app/build/app/outputs/bundle/release/app-release.aab` |

O acesso a todas as funções está disponível sem restrições (não há login, código de
convite especial ou assinatura). As partidas acontecem em salas com código de 4 dígitos.

## 2. App content (conteúdo do app)

- **Política de Privacidade:** informar a URL acima.
- **Acesso ao app (App access):** todas as funcionalidades disponíveis sem restrições
  (não há área restrita).
- **Anúncios:** o app não contém anúncios.
- **Classificação de conteúdo:** abrir o questionário IARC e responder conforme a seção 3.
- **Público-alvo e conteúdo:** marcar 13+; não selecionar faixas infantis; confirmar que
  o app não é direcionado a crianças.
- **Apps governamentais / saúde / finanças / notícias:** não se aplica.
- **Conteúdo gerado por usuários (UGC):**
  - O app permite que jogadores enviem mensagens de acusação/defesa durante a partida
    (visíveis apenas na sala). Marcar **Sim** para interação/UGC.
  - Existe moderação: filtro automático de palavrões, termos de ódio e ameaças
    (`server/src/moderation.ts`); mensagens bloqueadas não são exibidas; qualquer
    participante pode denunciar pelo ícone de bandeira, e a mensagem é removida
    imediatamente.
  - Fornecer a URL dos Termos de Uso (que descrevem as regras e a moderação) e o e-mail
    de contato para abuso.
  - Não há compartilhamento de localização, fotos, câmera, microfone ou contatos.
- **Segurança de dados:** o app só usa a permissão de internet; não há rastreadores,
  analytics, anúncios ou SDKs de terceiros.

## 3. Classificação de conteúdo (questionário IARC)

Responder de forma consistente com o jogo atual (mistério de assassinato leve, sem
imagens de sangue, texto narrado, arte estilizada):

| Pergunta | Resposta |
| --- | --- |
| Categoria | Jogo |
| Violência realista ou gráfica | Não |
| Violência de desenho/fantasia | Sim, leve/infrequente — tema de assassinato em jogo de dedução, sem sangue ou violência explícita |
| Sangue, ferimentos ou morte gráfica | Não |
| Violência sexual ou abuso | Não |
| Conteúdo sexual, nudez ou linguagem sexual | Não |
| Linguagem imprópria no conteúdo do jogo | Não (mensagens de jogadores são filtradas e denunciáveis) |
| Drogas, álcool ou tabaco | Não |
| Jogos de azar, apostas ou loot boxes | Não |
| Compras no app | Não |
| Anúncios | Não |
| Interação entre usuários / UGC | Sim — mensagens de texto moderadas na sala |
| Compartilha localização | Não |
| Compartilha dados pessoais com outros usuários | Sim, apenas o apelido/avatar escolhidos, visíveis na sala |
| Permite acesso irrestrito à web/navegador | Não |
| Conteúdo potencialmente perturbador | Sim, leve — tema de mistério/assassinato |

A classificação final (ex.: Teen/12+ ou 14+ no Brasil) é gerada pelo IARC a partir
dessas respostas. Não prometer uma faixa específica antes de concluir o questionário.

## 4. Data Safety (Segurança de dados)

Responder no Play Console conforme abaixo.

### Coleta e compartilhamento

- **O app coleta ou compartilha dados?** Sim.
- **Todos os dados são criptografados em trânsito?** Sim (HTTPS/WSS).
- **Os usuários podem solicitar a exclusão dos dados?** Sim — URL:
  `https://vila-da-paz.onrender.com/exclusao` (e e-mail de contato).
- **O app compartilha dados com terceiros?** Não. A hospedagem na Render atua como
  provedor de infraestrutura em nome do serviço; não há anúncios, analytics ou venda de
  dados.
- **Revisão de segurança independente:** Não.

### Tipos de dados

| Categoria / tipo | Coletado | Compartilhado | Opcional | Finalidade |
| --- | --- | --- | --- | --- |
| Informações pessoais > Nome (apelido escolhido) | Sim | Não | Não | Funcionalidade do app |
| Informações pessoais > IDs de usuário (ID/token de sessão gerado pelo servidor, sem conta) | Sim | Não | Não | Funcionalidade do app |
| Mensagens > Outras mensagens no app (acusações/defesas da sala) | Sim | Não | Sim | Funcionalidade do app; prevenção a fraudes, segurança e conformidade |
| Atividade no app > Outras ações (votos, ações de jogo, resultados) | Sim | Não | Não | Funcionalidade do app |
| Localização, contatos, arquivos, câmera, microfone, saúde, finanças, dispositivo/IDs | Não | — | — | — |

Configuração sugerida na tela "Data types" do formulário:

1. **Personal info → Name:** collected; not shared; not optional; purpose: App functionality.
2. **Personal info → User IDs:** collected; not shared; not optional; purpose: App functionality.
3. **Messages → Other in-app messages:** collected; not shared; optional (jogador pode
   não escrever); purposes: App functionality + Fraud prevention, security, and compliance.
4. **App activity → Other actions:** collected; not shared; not optional; purpose: App
   functionality.
5. Nenhum outro tipo. Marcar "No" para localização, dados de saúde, financeiros,
   contatos, fotos, áudio e "Device or other IDs".

Observações para manter a ficha coerente com o código:

- O apelido, avatar, papéis, mensagens e votos ficam apenas em memória no servidor e são
  descartados após **2 horas de inatividade** ou quando a sala termina (ver
  `server/src/store.ts` e a Política de Privacidade).
- O token de sessão e o apelido/avatar também ficam no armazenamento local do aparelho
  (`shared_preferences`) e podem ser apagados limpando os dados do app.
- Mensagens que o filtro bloqueia não são armazenadas nem exibidas; denúncias removem a
  mensagem imediatamente e não geram histórico separado.
- Não há conta, e-mail, telefone, foto, localização ou identificador de publicidade.
- Se o servidor passar a registrar logs persistentes de IP no futuro, revisar esta seção.

## 5. Ficha da loja (textos sugeridos)

**Descrição curta (até 80 caracteres):**

> Jogo de dedução para amigos: descubra quem é o Assassino da Vila da Paz!

**Descrição completa (rascunho):**

> Vila da Paz é um jogo social de dedução para 6 a 12 jogadores. Entre na sala com seus
> amigos, receba seu papel em segredo e use a praça da vila para acusar e defender.
>
> Durante a noite, o Assassino escolhe uma vítima e o Detetive investiga um suspeito. De
> dia, todos discutem as pistas, votam e tentam descobrir em quem confiar. O Detetive
> pode se revelar para conduzir a investigação — mas isso também o coloca na mira.
>
> - Salas online com código para jogar com amigos.
> - Partidas de 6 a 12 jogadores, com bots para completar a vila.
> - Papéis secretos: Assassino, Detetive e Moradores.
> - Narração manual: o anfitrião avança a história no ritmo do grupo.
> - Discussão com mensagens de acusação e defesa, filtro automático e botão de denúncia.
> - Sem anúncios, sem compras no app e sem cadastro.
>
> Jogue com responsabilidade e respeite os outros jogadores. Ao participar, você
> concorda com os Termos de Uso e a Política de Privacidade.

**Novidades (release notes) — exemplo:**

> Primeira versão do Vila da Paz: salas online, papéis secretos, narração manual,
> discussão com acusações e defesas, moderação de mensagens e links para Termos e
> Privacidade.

## 6. Assets e build

- **AAB:** `app/build/app/outputs/bundle/release/app-release.aab` (gerar com
  `F:\flutter\bin\flutter.bat build appbundle --release`).
- **Keystore:** `app/android/app/vila_da_paz.jks`, alias `viladapaz`, configurado por
  `app/android/key.properties` (não versionar).
- **Ícone:** 512×512 PNG (32 bits).
- **Feature graphic:** 1024×500 PNG/JPG.
- **Screenshots:** pelo menos 2 de celular (9:16 ou 16:9, mínimo 320 px no menor lado);
  usar telas de Home, praça/discussão, votação e resultado.
- **Tablet (opcional):** screenshots 7" e 10" se quiser distribuir para tablets.

## 7. Ordem sugerida no Play Console

1. **Criar app:** nome, idioma português (Brasil), tipo Jogo, gratuito.
2. **App content:** política de privacidade, acesso, anúncios, UGC, classificação IARC,
   público-alvo, Data Safety.
3. **Store presence:** textos, ícone, feature graphic, screenshots, categoria.
4. **Testing:** se a conta for pessoal nova, cumprir teste fechado com 12 testadores por
   14 dias antes de pedir produção (contas de organização podem ter regra diferente).
5. **Releases:** upload do AAB, revisão e envio para produção.

## 8. Checklist rápido

- [ ] URL de privacidade abre sem login.
- [ ] URL dos termos e de exclusão abertas no navegador do celular.
- [ ] Data Safety coerente com a política (sem "Device IDs" e sem compartilhamento).
- [ ] Questionário IARC concluído e classificação aplicada ao app.
- [ ] UGC declarado com moderação, denúncia e termos.
- [ ] AAB enviado com a keystore release.
