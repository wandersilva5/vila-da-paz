import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import '../core/config.dart';
import 'models.dart';
import 'socket_service.dart';
import 'storage.dart';

class GameController extends ChangeNotifier {
  final LocalStorage _storage;
  final SocketService _socket;

  GameController({
    LocalStorage? storage,
    SocketService? socket,
  })  : _storage = storage ?? LocalStorage(),
        _socket = socket ?? SocketService();

  bool _initialized = false;
  bool _busy = false;
  bool _connected = false;
  bool _wakingServer = false;
  String _serverUrl = AppConfig.defaultApiUrl;
  String _savedName = '';
  String _savedAvatar = 'avatar_01';
  String? _savedToken;
  String? _savedRoomCode;

  String? _playerId;
  RoomStateModel? _room;
  RoleCardInfo? _myRole;
  NarrationPayload? _narration;
  InvestigationPrivate? _privateInvestigation;
  VoteResultModel? _lastVoteResult;
  GameOverModel? _gameOver;
  String _currentArtKey = 'logo';
  String? _errorBanner;
  String? _toastMessage;

  bool _nightActed = false;
  bool _votedThisRound = false;
  bool _usedAccuse = false;

  bool get initialized => _initialized;
  bool get busy => _busy;
  bool get connected => _connected;
  bool get wakingServer => _wakingServer;
  String get serverUrl => _serverUrl;
  String get savedName => _savedName;
  String get savedAvatar => _savedAvatar;
  bool get hasSavedSession =>
      _savedToken != null && _savedToken!.isNotEmpty && _room == null;
  String? get savedRoomCode => _savedRoomCode;

  String? get playerId => _playerId;
  RoomStateModel? get room => _room;
  RoleCardInfo? get myRole => _myRole;
  NarrationPayload? get narration => _narration ?? _room?.lastNarration;
  InvestigationPrivate? get privateInvestigation => _privateInvestigation;
  VoteResultModel? get lastVoteResult => _lastVoteResult;
  GameOverModel? get gameOver => _gameOver;
  String get currentArtKey => _currentArtKey;
  String? get errorBanner => _errorBanner;
  String? get toastMessage => _toastMessage;
  bool get nightActed => _nightActed;
  bool get votedThisRound => _votedThisRound;

  PublicPlayer? get me {
    final room = this.room;
    final playerId = this.playerId;
    if (room == null || playerId == null) return null;
    for (final p in room.players) {
      if (p.id == playerId) return p;
    }
    return null;
  }

  bool get isHost => room != null && room!.hostId == playerId;
  bool get isAlive => me?.alive ?? true;

  bool get canAccuse {
    if (_room == null || _myRole == null) return false;
    return _room!.phase == GamePhase.discussion &&
        isAlive &&
        _myRole!.roleId == 'detetive' &&
        !_usedAccuse &&
        _room!.detectiveRevealedId == null;
  }

  int get myOpinionsToday {
    if (_room == null || _playerId == null) return 0;
    return _room!.opinions
        .where((o) => o.fromId == _playerId && o.day == _room!.round)
        .length;
  }

  bool get myClaimedDetective {
    if (_room == null || _playerId == null) return false;
    return _room!.claims.any((c) => c.playerId == _playerId);
  }

  Future<void> init() async {
    if (_initialized) return;
    _serverUrl = await _storage.getServerUrl();
    _savedName = await _storage.getPlayerName();
    _savedAvatar = await _storage.getAvatar();
    _savedToken = await _storage.getToken();
    _savedRoomCode = await _storage.getRoomCode();
    _initialized = true;
    notifyListeners();
  }

  Future<void> updateServerUrl(String url) async {
    final clean = url.trim();
    if (clean.isEmpty) return;
    _serverUrl = clean;
    await _storage.saveServerUrl(clean);
    _socket.disconnect();
    _connected = false;
    _wakingServer = false;
    notifyListeners();
  }

  void clearMessages() {
    _errorBanner = null;
    _toastMessage = null;
  }

  Future<void> _ensureConnected() async {
    if (_socket.isConnected) return;
    _socket.connect(
      _serverUrl,
      onConnect: () {
        _connected = true;
        notifyListeners();
      },
      onDisconnect: () {
        _connected = false;
        notifyListeners();
      },
      onEvent: _handleSocketEvent,
    );

    // O servidor na nuvem (Render free) dorme sem tráfego e leva ~1 min
    // para acordar; o socket reconecta sozinho enquanto esperamos.
    var waited = Duration.zero;
    const step = Duration(milliseconds: 250);
    const maxWait = Duration(seconds: 90);
    while (waited < maxWait) {
      if (_socket.isConnected) {
        if (_wakingServer) {
          _wakingServer = false;
          notifyListeners();
        }
        return;
      }
      await Future<void>.delayed(step);
      waited += step;
      if (!_wakingServer && waited >= const Duration(milliseconds: 2000)) {
        _wakingServer = true;
        notifyListeners();
      }
    }
    _wakingServer = false;
    notifyListeners();
    throw Exception(
      'Servidor não respondeu em $_serverUrl. Se ele estava dormindo, aguarde alguns segundos e tente de novo.',
    );
  }

