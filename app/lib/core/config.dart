class AppConfig {
  AppConfig._();

  static const String _envApiUrl = String.fromEnvironment('API_URL');

  static const String cloudApiUrl = 'https://vila-da-paz.onrender.com';

  static String get defaultApiUrl {
    if (_envApiUrl.isNotEmpty) return _envApiUrl;
    return cloudApiUrl;
  }
}
