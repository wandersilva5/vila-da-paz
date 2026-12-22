import 'package:flutter/material.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/narration_player.dart';
import '../../shared/widgets/scene_art.dart';
import '../../shared/widgets/timer_ring.dart';
import '../../shared/widgets/vote_reveal.dart';

class ResolveScreen extends StatelessWidget {
  final GameController controller;

  const ResolveScreen({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final voteResult = controller.lastVoteResult;

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          const SceneArt(artKey: 'votacao'),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.all(18),
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        'Sentença da Vila',
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                    ),
                    const SizedBox(width: 8),
                    TimerRing(
                      endsAtMs: room.phaseEndsAt,
                      totalSeconds: 12,
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                if (voteResult != null) ...[
                  VoteReveal(result: voteResult, players: room.players),
                  const SizedBox(height: 14),
                ],
                NarrationPlayer(narration: controller.narration),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
