# Módulo 6: Criptografía aplicada, KMS/Envelope Encryption, mTLS y gestión de secretos

> **Tu punto de partida real:** Ya proteges el navegador, la identidad y las APIs frente a abusos de acceso. Ahora pasas al núcleo criptográfico de producción: cifrar datos sensibles con integridad y contexto (**AES-256-GCM + AAD**), rotar claves sin dolor mediante **Envelope Encryption (KMS)**, autenticar servicios internos con **mTLS** y bloquear fugas de secretos en Git.

> **De dónde venimos:** En el [Módulo 5: Autorización, IDOR y SSRF](/curso/seguridad/5) cerraste *Capa de autorización multi-tenant, DTO de entrada estricto y filtro anti-SSRF validado*. Ahora abres `~/labs/seguridad/m6` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Criptografía aplicada, KMS/Envelope Encryption, mTLS y gestión de secretos**.

## Aprende construyendo

### Tema 1: Cifrado autenticado AES-256-GCM y contexto AAD para evitar intercambio de registros · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué **AES-GCM** (cifrado autenticado AEAD) supera a modos antiguos sin integridad como AES-CBC o AES-ECB;
- gestionar correctamente el **IV / nonce** único por operación y la **etiqueta de autenticación (`authTag`)**;
- vincular datos de contexto mediante **AAD (*Additional Authenticated Data*)** para impedir el traslado silencioso de registros cifrados.

> **Antes de seguir:** Nunca diseñes protocolos criptográficos propios ni reutilices un mismo IV con la misma clave en AES-GCM: si repites el IV bajo la misma clave, un atacante puede recuperar el flujo de cifrado y falsificar etiquetas.

> **Problema real:** Cifras los números fiscales de tus clientes con AES-CBC sin MAC, o cifras cada registro sin contexto AAD. Un atacante con acceso de escritura copia el bloque cifrado del cliente A y lo pega en la fila del cliente B, engañando al sistema al descifrar.

> **Modelo mental:** **AES-256-GCM** mete el secreto en una caja fuerte cerrada con un sello holográfico (**`authTag`**) calculado usando un número irrepetible (**`IV/nonce`**). El parámetro **AAD** graba en el sello el número de habitación al que pertenece esa caja (`tenant=acme|row=42`): no oculta ese texto, pero si alguien mueve la caja a la habitación 99, el sello se rompe al intentar abrirla.

#### Cómo funciona

```mermaid
flowchart LR
  Plain["Dato sensible + Clave 256-bit"] --> GCM["AES-256-GCM + IV único (12 bytes) + AAD(tenant_id)"]
  GCM --> Out["Guardar: iv || ciphertext || authTag"]
  Out --> Dec{"Al descifrar con mismo AAD"}
  Dec -->|"Tag coincide"| Ok["Dato íntegro y auténtico"]
  Dec -->|"Tag o AAD alterado"| Fail["Excepción inmediata (rechazado)"]
```

1. **IV aleatorio de 96 bits (12 bytes):** Genera siempre un `randomBytes(12)` nuevo en cada cifrado y guárdalo junto al texto cifrado (el IV no es secreto, solo único).
2. **Etiqueta de autenticación (`authTag`):** Al descifrar, AES-GCM verifica los 16 bytes de `authTag` antes de entregar cualquier byte en claro; si un bit cambió, lanza error.
3. **Contexto AAD:** Pasa identificadores inmutables (`tenant_id`, `user_id`, `tabla`) como AAD para garantizar que ese ciphertext solo pueda descifrarse exactamente en su registro original.

#### Glosario del tema
- **AEAD (Authenticated Encryption with Associated Data):** Cifrado moderno que protege simultáneamente la confidencialidad del mensaje y la integridad tanto del mensaje cifrado como de metadatos asociados (AAD).
- **AAD (Additional Authenticated Data):** Datos en claro vinculados criptográficamente a la etiqueta de autenticación para detectar manipulaciones o traslados de contexto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m6` · Archivo/entorno terminal en `~/labs/seguridad/m6` · Estado previo: arrancas limpio en `~/labs/seguridad/m6` tras completar la preparación inicial del capítulo · Ejecución: `node - << 'EOF'`.

Implementa y ejecuta cifrado AES-256-GCM con IV de 12 bytes y AAD contextual en Node.js, comprobando que falla si intentas descifrar bajo otro inquilino:

```bash
node - << 'EOF'
const crypto = require('node:crypto');
const key = crypto.randomBytes(32); // 256 bits

