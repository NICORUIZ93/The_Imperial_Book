# Módulo 5: Control de acceso en APIs: RBAC/ABAC, prevención de BOLA/IDOR, Mass Assignment y SSRF

> **Tu punto de partida real:** Ya sabes autenticar usuarios y validar sus tokens. Ahora resuelves los fallos número uno en APIs reales según OWASP API Security: evitar que un usuario autenticado lea o modifique datos de otra persona (**BOLA/IDOR**), inyecte campos privilegiados (**Mass Assignment**) o use tu servidor como puente hacia la red interna (**SSRF**).

> **De dónde venimos:** En el [Módulo 4: OAuth 2.1, PKCE y JWT](/curso/seguridad/4) cerraste *Cliente PKCE S256 y validador estricto de JWT con pruebas de rechazo de tokens manipulados*. Ahora abres `~/labs/seguridad/m5` dentro del proyecto **Auditoría de seguridad de una API web** para dar el siguiente paso lógico: **Control de acceso en APIs: RBAC/ABAC, prevención de BOLA/IDOR, Mass Assignment y SSRF**.

## Aprende construyendo

### Tema 1: Autorización granular (RBAC y ABAC) y erradicación de BOLA/IDOR en consultas · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- diferenciar autorización por rol (**RBAC**) de autorización por atributos y pertenencia (**ABAC**);
- explicar por qué **BOLA / IDOR** (*Broken Object Level Authorization*) es el fallo #1 de OWASP API Security;
- blindar consultas SQL y handlers vinculando `id` del recurso con `owner_id` / `tenant_id` del token autenticado.

> **Antes de seguir:** Saber quién llama a tu API (autenticación) es solo la mitad del camino; verificar si ese usuario es dueño del registro concreto que pide es la otra mitad.

> **Problema real:** Un usuario inicia sesión correctamente (`rol: "cliente"`) y solicita `GET /api/facturas/1042`. Cambia el `1042` por `1043` en la URL y la API le devuelve la factura confidencial de otro cliente porque el middleware solo comprobó que traía un JWT válido y rol `"cliente"`.

> **Modelo mental:** **RBAC** es el pase de empleado en la puerta del edificio (dice «es repartidor» o «es gerente»); **ABAC / propiedad de objeto** es la llave del casillero número 14: aunque seas empleado autorizado para entrar al edificio, no puedes abrir el casillero 15 si la consulta a la base de datos no exige `WHERE id = ? AND owner_id = ?`.

#### Cómo funciona

```mermaid
flowchart LR
  Req["GET /facturas/1043 (Token: user=u1, tenant=t1)"] --> AuthN["1. Autenticación OK (u1)"]
  AuthN --> Query["2. SELECT * FROM facturas WHERE id = 1043 AND tenant_id = 't1' AND user_id = 'u1'"]
  Query -->|"0 filas"| Resp["404 / 403 (Aislamiento garantizado)"]
```

1. **Identidad desde el servidor, nunca del payload:** Extrae `user_id` y `tenant_id` exclusivamente de la sesión verificada o JWT validado, jamás de un campo `body.userId` o `?tenant=`.
2. **Filtro en la propia consulta:** Incluye `AND owner_id = ?` (o `AND tenant_id = ?`) directamente en el `SELECT`, `UPDATE` y `DELETE` para eliminar ventanas de error.
3. **UUIDs no sustituyen autorización:** Usar UUIDv4 dificulta adivinar IDs, pero si el ID se filtra en un log, URL o correo, la vulnerabilidad BOLA sigue ahí si falta comprobar propiedad.

#### Glosario del tema
- **BOLA / IDOR:** Vulnerabilidad donde una API expone o modifica un objeto mediante su identificador sin comprobar que el usuario autenticado tiene permiso sobre esa instancia específica.
- **RBAC / ABAC:** Modelos de control de acceso basados en roles asignados (*Role-Based*) o en atributos dinámicos del usuario, recurso y contexto (*Attribute-Based*).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m5` · Archivo/entorno terminal en `~/labs/seguridad/m5` · Estado previo: arrancas limpio en `~/labs/seguridad/m5` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Comprueba en Python + SQLite cómo falla una consulta vulnerable a BOLA frente a una consulta multi-tenant acotada por propiedad y cómo escribir un test cruzado automático:

```bash
python3 - << 'EOF'
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE facturas (id INTEGER, tenant_id TEXT, user_id TEXT, total REAL)")
db.executemany("INSERT INTO facturas VALUES (?, ?, ?, ?)", [
    (101, "acme", "ana", 250.0),
    (102, "globex", "luis", 9900.0),
])

