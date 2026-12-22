import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/role_card.dart';
import '../../shared/widgets/timer_ring.dart';

class RoleRevealScreen extends StatelessWidget {
  final GameController controller;

  const RoleRevealScreen({super.key, required this.controller});

  @override
  Widget build(BuildContext context) {
    final room = controller.room!;
    final role = controller.myRole;
    final acked = controller.me?.roleAcked ?? false;
    final ackCount =
        room.players.where((p) => !p.isBot && p.roleAcked).length;
    final humanCount = room.players.where((p) => !p.isBot).length;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      'Revelação do Papel',
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                  const SizedBox(width: 8),
                  TimerRing(
                    endsAtMs: room.phaseEndsAt,
                    totalSeconds: 30,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Expanded(
                child: role == null
                    ? const Center(child: CircularProgressIndicator())
                    : RoleCardWidget(role: role),
              ),
              const SizedBox(height: 14),
              Text(
                'Confirmados: $ackCount / $humanCount',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 10),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  icon: Icon(acked ? Icons.check_circle : Icons.lock_outline),
                  label: Text(
                    acked ? 'Segredo guardado — aguardando' : 'Guardar segredo',
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor:
                        acked ? AppColors.elevated : AppColors.amber,
                    foregroundColor: acked ? AppColors.bone : AppColors.bg,
                  ),
                  onPressed: acked ? null : controller.ackRole,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
