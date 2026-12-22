import 'dart:async';
import 'package:flutter/material.dart';
import '../../core/theme.dart';

class TimerRing extends StatefulWidget {
  final int endsAtMs;
  final int totalSeconds;
  final String label;

  const TimerRing({
    super.key,
    required this.endsAtMs,
    required this.totalSeconds,
    this.label = '',
  });

  @override
  State<TimerRing> createState() => _TimerRingState();
}

class _TimerRingState extends State<TimerRing> {
  Timer? _timer;
  int _remainingSeconds = 0;

  @override
  void initState() {
    super.initState();
    _sync();
    _timer = Timer.periodic(const Duration(milliseconds: 250), (_) => _sync());
  }

  @override
  void didUpdateWidget(covariant TimerRing oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.endsAtMs != widget.endsAtMs) {
      _sync();
    }
  }

  void _sync() {
    if (widget.endsAtMs <= 0) {
      if (_remainingSeconds != 0 && mounted) {
        setState(() => _remainingSeconds = 0);
      }
      return;
    }
    final diff = widget.endsAtMs - DateTime.now().millisecondsSinceEpoch;
    final secs = diff > 0 ? (diff / 1000).ceil() : 0;
    if (secs != _remainingSeconds && mounted) {
      setState(() => _remainingSeconds = secs);
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final total = widget.totalSeconds > 0 ? widget.totalSeconds : 1;
    final progress = (_remainingSeconds / total).clamp(0.0, 1.0);
    final urgent = _remainingSeconds <= 10 && _remainingSeconds > 0;
    final color = urgent ? AppColors.bloodBright : AppColors.amber;

    final mins = _remainingSeconds ~/ 60;
    final secs = (_remainingSeconds % 60).toString().padLeft(2, '0');

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: 48,
          height: 48,
          child: Stack(
            alignment: Alignment.center,
            children: [
              CircularProgressIndicator(
                value: progress,
                strokeWidth: 4,
                backgroundColor: AppColors.elevated,
                valueColor: AlwaysStoppedAnimation<Color>(color),
              ),
              Text(
                mins > 0 ? '$mins:$secs' : '${_remainingSeconds}s',
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.bold,
                  color: urgent ? AppColors.bloodBright : AppColors.bone,
                ),
              ),
            ],
          ),
        ),
        if (widget.label.isNotEmpty) ...[
          const SizedBox(width: 10),
          Text(
            widget.label,
            style: Theme.of(context).textTheme.titleMedium,
          ),
        ],
      ],
    );
  }
}
