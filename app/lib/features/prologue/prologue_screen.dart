import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/fog_overlay.dart';
import '../../shared/widgets/narration_player.dart';
import '../../shared/widgets/scene_art.dart';

class PrologueScreen extends StatelessWidget {
  final GameController controller;

  const PrologueScreen({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final slide = room.prologueSlide;
    final isHost = controller.isHost;

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          SceneArt(artKey: controller.currentArtKey),
          const FogOverlay(intensity: 0.18),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Prólogo ($slide/4)',
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                              color: AppColors.amber,
                            ),
                      ),
                      Row(
                        children: [
                          for (var i = 1; i <= 4; i++)
                            Container(
                              width: i == slide ? 20 : 8,
                              height: 8,
                              margin: const EdgeInsets.only(left: 5),
                              decoration: BoxDecoration(
                                color: i == slide
                                    ? AppColors.amber
                                    : AppColors.elevated,
                                borderRadius: BorderRadius.circular(4),
                              ),
                            ),
                        ],
                      ),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      NarrationPlayer(
                        narration: controller.narration,
                      ),
                      const SizedBox(height: 14),
                      if (isHost) ...[
                        if (slide > 1) ...[
                          OutlinedButton.icon(
                            onPressed: () =>
                                controller.advancePhase(back: true),
                            icon: const Icon(Icons.arrow_back_rounded),
                            label: const Text('Capítulo anterior'),
                          ),
                          const SizedBox(height: 10),
                        ],
                        ElevatedButton(
                          onPressed: () => controller.advancePhase(),
                          child: Text(
                              slide < 4 ? 'Próximo Capítulo' : 'Começar a Noite'),
                        ),
                      ] else
                        Text(
                          'Toque no texto para revelar os parágrafos. '
                          'O administrador avança quando todos puderem ler.',
                          textAlign: TextAlign.center,
                          style: Theme.of(context).textTheme.bodyMedium,
                        ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
