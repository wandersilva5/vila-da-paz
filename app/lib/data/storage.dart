import 'package:shared_preferences/shared_preferences.dart';
import '../core/config.dart';

class LocalStorage {
  static const _kToken = 'vdp_token';
  static const _kRoomCode = 'vdp_room_code';
  static const _kPlayerName = 'vdp_player_name';
  static const _kAvatar = 'vdp_avatar';
  static const _kServerUrl = 'vdp_server_url';

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kToken);
  }

  Future<String?> getRoomCode() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kRoomCode);
  }

  Future<void> saveSession(String token, String roomCode) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kToken, token);
    await prefs.setString(_kRoomCode, roomCode);
  }

  Future<void> clearSession() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_kToken);
    await prefs.remove(_kRoomCode);
  }

  Future<String> getPlayerName() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kPlayerName) ?? '';
  }

  Future<void> saveProfile(String name, String avatar) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kPlayerName, name);
    await prefs.setString(_kAvatar, avatar);
  }

  Future<String> getAvatar() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kAvatar) ?? 'avatar_01';
  }

  Future<String> getServerUrl() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_kServerUrl) ?? AppConfig.defaultApiUrl;
  }

  Future<void> saveServerUrl(String url) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_kServerUrl, url.trim());
  }
}
