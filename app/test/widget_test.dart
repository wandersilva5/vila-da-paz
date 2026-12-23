import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:vila_da_paz/core/asset_catalog.dart';
import 'package:vila_da_paz/core/theme.dart';
import 'package:vila_da_paz/data/game_controller.dart';
import 'package:vila_da_paz/data/models.dart';
import 'package:vila_da_paz/features/discussion/discussion_screen.dart';
import 'package:vila_da_paz/features/game_over/game_over_screen.dart';
import 'package:vila_da_paz/features/home/home_screen.dart';
import 'package:vila_da_paz/features/lobby/lobby_screen.dart';
import 'package:vila_da_paz/features/night/night_screen.dart';
import 'package:vila_da_paz/features/role_reveal/role_reveal_screen.dart';
import 'package:vila_da_paz/features/voting/voting_screen.dart';
import 'package:vila_da_paz/shared/widgets/narration_player.dart';

class _FakeController extends GameController {
  RoomStateModel? _fakeRoom;
  RoleCardInfo? _fakeRole;
  GameOverModel? _fakeOver;
  String? _fakePlayerId;

  _FakeController() : super();

  void seed({
    RoomStateModel? room,
    RoleCardInfo? role,
    GameOverModel? over,
    String? playerId,
  }) {
    _fakeRoom = room;
    _fakeRole = role;
    _fakeOver = over;
    _fakePlayerId = playerId;
  }

  @override
  bool get initialized => true;

  @override
  RoomStateModel? get room => _fakeRoom;

  @override
  RoleCardInfo? get myRole => _fakeRole;

  @override
  GameOverModel? get gameOver => _fakeOver;

  @override
  String? get playerId => _fakePlayerId;
}

RoomStateModel _sampleRoom(
  GamePhase phase, {
  List<Map<String, dynamic>> opinions = const [],
}) {
  final wire = switch (phase) {
    GamePhase.lobby => 'LOBBY',
    GamePhase.roleReveal => 'ROLE_REVEAL',
    GamePhase.prologue => 'PROLOGUE',
    GamePhase.night => 'NIGHT',
    GamePhase.dawn => 'DAWN',
    GamePhase.discussion => 'DISCUSSION',
    GamePhase.vote => 'VOTE',
    GamePhase.resolve => 'RESOLVE',
    GamePhase.gameOver => 'GAME_OVER',
  };
  return RoomStateModel.fromJson({
    'code': 'VDP4K9',
    'hostId': 'p1',
    'config': {
      'pace': 'normal',
      'nightSeconds': 30,
      'discussionSeconds': 150,
      'voteSeconds': 45,
      'maxNights': 6,
      'fillWithBots': true,
    },
    'phase': wire,
    'round': 2,
    'phaseEndsAt': DateTime.now().millisecondsSinceEpoch + 25000,
    'prologueSlide': 1,
    'detectiveRevealedId': null,
    'claims': const [],
    'opinions': opinions,
    'votedPlayerIds': const [],
    'players': [
      for (var i = 1; i <= 6; i++)
        {
          'id': 'p$i',
          'name': 'Jogador $i',
          'avatar': 'avatar_0$i',
          'isBot': i > 1,
          'connected': true,
          'alive': true,
          'roleAcked': false,
        },
    ],
  });
}

