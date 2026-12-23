import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/config.dart';
import '../../core/theme.dart';

class LegalLinks extends StatelessWidget {
  const LegalLinks({super.key});

  Future<void> _open(String url) async {
    await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final style = TextButton.styleFrom(
      foregroundColor: AppColors.amber,
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      minimumSize: const Size(0, 30),
      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
      textStyle: const TextStyle(fontSize: 12),
    );
    return Wrap(
      alignment: WrapAlignment.center,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        Text(
          'Ao participar, você concorda com os',
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: AppColors.boneMuted,
                fontSize: 12,
              ),
        ),
        TextButton(
          style: style,
          onPressed: () => _open(AppConfig.termsUrl),
          child: const Text('Termos de Uso'),
        ),
        Text(
          'e a',
          style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: AppColors.boneMuted,
                fontSize: 12,
              ),
        ),
        TextButton(
          style: style,
          onPressed: () => _open(AppConfig.privacyUrl),
          child: const Text('Política de Privacidade'),
        ),
      ],
    );
  }
}
