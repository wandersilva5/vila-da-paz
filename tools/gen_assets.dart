import 'dart:io';

/// Generates `app/lib/core/asset_catalog.dart` mapping every `artKey` to its
/// resolved asset path (`assets/images/<artKey>.webp` if present, otherwise
/// `assets/svg/<artKey>.svg`).
///
/// Run from repository root:
///   dart run tools/gen_assets.dart
void main() {
  final root = Directory.current;
  final appDir = Directory('${root.path}${Platform.pathSeparator}app');
  if (!appDir.existsSync()) {
    stderr.writeln('Run this script from the repository root containing app/.');
    exit(1);
  }

  final svgDir = Directory('${appDir.path}/assets/svg');
  final imgDir = Directory('${appDir.path}/assets/images');
  final outFile = File('${appDir.path}/lib/core/asset_catalog.dart');

  final Map<String, String> entries = {};

  if (svgDir.existsSync()) {
    for (final entity in svgDir.listSync()) {
      if (entity is File && entity.path.toLowerCase().endsWith('.svg')) {
        final name = entity.uri.pathSegments.last;
        final key = name.substring(0, name.length - 4);
        entries[key] = 'assets/svg/$name';
      }
    }
  }

  if (imgDir.existsSync()) {
    for (final entity in imgDir.listSync()) {
      if (entity is File && entity.path.toLowerCase().endsWith('.webp')) {
        final name = entity.uri.pathSegments.last;
        final key = name.substring(0, name.length - 5);
        entries[key] = 'assets/images/$name';
      }
    }
  }

  final sortedKeys = entries.keys.toList()..sort();
  final buf = StringBuffer()
    ..writeln('// GENERATED CODE - DO NOT EDIT BY HAND.')
    ..writeln('// Run `dart run tools/gen_assets.dart` after adding WebP images.')
    ..writeln('')
    ..writeln('class AssetCatalog {')
    ..writeln('  AssetCatalog._();')
    ..writeln('')
    ..writeln('  static const Map<String, String> _assets = {');

  for (final k in sortedKeys) {
    buf.writeln("    '$k': '${entries[k]}',");
  }

  buf
    ..writeln('  };')
    ..writeln('')
    ..writeln('  static const List<String> avatarKeys = [');

  for (final k in sortedKeys.where((k) => k.startsWith('avatar_'))) {
    buf.writeln("    '$k',");
  }

  buf
    ..writeln('  ];')
    ..writeln('')
    ..writeln('  static String resolve(String artKey) {')
    ..writeln("    return _assets[artKey] ?? 'assets/svg/noite.svg';")
    ..writeln('  }')
    ..writeln('')
    ..writeln('  static bool isSvg(String assetPath) => assetPath.endsWith(\'.svg\');')
    ..writeln('}');

  outFile.parent.createSync(recursive: true);
  outFile.writeAsStringSync(buf.toString());
  stdout.writeln('Generated ${outFile.path} with ${sortedKeys.length} artKeys.');
}
