import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme.dart';
import 'data/game_controller.dart';
import 'data/models.dart';
import 'features/dawn/dawn_screen.dart';
import 'features/discussion/discussion_screen.dart';
import 'features/game_over/game_over_screen.dart';
import 'features/home/home_screen.dart';
import 'features/lobby/lobby_screen.dart';
import 'features/night/night_screen.dart';
import 'features/prologue/prologue_screen.dart';
import 'features/resolve/resolve_screen.dart';
import 'features/role_reveal/role_reveal_screen.dart';
import 'features/voting/voting_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const VilaDaPazApp());
}

class VilaDaPazApp extends StatelessWidget {
  final GameController? controller;

  const VilaDaPazApp({super.key, this.controller});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider<GameController>(
      create: (_) => (controller ?? GameController())..init(),
      child: MaterialApp(
        title: 'Vila da Paz',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.build(),
        home: const _RootRouter(),
      ),
    );
  }
}

class _RootRouter extends StatefulWidget {
  const _RootRouter();

  @override
  State<_RootRouter> createState() => _RootRouterState();
}

class _RootRouterState extends State<_RootRouter> {
  String? _lastErrorShown;
  String? _lastToastShown;

  @override
  Widget build(BuildContext context) {
    final ctrl = context.watch<GameController>();

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final err = ctrl.errorBanner;
      if (err != null && err != _lastErrorShown) {
        _lastErrorShown = err;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            backgroundColor: AppColors.blood,
            content: Text(err),
          ),
        );
      }
      final toast = ctrl.toastMessage;
      if (toast != null && toast != _lastToastShown) {
        _lastToastShown = toast;
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(toast)),
        );
      }
    });

    if (!ctrl.initialized) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator()),
      );
    }

    final room = ctrl.room;
    if (room == null) {
      return HomeScreen(controller: ctrl);
    }

    switch (room.phase) {
      case GamePhase.lobby:
        return LobbyScreen(controller: ctrl);
      case GamePhase.roleReveal:
        return RoleRevealScreen(controller: ctrl);
      case GamePhase.prologue:
        return PrologueScreen(controller: ctrl);
      case GamePhase.night:
        return NightScreen(controller: ctrl);
      case GamePhase.dawn:
        return DawnScreen(controller: ctrl);
      case GamePhase.discussion:
        return DiscussionScreen(controller: ctrl);
      case GamePhase.vote:
        return VotingScreen(controller: ctrl);
      case GamePhase.resolve:
        return ResolveScreen(controller: ctrl);
      case GamePhase.gameOver:
        return GameOverScreen(controller: ctrl);
    }
  }
}
