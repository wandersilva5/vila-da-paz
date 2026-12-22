import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/fog_overlay.dart';
import '../../shared/widgets/narration_player.dart';
import '../../shared/widgets/player_grid.dart';
import '../../shared/widgets/scene_art.dart';
import '../../shared/widgets/timer_ring.dart';

class NightScreen extends StatefulWidget {
  final GameController controller;

  const NightScreen({super.key, required this.controller});

  @override
  State<NightScreen> createState() => _NightScreenState();
}

class _NightScreenState extends State<NightScreen> {
  String? _selectedId;

  @override
  Widget build(BuildContext context) {
    final ctrl = widget.controller;
    final room = ctrl.room!;
    final roleId = ctrl.myRole?.roleId;
    final isAlive = ctrl.isAlive;
    final isDetective = isAlive && roleId == 'detetive';
    final isAssassin = isAlive && roleId == 'assassino' && room.round >= 2;
    final canAct = (isDetective || isAssassin) && !ctrl.nightActed;

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          const SceneArt(artKey: 'noite'),
          const FogOverlay(intensity: 0.2),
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
                            room.round == 1
                                ? 'Noite 1 — O Presságio'
                                : 'Noite ${room.round}',
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          if (!isAlive)
                            const Text(
                              'Modo Espectador',
                              style: TextStyle(color: AppColors.bloodBright),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    TimerRing(
                      endsAtMs: room.phaseEndsAt,
                      totalSeconds: room.config.nightSeconds,
                    ),
                  ],
                ),
                const SizedBox(height: 14),
                NarrationPlayer(narration: ctrl.narration),
                const SizedBox(height: 16),
                if (!isAlive)
                  _infoCard(
                    'Você caiu na Vila da Paz. Observe a noite em silêncio até o fim.',
                  )
                else if (roleId == 'assassino' && room.round == 1)
                  _infoCard(
                    'Na primeira noite ninguém morre. Afie sua faca e observe quem a vila teme.',
                  )
                else if (ctrl.nightActed)
                  _infoCard(
                    isDetective
                        ? 'Investigação registrada. O resultado chegará ao amanhecer.'
                        : 'Alvo escolhido. Aguarde o amanhecer.',
                  )
                else if (canAct) ...[
                  Text(
                    isDetective
                        ? 'Escolha quem observar esta noite:'
                        : 'Escolha quem não verá o amanhecer:',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                          color: isAssassin
                              ? AppColors.bloodBright
                              : AppColors.amber,
                        ),
                  ),
                  const SizedBox(height: 10),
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
                      backgroundColor:
                          isAssassin ? AppColors.bloodBright : AppColors.amber,
                      foregroundColor:
                          isAssassin ? AppColors.bone : AppColors.bg,
                    ),
                    onPressed: _selectedId == null
                        ? null
                        : () => ctrl.submitNightAction(_selectedId!),
                    child: Text(
                      isDetective ? 'Confirmar Investigação' : 'Confirmar Alvo',
                    ),
                  ),
                ] else
                  _infoCard(
                    'Feche os olhos. Os passos lá fora não são seus...',
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _infoCard(String text) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Text(
          text,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 15),
        ),
      ),
    );
  }
}
