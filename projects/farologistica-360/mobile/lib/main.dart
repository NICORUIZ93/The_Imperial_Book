import 'package:material_ui/material_ui.dart';

import 'screens/session_gate.dart';
import 'services/auth_service.dart';
import 'services/offline_store.dart';
import 'services/pedidos_api_service.dart';

void main() {
  runApp(FaroLogisticaApp());
}

class FaroLogisticaApp extends StatelessWidget {
  factory FaroLogisticaApp({
    Key? key,
    AuthRepository? auth,
    PedidosRepository? api,
    OfflineStore? offlineStore,
  }) {
    final authService = auth ?? AuthService();
    return FaroLogisticaApp._(
      key: key,
      auth: authService,
      api: api ?? PedidosApiService(auth: authService),
      offlineStore: offlineStore ?? OfflineStore(),
    );
  }

  const FaroLogisticaApp._({
    required this.auth,
    required this.api,
    required this.offlineStore,
    super.key,
  });

  final AuthRepository auth;
  final PedidosRepository api;
  final OfflineStore offlineStore;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'FaroLogística 360',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFF176B63),
        brightness: Brightness.light,
      ),
      useMaterial3: true,
      scaffoldBackgroundColor: const Color(0xFFF7F8F5),
      cardTheme: const CardThemeData(
        elevation: 0,
        color: Colors.white,
        margin: EdgeInsets.zero,
      ),
    ),
    home: SessionGate(auth: auth, api: api, offlineStore: offlineStore),
  );
}
