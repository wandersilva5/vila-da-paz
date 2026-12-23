import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../data/models.dart';

Future<void> confirmReportOpinion(
  BuildContext context,
  GameController controller,
  OpinionModel opinion,
) async {
  final confirmed = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      backgroundColor: AppColors.surface,
      title: const Text('Denunciar mensagem'),
      content: const Text(
        'Denunciar uma mensagem ofensiva, ameaçadora ou inadequada? '
        'Ela será removida da praça imediatamente.',
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(ctx, false),
          child: const Text('Cancelar'),
        ),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: AppColors.bloodBright,
            foregroundColor: AppColors.bone,
          ),
          onPressed: () => Navigator.pop(ctx, true),
          child: const Text('Denunciar'),
        ),
      ],
    ),
  );
  if (confirmed != true || !context.mounted) return;
  final ok = await controller.reportOpinion(opinion.id);
  if (!context.mounted) return;
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(
        ok
            ? 'Denúncia registrada. A mensagem foi removida da praça.'
            : (controller.errorBanner ??
                'Não foi possível registrar a denúncia.'),
      ),
    ),
  );
  if (!ok) controller.clearMessages();
}

class OpinionFeed extends StatelessWidget {
  final List<OpinionModel> opinions;
  final List<PublicPlayer> players;
  final int day;
  final int maxItems;
  final void Function(OpinionModel opinion)? onReport;

  const OpinionFeed({
    super.key,
    required this.opinions,
    required this.players,
    required this.day,
    this.maxItems = 10,
    this.onReport,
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
                child: _OpinionTile(
                  opinion: op,
                  players: players,
                  onReport: onReport,
                ),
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
  final void Function(OpinionModel opinion)? onReport;

  const _OpinionTile({
    required this.opinion,
    required this.players,
    this.onReport,
  });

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
        if (hasLine && onReport != null)
          IconButton(
            tooltip: 'Denunciar mensagem',
            visualDensity: VisualDensity.compact,
            padding: EdgeInsets.zero,
            constraints: const BoxConstraints(minWidth: 30, minHeight: 30),
            icon: const Icon(
              Icons.outlined_flag,
              size: 16,
              color: AppColors.boneMuted,
            ),
            onPressed: () => onReport!(opinion),
          ),
      ],
    );
  }
}
