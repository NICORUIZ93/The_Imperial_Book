class AppConfig {
  static const issuer = String.fromEnvironment(
    'KEYCLOAK_ISSUER',
    defaultValue: 'http://localhost:8180/realms/reparto',
  );
  static const apiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:8081',
  );
  static const clientId = 'farologistica-mobile';
  static const redirectUrl = 'co.farolab.farologistica:/oauthredirect';
  static const scopes = ['openid', 'pedidos:read', 'pedidos:write'];
}
