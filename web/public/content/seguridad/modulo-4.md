# Módulo 4: Gestión de secretos en producción, KMS, mTLS y respuesta a incidentes

> Protege llaves criptográficas en producción con *Envelope Encryption* y KMS, autentica tráfico servicio-a-servicio mediante mTLS y ejecuta protocolos reales de contención, rotación urgente y aprendizaje tras incidentes sin culpas.

## Aprende construyendo

### Tema 1: Envelope Encryption, KMS y rotación sin downtime · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo funciona *Envelope Encryption* combinando KEK (Key Encryption Key) y DEK (Data Encryption Key);
- cifrar datos sensibles con autenticación AES-256-GCM enlazando el contexto como AAD;
- diseñar rotación dual de secretos (*graceful overlap*) sin desconectar usuarios ni invalidar sesiones activas al instante.

> **Problema real:** necesitas rotar la clave de firmado o la llave de cifrado de base de datos porque un ingeniero dejó el equipo o se sospecha exposición; como toda tu base está cifrada con una única clave estática en una variable de entorno `APP_SECRET`, rotarla rompe al instante la lectura de 5 millones de registros históricos.

> **Modelo mental:** el KMS (como AWS KMS o HashiCorp Vault Transit) guarda la llave maestra (`KEK`) en hardware HSM de donde jamás sale en claro. Para cifrar millones de registros rápidos, pides al KMS generar una llave de datos efímera (`DEK`), cifras el dato localmente con AES-GCM, guardas el texto cifrado + la `DEK` encriptada + el `keyVersion`, y borras la `DEK` plana de la RAM.

#### Cómo funciona

```mermaid
flowchart LR
  KMS["KMS (KEK v2 en HSM)"] -->|"Genera DEK + EncryptedDEK"| App["Servicio (en memoria RAM)"]
  App -->|"AES-256-GCM(dato, AAD=tenantId)"| Cipher["Registro DB: {ciphertext, encryptedDEK, iv, tag, kekVersion}"]
```

1. Para cifrar un dato sensible sin exponer la llave maestra, el servicio solicita al **KMS** (donde la `KEK` v2 nunca sale del HSM) un par recién generado: una `DEK` plana efímera y su copia cifrada `EncryptedDEK`.
2. En memoria RAM, el servicio cifra el registro con `AES-256-GCM`, un `iv` único y el `tenantId` como **AAD** (*Additional Authenticated Data*) para ligar criptográficamente el bloque a su inquilino.
3. En base de datos persiste `{ciphertext, encryptedDEK, iv, tag, kekVersion}` y borra la `DEK` de RAM; así puede rotar la `KEK` sin re-cifrar millones de filas históricas y detecta cualquier trasplante entre tenants.

#### Glosario del tema
- **Envelope Encryption:** patrón en el que una clave rápida local (DEK) cifra los datos reales y una clave maestra remota (KEK en KMS/HSM) cifra únicamente esa DEK.
- **AAD (Additional Authenticated Data):** metadatos en claro (como `tenant_id` o `record_id`) autenticados junto con el texto cifrado en AES-GCM para evitar trasplantar un bloque cifrado de una fila a otra.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Implementa cifrado autenticado AES-256-GCM enlazando el `tenantId` como AAD para impedir reutilización entre inquilinos:

```ts
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export function cifrarConAad(textoPlano: string, dek32Bytes: Buffer, aadContexto: string) {
  const iv = randomBytes(12); // Nunca repetir IV con la misma DEK
  const cipher = createCipheriv('aes-256-gcm', dek32Bytes, iv);
  cipher.setAAD(Buffer.from(aadContexto, 'utf8'));
  const ciphertext = Buffer.concat([cipher.update(textoPlano, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return { ciphertext: ciphertext.toString('base64'), iv: iv.toString('base64'), tag: tag.toString('base64') };
}

export function descifrarConAad(paquete: { ciphertext: string; iv: string; tag: string }, dek32Bytes: Buffer, aadContexto: string): string {
  const decipher = createDecipheriv('aes-256-gcm', dek32Bytes, Buffer.from(paquete.iv, 'base64'));
  decipher.setAAD(Buffer.from(aadContexto, 'utf8'));
  decipher.setAuthTag(Buffer.from(paquete.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(paquete.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}
```