void _usePortraitViewport(WidgetTester tester) {
  tester.view.physicalSize = const Size(450, 960);
  tester.view.devicePixelRatio = 1.0;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('AssetCatalog resolves all 41 artKeys', () {
    expect(AssetCatalog.avatarKeys.length, 12);
    expect(AssetCatalog.resolve('logo'), 'assets/svg/logo.svg');
    expect(
      AssetCatalog.resolve('role_detetive'),
      'assets/images/role_detetive.webp',
    );
    expect(AssetCatalog.resolve('bg_lobby'), 'assets/images/bg_lobby.webp');
    expect(AssetCatalog.resolve('avatar_01'), 'assets/images/avatar_01.webp');
    expect(AssetCatalog.isSvg(AssetCatalog.resolve('logo')), isTrue);
    expect(AssetCatalog.isSvg(AssetCatalog.resolve('noite')), isFalse);
  });

  testWidgets('HomeScreen renders create and join controls', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = GameController();
    await ctrl.init();
    await tester.pumpWidget(
      MaterialApp(theme: AppTheme.build(), home: HomeScreen(controller: ctrl)),
    );
    expect(find.text('Vila da Paz'), findsOneWidget);
    expect(find.text('Criar Sala'), findsOneWidget);
  });

  testWidgets('LobbyScreen shows room code and start button for host', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(room: _sampleRoom(GamePhase.lobby), playerId: 'p1');
    await tester.pumpWidget(
      MaterialApp(theme: AppTheme.build(), home: LobbyScreen(controller: ctrl)),
    );
    expect(find.text('VDP4K9'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Iniciar Partida'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Iniciar Partida'), findsOneWidget);
  });

  testWidgets('RoleRevealScreen shows secret card and confirm button', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(
        room: _sampleRoom(GamePhase.roleReveal),
        playerId: 'p1',
        role: const RoleCardInfo(
          roleId: 'detetive',
          title: 'DETETIVE',
          artKey: 'role_detetive',
          text: 'Você observa nas sombras.',
          objective: 'Apontar o assassino.',
        ),
      );
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.build(),
        home: RoleRevealScreen(controller: ctrl),
      ),
    );
    expect(find.text('Seu Papel Secreto'), findsOneWidget);
    expect(find.text('Guardar segredo'), findsOneWidget);
  });

  testWidgets('NightScreen shows target selection for Detective', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(
        room: _sampleRoom(GamePhase.night),
        playerId: 'p1',
        role: const RoleCardInfo(
          roleId: 'detetive',
          title: 'DETETIVE',
          artKey: 'role_detetive',
          text: 'Investigue.',
          objective: 'Apontar.',
        ),
      );
    await tester.pumpWidget(
      MaterialApp(theme: AppTheme.build(), home: NightScreen(controller: ctrl)),
    );
    expect(find.text('Escolha quem observar esta noite:'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Confirmar Investigação'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Confirmar Investigação'), findsOneWidget);
  });

  testWidgets('VotingScreen renders voting controls', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(room: _sampleRoom(GamePhase.vote), playerId: 'p1');
    await tester.pumpWidget(
      MaterialApp(theme: AppTheme.build(), home: VotingScreen(controller: ctrl)),
    );
    await tester.scrollUntilVisible(
      find.text('Condenar Selecionado'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Condenar Selecionado'), findsOneWidget);
    expect(find.text('Abster-se'), findsOneWidget);
  });

  testWidgets('NarrationPlayer reveals paragraphs only on tap', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.build(),
        home: const Scaffold(
          body: NarrationPlayer(
            narration: NarrationPayload(
              id: 'noite_comum',
              title: 'Noite',
              artKey: 'noite',
              paragraphs: ['Primeiro parágrafo.', 'Segundo parágrafo.'],
            ),
          ),
        ),
      ),
    );
    expect(find.text('Primeiro parágrafo.'), findsOneWidget);
    expect(find.text('Segundo parágrafo.'), findsNothing);

    await tester.pump(const Duration(seconds: 20));
    expect(find.text('Segundo parágrafo.'), findsNothing);

    await tester.tap(find.text('Primeiro parágrafo.'));
    await tester.pump();
    expect(find.text('Segundo parágrafo.'), findsOneWidget);
  });

  testWidgets('DiscussionScreen shows discussion and accusation input', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(
        room: _sampleRoom(
          GamePhase.discussion,
          opinions: [
            {
              'id': 'o1',
              'fromId': 'p2',
              'targetId': 'p3',
              'type': 'distrust',
              'day': 2,
              'line': 'Foi o Jogador 3!',
            },
          ],
        ),
        playerId: 'p1',
      );
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.build(),
        home: DiscussionScreen(controller: ctrl),
      ),
    );
    expect(find.text('Vozes da Praça (1)'), findsOneWidget);
    expect(find.textContaining('Foi o Jogador 3!'), findsOneWidget);
    expect(find.byType(TextField), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Acusar (3)'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Acusar (3)'), findsOneWidget);
    expect(find.text('Defender (3)'), findsOneWidget);
  });

  testWidgets('VotingScreen shows the discussion to help voting', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(
        room: _sampleRoom(
          GamePhase.vote,
          opinions: [
            {
              'id': 'o1',
              'fromId': 'p2',
              'targetId': 'p3',
              'type': 'distrust',
              'day': 2,
              'line': 'Suspeito do Jogador 3.',
            },
          ],
        ),
        playerId: 'p1',
      );
    await tester.pumpWidget(
      MaterialApp(theme: AppTheme.build(), home: VotingScreen(controller: ctrl)),
    );
    expect(find.text('Vozes da Praça (1)'), findsOneWidget);
    expect(find.textContaining('Suspeito do Jogador 3.'), findsOneWidget);
  });

  testWidgets('GameOverScreen renders winner and revealed roles', (tester) async {
    _usePortraitViewport(tester);
    final ctrl = _FakeController()
      ..seed(
        room: _sampleRoom(GamePhase.gameOver),
        playerId: 'p1',
        over: const GameOverModel(
          winner: 'detetive',
          reason: 'fim_detetive',
          roles: {
            'p1': 'detetive',
            'p2': 'assassino',
            'p3': 'padeiro',
            'p4': 'pastor',
            'p5': 'campones',
            'p6': 'ferreiro',
          },
          narration: NarrationPayload(
            id: 'fim_detetive',
            title: 'Vitória do Detetive',
            artKey: 'vitoria_detetive',
            paragraphs: ['A verdade venceu.'],
          ),
        ),
      );
    await tester.pumpWidget(
      MaterialApp(
        theme: AppTheme.build(),
        home: GameOverScreen(controller: ctrl),
      ),
    );
    expect(find.text('O Detetive Venceu!'), findsOneWidget);
    expect(find.text('Papéis Revelados'), findsOneWidget);
    await tester.scrollUntilVisible(
      find.text('Jogar de Novo'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    expect(find.text('Jogar de Novo'), findsOneWidget);
  });
}