def leer_factura_vulnerable(factura_id):
    return db.execute("SELECT * FROM facturas WHERE id = ?", (factura_id,)).fetchone()

def leer_factura_segura(factura_id, session_tenant, session_user):
    return db.execute(
        "SELECT * FROM facturas WHERE id = ? AND tenant_id = ? AND user_id = ?",
        (factura_id, session_tenant, session_user),
    ).fetchone()

print("Ana pide factura 102 (vulnerable):", leer_factura_vulnerable(102))
print("Ana pide factura 102 (seguro):    ", leer_factura_segura(102, "acme", "ana"))
assert leer_factura_segura(102, "acme", "ana") is None
EOF
```

> **Salida esperada:** La consulta vulnerable filtra la factura `(102, 'globex', 'luis', 9900.0)` hacia Ana; la consulta segura devuelve `None` y pasa la aserción cross-tenant.

> **Trampa común:** Devolver `403 Forbidden` cuando el recurso es de otro usuario y `404 Not Found` cuando no existe: permite a un atacante enumerar qué IDs existen en tu base de datos. Devuelve `404` consistente para recursos ajenos privados.

> **Si algo falla:**
> - **Un rol administrativo necesita ver registros de soporte dentro de su organización:** Modela explícitamente la regla ABAC: `WHERE id = ? AND tenant_id = ? AND (user_id = ? OR ? = 'ADMIN')`, manteniendo siempre el límite de `tenant_id`.

> **Dudas frecuentes:**
> - *¿Cambiar IDs numéricos `1, 2, 3` por UUIDs resuelve BOLA?* No; los UUIDs reducen la enumeración trivial, pero no son un control de autorización. Toda consulta debe validar pertenencia.

#### Ejercicio verificable 1
¿Por qué sustituir IDs incrementales (`101, 102`) por UUIDv4 no corrige por sí solo una vulnerabilidad BOLA/IDOR?

**Respuesta esperada:** Porque si el UUID se filtra o conoce, la API sigue sin comprobar la propiedad/permiso del usuario sobre ese objeto
</details>

### Tema 2: Protección contra Mass Assignment y validación estricta de esquemas de entrada · Intermedio · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- detectar cuándo pasar `req.body` directo a un ORM permite modificar campos internos como `role`, `isAdmin` o `saldo`;
- aplicar **DTOs explícitos** o listas permitidas de campos editables (*allow-listing*);
- rechazar tipos inesperados y propiedades desconocidas mediante validación estricta de esquemas.

> **Antes de seguir:** Nunca confíes en que el formulario del frontend solo envía `nombre` y `email`; cualquier cliente HTTP puede añadir `"role": "admin"` al mismo JSON.

> **Problema real:** Un endpoint `PATCH /perfil` hace `await User.update(req.body, { where: { id: userId } })`. Un atacante envía `{"nombre": "Alex", "role": "admin", "plan": "enterprise"}` y el ORM actualiza todas las columnas automáticamente.

> **Modelo mental:** Pasar el JSON completo del cliente hacia tu base de datos es como darle un bolígrafo y tu carpeta de contratos abierta en blanco: aunque solo le pediste que rellenara su dirección, nada le impide escribir «sueldo = 100.000» en el margen. Usar un **DTO de entrada estricto** equivale a copiar únicamente los dos campos permitidos en una hoja nueva controlada por ti.

#### Cómo funciona

```mermaid
flowchart LR
  Body["JSON entrante: {nombre, email, role:'admin'}"] --> Schema{"Validador estricto (allow-list)"}
  Schema -->|"Modo estricto: rechaza claves extra"| Err["400 Bad Request"]
  Schema -->|"Solo extrae {nombre, email}"| DTO["DTO limpio hacia persistencia"]
```

1. **Proyección explícita (*allow-listing*):** Extrae manualmente cada propiedad permitida (`const { nombre, telefono } = parsed`) en vez de propagar objetos completos (`{ ...req.body }`).
2. **Validación de tipo y rango:** Verifica que `cantidad` sea un entero positivo acotado, que `email` sea string válido y rechaza objetos anidados sorpresa (como operadores NoSQL `{"$gt": ""}`).
3. **Separar modelos de entrada y dominio:** Nunca reutilices directamente tu entidad de base de datos como objeto de entrada HTTP.

#### Glosario del tema
- **Mass Assignment (Asignación Masiva):** Vulnerabilidad en la que un cliente vincula parámetros HTTP arbitrarios hacia propiedades internas de modelos o tablas que no debería modificar.
- **Allow-listing de campos:** Práctica de definir explícitamente qué atributos exactos acepta una operación, ignorando o rechazando cualquier propiedad adicional.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m5` · Archivo/entorno terminal en `~/labs/seguridad/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m5` · Ejecución: `node - << 'EOF'`.

