import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/narration_player.dart';
import '../../shared/widgets/scene_art.dart';
import '../../shared/widgets/timer_ring.dart';

class DawnScreen extends StatelessWidget {
  final GameController controller;

  const DawnScreen({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final inv = controller.privateInvestigation;
    final isHost = controller.isHost;

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          SceneArt(artKey: controller.currentArtKey),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.all(18),
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        'Amanhecer — Dia ${room.round}',
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                    ),
                    const SizedBox(width: 8),
                    TimerRing(
                      endsAtMs: room.phaseEndsAt,
                      totalSeconds: 15,
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                NarrationPlayer(narration: controller.narration),
                if (inv != null) ...[
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.surface.withValues(alpha: 0.94),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: inv.result == 'assassin'
                            ? AppColors.bloodBright
                            : AppColors.success,
                        width: 2,
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(
                              inv.result == 'assassin'
                                  ? Icons.warning_amber_rounded
                                  : Icons.verified_user_outlined,
                              color: inv.result == 'assassin'
                                  ? AppColors.bloodBright
                                  : AppColors.success,
                            ),
                            const SizedBox(width: 8),
                            Text(
                              inv.result == 'assassin'
                                  ? 'SEGREDO: É O ASSASSINO!'
                                  : 'SEGREDO: INOCENTE',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: inv.result == 'assassin'
                                    ? AppColors.bloodBright
                                    : AppColors.success,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        for (final p in inv.narration.paragraphs)
                          Text(p, style: Theme.of(context).textTheme.bodyLarge),
                      ],
                    ),
                  ),
                ],
                const SizedBox(height: 20),
                if (isHost)
                  ElevatedButton(
                    onPressed: controller.advancePhase,
                    child: const Text('Ir para a Praça'),
                  )
                else
                  Text(
                    'A vila se reúne na praça em instantes...',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
