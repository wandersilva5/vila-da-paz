import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../data/models.dart';
import '../../shared/widgets/opinion_feed.dart';
import '../../shared/widgets/player_grid.dart';
import '../../shared/widgets/scene_art.dart';
import '../../shared/widgets/timer_ring.dart';

class DiscussionScreen extends StatefulWidget {
  final GameController controller;

  const DiscussionScreen({super.key, required this.controller});

  @override
  State<DiscussionScreen> createState() => _DiscussionScreenState();
}

class _DiscussionScreenState extends State<DiscussionScreen> {
  String? _selectedId;
  final _messageController = TextEditingController();

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  PublicPlayer? _selectedPlayer() {
    final room = widget.controller.room!;
    return room.players
        .where((p) => p.id == _selectedId && p.alive)
        .firstOrNull;
  }

  Future<void> _sendOpinion(String type) async {
    final target = _selectedPlayer();
    if (target == null) return;
    final ok = await widget.controller.submitOpinion(
      target.id,
      type,
      line: _messageController.text,
    );
    if (ok && mounted) {
      _messageController.clear();
      FocusScope.of(context).unfocus();
    }
  }

  Future<void> _confirmAccuse(PublicPlayer target) async {
    final step1 = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('APONTAR o Assassino'),
        content: Text(
          'Você tem certeza de que ${target.name} é o Assassino?\n\n'
          'Você só pode apontar UMA VEZ por partida. Se errar, sua identidade de Detetive será revelada para toda a vila!',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Voltar'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.bloodBright,
              foregroundColor: AppColors.bone,
            ),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Sim, continuar'),
          ),
        ],
      ),
    );
    if (step1 != true || !mounted) return;

    final step2 = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('Confirmação Final'),
        content: Text('Apontar ${target.name} agora diante da praça?'),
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
            child: const Text('APONTAR AGORA'),
          ),
        ],
      ),
    );
    if (step2 == true) {
      await widget.controller.accusePlayer(target.id);
    }
  }

  Future<void> _confirmClaim() async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('Declarar-se Detetive?'),
        content: const Text(
          'Isso anuncia publicamente "Sou o Detetive!". Qualquer jogador pode blefar usando este botão (uma vez por partida).',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Cancelar'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Declarar'),
          ),
        ],
      ),
    );
    if (ok == true) {
      await widget.controller.claimDetective();
    }
  }

  @override
  Widget build(BuildContext context) {
    final ctrl = widget.controller;
    final room = ctrl.room!;
    final isAlive = ctrl.isAlive;
    final opinionsLeft = 3 - ctrl.myOpinionsToday;
    final claimedIds = room.claims.map((c) => c.playerId).toSet();
    final selectedPlayer = _selectedPlayer();
    final hasTodayOpinions =
        room.opinions.any((o) => o.day == room.round);

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          const SceneArt(artKey: 'discussao'),
          SafeArea(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Praça — Dia ${room.round}',
                            style: Theme.of(context).textTheme.headlineSmall,
                          ),
                          Text(
                            isAlive
                                ? 'Toque em um morador para acusar ou defender'
                                : 'Modo Espectador',
                            style: TextStyle(
                              color: isAlive
                                  ? AppColors.boneMuted
                                  : AppColors.bloodBright,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    TimerRing(
                      endsAtMs: room.phaseEndsAt,
                      totalSeconds: room.config.discussionSeconds,
                    ),
                  ],
                ),
                if (hasTodayOpinions) ...[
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
                PlayerGrid(
                  players: room.players,
                  selfId: ctrl.playerId,
                  selectedId: _selectedId,
                  detectiveRevealedId: room.detectiveRevealedId,
                  claimedIds: claimedIds,
                  onSelect: isAlive
                      ? (p) => setState(() => _selectedId = p.id)
                      : null,
                ),
                if (isAlive) ...[
                  const SizedBox(height: 12),
                  TextField(
                    controller: _messageController,
                    enabled: opinionsLeft > 0,
                    maxLength: 160,
                    maxLines: 2,
                    minLines: 1,
                    textInputAction: TextInputAction.done,
                    decoration: InputDecoration(
                      hintText: 'Escreva sua acusação ou defesa (opcional)...',
                      counterText: '',
                      filled: true,
                      fillColor: AppColors.surface.withValues(alpha: 0.9),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          icon: const Icon(Icons.warning_amber_rounded),
                          label: Text('Acusar ($opinionsLeft)'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.blood,
                            foregroundColor: AppColors.bone,
                          ),
                          onPressed: selectedPlayer == null || opinionsLeft <= 0
                              ? null
                              : () => _sendOpinion('distrust'),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: ElevatedButton.icon(
                          icon: const Icon(Icons.handshake_outlined),
                          label: Text('Defender ($opinionsLeft)'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.success,
                            foregroundColor: AppColors.bone,
                          ),
                          onPressed: selectedPlayer == null || opinionsLeft <= 0
                              ? null
                              : () => _sendOpinion('trust'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      if (!ctrl.myClaimedDetective)
                        Expanded(
                          child: OutlinedButton(
                            onPressed: _confirmClaim,
                            child: const Text('Sou o Detetive'),
                          ),
                        ),
                      if (ctrl.canAccuse) ...[
                        if (!ctrl.myClaimedDetective) const SizedBox(width: 10),
                        Expanded(
                          child: ElevatedButton.icon(
                            icon: const Icon(Icons.gavel_rounded),
                            label: const Text('APONTAR'),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.bloodBright,
                              foregroundColor: AppColors.bone,
                            ),
                            onPressed: selectedPlayer == null
                                ? null
                                : () => _confirmAccuse(selectedPlayer),
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
                if (ctrl.isHost) ...[
                  const SizedBox(height: 12),
                  OutlinedButton(
                    onPressed: ctrl.endDiscussion,
                    child: const Text('Encerrar Discussão e Votar'),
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
