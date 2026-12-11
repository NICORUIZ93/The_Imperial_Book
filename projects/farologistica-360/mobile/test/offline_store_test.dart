import 'dart:io';

import 'package:farologistica360/models/pedido.dart';
import 'package:farologistica360/services/offline_store.dart';
import 'package:flutter_test/flutter_test.dart';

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

void main() {
  late Directory directory;
  late MemoryKeyValueStore storage;

  setUp(() async {
    directory = await Directory.systemTemp.createTemp('farologistica-test-');
    storage = MemoryKeyValueStore();
  });

  tearDown(() async {
    await directory.delete(recursive: true);
  });

  test(
    'persists queued state changes and prevents duplicate transitions',
    () async {
      final firstStore = OfflineStore(
        storage: storage,
        documentsDirectory: directory,
      );
      await firstStore.enqueueTransition(
        ownerId: 'ana',
        pedidoId: 42,
        estado: EstadoPedido.enRuta,
        idempotencyKey: 'key-1',
      );

      final restartedStore = OfflineStore(
        storage: storage,
        documentsDirectory: directory,
      );
      final pending = await restartedStore.pendingOperations('ana');
      expect(pending, hasLength(1));
      expect(pending.single.estado, EstadoPedido.enRuta);
      await expectLater(
        restartedStore.enqueueTransition(
          ownerId: 'ana',
          pedidoId: 42,
          estado: EstadoPedido.incidencia,
          idempotencyKey: 'key-2',
        ),
        throwsStateError,
      );
    },
  );

  test(
    'encrypts queued evidence and restores the original image bytes',
    () async {
      final source = File('${directory.path}/camera.jpg');
      final image = [0xff, 0xd8, 0xff, 0x10, 0x20, 0x30];
      await source.writeAsBytes(image);
      final store = OfflineStore(
        storage: storage,
        documentsDirectory: directory,
      );

      final operation = await store.enqueueEvidence(
        ownerId: 'ana',
        pedidoId: 42,
        source: source,
        idempotencyKey: 'evidence-1',
      );
      final encryptedFile = File(operation.encryptedFilePath!);
      expect(await source.exists(), isFalse);
      expect(await encryptedFile.readAsBytes(), isNot(equals(image)));
      expect(await store.evidenceBytes(operation), image);
    },
  );
}
