import 'dart:async';
import 'package:socket_io_client/socket_io_client.dart' as io;

class SocketService {
  io.Socket? _socket;
  String? _connectedUrl;

  bool get isConnected => _socket?.connected ?? false;

  void connect(
    String url, {
    required void Function() onConnect,
    required void Function() onDisconnect,
    required void Function(String event, dynamic data) onEvent,
  }) {
    if (_socket != null && _connectedUrl == url) {
      if (_socket!.disconnected) {
        _socket!.connect();
      }
      return;
    }

    disconnect();
    _connectedUrl = url;

    final socket = io.io(
      url,
      io.OptionBuilder()
          .setTransports(['websocket'])
          .disableAutoConnect()
          .enableReconnection()
          .setReconnectionAttempts(60)
          .setReconnectionDelay(1500)
          .setReconnectionDelayMax(4000)
          .build(),
    );

    socket.onConnect((_) => onConnect());
    socket.onDisconnect((_) => onDisconnect());

    const events = [
      'room:state',
      'game:role',
      'game:phase',
      'game:narration',
      'game:private',
      'game:opinion',
      'game:claim',
      'game:vote:cast',
      'game:vote:result',
      'game:accusation:result',
      'game:over',
      'error',
    ];

    for (final ev in events) {
      socket.on(ev, (data) => onEvent(ev, data));
    }

    _socket = socket;
    socket.connect();
  }

  Future<Map<String, dynamic>> emitAck(
    String event, [
    Map<String, dynamic>? payload,
  ]) async {
    final s = _socket;
    if (s == null || !s.connected) {
      throw Exception('Sem conexão com o servidor.');
    }

    final completer = Completer<Map<String, dynamic>>();
    s.emitWithAck(
      event,
      payload ?? <String, dynamic>{},
      ack: (dynamic response) {
        if (!completer.isCompleted) {
          if (response is Map) {
            completer.complete(Map<String, dynamic>.from(response));
          } else {
            completer.complete({'ok': true});
          }
        }
      },
    );

    return completer.future.timeout(
      const Duration(seconds: 8),
      onTimeout: () => {
        'ok': false,
        'error': {'code': 'TIMEOUT', 'message': 'Tempo esgotado.'},
      },
    );
  }

  void disconnect() {
    _socket?.dispose();
    _socket = null;
    _connectedUrl = null;
  }
}
