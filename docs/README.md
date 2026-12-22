# Vila da Paz — documentação do planejamento

> **Assassino, Detetive e Vítima** · jogo social de dedução para Android (Flutter + servidor Node/TypeScript).

## Documentos

| Documento | O que contém |
|---|---|
| [COMO_FUNCIONA.md](COMO_FUNCIONA.md) | Explicação do jogo para jogadores: papéis, passo a passo da partida, ações, vitória, bots, dúvidas frequentes |
| [PLANO_DE_JOGO.md](PLANO_DE_JOGO.md) | Planejamento completo de game design: regras, bots, telas, balanceamento, roadmap |
| [NARRACAO.md](NARRACAO.md) | Todos os textos de narração (prólogo, noite, amanhecer, votação, apontamento, finais, falas dos bots) |
| [PROMPTS_IMAGENS.md](PROMPTS_IMAGENS.md) | Lista de SVGs placeholder, prompts para geração das imagens finais e fluxo de substituição |
| [ARQUITETURA.md](ARQUITETURA.md) | Arquitetura técnica: stack, estrutura de pastas, máquina de estados, protocolo de eventos, bots, testes |

## Resumo em 30 segundos

- **Sala:** o admin cria a sala e recebe um código; os outros entram com o código, nome e avatar.
- **Início:** com menos de 6 jogadores humanos, o servidor completa a partida com **jogadores automáticos (bots)** até 6. Máximo de 12 personagens.
- **Papéis secretos:** 1 Assassino, 1 Detetive e o restante de aldeões (Padeiro, Pastor, Camponês, Ferreiro, Curandeira, Taverneiro, Moleiro, Tecelã, Lenhador, Pescador, Boticário, Lavadeira). Cada um só vê o próprio papel.
- **Ciclo:** Prólogo → Noite 1 (sem morte, só investigação) → Amanhecer → Discussão → Votação → noites seguintes (o Assassino mata e o Detetive investiga).
- **Vitória:**
  - **Vila:** condena o Assassino na votação.
  - **Detetive:** aponta corretamente o Assassino (único que pode apontar individualmente).
  - **Assassino:** mata o Detetive (ou a vila condena o Detetive por engano).
- **Aldeões:** só opinam, discutem e votam.

## Estado

Implementação do MVP concluída:

- **Servidor (`server/`):** salas, máquina de estados, regras, bots e Socket.IO — `npm test` com 23 testes passando e `npm run sim` para balanceamento.
- **App (`app/`):** todas as telas do ciclo, `GameController`, reconexão, arte final em WebP (40 imagens + logo SVG, 2,4 MB) — `flutter analyze` limpo e `flutter test` com 7 testes passando.
- **Arte e ícones:** arte final gerada com Z-Image Turbo (`tools/generate_art.mjs`), convertida por `tools/convert_art.py`; ícone, ícone redondo, splash e ícone da Play Store gerados por `tools/make_launcher_icons.ps1`.
- **Android:** assinatura release configurada (`app/android/key.properties` + keystore local, ambos fora do git) e APK release gerado em `app/build/app/outputs/flutter-apk/app-release.apk` (~51 MB).
- **Pendências:** deploy do servidor e itens opcionais do M5 (áudio, chat).

Veja [PLANO_DE_JOGO.md](PLANO_DE_JOGO.md#11-roadmap) para o roadmap completo e [ARQUITETURA.md](ARQUITETURA.md) para os comandos de execução.
