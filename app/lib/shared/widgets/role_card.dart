import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/models.dart';
import 'scene_art.dart';

class RoleCardWidget extends StatefulWidget {
  final RoleCardInfo role;
  final bool initiallyFlipped;

  const RoleCardWidget({
    super.key,
    required this.role,
    this.initiallyFlipped = false,
  });

  @override
  State<RoleCardWidget> createState() => _RoleCardWidgetState();
}

class _RoleCardWidgetState extends State<RoleCardWidget>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  bool _revealed = false;

  @override
  void initState() {
    super.initState();
    _revealed = widget.initiallyFlipped;
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 520),
      value: _revealed ? 1.0 : 0.0,
    );
  }

  void _toggle() {
    setState(() {
      _revealed = !_revealed;
      if (_revealed) {
        _controller.forward();
      } else {
        _controller.reverse();
      }
    });
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: _toggle,
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, _) {
          final angle = _controller.value * math.pi;
          final isFront = angle > math.pi / 2;
          return Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..setEntry(3, 2, 0.0012)
              ..rotateY(angle),
            child: isFront
                ? Transform(
                    alignment: Alignment.center,
                    transform: Matrix4.identity()..rotateY(math.pi),
                    child: _buildFront(context),
                  )
                : _buildBack(context),
          );
        },
      ),
    );
  }

  Widget _buildBack(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: AppColors.amber, width: 2),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const SizedBox(
            width: 140,
            height: 140,
            child: SceneArt(artKey: 'logo', withScrim: false),
          ),
          const SizedBox(height: 20),
          Text(
            'Seu Papel Secreto',
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 8),
          Text(
            'Certifique-se de que ninguém está olhando sua tela e toque para revelar.',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyMedium,
          ),
        ],
      ),
    );
  }

  Widget _buildFront(BuildContext context) {
    final isAssassin = widget.role.roleId == 'assassino';
    final isDetective = widget.role.roleId == 'detetive';
    final accent = isAssassin
        ? AppColors.bloodBright
        : isDetective
            ? AppColors.amber
            : AppColors.bone;

    return Container(
      width: double.infinity,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: accent, width: 2.2),
      ),
      child: Stack(
        fit: StackFit.expand,
        children: [
          SceneArt(artKey: widget.role.artKey),
          Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.end,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: accent.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: accent),
                  ),
                  child: Text(
                    widget.role.title,
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          color: accent,
                          letterSpacing: 1.2,
                        ),
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  widget.role.text,
                  style: Theme.of(context).textTheme.bodyLarge,
                ),
                const SizedBox(height: 12),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppColors.bg.withValues(alpha: 0.78),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    'Objetivo: ${widget.role.objective}',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: AppColors.amber,
                          fontWeight: FontWeight.w600,
                        ),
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
