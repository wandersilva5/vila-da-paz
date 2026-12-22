enum GamePhase {
  lobby,
  roleReveal,
  prologue,
  night,
  dawn,
  discussion,
  vote,
  resolve,
  gameOver;

  static GamePhase fromWire(String? raw) {
    switch (raw) {
      case 'LOBBY':
        return GamePhase.lobby;
      case 'ROLE_REVEAL':
        return GamePhase.roleReveal;
      case 'PROLOGUE':
        return GamePhase.prologue;
      case 'NIGHT':
        return GamePhase.night;
      case 'DAWN':
        return GamePhase.dawn;
      case 'DISCUSSION':
        return GamePhase.discussion;
      case 'VOTE':
        return GamePhase.vote;
      case 'RESOLVE':
        return GamePhase.resolve;
      case 'GAME_OVER':
        return GamePhase.gameOver;
      default:
        return GamePhase.lobby;
    }
  }
}

class RoomConfigModel {
  final String pace;
  final int nightSeconds;
  final int discussionSeconds;
  final int voteSeconds;
  final int maxNights;
  final bool fillWithBots;

  const RoomConfigModel({
    required this.pace,
    required this.nightSeconds,
    required this.discussionSeconds,
    required this.voteSeconds,
    required this.maxNights,
    required this.fillWithBots,
  });

  factory RoomConfigModel.fromJson(Map<String, dynamic> json) {
    return RoomConfigModel(
      pace: (json['pace'] as String?) ?? 'normal',
      nightSeconds: (json['nightSeconds'] as num?)?.toInt() ?? 30,
      discussionSeconds: (json['discussionSeconds'] as num?)?.toInt() ?? 150,
      voteSeconds: (json['voteSeconds'] as num?)?.toInt() ?? 45,
      maxNights: (json['maxNights'] as num?)?.toInt() ?? 6,
      fillWithBots: (json['fillWithBots'] as bool?) ?? true,
    );
  }
}

class PublicPlayer {
  final String id;
  final String name;
  final String avatar;
  final bool isBot;
  final bool connected;
  final bool alive;
  final bool roleAcked;

  const PublicPlayer({
    required this.id,
    required this.name,
    required this.avatar,
    required this.isBot,
    required this.connected,
    required this.alive,
    required this.roleAcked,
  });

  factory PublicPlayer.fromJson(Map<String, dynamic> json) {
    return PublicPlayer(
      id: json['id'] as String,
      name: json['name'] as String,
      avatar: (json['avatar'] as String?) ?? 'avatar_01',
      isBot: (json['isBot'] as bool?) ?? false,
      connected: (json['connected'] as bool?) ?? true,
      alive: (json['alive'] as bool?) ?? true,
      roleAcked: (json['roleAcked'] as bool?) ?? false,
    );
  }
}

class RoleCardInfo {
  final String roleId;
  final String title;
  final String artKey;
  final String text;
  final String objective;

  const RoleCardInfo({
    required this.roleId,
    required this.title,
    required this.artKey,
    required this.text,
    required this.objective,
  });

  factory RoleCardInfo.fromJson(Map<String, dynamic> json) {
    return RoleCardInfo(
      roleId: json['roleId'] as String,
      title: json['title'] as String,
      artKey: json['artKey'] as String,
      text: json['text'] as String,
      objective: json['objective'] as String,
    );
  }
}

class NarrationPayload {
  final String id;
  final String title;
  final String artKey;
  final List<String> paragraphs;

  const NarrationPayload({
    required this.id,
    required this.title,
    required this.artKey,
    required this.paragraphs,
  });

  factory NarrationPayload.fromJson(Map<String, dynamic> json) {
    return NarrationPayload(
      id: (json['id'] as String?) ?? '',
      title: (json['title'] as String?) ?? '',
      artKey: (json['artKey'] as String?) ?? 'noite',
      paragraphs: ((json['paragraphs'] as List?) ?? const [])
          .map((e) => e.toString())
          .toList(),
    );
  }
}

class OpinionModel {
  final String id;
  final String fromId;
  final String targetId;
  final String type; // distrust | trust
  final int day;
  final String? line;

  const OpinionModel({
    required this.id,
    required this.fromId,
    required this.targetId,
    required this.type,
    required this.day,
    this.line,
  });

  factory OpinionModel.fromJson(Map<String, dynamic> json) {
    return OpinionModel(
      id: (json['id'] as String?) ?? '',
      fromId: json['fromId'] as String,
      targetId: json['targetId'] as String,
      type: json['type'] as String,
      day: (json['day'] as num?)?.toInt() ?? 1,
      line: json['line'] as String?,
    );
  }
}

