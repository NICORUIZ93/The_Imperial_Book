import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:cryptography/cryptography.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';
import 'package:uuid/uuid.dart';

import '../models/pedido.dart';

abstract interface class SecureKeyValueStore {
  Future<String?> read(String key);
  Future<void> write(String key, String value);
  Future<void> delete(String key);
}

class FlutterKeyValueStore implements SecureKeyValueStore {
  FlutterKeyValueStore([FlutterSecureStorage? storage])
    : _storage = storage ?? const FlutterSecureStorage();

  final FlutterSecureStorage _storage;

  @override
  Future<String?> read(String key) => _storage.read(key: key);

  @override
  Future<void> write(String key, String value) =>
      _storage.write(key: key, value: value);

  @override
  Future<void> delete(String key) => _storage.delete(key: key);
}

enum PendingOperationKind { transition, evidence }

class PendingOperation {
  const PendingOperation({
    required this.id,
    required this.ownerId,
    required this.pedidoId,
    required this.kind,
    required this.idempotencyKey,
    required this.createdAt,
    this.estado,
    this.encryptedFilePath,
    this.fileName,
  });

  final String id;
  final String ownerId;
  final int pedidoId;
  final PendingOperationKind kind;
  final String idempotencyKey;
  final int createdAt;
  final EstadoPedido? estado;
  final String? encryptedFilePath;
  final String? fileName;

  factory PendingOperation.fromJson(Map<String, dynamic> json) =>
      PendingOperation(
        id: json['id'] as String,
        ownerId: json['ownerId'] as String,
        pedidoId: json['pedidoId'] as int,
        kind: PendingOperationKind.values.byName(json['kind'] as String),
        idempotencyKey: json['idempotencyKey'] as String,
        createdAt: json['createdAt'] as int,
        estado: json['estado'] == null
            ? null
            : EstadoPedido.fromWireValue(json['estado'] as String),
        encryptedFilePath: json['encryptedFilePath'] as String?,
        fileName: json['fileName'] as String?,
      );

  Map<String, Object?> toJson() => {
    'id': id,
    'ownerId': ownerId,
    'pedidoId': pedidoId,
    'kind': kind.name,
    'idempotencyKey': idempotencyKey,
    'createdAt': createdAt,
    'estado': estado?.wireValue,
    'encryptedFilePath': encryptedFilePath,
    'fileName': fileName,
  };
}

class OfflineStore {
  OfflineStore({SecureKeyValueStore? storage, this._documentsDirectory})
    : _storage = storage ?? FlutterKeyValueStore();

  static const _queueKey = 'farologistica.offline-queue';
  static const _encryptionKey = 'farologistica.evidence-key';
  static const _maxEvidenceBytes = 10 * 1024 * 1024;
  static const _uuid = Uuid();

  final SecureKeyValueStore _storage;
  final Directory? _documentsDirectory;
  final AesGcm _cipher = AesGcm.with256bits();
  Future<void> _queueLock = Future<void>.value();
  Future<SecretKey>? _secretKey;

