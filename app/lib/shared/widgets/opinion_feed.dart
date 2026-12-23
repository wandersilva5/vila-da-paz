import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/models.dart';

class OpinionFeed extends StatelessWidget {
  final List<OpinionModel> opinions;
  final List<PublicPlayer> players;
  final int day;
  final int maxItems;

  const OpinionFeed({
    super.key,
    required this.opinions,
    required this.players,
    required this.day,
    this.maxItems = 10,
  });

  @override
  Widget build(BuildContext context) {
    final today = opinions.where((o) => o.day == day).toList();
    if (today.isEmpty) return const SizedBox.shrink();
    final visible = today.reversed.take(maxItems).toList();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(
                  Icons.forum_outlined,
                  size: 18,
                  color: AppColors.amber,
                ),
                const SizedBox(width: 6),
                Text(
                  'Vozes da Praça (${today.length})',
                  style: Theme.of(context)
                      .textTheme
                      .titleMedium
                      ?.copyWith(color: AppColors.amber),
                ),
              ],
            ),
            const SizedBox(height: 8),
            for (final op in visible)
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: _OpinionTile(opinion: op, players: players),
              ),
            if (today.length > visible.length)
              Text(
                'Mostrando as ${visible.length} mais recentes.',
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: AppColors.boneMuted,
                    ),
              ),
          ],
        ),
      ),
    );
  }
}

class _OpinionTile extends StatelessWidget {
  final OpinionModel opinion;
  final List<PublicPlayer> players;

  const _OpinionTile({required this.opinion, required this.players});

  @override
  Widget build(BuildContext context) {
    final from = players
            .where((p) => p.id == opinion.fromId)
            .map((p) => p.name)
            .firstOrNull ??
        '?';
    final target = players
            .where((p) => p.id == opinion.targetId)
            .map((p) => p.name)
            .firstOrNull ??
        '?';
    final isDistrust = opinion.type == 'distrust';
    final relation = isDistrust ? 'acusa' : 'defende';
    final hasLine = opinion.line != null && opinion.line!.isNotEmpty;

    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(
          isDistrust ? Icons.warning_amber : Icons.verified_outlined,
          size: 16,
          color: isDistrust ? AppColors.bloodBright : AppColors.success,
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            hasLine
                ? '$from $relation $target: "${opinion.line}"'
                : '$from $relation $target.',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: AppColors.bone,
                ),
          ),
        ),
      ],
    );
  }
}
