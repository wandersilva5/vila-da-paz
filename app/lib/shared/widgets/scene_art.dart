import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import '../../core/asset_catalog.dart';
import '../../core/theme.dart';

class SceneArt extends StatelessWidget {
  final String artKey;
  final BoxFit fit;
  final bool withScrim;

  const SceneArt({
    super.key,
    required this.artKey,
    this.fit = BoxFit.cover,
    this.withScrim = true,
  });

  @override
  Widget build(BuildContext context) {
    final path = AssetCatalog.resolve(artKey);
    final Widget art = AssetCatalog.isSvg(path)
        ? SvgPicture.asset(path, fit: fit)
        : Image.asset(path, fit: fit);

    if (!withScrim) return art;

    return Stack(
      fit: StackFit.expand,
      children: [
        art,
        DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                AppColors.bg.withValues(alpha: 0.55),
                AppColors.bg.withValues(alpha: 0.35),
                AppColors.bg.withValues(alpha: 0.88),
              ],
              stops: const [0.0, 0.4, 1.0],
            ),
          ),
        ),
      ],
    );
  }
}

class AvatarArt extends StatelessWidget {
  final String artKey;
  final double size;
  final Color? borderColor;

  const AvatarArt({
    super.key,
    required this.artKey,
    this.size = 48,
    this.borderColor,
  });

  @override
  Widget build(BuildContext context) {
    final path = AssetCatalog.resolve(artKey);
    final Widget img = AssetCatalog.isSvg(path)
        ? SvgPicture.asset(path, width: size, height: size, fit: BoxFit.cover)
        : Image.asset(path, width: size, height: size, fit: BoxFit.cover);

    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(
          color: borderColor ?? AppColors.amber.withValues(alpha: 0.55),
          width: 1.6,
        ),
      ),
      child: ClipOval(child: img),
    );
  }
}
