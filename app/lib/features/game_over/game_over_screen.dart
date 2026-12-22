import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/narration_player.dart';
import '../../shared/widgets/scene_art.dart';

class GameOverScreen extends StatelessWidget {
  final GameController controller;

  const GameOverScreen({super.key, required this.controller});

  String _roleLabel(String roleId) {
    switch (roleId) {
      case 'assassino':
        return 'Assassino';
      case 'detetive':
        return 'Detetive';
      case 'campones':
        return 'Camponês';
      case 'tecela':
        return 'Tecelã';
      case 'boticario':
        return 'Boticário';
      default:
        return roleId[0].toUpperCase() + roleId.substring(1);
    }
  }

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final over = controller.gameOver;
    final winner = over?.winner ?? '';
    final isAssassinWin = winner == 'assassino';

    final title = winner == 'detetive'
        ? 'O Detetive Venceu!'
        : winner == 'vila'
            ? 'A Vila Venceu!'
            : 'O Assassino Venceu!';

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          SceneArt(artKey: controller.currentArtKey),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.all(18),
              children: [
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: (isAssassinWin ? AppColors.blood : AppColors.success)
                        .withValues(alpha: 0.9),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Text(
                    title,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                ),
                const SizedBox(height: 14),
                NarrationPlayer(narration: over?.narration ?? controller.narration),
                const SizedBox(height: 16),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Papéis Revelados',
                          style: Theme.of(context)
                              .textTheme
                              .titleMedium
                              ?.copyWith(color: AppColors.amber),
                        ),
                        const SizedBox(height: 10),
                        for (final p in room.players)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: AvatarArt(artKey: p.avatar, size: 40),
                            title: Text(
                              p.isBot ? '${p.name} · Automático' : p.name,
                              style: TextStyle(
                                color: p.alive
                                    ? AppColors.bone
                                    : AppColors.boneMuted,
                              ),
                            ),
                            subtitle: Text(p.alive ? 'Sobreviveu' : 'Morto'),
                            trailing: Builder(
                              builder: (_) {
                                final r = over?.roles[p.id] ?? '';
                                final color = r == 'assassino'
                                    ? AppColors.blood
                                    : r == 'detetive'
                                        ? AppColors.amber
                                        : AppColors.elevated;
                                final textColor = r == 'detetive'
                                    ? AppColors.bg
                                    : AppColors.bone;
                                return Chip(
                                  backgroundColor: color,
                                  label: Text(
                                    r.isEmpty ? '?' : _roleLabel(r),
                                    style: TextStyle(
                                      color: textColor,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                );
                              },
                            ),
                          ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                if (controller.isHost)
                  ElevatedButton.icon(
                    icon: const Icon(Icons.replay_rounded),
                    label: const Text('Jogar de Novo'),
                    onPressed: controller.rematch,
                  )
                else
                  const Text(
                    'Aguardando o administrador iniciar uma revanche...',
                    textAlign: TextAlign.center,
                  ),
                const SizedBox(height: 10),
                OutlinedButton(
                  onPressed: controller.leaveRoom,
                  child: const Text('Sair da Sala'),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
