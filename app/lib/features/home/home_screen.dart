import 'package:flutter/material.dart';
import '../../core/asset_catalog.dart';
import '../../core/config.dart';
import '../../core/theme.dart';
import '../../data/game_controller.dart';
import '../../shared/widgets/fog_overlay.dart';
import '../../shared/widgets/legal_links.dart';
import '../../shared/widgets/scene_art.dart';
import '../how_to_play/how_to_play_screen.dart';

class HomeScreen extends StatefulWidget {
  final GameController controller;

  const HomeScreen({super.key, required this.controller});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _nameCtrl = TextEditingController();
  final _codeCtrl = TextEditingController();
  String _selectedAvatar = 'avatar_01';
  bool _joiningMode = false;

  @override
  void initState() {
    super.initState();
    _nameCtrl.text = widget.controller.savedName;
    _selectedAvatar = widget.controller.savedAvatar;
  }

  @override
  void didUpdateWidget(covariant HomeScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (_nameCtrl.text.isEmpty && widget.controller.savedName.isNotEmpty) {
      _nameCtrl.text = widget.controller.savedName;
      _selectedAvatar = widget.controller.savedAvatar;
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _codeCtrl.dispose();
    super.dispose();
  }

  void _openServerSettings() {
    final urlCtrl = TextEditingController(text: widget.controller.serverUrl);
    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('Endereço do Servidor'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Padrão (nuvem): ${AppConfig.cloudApiUrl}\nLocal no PC: http://localhost:3000\nCelular no Wi-Fi: http://<IP-DO-PC>:3000',
              style: const TextStyle(fontSize: 12, color: AppColors.boneMuted),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: urlCtrl,
              decoration: const InputDecoration(
                labelText: 'URL do Servidor',
                hintText: AppConfig.cloudApiUrl,
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              urlCtrl.text = AppConfig.defaultApiUrl;
            },
            child: const Text('Padrão'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancelar'),
          ),
          ElevatedButton(
            onPressed: () async {
              await widget.controller.updateServerUrl(urlCtrl.text);
              if (ctx.mounted) Navigator.pop(ctx);
            },
            child: const Text('Salvar'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final ctrl = widget.controller;
    final avatars = AssetCatalog.avatarKeys.isNotEmpty
        ? AssetCatalog.avatarKeys
        : [
            for (var i = 1; i <= 12; i++)
              'avatar_${i.toString().padLeft(2, '0')}'
          ];

    return Scaffold(
      body: Stack(
        fit: StackFit.expand,
        children: [
          const SceneArt(artKey: 'prologo_1'),
          const FogOverlay(),
          SafeArea(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      IconButton(
                        tooltip: 'Como jogar',
                        icon: const Icon(Icons.help_outline_rounded,
                            color: AppColors.bone),
                        onPressed: () => Navigator.of(context).push(
                          MaterialPageRoute<void>(
                            builder: (_) => const HowToPlayScreen(),
                          ),
                        ),
                      ),
                      IconButton(
                        tooltip: 'Servidor',
                        icon: const Icon(Icons.dns_outlined,
                            color: AppColors.boneMuted),
                        onPressed: _openServerSettings,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Center(
                    child: SizedBox(
                      width: 112,
                      height: 112,
                      child: const SceneArt(artKey: 'logo', withScrim: false),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Vila da Paz',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.displaySmall?.copyWith(
                          color: AppColors.bone,
                        ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Assassino, Detetive e Vítima',
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: AppColors.amber,
                          letterSpacing: 1.1,
                        ),
                  ),
                  const SizedBox(height: 20),
                  if (ctrl.hasSavedSession) ...[
                    Card(
                      child: ListTile(
                        leading: const Icon(Icons.replay_rounded,
                            color: AppColors.amber),
                        title: Text(
                            'Partida anterior (${ctrl.savedRoomCode ?? ''})'),
                        subtitle: const Text('Toque para tentar reconectar'),
                        trailing: ElevatedButton(
                          onPressed:
                              ctrl.busy ? null : () => ctrl.reconnectSaved(),
                          child: const Text('Voltar'),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),
                  ],
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          SegmentedButton<bool>(
                            segments: const [
                              ButtonSegment(
                                value: false,
                                label: Text('Criar sala'),
                                icon: Icon(Icons.add_circle_outline),
                              ),
                              ButtonSegment(
                                value: true,
                                label: Text('Entrar com código'),
                                icon: Icon(Icons.login_rounded),
                              ),
                            ],
                            selected: {_joiningMode},
                            onSelectionChanged: (s) {
                              setState(() => _joiningMode = s.first);
                            },
                          ),
                          const SizedBox(height: 16),
                          if (_joiningMode) ...[
                            TextField(
                              controller: _codeCtrl,
                              textCapitalization: TextCapitalization.characters,
                              maxLength: 6,
                              decoration: const InputDecoration(
                                labelText: 'Código da sala',
                                hintText: 'Ex.: VDP4K9',
                                counterText: '',
                              ),
                            ),
                            const SizedBox(height: 12),
                          ],
                          TextField(
                            controller: _nameCtrl,
                            maxLength: 20,
                            decoration: const InputDecoration(
                              labelText: 'Seu nome na vila',
                              hintText: 'Ex.: Mateus',
                              counterText: '',
                            ),
                          ),
                          const SizedBox(height: 14),
                          Text(
                            'Escolha seu símbolo',
                            style: Theme.of(context).textTheme.bodyMedium,
                          ),
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 10,
                            runSpacing: 10,
                            alignment: WrapAlignment.center,
                            children: [
                              for (final av in avatars)
                                GestureDetector(
                                  onTap: () =>
                                      setState(() => _selectedAvatar = av),
                                  child: Container(
                                    padding: const EdgeInsets.all(2),
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: _selectedAvatar == av
                                            ? AppColors.amber
                                            : Colors.transparent,
                                        width: 2.2,
                                      ),
                                    ),
                                    child: AvatarArt(artKey: av, size: 46),
                                  ),
                                ),
                            ],
                          ),
                          if (ctrl.wakingServer) ...[
                            const SizedBox(height: 12),
                            const Text(
                              'Acordando o servidor... isso pode levar até 1 minuto na primeira vez.',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                fontSize: 12,
                                color: AppColors.amber,
                              ),
                            ),
                          ],
                          const SizedBox(height: 20),
                          ElevatedButton(
                            onPressed: ctrl.busy
                                ? null
                                : () async {
                                    final name = _nameCtrl.text.trim();
                                    if (_joiningMode) {
                                      await ctrl.joinRoom(
                                        _codeCtrl.text,
                                        name,
                                        _selectedAvatar,
                                      );
                                    } else {
                                      await ctrl.createRoom(
                                        name,
                                        _selectedAvatar,
                                      );
                                    }
                                  },
                            child: ctrl.busy
                                ? const SizedBox(
                                    width: 22,
                                    height: 22,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2.5,
                                      color: AppColors.bg,
                                    ),
                                  )
                                : Text(_joiningMode
                                    ? 'Entrar na Vila'
                                    : 'Criar Sala'),
                          ),
                          const SizedBox(height: 8),
                          const LegalLinks(),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
