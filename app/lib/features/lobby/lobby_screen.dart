import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/scene_art.dart';

class LobbyScreen extends StatelessWidget {
  final GameController controller;

  const LobbyScreen({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final isHost = controller.isHost;
    final humans = room.players.length;
    final missingForMin = (6 - humans).clamp(0, 6);
    final canStart = room.config.fillWithBots ? humans >= 1 : humans >= 6;

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          const SceneArt(artKey: 'bg_lobby'),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.all(18),
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Taverna da Vila',
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    IconButton(
                      tooltip: 'Sair da sala',
                      icon: const Icon(Icons.logout_rounded),
                      onPressed: () => controller.leaveRoom(),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 14),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'CÓDIGO DA SALA',
                                style: TextStyle(
                                  fontSize: 11,
                                  letterSpacing: 1.4,
                                  color: AppColors.boneMuted,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                room.code,
                                style: Theme.of(context)
                                    .textTheme
                                    .headlineMedium
                                    ?.copyWith(
                                      color: AppColors.amber,
                                      letterSpacing: 4,
                                    ),
                              ),
                            ],
                          ),
                        ),
                        OutlinedButton.icon(
                          icon: const Icon(Icons.copy_rounded, size: 18),
                          label: const Text('Copiar'),
                          onPressed: () {
                            Clipboard.setData(ClipboardData(text: room.code));
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                  content: Text('Código copiado!')),
                            );
                          },
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Text(
                                'Moradores ($humans/12)',
                                style: Theme.of(context).textTheme.titleMedium,
                              ),
                            ),
                            Text(
                              humans >= 6
                                  ? 'Mesa completa'
                                  : '$humans/6 mínimo',
                              style: TextStyle(
                                color: humans >= 6
                                    ? AppColors.success
                                    : AppColors.amber,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                        if (room.config.fillWithBots && missingForMin > 0) ...[
                          const SizedBox(height: 6),
                          Text(
                            'Ao iniciar, +$missingForMin ${missingForMin == 1 ? 'bot completará' : 'bots completarão'} a mesa até 6 personagens.',
                            style: Theme.of(context).textTheme.bodyMedium,
                          ),
                        ],
                        const SizedBox(height: 12),
                        for (final p in room.players)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: AvatarArt(artKey: p.avatar, size: 42),
                            title: Text(
                              p.id == controller.playerId
                                  ? '${p.name} (Você)'
                                  : p.name,
                            ),
                            trailing: p.id == room.hostId
                                ? const Chip(
                                    label: Text('Admin'),
                                    backgroundColor: AppColors.elevated,
                                  )
                                : (!p.connected
                                    ? const Chip(
                                        label: Text('Reconectando'),
                                        backgroundColor: AppColors.blood,
                                      )
                                    : null),
                          ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Configurações da Partida',
                          style: Theme.of(context).textTheme.titleMedium,
                        ),
                        const SizedBox(height: 10),
                        Text('Ritmo',
                            style: Theme.of(context).textTheme.bodyMedium),
                        const SizedBox(height: 6),
                        SegmentedButton<String>(
                          segments: const [
                            ButtonSegment(
                                value: 'rapido', label: Text('Rápido')),
                            ButtonSegment(
                                value: 'normal', label: Text('Normal')),
                            ButtonSegment(value: 'longo', label: Text('Longo')),
                          ],
                          selected: {room.config.pace},
                          onSelectionChanged: isHost
                              ? (s) => controller.updateConfig(pace: s.first)
                              : null,
                        ),
                        const SizedBox(height: 12),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Expanded(child: Text('Limite de noites')),
                            DropdownButton<int>(
                              value: room.config.maxNights,
                              dropdownColor: AppColors.surface,
                              items: const [
                                DropdownMenuItem(
                                    value: 4, child: Text('4 noites')),
                                DropdownMenuItem(
                                    value: 6, child: Text('6 noites')),
                                DropdownMenuItem(
                                    value: 8, child: Text('8 noites')),
                                DropdownMenuItem(
                                    value: 10, child: Text('10 noites')),
                                DropdownMenuItem(
                                    value: 0, child: Text('Sem limite')),
                              ],
                              onChanged: isHost
                                  ? (v) {
                                      if (v != null) {
                                        controller.updateConfig(maxNights: v);
                                      }
                                    }
                                  : null,
                            ),
                          ],
                        ),
                        SwitchListTile(
                          contentPadding: EdgeInsets.zero,
                          title: const Text('Preencher com bots'),
                          subtitle: const Text('Completa até 6 personagens'),
                          value: room.config.fillWithBots,
                          onChanged: isHost
                              ? (v) => controller.updateConfig(fillWithBots: v)
                              : null,
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                if (isHost)
                  ElevatedButton.icon(
                    icon: const Icon(Icons.play_arrow_rounded),
                    label: Text(
                      canStart
                          ? 'Iniciar Partida'
                          : 'Aguardando 6 jogadores humanos',
                    ),
                    onPressed:
                        canStart && !controller.busy ? controller.startGame : null,
                  )
                else
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.surface.withValues(alpha: 0.9),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: const Text(
                      'Aguardando o administrador iniciar a partida...',
                      textAlign: TextAlign.center,
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