  void _handleSocketEvent(String event, dynamic data) {
    if (data is! Map) return;
    final map = Map<String, dynamic>.from(data);

    switch (event) {
      case 'room:state':
        final next = RoomStateModel.fromJson(map);
        final prevPhase = _room?.phase;
        _room = next;
        if (next.phase == GamePhase.lobby) {
          _myRole = null;
          _privateInvestigation = null;
          _lastVoteResult = null;
          _gameOver = null;
          _usedAccuse = false;
          _nightActed = false;
          _votedThisRound = false;
          _currentArtKey = 'bg_lobby';
        } else if (prevPhase != next.phase) {
          if (next.phase == GamePhase.night) {
            _nightActed = false;
            _privateInvestigation = null;
            _lastVoteResult = null;
          } else if (next.phase == GamePhase.vote) {
            _votedThisRound = false;
          }
        }
        notifyListeners();
        break;

      case 'game:role':
        _myRole = RoleCardInfo.fromJson(map);
        notifyListeners();
        break;

      case 'game:phase':
        _currentArtKey = (map['artKey'] as String?) ?? _currentArtKey;
        final phase = GamePhase.fromWire(map['phase'] as String?);
        if (phase == GamePhase.night || phase == GamePhase.gameOver) {
          HapticFeedback.mediumImpact();
        }
        notifyListeners();
        break;

      case 'game:narration':
        _narration = NarrationPayload.fromJson(map);
        _currentArtKey = _narration!.artKey;
        notifyListeners();
        break;

      case 'game:private':
        if (map['kind'] == 'investigation') {
          _privateInvestigation = InvestigationPrivate.fromJson(map);
          HapticFeedback.lightImpact();
          notifyListeners();
        }
        break;

      case 'game:claim':
        final pid = map['playerId'] as String?;
        final line = map['line'] as String?;
        final pName = _room?.players
            .where((p) => p.id == pid)
            .map((p) => p.name)
            .firstOrNull;
        _toastMessage = line ?? '${pName ?? 'Alguém'} declarou: "Sou o Detetive!"';
        notifyListeners();
        break;

      case 'game:vote:result':
        _lastVoteResult = VoteResultModel.fromJson(map);
        notifyListeners();
        break;

      case 'game:accusation:result':
        final correct = (map['correct'] as bool?) ?? false;
        HapticFeedback.heavyImpact();
        if (!correct) {
          _usedAccuse = true;
          _toastMessage = 'O Detetive errou o apontamento e foi revelado!';
        }
        notifyListeners();
        break;

      case 'game:over':
        _gameOver = GameOverModel.fromJson(map);
        _narration = _gameOver!.narration;
        _currentArtKey = _gameOver!.narration.artKey;
        HapticFeedback.heavyImpact();
        notifyListeners();
        break;

      case 'error':
        _errorBanner = (map['message'] as String?) ?? 'Erro desconhecido.';
        notifyListeners();
        break;
    }
  }

  Future<bool> createRoom(String name, String avatar) async {
    return _runBusy(() async {
      await _ensureConnected();
      await _storage.saveProfile(name.trim(), avatar);
      _savedName = name.trim();
      _savedAvatar = avatar;

      final res = await _socket.emitAck('room:create', {
        'name': _savedName,
        'avatar': avatar,
      });
      if (res['ok'] != true) {
        _setAckError(res);
        return false;
      }
      _playerId = res['playerId'] as String;
      final token = res['token'] as String;
      final code = res['code'] as String;
      _savedToken = token;
      _savedRoomCode = code;
      await _storage.saveSession(token, code);
      return true;
    });
  }

  Future<bool> joinRoom(String code, String name, String avatar) async {
    return _runBusy(() async {
      await _ensureConnected();
      await _storage.saveProfile(name.trim(), avatar);
      _savedName = name.trim();
      _savedAvatar = avatar;

      final res = await _socket.emitAck('room:join', {
        'code': code.trim().toUpperCase(),
        'name': _savedName,
        'avatar': avatar,
      });
      if (res['ok'] != true) {
        _setAckError(res);
        return false;
      }
      _playerId = res['playerId'] as String;
      final token = res['token'] as String;
      final joinedCode = res['code'] as String;
      _savedToken = token;
      _savedRoomCode = joinedCode;
      await _storage.saveSession(token, joinedCode);
      return true;
    });
  }

