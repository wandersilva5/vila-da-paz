import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/opinion_feed.dart';
import '../../shared/widgets/player_grid.dart';
import '../../shared/widgets/scene_art.dart';
import '../../shared/widgets/timer_ring.dart';

class VotingScreen extends StatefulWidget {
  final GameController controller;

  const VotingScreen({super.key, required this.controller});

  @override
  State<VotingScreen> createState() => _VotingScreenState();
}

class _VotingScreenState extends State<VotingScreen> {
  String? _selectedId;

  @override
  Widget build(BuildContext context) {
    final ctrl = widget.controller;
    final room = ctrl.room!;
    final isAlive = ctrl.isAlive;
    final aliveCount = room.players.where((p) => p.alive).length;
    final votedCount = room.votedPlayerIds.length;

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
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Votação — Dia ${room.round}',
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          Text(
                            'Votos recebidos: $votedCount / $aliveCount',
                            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                  color: AppColors.amber,
                                ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    TimerRing(
                      endsAtMs: room.phaseEndsAt,
                      totalSeconds: room.config.voteSeconds,
                    ),
                  ],
                ),
                if (room.opinions.any((o) => o.day == room.round)) ...[
                  const SizedBox(height: 12),
                  OpinionFeed(
                    opinions: room.opinions,
                    players: room.players,
                    day: room.round,
                    maxItems: 8,
                    onReport: (op) =>
                        confirmReportOpinion(context, ctrl, op),
                  ),
                ],
                const SizedBox(height: 12),
                if (!isAlive)
                  const Card(
                    child: Padding(
                      padding: EdgeInsets.all(16),
                      child: Text(
                        'Espectadores não votam. Aguarde a apuração.',
                        textAlign: TextAlign.center,
                      ),
                    ),
                  )
                else if (ctrl.votedThisRound)
                  const Card(
                    child: Padding(
                      padding: EdgeInsets.all(18),
                      child: Text(
                        'Seu voto foi depositado em segredo.\nAguardando os demais moradores...',
                        textAlign: TextAlign.center,
                      ),
                    ),
                  )
                else ...[
                  PlayerGrid(
                    players: room.players,
                    selfId: ctrl.playerId,
                    selectedId: _selectedId,
                    detectiveRevealedId: room.detectiveRevealedId,
                    onSelect: (p) => setState(() => _selectedId = p.id),
                  ),
                  const SizedBox(height: 14),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.bloodBright,
                      foregroundColor: AppColors.bone,
                    ),
                    onPressed: _selectedId == null
                        ? null
                        : () => ctrl.submitVote(_selectedId),
                    child: const Text('Condenar Selecionado'),
                  ),
                  const SizedBox(height: 10),
                  OutlinedButton(
                    onPressed: () => ctrl.submitVote(null),
                    child: const Text('Abster-se'),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}
