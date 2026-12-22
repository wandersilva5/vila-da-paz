import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import 'scene_art.dart';

class VoteReveal extends StatelessWidget {
  final VoteResultModel result;
  final List<PublicPlayer> players;

  const VoteReveal({
    super.key,
    required this.result,
    required this.players,
  });

  @override
  Widget build(BuildContext context) {
    final entries = result.counts.entries
        .where((e) => e.value > 0)
        .toList()
      ..sort((a, b) => b.value.compareTo(a.value));

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Apuração dos Votos',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    color: AppColors.amber,
                  ),
            ),
            const SizedBox(height: 12),
            if (entries.isEmpty)
              const Text('Nenhum voto depositado.')
            else
              for (final e in entries) ...[
                _VoteBarRow(
                  player: players.firstWhere(
                    (p) => p.id == e.key,
                    orElse: () => PublicPlayer(
                      id: e.key,
                      name: e.key,
                      avatar: 'avatar_01',
                      isBot: false,
                      connected: true,
                      alive: true,
                      roleAcked: true,
                    ),
                  ),
                  votes: e.value,
                  isCondemned: e.key == result.eliminatedId,
                ),
                const SizedBox(height: 8),
              ],
            if (result.abstained > 0)
              Padding(
                padding: const EdgeInsets.only(top: 4),
                child: Text(
                  'Abstenções: ${result.abstained}',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _VoteBarRow extends StatelessWidget {
  final PublicPlayer player;
  final int votes;
  final bool isCondemned;

  const _VoteBarRow({
    required this.player,
    required this.votes,
    required this.isCondemned,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        AvatarArt(artKey: player.avatar, size: 32),
        const SizedBox(width: 10),
        Expanded(
          child: Text(
            player.name,
            style: TextStyle(
              fontWeight: isCondemned ? FontWeight.bold : FontWeight.normal,
              color: isCondemned ? AppColors.bloodBright : AppColors.bone,
            ),
          ),
        ),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
          decoration: BoxDecoration(
            color: isCondemned ? AppColors.blood : AppColors.elevated,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            '$votes ${votes == 1 ? 'voto' : 'votos'}',
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
              color: AppColors.bone,
            ),
          ),
        ),
      ],
    );
  }
}