  Future<bool> reconnectSaved() async {
    if (_savedToken == null) return false;
    return _runBusy(() async {
      await _ensureConnected();
      final res = await _socket.emitAck('room:reconnect', {
        'token': _savedToken,
      });
      if (res['ok'] != true) {
        await _storage.clearSession();
        _savedToken = null;
        _savedRoomCode = null;
        _setAckError(res);
        return false;
      }
      _playerId = res['playerId'] as String;
      if (res['state'] is Map) {
        _room = RoomStateModel.fromJson(
          Map<String, dynamic>.from(res['state'] as Map),
        );
      }
      return true;
    });
  }

  Future<void> updateConfig({
    String? pace,
    int? maxNights,
    bool? fillWithBots,
  }) async {
    final payload = <String, dynamic>{};
    if (pace != null) payload['pace'] = pace;
    if (maxNights != null) payload['maxNights'] = maxNights;
    if (fillWithBots != null) payload['fillWithBots'] = fillWithBots;
    final res = await _socket.emitAck('room:config', payload);
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> startGame() async {
    await _runBusy(() async {
      final res = await _socket.emitAck('room:start');
      if (res['ok'] != true) _setAckError(res);
      return res['ok'] == true;
    });
  }

  Future<void> ackRole() async {
    final res = await _socket.emitAck('game:ackRole');
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> advancePhase({bool back = false}) async {
    final res = await _socket.emitAck(
      'game:advance',
      back ? {'direction': 'back'} : null,
    );
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> submitNightAction(String targetId) async {
    final res = await _socket.emitAck('night:act', {'targetId': targetId});
    if (res['ok'] == true) {
      _nightActed = true;
      HapticFeedback.mediumImpact();
      notifyListeners();
    } else {
      _setAckError(res);
    }
  }

  Future<bool> submitOpinion(
    String targetId,
    String type, {
    String? line,
  }) async {
    final clean = line?.trim();
    final payload = <String, dynamic>{
      'targetId': targetId,
      'type': type,
    };
    if (clean != null && clean.isNotEmpty) {
      payload['line'] = clean;
    }
    final res = await _socket.emitAck('day:opinion', payload);
    if (res['ok'] != true) {
      _setAckError(res);
      return false;
    }
    return true;
  }

  Future<bool> reportOpinion(String opinionId) async {
    final res = await _socket.emitAck('day:reportOpinion', {
      'opinionId': opinionId,
    });
    if (res['ok'] != true) {
      _setAckError(res);
      return false;
    }
    return true;
  }

  Future<void> claimDetective() async {
    final res = await _socket.emitAck('day:claimDetective');
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> accusePlayer(String targetId) async {
    final res = await _socket.emitAck('day:accuse', {'targetId': targetId});
    if (res['ok'] == true) {
      _usedAccuse = true;
      HapticFeedback.heavyImpact();
      notifyListeners();
    } else {
      _setAckError(res);
    }
  }

  Future<void> endDiscussion() async {
    final res = await _socket.emitAck('day:endDiscussion');
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> submitVote(String? targetId) async {
    final res = await _socket.emitAck('day:vote', {'targetId': targetId});
    if (res['ok'] == true) {
      _votedThisRound = true;
      HapticFeedback.mediumImpact();
      notifyListeners();
    } else {
      _setAckError(res);
    }
  }

  Future<void> rematch() async {
    final res = await _socket.emitAck('room:rematch');
    if (res['ok'] != true) _setAckError(res);
  }

  Future<void> leaveRoom() async {
    if (_socket.isConnected) {
      await _socket.emitAck('room:leave');
    }
    await _storage.clearSession();
    _savedToken = null;
    _savedRoomCode = null;
    _room = null;
    _playerId = null;
    _myRole = null;
    _gameOver = null;
    _narration = null;
    _privateInvestigation = null;
    _lastVoteResult = null;
    notifyListeners();
  }

  Future<bool> _runBusy(Future<bool> Function() action) async {
    _busy = true;
    _errorBanner = null;
    notifyListeners();
    try {
      return await action();
    } catch (e) {
      _errorBanner = e.toString().replaceFirst('Exception: ', '');
      return false;
    } finally {
      _busy = false;
      notifyListeners();
    }
  }

  void _setAckError(Map<String, dynamic> res) {
    final err = res['error'];
    if (err is Map && err['message'] != null) {
      _errorBanner = err['message'].toString();
    } else {
      _errorBanner = 'Operação recusada pelo servidor.';
    }
    notifyListeners();
  }

  @override
  void dispose() {
    _socket.disconnect();
    super.dispose();
  }
}