class ClaimModel {
  final String playerId;
  final int day;
  final String? line;

  const ClaimModel({
    required this.playerId,
    required this.day,
    this.line,
  });

  factory ClaimModel.fromJson(Map<String, dynamic> json) {
    return ClaimModel(
      playerId: json['playerId'] as String,
      day: (json['day'] as num?)?.toInt() ?? 1,
      line: json['line'] as String?,
    );
  }
}

class InvestigationPrivate {
  final String targetId;
  final String result; // innocent | assassin
  final NarrationPayload narration;

  const InvestigationPrivate({
    required this.targetId,
    required this.result,
    required this.narration,
  });

  factory InvestigationPrivate.fromJson(Map<String, dynamic> json) {
    return InvestigationPrivate(
      targetId: json['targetId'] as String,
      result: json['result'] as String,
      narration: NarrationPayload.fromJson(
        Map<String, dynamic>.from(json['narration'] as Map),
      ),
    );
  }
}

class VoteResultModel {
  final Map<String, int> counts;
  final int abstained;
  final String? eliminatedId;
  final bool tie;

  const VoteResultModel({
    required this.counts,
    required this.abstained,
    required this.eliminatedId,
    required this.tie,
  });

  factory VoteResultModel.fromJson(Map<String, dynamic> json) {
    final rawCounts = Map<String, dynamic>.from(
      (json['counts'] as Map?) ?? const {},
    );
    return VoteResultModel(
      counts: rawCounts.map((k, v) => MapEntry(k, (v as num).toInt())),
      abstained: (json['abstained'] as num?)?.toInt() ?? 0,
      eliminatedId: json['eliminatedId'] as String?,
      tie: (json['tie'] as bool?) ?? false,
    );
  }
}

class GameOverModel {
  final String winner; // vila | detetive | assassino
  final String reason;
  final Map<String, String> roles;
  final NarrationPayload narration;

  const GameOverModel({
    required this.winner,
    required this.reason,
    required this.roles,
    required this.narration,
  });

  factory GameOverModel.fromJson(Map<String, dynamic> json) {
    final rawRoles = Map<String, dynamic>.from(
      (json['roles'] as Map?) ?? const {},
    );
    return GameOverModel(
      winner: json['winner'] as String,
      reason: json['reason'] as String,
      roles: rawRoles.map((k, v) => MapEntry(k, v.toString())),
      narration: NarrationPayload.fromJson(
        Map<String, dynamic>.from(json['narration'] as Map),
      ),
    );
  }
}

class RoomStateModel {
  final String code;
  final String hostId;
  final RoomConfigModel config;
  final GamePhase phase;
  final int round;
  final int phaseEndsAt;
  final int prologueSlide;
  final String? detectiveRevealedId;
  final List<ClaimModel> claims;
  final List<OpinionModel> opinions;
  final List<String> votedPlayerIds;
  final List<PublicPlayer> players;
  final NarrationPayload? lastNarration;

  const RoomStateModel({
    required this.code,
    required this.hostId,
    required this.config,
    required this.phase,
    required this.round,
    required this.phaseEndsAt,
    required this.prologueSlide,
    required this.detectiveRevealedId,
    required this.claims,
    required this.opinions,
    required this.votedPlayerIds,
    required this.players,
    this.lastNarration,
  });

  factory RoomStateModel.fromJson(Map<String, dynamic> json) {
    return RoomStateModel(
      code: json['code'] as String,
      hostId: json['hostId'] as String,
      config: RoomConfigModel.fromJson(
        Map<String, dynamic>.from(json['config'] as Map),
      ),
      phase: GamePhase.fromWire(json['phase'] as String?),
      round: (json['round'] as num?)?.toInt() ?? 0,
      phaseEndsAt: (json['phaseEndsAt'] as num?)?.toInt() ?? 0,
      prologueSlide: (json['prologueSlide'] as num?)?.toInt() ?? 1,
      detectiveRevealedId: json['detectiveRevealedId'] as String?,
      claims: ((json['claims'] as List?) ?? const [])
          .map((e) => ClaimModel.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList(),
      opinions: ((json['opinions'] as List?) ?? const [])
          .map(
              (e) => OpinionModel.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList(),
      votedPlayerIds: ((json['votedPlayerIds'] as List?) ?? const [])
          .map((e) => e.toString())
          .toList(),
      players: ((json['players'] as List?) ?? const [])
          .map((e) => PublicPlayer.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList(),
      lastNarration: json['lastNarration'] is Map
          ? NarrationPayload.fromJson(
              Map<String, dynamic>.from(json['lastNarration'] as Map),
            )
          : null,
    );
  }
}