Implementa un validador estricto de perfil en Node.js que rechace propiedades no autorizadas y valide tipos antes de actualizar un usuario:

```bash
node - << 'EOF'
function validarActualizacionPerfil(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('JSON invalido');
  }
  const permitidos = new Set(['nombre', 'bio']);
  for (const key of Object.keys(payload)) {
    if (!permitidos.has(key)) throw new Error('Campo no permitido: ' + key);
  }
  if (typeof payload.nombre !== 'string' || payload.nombre.length < 2 || payload.nombre.length > 60) {
    throw new Error('Nombre invalido');
  }
  return { nombre: payload.nombre.trim(), bio: typeof payload.bio === 'string' ? payload.bio.slice(0, 200) : '' };
}

console.log('DTO valido:', validarActualizacionPerfil({ nombre: 'Lucia', bio: 'Backend dev' }));
try {
  validarActualizacionPerfil({ nombre: 'Lucia', role: 'admin' });
} catch (e) {
  console.log('Ataque Mass Assignment bloqueado:', e.message);
}
EOF
```

> **Salida esperada:** Imprime el objeto limpio `{ nombre: 'Lucia', bio: 'Backend dev' }` y bloquea el segundo intento mostrando `Ataque Mass Assignment bloqueado: Campo no permitido: role`.

> **Trampa común:** Intentar defenderse con una lista negra (`delete req.body.role; delete req.body.isAdmin;`). Siempre olvidarás un campo nuevo añadido meses después (`credits`, `verified`, `tenantId`). Usa lista blanca estricta.

> **Si algo falla:**
> - **El frontend envía campos informativos extra como `id` o `createdAt` al hacer `PUT`:** O bien exige que el frontend envíe un DTO limpio en `PATCH`, o bien ignora esos campos explícitamente al proyectar solo `{ nombre, bio }` sin guardar el resto.

> **Dudas frecuentes:**
> - *¿Esto aplica también a consultas NoSQL como MongoDB?* Sí, incluso más: si pasas `req.body.email` sin verificar `typeof === 'string'`, un atacante puede enviar `{"$ne": null}` y eludir filtros de búsqueda o autenticación.

#### Ejercicio verificable 2
¿Por qué una lista negra (`delete payload.isAdmin`) es una mala estrategia frente a Mass Assignment comparada con una lista blanca explícita de campos permitidos?

**Respuesta esperada:** Porque cualquier campo sensible nuevo en el modelo queda expuesto por defecto si olvidas añadirlo a la lista negra
</details>

