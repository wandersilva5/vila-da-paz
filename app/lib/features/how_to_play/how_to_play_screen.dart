import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../shared/widgets/legal_links.dart';
import '../../shared/widgets/scene_art.dart';

class HowToPlayScreen extends StatefulWidget {
  const HowToPlayScreen({super.key});

  @override
  State<HowToPlayScreen> createState() => _HowToPlayScreenState();
}

class _HowToPlayScreenState extends State<HowToPlayScreen> {
  final _pageCtrl = PageController();
  int _page = 0;

  static const _pages = [
    (
      art: 'prologo_1',
      title: 'A Vila da Paz',
      body:
          'Um crime aconteceu entre os moradores. Cada jogador recebe em segredo um papel:\n\n'
          '• 1 Assassino — quer matar o Detetive.\n'
          '• 1 Detetive — investiga à noite e é o único que pode APONTAR durante o dia.\n'
          '• Aldeões — não têm poderes, mas têm voz, opinião e voto.',
    ),
    (
      art: 'noite',
      title: 'O Ciclo da Partida',
      body:
          'Na Noite 1 ("A Noite do Presságio"), ninguém morre — apenas o Detetive investiga.\n\n'
          'A partir da Noite 2, o Assassino escolhe uma vítima enquanto o Detetive observa alguém. '
          'Ao amanhecer, a vila descobre quem caiu e começa a discussão.\n\n'
          'Os textos do prólogo, amanhecer e sentença só avançam quando o administrador clicar. '
          'Toque nos parágrafos para revelá-los e leia com calma.',
    ),
    (
      art: 'discussao',
      title: 'Discussão, Blefe e Apontamento',
      body:
          'Durante a Discussão todos podem acusar ou defender moradores, escrevendo uma mensagem que aparece na praça e na votação, e até blefar tocando em "Sou o Detetive".\n\n'
          'Os jogadores automáticos continuam discutindo e votando sozinhos.\n\n'
          'Mas só o Detetive de verdade possui o botão vermelho APONTAR (uma vez por partida):\n'
          '• Se acertar o Assassino: vitória imediata!\n'
          '• Se errar: sua identidade é revelada a todos e a votação continua.',
    ),
    (
      art: 'votacao',
      title: 'Votação e Vitória',
      body:
          '• A Vila vence se condenar o Assassino na votação.\n'
          '• O Detetive vence se apontar o Assassino.\n'
          '• O Assassino vence se matar o Detetive, se a vila condenar o Detetive por engano, ou se o limite de noites terminar.\n\n'
          'Com menos de 6 humanos, jogadores automáticos (bots) completam a mesa até 6.',
    ),
  ];

  @override
  void dispose() {
    _pageCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: AppColors.bg,
        title: const Text('Como Jogar'),
      ),
      body: Column(
        children: [
          Expanded(
            child: PageView.builder(
              controller: _pageCtrl,
              itemCount: _pages.length,
              onPageChanged: (i) => setState(() => _page = i),
              itemBuilder: (context, index) {
                final item = _pages[index];
                return Padding(
                  padding: const EdgeInsets.all(20),
                  child: Card(
                    clipBehavior: Clip.antiAlias,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        SceneArt(artKey: item.art),
                        Padding(
                          padding: const EdgeInsets.all(22),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.end,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                item.title,
                                style: Theme.of(context)
                                    .textTheme
                                    .headlineSmall
                                    ?.copyWith(color: AppColors.amber),
                              ),
                              const SizedBox(height: 12),
                              Text(
                                item.body,
                                style: Theme.of(context).textTheme.bodyLarge,
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          const LegalLinks(),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 4, 20, 22),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    for (var i = 0; i < _pages.length; i++)
                      Container(
                        width: i == _page ? 20 : 8,
                        height: 8,
                        margin: const EdgeInsets.only(right: 6),
                        decoration: BoxDecoration(
                          color: i == _page
                              ? AppColors.amber
                              : AppColors.elevated,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                  ],
                ),
                ElevatedButton(
                  onPressed: () {
                    if (_page < _pages.length - 1) {
                      _pageCtrl.nextPage(
                        duration: const Duration(milliseconds: 280),
                        curve: Curves.easeOut,
                      );
                    } else {
                      Navigator.of(context).pop();
                    }
                  },
                  child: Text(
                      _page < _pages.length - 1 ? 'Próximo' : 'Entendi'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