> **Trampa común:** reutilizar el mismo `iv` (vector de inicialización) en AES-GCM con la misma clave o usar modo CBC sin autenticación HMAC. Reutilizar un IV en GCM destruye por completo la confidencialidad y permite recuperar la clave de autenticación.

#### Ejercicio verificable 1
En cifrado AES-256-GCM, ¿para qué sirve pasar el `tenant_id` como AAD (*Additional Authenticated Data*)?

**Respuesta esperada:** Para evitar mover texto cifrado de un tenant a otro sin que falle la verificación de integridad|autenticar el contexto sin cifrarlo
</details>

### Tema 2: Zero Trust, identidad de carga de trabajo y mTLS · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir TLS unidireccional de **mTLS** (*Mutual TLS*), donde cliente y servidor presentan certificado;
- reemplazar secretos estáticos de larga duración por credenciales efímeras (OIDC Federation / SPIFFE / IAM Roles);
- establecer políticas de expiración corta y renovación automática con cero intervención humana.

> **Problema real:** tu servicio A autentica al servicio B confiando únicamente en que ambos están dentro de la misma VPC ("red interna segura") y enviando una API key estática creada en 2023; cuando un contenedor público cae comprometido por una librería vulnerable, el atacante recorre toda la red interna sin resistencia (*movimiento lateral*).

> **Modelo mental:** el perímetro de red ya no garantiza confianza (*Zero Trust*). Cada carga de trabajo posee una identidad criptográfica de vida corta (certificado X.509 rotado cada hora o token OIDC federado), de modo que ningún servicio acepta peticiones internas sin verificar primero la identidad TLS mutua o firma del llamador.

#### Cómo funciona

```mermaid
sequenceDiagram
  SvcA->>SvcB: ClientHello + Solicitud conexión
  SvcB-->>SvcA: Certificado Servidor + CertificateRequest
  SvcA->>SvcB: Certificado Cliente (SPIFFE ID) + Verify
  Note over SvcA,SvcB: Ambos validan contra la CA interna antes de enviar HTTP
```

Durante el handshake TLS, `SvcA` envía `ClientHello` y `SvcB` responde con su certificado de servidor junto a un `CertificateRequest` que obliga a la autenticación mutua (**mTLS**). `SvcA` presenta entonces su certificado X.509 de vida corta (con su identidad **SPIFFE ID**) y demuestra posesión de la llave privada en el paso de verificación. Ambos extremos validan la cadena contra la **CA interna** antes de intercambiar un solo byte HTTP, impidiendo que un contenedor comprometido ejecute **movimiento lateral** por confiar en la VPC o en API keys estáticas.

#### Glosario del tema
- **mTLS (Mutual TLS):** extensión del protocolo TLS en la cual tanto el servidor como el cliente presentan y validan certificados firmados por una Autoridad Certificadora confiable.
- **Movimiento lateral:** técnica posterior a una intrusión inicial mediante la cual un atacante salta hacia otros servidores o bases internas aprovechando redes planas y secretos compartidos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Verifica la configuración de servidor HTTPS Node exigiendo certificado de cliente validado contra una CA privada (`requestCert: true`, `rejectUnauthorized: true`):

```ts
import https from 'node:https';

export function crearOpcionesMtls(certPem: Buffer, keyPem: Buffer, caInternaPem: Buffer): https.ServerOptions {
  return {
    cert: certPem,
    key: keyPem,
    ca: caInternaPem,
    requestCert: true,
    rejectUnauthorized: true,
    minVersion: 'TLSv1.3',
  };
}
```

> **Trampa común:** configurar `requestCert: true` olvidando `rejectUnauthorized: true`. En Node.js, si omites `rejectUnauthorized: true`, el servidor permite que un cliente envíe un certificado inválido o ninguno y deja la responsabilidad de rechazarlo al código de aplicación.

#### Ejercicio verificable 2
En un servidor `https` de Node.js configurado para mTLS, ¿qué dos opciones booleanas aseguran que se solicite certificado al cliente y se rechace la conexión automáticamente en la capa TLS si el certificado no está firmado por nuestra CA?