  Future<List<Pedido>> cachedOrders(String ownerId) async {
    final encoded = await _storage.read(_cacheKey(ownerId));
    if (encoded == null) return [];
    final data = jsonDecode(encoded);
    if (data is! List<dynamic>) {
      throw const FormatException('La caché local de pedidos no es válida.');
    }
    return data
        .map((item) => Pedido.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<void> cacheOrders(String ownerId, List<Pedido> orders) async {
    await _storage.write(
      _cacheKey(ownerId),
      jsonEncode(orders.map((order) => order.toJson()).toList()),
    );
  }

  Future<List<PendingOperation>> pendingOperations(String ownerId) =>
      _withQueueLock(() async {
        final operations = await _readQueue();
        return operations
            .where((operation) => operation.ownerId == ownerId)
            .toList()
          ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
      });

  Future<PendingOperation> enqueueTransition({
    required String ownerId,
    required int pedidoId,
    required EstadoPedido estado,
    required String idempotencyKey,
  }) => _withQueueLock(() async {
    final operations = await _readQueue();
    if (operations.any(
      (operation) =>
          operation.ownerId == ownerId &&
          operation.pedidoId == pedidoId &&
          operation.kind == PendingOperationKind.transition,
    )) {
      throw StateError(
        'Este pedido ya tiene un cambio pendiente de sincronización.',
      );
    }
    final operation = PendingOperation(
      id: _uuid.v4(),
      ownerId: ownerId,
      pedidoId: pedidoId,
      kind: PendingOperationKind.transition,
      idempotencyKey: idempotencyKey,
      createdAt: DateTime.now().millisecondsSinceEpoch,
      estado: estado,
    );
    await _writeQueue([...operations, operation]);
    return operation;
  });

  Future<PendingOperation> enqueueEvidence({
    required String ownerId,
    required int pedidoId,
    required File source,
    required String idempotencyKey,
  }) async {
    final extension = path.extension(source.path).toLowerCase();
    if (!const ['.jpg', '.jpeg', '.png'].contains(extension)) {
      throw const FormatException('Solo se aceptan imágenes JPEG o PNG.');
    }

    final id = _uuid.v4();
    final outputName = 'evidencia_$id$extension';
    final bytes = await source.readAsBytes();
    if (bytes.isEmpty || bytes.length > _maxEvidenceBytes) {
      throw const FormatException(
        'La evidencia debe pesar entre 1 byte y 10 MB.',
      );
    }
    final destination = await _evidenceDirectory();
    final encryptedFile = File(path.join(destination.path, '$id.enc'));
    final box = await _cipher.encrypt(bytes, secretKey: await _getSecretKey());
    await encryptedFile.writeAsBytes(box.concatenation(), flush: true);

    try {
      await source.delete();
      final operation = PendingOperation(
        id: id,
        ownerId: ownerId,
        pedidoId: pedidoId,
        kind: PendingOperationKind.evidence,
        idempotencyKey: idempotencyKey,
        createdAt: DateTime.now().millisecondsSinceEpoch,
        encryptedFilePath: encryptedFile.path,
        fileName: outputName,
      );
      await _withQueueLock(() async {
        final operations = await _readQueue();
        await _writeQueue([...operations, operation]);
      });
      return operation;
    } catch (error) {
      if (await encryptedFile.exists()) {
        await encryptedFile.delete();
      }
      rethrow;
    }
  }

  Future<Uint8List> evidenceBytes(PendingOperation operation) async {
    final filePath = operation.encryptedFilePath;
    if (filePath == null) {
      throw StateError('La operación de evidencia no contiene un archivo.');
    }
    final encryptedBytes = await File(filePath).readAsBytes();
    final box = SecretBox.fromConcatenation(
      encryptedBytes,
      nonceLength: 12,
      macLength: 16,
    );
    return Uint8List.fromList(
      await _cipher.decrypt(box, secretKey: await _getSecretKey()),
    );
  }

  Future<void> remove(PendingOperation operation) async {
    await _withQueueLock(() async {
      final operations = await _readQueue();
      await _writeQueue(
        operations.where((item) => item.id != operation.id).toList(),
      );
    });
    final filePath = operation.encryptedFilePath;
    if (filePath != null) {
      final file = File(filePath);
      if (await file.exists()) await file.delete();
    }
  }

  Future<SecretKey> _getSecretKey() => _secretKey ??= _loadSecretKey();

  Future<SecretKey> _loadSecretKey() async {
    final encoded = await _storage.read(_encryptionKey);
    if (encoded != null) {
      return SecretKey(base64Url.decode(encoded));
    }
    final key = await _cipher.newSecretKey();
    await _storage.write(
      _encryptionKey,
      base64UrlEncode(await key.extractBytes()),
    );
    return key;
  }

  Future<List<PendingOperation>> _readQueue() async {
    final encoded = await _storage.read(_queueKey);
    if (encoded == null) return [];
    final data = jsonDecode(encoded);
    if (data is! List<dynamic>) {
      throw const FormatException('La cola local de operaciones no es válida.');
    }
    return data
        .map((item) => PendingOperation.fromJson(item as Map<String, dynamic>))
        .toList();
  }

  Future<void> _writeQueue(List<PendingOperation> operations) => _storage.write(
    _queueKey,
    jsonEncode(operations.map((operation) => operation.toJson()).toList()),
  );

  Future<Directory> _evidenceDirectory() async {
    final root =
        _documentsDirectory ?? await getApplicationDocumentsDirectory();
    final directory = Directory(path.join(root.path, 'pending-evidence'));
    await directory.create(recursive: true);
    return directory;
  }

  String _cacheKey(String ownerId) =>
      'farologistica.orders.${base64UrlEncode(utf8.encode(ownerId))}';

  Future<T> _withQueueLock<T>(Future<T> Function() action) {
    final previous = _queueLock;
    final completer = Completer<void>();
    _queueLock = completer.future;
    return () async {
      await previous;
      try {
        return await action();
      } finally {
        completer.complete();
      }
    }();
  }
}
