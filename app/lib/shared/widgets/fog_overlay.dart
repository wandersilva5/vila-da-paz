import 'package:flutter/material.dart';
import '../../core/theme.dart';

class FogOverlay extends StatefulWidget {
  final double intensity;

  const FogOverlay({super.key, this.intensity = 0.14});

  @override
  State<FogOverlay> createState() => _FogOverlayState();
}

class _FogOverlayState extends State<FogOverlay>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 12),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, _) {
          final dx = (_controller.value - 0.5) * 44;
          return Stack(
            fit: StackFit.expand,
            children: [
              Transform.translate(
                offset: Offset(dx, 0),
                child: Align(
                  alignment: Alignment.bottomCenter,
                  child: Container(
                    height: 220,
                    decoration: BoxDecoration(
                      gradient: RadialGradient(
                        center: const Alignment(0, 0.9),
                        radius: 1.1,
                        colors: [
                          AppColors.bone.withValues(alpha: widget.intensity),
                          Colors.transparent,
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