**Respuesta esperada:** requestCert y rejectUnauthorized
</details>

### Tema 3: Detección, contención y respuesta a incidentes de seguridad · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- ejecutar el ciclo operativo de respuesta: **Detectar → Contener → Erradicar → Recuperar → Postmortem**;
- preservar evidencia volátil y logs inmutables *antes* de destruir un contenedor o instancia comprometida;
- diseñar un registro de auditoría (*Audit Log*) útil para responder *quién, qué, cuándo, desde dónde y con qué resultado*.

> **Problema real:** detectan un binario extraño minando criptomonedas dentro de un contenedor de producción; el equipo de guardia borra el pod en pánico y reinicia el cluster. Se detuvo el síntoma 5 minutos, pero se destruyó toda evidencia de entrada y al día siguiente el atacante vuelve a entrar por el mismo webhook vulnerable.

> **Modelo mental:** apagar o destruir una máquina comprometida antes de aislarla (quitándole permisos de red y credenciales) borra la escena del crimen. Primero cortas el acceso y revocas credenciales, capturas snapshot/logs forenses hacia almacenamiento inmutable WORM, parchas la causa raíz y despliegas infraestructura limpia desde imagen confiable.

#### Cómo funciona

```mermaid
flowchart LR
  Det["1. Detección (alerta / anomalía)"] --> Cont["2. Contención (revocar tokens + aislar red sin borrar)"]
  Cont --> Evid["3. Preservar evidencia (logs + snapshot)"]
  Evid --> Erad["4. Erradicar causa y reconstruir desde cero"]
  Erad --> Post["5. Postmortem sin culpas + regla automática"]
```

Frente a una anomalía confirmada en producción, el primer impulso de borrar el pod destruye la escena del ataque y deja abierta la puerta de entrada. Por eso el ciclo prioriza **contener sin destruir** (revocar tokens y aislar reglas de red) y **preservar evidencia** exportando *Audit Logs* inmutables y snapshots forenses antes de tocar la instancia. Solo con el vector identificado se erradica la causa raíz reconstruyendo desde una imagen limpia, y se cierra con un *postmortem* sin culpas que convierte el hallazgo en una regla automática para bloquear recurrencias.

#### Glosario del tema
- **Contención:** acciones inmediatas para detener la propagación del incidente (revocar llaves, aislar security groups, bloquear cuentas) sin destruir evidencia forense.
- **Audit Log inmutable:** registro estructurado y de solo escritura (enviado fuera del host en tiempo real) de acciones administrativas, cambios de permisos y accesos sensibles.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Define un esquema mínimo obligatorio de evento para Audit Logs libres de secretos en claro:

```ts
export interface AuditEvent {
  timestamp: string;
  actorId: string;
  tenantId: string;
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: 'ALLOW' | 'DENY';
  sourceIp: string;
  correlationId: string;
}

export function emitirAudit(event: AuditEvent): string {
  // Nunca loguear tokens, contraseñas ni PII sin enmascarar
  return JSON.stringify(event);
}
```

> **Trampa común:** registrar `Authorization: Bearer ...` o contraseñas en texto plano dentro de logs de error o *audit trails*. El propio sistema de monitoreo centralizado pasa a convertirse en el mayor objetivo de robo de credenciales.

#### Ejercicio verificable 3
Ante la sospecha fundada de compromiso activo en una instancia o contenedor de producción, ¿qué se debe hacer antes de destruir el servidor para no perder la trazabilidad del vector de entrada?

**Respuesta esperada:** Aislar red/revocar credenciales y capturar logs/snapshot forense|preservar evidencia
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra la vertical de seguridad en producción:
- Implementa `cifrarConAad` / `descifrarConAad` demostrando en test que alterar un solo byte del `aadContexto` (`tenantId`) hace fallar el descifrado;
- Configura la verificación de certificados mTLS con `minVersion: 'TLSv1.3'`;
- Redacta un *runbook* de 5 pasos ante filtración de secreto (contención, revocación dual, preservación de logs, rotación y postmortem).