### Tema 3: Prevención de SSRF hacia redes privadas y metadatos cloud (`169.254.169.254`) · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar cómo un ataque **SSRF** (*Server-Side Request Forgery*) convierte tu servidor en un proxy hacia tu red interna;
- identificar rangos peligrosos (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254` y `::1`);
- construir un filtro seguro que resuelva DNS, bloquee IPs privadas y desactive redirecciones automáticas.

> **Antes de seguir:** Tu servidor suele vivir dentro de una red privada privilegiada donde tiene acceso a Redis, bases de datos internas o al servicio de metadatos cloud que entrega credenciales temporales.

> **Problema real:** Tu app ofrece una función «Importar avatar desde URL» o «Enviar webhook a URL del cliente». Un atacante introduce `http://169.254.169.254/latest/meta-data/` o `http://127.0.0.1:6379/` y tu propio backend lee secretos internos o hace peticiones dentro de la red privada.

> **Modelo mental:** En un **SSRF**, el atacante no puede entrar al edificio privado, así que le pide al recepcionista (tu backend): «por favor, ve a la oficina `169.254.169.254`, sácale una foto al papel que está en la mesa y tráemela». Comprobar solo que la URL dice `https://miweb.com` no basta si `miweb.com` responde con una redirección `302` hacia `127.0.0.1` o si su registro DNS apunta a `10.0.0.5`.

#### Cómo funciona

```mermaid
flowchart LR
  URL["URL del usuario"] --> Scheme{"1. ¿Solo https/http y sin credenciales?"}
  Scheme -->|"Sí"| DNS["2. Resolver DNS a IP real"]
  DNS --> IPCheck{"3. ¿Es IP pública (no privada/loopback/link-local)?"}
  IPCheck -->|"No"| Deny["Bloquear petición"]
  IPCheck -->|"Sí"| Fetch["4. Fetch directo a IP validada + redirect: manual"]
```

1. **Validar esquema y puerto:** Permite únicamente `https:` (o `http:` si es imprescindible) en puertos estándar `443`/`80`; rechaza `file://`, `gopher://` o credenciales embebidas.
2. **Resolver DNS antes de conectar y validar la IP:** Comprueba que todas las IPs resueltas (IPv4 e IPv6) sean públicamente enrutables, rechazando loopback (`127.x`, `::1`), privadas (`10.x`, `172.16-31.x`, `192.168.x`, `fc00::/7`) y link-local (`169.254.x`, `fe80::/10`).
3. **Desactivar redirecciones automáticas y usar la IP validada:** Con `redirect: 'manual'` evitas que un servidor externo devuelva `302 Location: http://169.254.169.254/...`; además, conectar usando la IP ya verificada (conservando el `Host` y SNI) previene ataques de *DNS Rebinding*.

#### Glosario del tema
- **SSRF (Server-Side Request Forgery):** Vulnerabilidad en la que un atacante induce a la aplicación del servidor a realizar peticiones HTTP hacia destinos internos o externos elegidos por él.
- **DNS Rebinding:** Técnica en la que un dominio malicioso resuelve primero a una IP pública al validarse y milisegundos después cambia su respuesta DNS a `127.0.0.1` al ejecutarse la conexión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m5` · Archivo/entorno terminal en `~/labs/seguridad/m5` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m5` · Ejecución: `python3 - << 'EOF'`.

Implementa en Python con el módulo estándar `ipaddress` y `socket` un validador real de URLs salientes que detecta esquemas inválidos, IPs privadas y metadatos link-local:

```bash
python3 - << 'EOF'
import ipaddress, socket
from urllib.parse import urlparse

def es_url_segura(raw_url):
    u = urlparse(raw_url)
    if u.scheme not in ("http", "https") or not u.hostname:
        return False, "Esquema o host invalido"
    try:
        infos = socket.getaddrinfo(u.hostname, None)
    except socket.gaierror:
        return False, "DNS no resuelve"
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved:
            return False, f"IP interna bloqueada: {ip}"
    return True, "Destino publico permitido"

for prueba in [
    "http://169.254.169.254/latest/meta-data/",
    "http://127.0.0.1:6379/",
    "http://0x7f000001/",
    "file:///etc/passwd",
]:
    print(prueba, "->", es_url_segura(prueba))
EOF
```

> **Salida esperada:** Todas las pruebas peligrosas (incluida la IP hexadecimal `0x7f000001` que `getaddrinfo` normaliza a `127.0.0.1` y `file:///etc/passwd`) son rechazadas explícitamente.

> **Trampa común:** Filtrar únicamente strings como `"localhost"` o `"127.0.0.1"`: existen decenas de representaciones equivalentes (`0.0.0.0`, `127.1`, `[::1]`, decimal `2130706433` o hexadecimal `0x7f000001`). Siempre parsea la IP resuelta con `ipaddress` / librería de red.

> **Si algo falla:**
> - **Un webhook legítimo necesita apuntar a otro servicio interno tuyo:** No debilites el filtro general; separa las URLs internas configuradas por administradores en una lista blanca explícita distinta de las URLs suministradas por usuarios finales.

> **Dudas frecuentes:**
> - *¿Cómo evito que un `302` burle mi validación?* Configura tu cliente HTTP sin seguimiento automático de redirecciones (`allow_redirects=False` en Python / `redirect: 'manual'` en `fetch`) o re-valida el nuevo `Location` antes de cada salto.

#### Ejercicio verificable 3
¿Qué riesgo específico mantiene una respuesta HTTP `302 Found` si tu servidor valida la URL inicial contra IPs privadas pero deja activado el seguimiento automático de redirecciones?

**Respuesta esperada:** Que el servidor externo redirija hacia una IP interna como 127.0.0.1 o 169.254.169.254 burlando la validación inicial
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Audita los endpoints de tu API confirmando estos tres controles:
1. Que todas las consultas a recursos privados incluyen el filtro de propietario/inquilino (`tenant_id`/`user_id`) extraído del token autenticado.
2. Que tus endpoints `POST`/`PATCH` proyectan explícitamente un DTO con lista blanca de campos permitidos.
3. Que cualquier llamada HTTP saliente disparada por datos del usuario resuelve IP, bloquea rangos no públicos y desactiva redirecciones automáticas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Capa de autorización multi-tenant, DTO de entrada estricto y filtro anti-SSRF validado* en `~/labs/seguridad/m5`. En el [Módulo 6: KMS, mTLS y secretos](/curso/seguridad/6) tomarás exactamente esta base para construir **Criptografía aplicada, KMS/Envelope Encryption, mTLS y gestión de secretos**.