function cifrar(texto, aadContexto) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(aadContexto));
  const enc = Buffer.concat([cipher.update(texto, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}.${enc.toString('hex')}.${tag.toString('hex')}`;
}

function descifrar(paquete, aadContexto) {
  const [ivHex, encHex, tagHex] = paquete.split('.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAAD(Buffer.from(aadContexto));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()]).toString('utf8');
}

const blob = cifrar('IBAN-ES91-0000-1234', 'tenant:acme|doc:1');
console.log('Descifrado legítimo:', descifrar(blob, 'tenant:acme|doc:1'));
try {
  descifrar(blob, 'tenant:otro|doc:1');
} catch (e) {
  console.log('Traslado entre tenants bloqueado:', e.message);
}
EOF
```

> **Salida esperada:** Descifra `IBAN-ES91-0000-1234` con el AAD correcto y lanza `Unsupported state or unable to authenticate data` cuando cambia el `tenant` en el AAD.

> **Trampa común:** Truncar el `authTag` o ignorar errores de descifrado, o generar el IV con `Math.random()` / contadores mal sincronizados entre instancias (causando colisiones catastróficas en GCM).

> **Si algo falla:**
> - **Error `Invalid key length`:** AES-256 requiere exactamente 32 bytes (256 bits) binarios, no una cadena hexadecimal de 64 caracteres sin decodificar con `Buffer.from(..., 'hex')`.

> **Dudas frecuentes:**
> - *¿El AAD va cifrado dentro del paquete?* No, el AAD queda en claro (como el `tenant_id` de la fila SQL) y se vuelve a aportar al descifrar; lo que garantiza es que nadie pudo cambiar el ciphertext de fila o manipular el `tenant_id` asociado.

#### Ejercicio verificable 1
¿Qué tamaño en bytes debe tener el IV / nonce estándar recomendado para `aes-256-gcm` y qué sucede si se reutiliza con la misma clave?

**Respuesta esperada:** 12 bytes y compromete la confidencialidad e integridad|12 bytes y permite falsificar o recuperar texto
</details>

### Tema 2: Envelope Encryption (KEK y DEK) y rotación limpia de claves sin re-cifrar todo · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- separar **KEK (*Key Encryption Key*)** gestionada por KMS de **DEK (*Data Encryption Key*)** usada para cifrar datos;
- explicar cómo **Envelope Encryption** permite rotar la clave maestra en minutos sin re-cifrar terabytes de base de datos;
- diseñar un formato de registro versionado (`keyVersion`, `encryptedDek`, `ciphertext`).

> **Antes de seguir:** Si cifras millones de registros directamente con una única clave maestra guardada en una variable de entorno, rotar esa clave por cumplimiento o incidente significa descifrar y volver a cifrar toda la base de datos.

> **Problema real:** Un equipo guarda `MASTER_KEY` en `.env` y cifra con ella 50 millones de filas. Cuando un ingeniero deja la empresa o toca rotación anual, cambiar la clave bloquea la base de datos durante horas y arriesga corrupción a mitad del proceso.

> **Modelo mental:** **Envelope Encryption** es como meter cada documento en un sobre cerrado con su propia llave pequeña (**DEK**), y luego guardar esa llave pequeña dentro de un segundo sobre sellado por la caja fuerte del banco (**KEK** en KMS). La **KEK** nunca sale del KMS; para rotar la clave maestra, solo re-cifras las llaves pequeñas (kilobytes), no los gigabytes de documentos.

#### Cómo funciona

```mermaid
flowchart LR
  KMS["KMS (KEK maestra nunca sale)"] -->|"1. Genera DEK en claro + DEK cifrada"| App["Backend"]
  App -->|"2. Cifra dato con DEK y borra DEK en claro de RAM"| Store["Guarda: {kek_id, dek_cifrada, dato_cifrado}"]
  KMS -->|"3. Al rotar KEK: re-wrap de dek_cifrada sin tocar dato_cifrado"| Store
```

1. **Al escribir:** Solicitas al KMS una DEK nueva (o generas una local y la envuelves con la KEK); cifras los datos con la DEK en RAM, guardas la DEK cifrada junto al dato y limpias la DEK plana de memoria.
2. **Al leer:** Envías únicamente la `dek_cifrada` al KMS para obtener la DEK temporal y descifrar el registro localmente (sin enviar datos sensibles por red al KMS).
3. **Rotación sin tiempo de inactividad:** Los registros nuevos usan `kek_v2`; un proceso en segundo plano re-envuelve únicamente las `dek_cifrada` antiguas sin re-cifrar el payload masivo.

#### Glosario del tema
- **DEK (Data Encryption Key):** Clave simétrica usada directamente para cifrar los datos de la aplicación.
- **KEK (Key Encryption Key):** Clave raíz almacenada en un KMS (Key Management Service) o HSM cuya única misión es cifrar y descifrar DEKs.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m6` · Archivo/entorno terminal en `~/labs/seguridad/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m6` · Ejecución: `node - << 'EOF'`.

Simula en Node.js el ciclo completo de Envelope Encryption (KEK v1 -> dato cifrado -> rotación a KEK v2 re-envolviendo solo la DEK sin tocar el ciphertext del dato):

```bash
node - << 'EOF'
const crypto = require('node:crypto');

const kms = { v1: crypto.randomBytes(32), v2: crypto.randomBytes(32) };
const wrap = (kekId, buf) => {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', kms[kekId], iv);
  const enc = Buffer.concat([c.update(buf), c.final()]);
  return `${kekId}.${iv.toString('hex')}.${enc.toString('hex')}.${c.getAuthTag().toString('hex')}`;
};
const unwrap = (wrapped) => {
  const [kekId, ivH, encH, tagH] = wrapped.split('.');
  const d = crypto.createDecipheriv('aes-256-gcm', kms[kekId], Buffer.from(ivH, 'hex'));
  d.setAuthTag(Buffer.from(tagH, 'hex'));
  return Buffer.concat([d.update(Buffer.from(encH, 'hex')), d.final()]);
};

// 1. Cifrado inicial bajo KEK v1
const dek = crypto.randomBytes(32);
const ivDato = crypto.randomBytes(12);
const cDato = crypto.createCipheriv('aes-256-gcm', dek, ivDato);
const datoCifrado = Buffer.concat([cDato.update('Secreto de produccion', 'utf8'), cDato.final()]).toString('hex');
const tagDato = cDato.getAuthTag().toString('hex');
let registro = { encryptedDek: wrap('v1', dek), iv: ivDato.toString('hex'), datoCifrado, tagDato };

// 2. Rotación a KEK v2 sin re-cifrar datoCifrado
const dekRecuperada = unwrap(registro.encryptedDek);
registro.encryptedDek = wrap('v2', dekRecuperada);

// 3. Descifrado tras rotación
const dekFinal = unwrap(registro.encryptedDek);
const dDato = crypto.createDecipheriv('aes-256-gcm', dekFinal, Buffer.from(registro.iv, 'hex'));
dDato.setAuthTag(Buffer.from(registro.tagDato, 'hex'));
console.log('KEK actual:', registro.encryptedDek.split('.')[0]);
console.log('Dato intacto:', Buffer.concat([dDato.update(Buffer.from(registro.datoCifrado, 'hex')), dDato.final()]).toString('utf8'));
EOF
```

> **Salida esperada:** Imprime `KEK actual: v2` y `Dato intacto: Secreto de produccion`, demostrando que `datoCifrado` jamás se re-procesó durante la rotación de KEK.

> **Trampa común:** Guardar la KEK en el mismo archivo de configuración o repositorio donde vive la base de datos respaldada: si el respaldo incluye las claves, el cifrado en reposo no aporta protección real frente a fuga de backups.

> **Si algo falla:**
> - **Latencia alta llamando al KMS en cada lectura:** En flujos de alto volumen, usa *Data Key Caching* en memoria con TTL corto (por ejemplo 5 minutos) y límite de mensajes por DEK antes de rotar.

> **Dudas frecuentes:**
> - *¿Puedo usar una sola DEK por tabla o una por registro?* Para archivos o blobs grandes conviene una DEK única por objeto; para filas pequeñas de base de datos suele usarse una DEK por tenant o periodo rotada periódicamente.

#### Ejercicio verificable 2
Al rotar la KEK dentro de un esquema de Envelope Encryption, ¿qué elemento se re-cifra y qué elemento permanece intacto sin re-cifrarse?

**Respuesta esperada:** Se re-cifra la DEK y el dato cifrado permanece intacto
</details>

### Tema 3: Zero Trust en red interna: autenticación mutua mTLS y detección de secretos en Git · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar TLS unidireccional (solo servidor autenticado) de **mTLS** (*Mutual TLS*, servidor y cliente autenticados);
- emitir una CA local de pruebas con OpenSSL para validar certificados de cliente entre microservicios;
- prevenir el commit accidental de API keys y claves privadas con hooks y escáneres de secretos en Git.

> **Antes de seguir:** Asumir que «la red interna es segura» falla en cuanto cualquier contenedor o dependencia de terceros resulta comprometida y empieza a escanear puertos internos.

> **Problema real:** Un servicio de facturación interno acepta peticiones HTTP planas confiando en la red privada, y además un desarrollador sube accidentalmente una `AWS_SECRET_ACCESS_KEY` en un commit antiguo que sigue vivo en el historial de Git aunque lo borre en el siguiente commit.

> **Modelo mental:** En TLS normal, solo el banco enseña su placa de identificación al cliente; en **mTLS**, ambos muestran sus credenciales firmadas por la misma **CA interna** antes de intercambiar un solo byte de aplicación. Y respecto a Git: Git es una máquina del tiempo que recuerda para siempre cualquier secreto confirmado; borrar un archivo después no borra el commit del historial.

#### Cómo funciona

```mermaid
flowchart LR
  CA["CA Interna"] -->|"Firma"| SrvCert["Certificado Servicio B"]
  CA -->|"Firma"| CliCert["Certificado Servicio A"]
  CliCert -->|"Handshake mTLS (presenta cert cliente)"| SrvCert
  SrvCert -->|"Verifica firma CA + SAN de A"| Allow["Conexión Zero Trust establecida"]
```

1. **Autenticación mutua mTLS:** Durante el handshake TLS 1.3, el servidor envía `CertificateRequest`; si el cliente no presenta un certificado firmado por la CA interna confiable, la conexión TCP se aborta en la capa de transporte antes de tocar tu aplicación.
2. **Identidad de carga de trabajo:** Extrae la identidad del servicio cliente desde el `SAN` (*Subject Alternative Name*) de su certificado verificado, no desde cabeceras falsificables.
3. **Higiene de secretos en Git:** Configura `.gitignore`, pre-commit hooks (`gitleaks` / `trufflehog`) y, si un secreto llega a exponerse, **rótalo inmediatamente** en el proveedor antes de limpiar historial.

#### Glosario del tema
- **mTLS (Mutual TLS):** Variante de TLS en la que tanto el servidor como el cliente presentan y verifican certificados X.509 antes de establecer el túnel cifrado.
- **Zero Trust:** Modelo de seguridad donde ninguna ubicación de red (ni siquiera `localhost` o la VPC interna) otorga confianza implícita sin verificación criptográfica continua.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m6` · Archivo/entorno terminal en `~/labs/seguridad/m6` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m6` · Ejecución: `mkdir -p /tmp/mtls-lab && cd /tmp/mtls-lab`.

Crea una CA local temporal con OpenSSL, firma un certificado de servidor y otro de cliente, y verifica la cadena mutua con `openssl verify`:

```bash
mkdir -p /tmp/mtls-lab && cd /tmp/mtls-lab
openssl req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out ca.crt -days 7 -subj "/CN=Lab-Internal-CA" 2>/dev/null
openssl req -newkey rsa:2048 -nodes -keyout srv.key -out srv.csr -subj "/CN=pagos.internal" 2>/dev/null
openssl x509 -req -in srv.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out srv.crt -days 7 2>/dev/null
openssl req -newkey rsa:2048 -nodes -keyout cli.key -out cli.csr -subj "/CN=pedidos-worker" 2>/dev/null
openssl x509 -req -in cli.csr -CA ca.crt -CAkey ca.key -CAcreateserial -out cli.crt -days 7 2>/dev/null
openssl verify -CAfile ca.crt srv.crt cli.crt
rm -rf /tmp/mtls-lab
```

> **Salida esperada:** Imprime `srv.crt: OK` y `cli.crt: OK`, confirmando que ambos certificados pertenecen a la misma CA interna y quedan listos para autenticación mutua en servidor TLS/NGINX/Envoy.

> **Trampa común:** Creer que hacer `git rm .env && git commit` elimina una credencial filtrada en Git. El secreto sigue intacto en el objeto Git del commit anterior; la única solución segura ante una fuga es **revocar y rotar** la credencial expuesta.

> **Si algo falla:**
> - **`error 20 at 0 depth lookup: unable to get local issuer certificate`:** El cliente o servidor está validando contra el almacén de CAs públicas del sistema en lugar de apuntar a tu `ca.crt` interna.

> **Dudas frecuentes:**
> - *¿Cómo evito gestionar manualmente decenas de certificados mTLS?* En producción se automatiza mediante service mesh (Cilium/Istio/Linkerd) o autoridades efímeras como SPIFFE/SPIRE o Vault PKI con certificados de vida corta (horas).

#### Ejercicio verificable 3
Si accidentalmente confirmaste un archivo `.env` con claves reales en un commit de Git y hiciste `push`, ¿cuál es la acción obligatoria inmediata antes incluso de limpiar el historial?

**Respuesta esperada:** Revocar y rotar los secretos expuestos|Rotar las credenciales
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Consolida tu capa criptográfica y de secretos verificando:
1. Que todo cifrado de datos sensibles usa `AES-256-GCM` con `IV` único de 12 bytes y `AAD` de contexto (`tenant_id`/`record_id`).
2. Que tus registros cifrados almacenan versión de KEK y DEK envuelta para soportar rotación sin re-cifrar toda la base.
3. Que tienes activo un escáner de secretos en pre-commit o CI y cero credenciales estáticas dentro del código fuente.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Módulo criptográfico AES-GCM con AAD, flujo de Envelope Encryption y laboratorio mTLS verificado* en `~/labs/seguridad/m6`. En el [Módulo 7: Supply chain, hardening y ASVS](/curso/seguridad/7) tomarás exactamente esta base para construir **Supply chain, secretos rotables, hardening de APIs, respuesta a incidentes y auditoría OWASP ASVS**.
