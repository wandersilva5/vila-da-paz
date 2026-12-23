class AppConfig {
  AppConfig._();

  static const String _envApiUrl = String.fromEnvironment('API_URL');

  static const String cloudApiUrl = 'https://vila-da-paz.onrender.com';

  static const String termsUrl = '$cloudApiUrl/termos';
  static const String privacyUrl = '$cloudApiUrl/privacidade';
  static const String dataDeletionUrl = '$cloudApiUrl/exclusao';

  static String get defaultApiUrl {
    if (_envApiUrl.isNotEmpty) return _envApiUrl;
    return cloudApiUrl;
  }
}
