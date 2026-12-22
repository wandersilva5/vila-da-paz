import 'package:flutter/material.dart';
import '../../core/theme.dart';
import '../../data/models.dart';

class NarrationPlayer extends StatefulWidget {
  final NarrationPayload? narration;
  final VoidCallback? onTapAdvance;
  final bool showTapHint;

  const NarrationPlayer({
    super.key,
    required this.narration,
    this.onTapAdvance,
    this.showTapHint = false,
  });

  @override
  State<NarrationPlayer> createState() => _NarrationPlayerState();
}

class _NarrationPlayerState extends State<NarrationPlayer> {
  int _visibleCount = 1;

  @override
  void didUpdateWidget(covariant NarrationPlayer oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.narration?.id != widget.narration?.id) {
      _visibleCount = 1;
    }
  }

  void _handleTap() {
    final total = widget.narration?.paragraphs.length ?? 0;
    if (_visibleCount < total) {
      setState(() => _visibleCount++);
    } else {
      widget.onTapAdvance?.call();
    }
  }

  @override
  Widget build(BuildContext context) {
    final nar = widget.narration;
    if (nar == null) return const SizedBox.shrink();

    final count = _visibleCount.clamp(1, nar.paragraphs.length.clamp(1, 99));

    return GestureDetector(
      onTap: _handleTap,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: AppColors.surface.withValues(alpha: 0.88),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: AppColors.amber.withValues(alpha: 0.35),
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              nar.title,
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    color: AppColors.amber,
                  ),
            ),
            const SizedBox(height: 10),
            for (var i = 0; i < count; i++) ...[
              AnimatedOpacity(
                opacity: 1,
                duration: const Duration(milliseconds: 350),
                child: Text(
                  nar.paragraphs[i],
                  style: Theme.of(context).textTheme.bodyLarge,
                ),
              ),
              if (i < count - 1) const SizedBox(height: 10),
            ],
            if (count < nar.paragraphs.length || widget.showTapHint) ...[
              const SizedBox(height: 10),
              Row(
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  Text(
                    count < nar.paragraphs.length
                        ? 'Toque para continuar lendo...'
                        : 'Toque para avançar',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: AppColors.amber.withValues(alpha: 0.85),
                          fontStyle: FontStyle.italic,
                        ),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }
}
