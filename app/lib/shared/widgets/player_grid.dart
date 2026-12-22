import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import 'scene_art.dart';

class PlayerGrid extends StatelessWidget {
  final List<PublicPlayer> players;
  final String? selfId;
  final String? selectedId;
  final String? detectiveRevealedId;
  final Set<String> claimedIds;
  final bool disableSelf;
  final bool onlyAliveSelectable;
  final ValueChanged<PublicPlayer>? onSelect;

  const PlayerGrid({
    super.key,
    required this.players,
    this.selfId,
    this.selectedId,
    this.detectiveRevealedId,
    this.claimedIds = const {},
    this.disableSelf = true,
    this.onlyAliveSelectable = true,
    this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: players.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 3,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: 0.84,
      ),
      itemBuilder: (context, index) {
        final p = players[index];
        final isSelf = p.id == selfId;
        final isSelected = p.id == selectedId;
        final isRevealedDet = p.id == detectiveRevealedId;
        final hasClaimed = claimedIds.contains(p.id);
        final selectable = onSelect != null &&
            (!disableSelf || !isSelf) &&
            (!onlyAliveSelectable || p.alive);

        Color borderColor = AppColors.elevated;
        if (isSelected) {
          borderColor = AppColors.amber;
        } else if (isRevealedDet) {
          borderColor = AppColors.success;
        } else if (!p.alive) {
          borderColor = AppColors.blood.withValues(alpha: 0.55);
        }

        return InkWell(
          onTap: selectable ? () => onSelect!(p) : null,
          borderRadius: BorderRadius.circular(14),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: isSelected
                  ? AppColors.elevated.withValues(alpha: 0.95)
                  : AppColors.surface.withValues(alpha: p.alive ? 0.9 : 0.48),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: borderColor,
                width: isSelected ? 2.2 : 1.2,
              ),
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Stack(
                  alignment: Alignment.center,
                  children: [
                    Opacity(
                      opacity: p.alive ? 1.0 : 0.4,
                      child: AvatarArt(
                        artKey: p.avatar,
                        size: 48,
                        borderColor: isSelected ? AppColors.amber : null,
                      ),
                    ),
                    if (!p.alive)
                      const Icon(
                        Icons.close_rounded,
                        color: AppColors.bloodBright,
                        size: 28,
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  isSelf ? '${p.name} (Você)' : p.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: p.alive ? AppColors.bone : AppColors.boneMuted,
                    decoration: p.alive ? null : TextDecoration.lineThrough,
                  ),
                ),
                const SizedBox(height: 3),
                if (isRevealedDet)
                  _badge('DETETIVE', AppColors.success)
                else if (hasClaimed)
                  _badge('Diz Detetive', AppColors.amber)
                else if (p.isBot)
                  _badge('Automático', AppColors.elevated)
                else if (!p.connected)
                  _badge('Offline', AppColors.blood)
                else
                  const SizedBox(height: 14),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _badge(String text, Color bg) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        text,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(
          fontSize: 9.5,
          fontWeight: FontWeight.w700,
          color: AppColors.bone,
        ),
      ),
    );
  }
}
