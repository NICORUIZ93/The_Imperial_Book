import 'package:flutter_test/flutter_test.dart';
import 'package:farologistica360/main.dart';
import 'package:farologistica360/models/pedido.dart';
import 'package:farologistica360/services/auth_service.dart';
import 'package:farologistica360/services/offline_store.dart';
import 'package:farologistica360/services/pedidos_api_service.dart';

class FakeAuth implements AuthRepository {
  @override
  Future<String> accessToken() async => 'token';

  @override
  Future<bool> restoreSession() async => false;

  @override
  Future<void> signIn() async {}

  @override
  Future<void> signOut() async {}

  @override
  Future<String> subject() async => 'test-user';
}

class FakePedidosApi implements PedidosRepository {
  @override
  Future<void> cambiarEstado({
    required int pedidoId,
    required EstadoPedido estado,
    required String idempotencyKey,
  }) async {}

  @override
  Future<void> cargarEvidencia({
    required int pedidoId,
    required List<int> bytes,
    required String nombreArchivo,
    required String idempotencyKey,
  }) async {}

  @override
  Future<List<Pedido>> listar() async => [];
}

void main() {
  testWidgets('shows the FaroLogística sign-in screen', (tester) async {
    await tester.pumpWidget(
      FaroLogisticaApp(
        auth: FakeAuth(),
        api: FakePedidosApi(),
        offlineStore: OfflineStore(storage: MemoryKeyValueStore()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('FaroLogística 360'), findsOneWidget);
    expect(find.text('Iniciar sesión'), findsOneWidget);
  });
}

class MemoryKeyValueStore implements SecureKeyValueStore {
  final Map<String, String> values = {};

  @override
  Future<void> delete(String key) async {
    values.remove(key);
  }

  @override
  Future<String?> read(String key) async => values[key];

  @override
  Future<void> write(String key, String value) async {
    values[key] = value;
  }
}
