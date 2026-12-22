// GENERATED CODE - DO NOT EDIT BY HAND.
// Run `dart run tools/gen_assets.dart` after adding WebP images.

class AssetCatalog {
  AssetCatalog._();

  static const Map<String, String> _assets = {
    'acusacao': 'assets/images/acusacao.webp',
    'amanhecer_vazio': 'assets/images/amanhecer_vazio.webp',
    'amanhecer_vitima': 'assets/images/amanhecer_vitima.webp',
    'avatar_01': 'assets/images/avatar_01.webp',
    'avatar_02': 'assets/images/avatar_02.webp',
    'avatar_03': 'assets/images/avatar_03.webp',
    'avatar_04': 'assets/images/avatar_04.webp',
    'avatar_05': 'assets/images/avatar_05.webp',
    'avatar_06': 'assets/images/avatar_06.webp',
    'avatar_07': 'assets/images/avatar_07.webp',
    'avatar_08': 'assets/images/avatar_08.webp',
    'avatar_09': 'assets/images/avatar_09.webp',
    'avatar_10': 'assets/images/avatar_10.webp',
    'avatar_11': 'assets/images/avatar_11.webp',
    'avatar_12': 'assets/images/avatar_12.webp',
    'bg_lobby': 'assets/images/bg_lobby.webp',
    'discussao': 'assets/images/discussao.webp',
    'logo': 'assets/svg/logo.svg',
    'noite': 'assets/images/noite.webp',
    'prologo_1': 'assets/images/prologo_1.webp',
    'prologo_2': 'assets/images/prologo_2.webp',
    'prologo_3': 'assets/images/prologo_3.webp',
    'prologo_4': 'assets/images/prologo_4.webp',
    'role_assassino': 'assets/images/role_assassino.webp',
    'role_boticario': 'assets/images/role_boticario.webp',
    'role_campones': 'assets/images/role_campones.webp',
    'role_curandeira': 'assets/images/role_curandeira.webp',
    'role_detetive': 'assets/images/role_detetive.webp',
    'role_ferreiro': 'assets/images/role_ferreiro.webp',
    'role_lavadeira': 'assets/images/role_lavadeira.webp',
    'role_lenhador': 'assets/images/role_lenhador.webp',
    'role_moleiro': 'assets/images/role_moleiro.webp',
    'role_padeiro': 'assets/images/role_padeiro.webp',
    'role_pastor': 'assets/images/role_pastor.webp',
    'role_pescador': 'assets/images/role_pescador.webp',
    'role_taverneiro': 'assets/images/role_taverneiro.webp',
    'role_tecela': 'assets/images/role_tecela.webp',
    'vitoria_assassino': 'assets/images/vitoria_assassino.webp',
    'vitoria_detetive': 'assets/images/vitoria_detetive.webp',
    'vitoria_vila': 'assets/images/vitoria_vila.webp',
    'votacao': 'assets/images/votacao.webp',
  };

  static const List<String> avatarKeys = [
    'avatar_01',
    'avatar_02',
    'avatar_03',
    'avatar_04',
    'avatar_05',
    'avatar_06',
    'avatar_07',
    'avatar_08',
    'avatar_09',
    'avatar_10',
    'avatar_11',
    'avatar_12',
  ];

  static String resolve(String artKey) {
    return _assets[artKey] ?? 'assets/svg/noite.svg';
  }

  static bool isSvg(String assetPath) => assetPath.endsWith('.svg');
}
