# Módulo 0: Fundamentos de seguridad web, modelo de amenazas y HTTPS/TLS desde cero

> **Tu punto de partida real:** Empiezas sin requisitos previos de seguridad ni frameworks complejos: usaremos HTTP estándar, `curl` y `openssl` para entender qué protege la seguridad de aplicaciones, cómo pensar como defensor antes de escribir código y cómo funciona el candado HTTPS por debajo.

> **De dónde venimos:** Empiezas desde cero absoluto en el proyecto **Auditoría de seguridad de una API web**. Crea tu espacio de trabajo con `mkdir -p ~/labs/seguridad/m0 && cd ~/labs/seguridad/m0` (herramientas base: HTTP, TLS, OpenSSL, curl); cada tema siguiente evoluciona paso a paso sobre este mismo laboratorio.

## Aprende construyendo

### Tema 1: Confidencialidad, integridad, disponibilidad (CIA) y límites de confianza · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir los tres pilares de la seguridad (**Confidencialidad**, **Integridad** y **Disponibilidad**);
- identificar los **límites de confianza** (*trust boundaries*) en cualquier aplicación web o API;
- separar el concepto de **autenticación** (quién eres) de **autorización** (qué puedes hacer).

> **Antes de seguir:** Ningún sistema conectado a una red es invulnerable; diseñar con seguridad significa decidir qué activos valen más, quién puede cruzar cada frontera y qué pasa cuando un componente falla.

> **Problema real:** Un equipo cifra toda su base de datos pensando que «la app ya es segura», pero un usuario autenticado logra cambiar el precio en el JSON de compra de `50.00` a `0.01` porque el backend confía ciegamente en los datos enviados desde el navegador.

> **Modelo mental:** Piensa en un aeropuerto: la **Confidencialidad** es que nadie lea tu pasaporte por encima del hombro; la **Integridad** es que nadie pueda alterar la fecha de tu billete sin que se note; la **Disponibilidad** es que los mostradores no colapsen aunque lleguen mil pasajeros a la vez. El **límite de confianza** es el arco detector entre la calle (no confiable) y la zona de embarque (controlada).

#### Cómo funciona

```mermaid
flowchart LR
  User["Navegador / Cliente (Zona no confiable)"] -->|"Cruce de límite de confianza"| API["API Backend (Validación y reglas)"]
  API -->|"Consulta autorizada"| DB["Base de datos (Zona interna)"]
```

1. **Confidencialidad:** Garantiza que secretos, tokens y datos privados solo sean legibles por quien tiene permiso (cifrado y control de acceso).
2. **Integridad:** Asegura que los datos no fueron modificados en tránsito o almacenamiento sin detección (firmas, validaciones en servidor, hashes).
3. **Disponibilidad:** Mantiene el sistema operativo ante picos legítimos o ataques de agotamiento de recursos (timeouts, límites de tamaño y tasa).

#### Glosario del tema
- **Tríada CIA:** Modelo clásico compuesto por *Confidentiality*, *Integrity* y *Availability* para clasificar qué propiedad protege cada control.
- **Límite de confianza:** Frontera arquitectónica donde datos o peticiones pasan de un nivel de privilegio menor (internet, cliente) a uno mayor (backend, base de datos).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m0` · Archivo/entorno terminal en `~/labs/seguridad/m0` · Estado previo: arrancas limpio en `~/labs/seguridad/m0` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Observa con Python cómo un cliente puede alterar campos no protegidos si el servidor omite validar la integridad de precios en un endpoint HTTP local de prueba:

```bash
python3 - << 'EOF'
# Simulación local de validación de integridad en servidor
catalogo = {"curso-seguridad": 49.00}

def crear_pedido_inseguro(payload):
    # ERROR: confía en el precio enviado fuera del límite de confianza
    return f"Cobrado: ${payload['precio']}"

def crear_pedido_seguro(payload):
    # CORRECTO: el servidor recalcula desde su fuente de verdad
    precio_real = catalogo.get(payload["item"])
    if precio_real is None:
        return "400 Bad Request"
    return f"Cobrado: ${precio_real:.2f}"

ataque = {"item": "curso-seguridad", "precio": 0.01}
print("Inseguro:", crear_pedido_inseguro(ataque))
print("Seguro:  ", crear_pedido_seguro(ataque))
EOF
```

> **Salida esperada:** Imprime `Inseguro: Cobrado: $0.01` frente a `Seguro:   Cobrado: $49.00`, demostrando que la integridad exige recalcular reglas críticas del lado confiable.

> **Trampa común:** Confundir validación de interfaz en el navegador (JavaScript / HTML `required`) con seguridad real. Un atacante nunca usa tu formulario: envía peticiones directas con `curl`.

> **Si algo falla:**
> - **`python3: command not found`:** Usa `python` o ejecuta la lógica equivalente con `node -e "..."`.

> **Dudas frecuentes:**
> - *¿Si uso HTTPS ya no necesito validar precios ni permisos en el backend?* Falso. HTTPS protege el túnel entre cliente y servidor, pero el propio usuario legítimo controla todo lo que sale desde su cliente antes de entrar al túnel.

#### Ejercicio verificable 1
¿Qué pilar de la tríada CIA se viola cuando un atacante modifica el saldo o el precio de una petición HTTP en tránsito o en el payload sin que el servidor lo detecte?

**Respuesta esperada:** Integridad|la integridad
</details>

### Tema 2: Modelado de amenazas práctico con STRIDE y diagramas de flujo de datos · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- trazar un **Diagrama de Flujo de Datos (DFD)** identificando procesos, almacenes, actores externos y límites de confianza;
- aplicar las seis categorías de **STRIDE** para descubrir fallos antes de programar;
- priorizar amenazas reales evitando listas genéricas desconectadas del sistema.

> **Antes de seguir:** No necesitas ser experto en pentesting para modelar amenazas; basta con responder cuatro preguntas simples: qué estamos construyendo, qué puede salir mal, qué vamos a hacer al respecto y si lo hicimos bien.

> **Problema real:** Un equipo pasa dos semanas aplicando reglas cosméticas de seguridad, pero olvida que su endpoint de restablecimiento de contraseña permite probar códigos de 4 dígitos sin límite de intentos.

> **Modelo mental:** **STRIDE** es una lista de inspección para ingenieros, como la revisión previa al despegue de un avión: **S**poofing (suplantación), **T**ampering (manipulación), **R**epudiation (repudio), **I**nformation Disclosure (fuga de datos), **D**enial of Service (denegación de servicio) y **E**levation of Privilege (escalada de privilegios).

#### Cómo funciona

```mermaid
flowchart LR
  Cliente["Actor: Usuario"] -->|"1. POST /login (Spoofing / DoS)"| API["Proceso: Auth API"]
  API -->|"2. Query SQL (Tampering / Info Disclosure)"| DB["Almacén: Tabla usuarios"]
  API -->|"3. Registro de evento (Repudiation)"| Log["Almacén: Audit Log"]
```

1. **Dibujar el flujo:** Representa actores externos, procesos, almacenes de datos y flechas que cruzan límites de confianza.
2. **Aplicar STRIDE por flecha:** Pregunta en cada cruce si alguien puede hacerse pasar por otro (S), alterar el dato (T), negar haberlo hecho (R), leer algo privado (I), tumbar el servicio (D) o ganar permisos extra (E).
3. **Asignar mitigaciones concretas:** Cada amenaza hallada se traduce en una tarea verificable (por ejemplo, añadir rate limiting contra fuerza bruta o usar consultas parametrizadas).

#### Glosario del tema
- **Diagrama de Flujo de Datos (DFD):** Mapa visual de cómo entran, se procesan y se almacenan los datos en una aplicación.
- **STRIDE:** Acrónimo creado para clasificar sistemáticamente seis familias de amenazas en cada componente o flujo de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m0` · Archivo/entorno terminal en `~/labs/seguridad/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/seguridad/m0` · Ejecución: `python3 - << 'EOF'`.

Genera una matriz mínima ejecutable de modelado de amenazas en JSON/Python para validar que cada flujo crítico tiene mitigación y prueba asociada:

```bash
python3 - << 'EOF'
amenazas = [
    {"flujo": "POST /login", "stride": "Spoofing + DoS", "riesgo": "Fuerza bruta sin límite", "mitigacion": "Rate limit + scrypt", "verificado": True},
    {"flujo": "GET /pedidos/{id}", "stride": "Information Disclosure", "riesgo": "Lectura de pedido ajeno", "mitigacion": "Filtrar por user_id en SQL", "verificado": True},
    {"flujo": "POST /avatar-url", "stride": "Elevation / Tampering", "riesgo": "SSRF a metadatos", "mitigacion": "Bloquear IPs privadas", "verificado": False},
]

pendientes = [a for a in amenazas if not a["verificado"]]
print(f"Total amenazas: {len(amenazas)} | Pendientes de mitigación: {len(pendientes)}")
for p in pendientes:
    print(" -> Bloqueador:", p["flujo"], "-", p["riesgo"])
EOF
```

> **Salida esperada:** Muestra `Total amenazas: 3 | Pendientes de mitigación: 1` y señala `POST /avatar-url - SSRF a metadatos` como punto pendiente antes de desplegar.

> **Trampa común:** Hacer el modelado de amenazas una sola vez al inicio del proyecto en un PDF olvidado. Cada nueva integración o endpoint cambia el DFD y exige actualizar el modelo.

> **Si algo falla:**
> - **Te cuesta identificar amenazas concretas:** Recorre cada letra de STRIDE únicamente sobre las flechas que cruzan un límite de confianza (por ejemplo, Internet hacia tu API).

> **Dudas frecuentes:**
> - *¿Cuánto tiempo debe tomar un threat model de una funcionalidad nueva?* Entre 20 y 40 minutos en una pizarra o archivo Markdown junto al ticket de diseño antes de implementar.

#### Ejercicio verificable 2
En el acrónimo STRIDE, ¿qué categoría representa el ataque donde un usuario normal logra ejecutar acciones administrativas o acceder a privilegios que no le corresponden?

**Respuesta esperada:** Elevation of Privilege|Escalada de privilegios|E
</details>

### Tema 3: Cómo viaja HTTP frente a HTTPS: TLS, certificados y verificación con curl y OpenSSL · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué HTTP en texto plano expone contraseñas y sesiones en cualquier red Wi-Fi compartida;
- describir el papel de las **Autoridades Certificadoras (CA)** y del **handshake TLS** en HTTPS;
- inspeccionar certificados reales, fechas de validez y versión TLS desde terminal con `curl` y `openssl`.

> **Antes de seguir:** HTTPS no es un protocolo distinto a HTTP; es exactamente el mismo HTTP viajando dentro de un túnel cifrado y autenticado llamado **TLS** (*Transport Layer Security*).

> **Problema real:** Despliegas una API en HTTP plano o desactivas la verificación de certificados en tu cliente (`curl -k` o `rejectUnauthorized: false`) «para que no dé error en local» y ese ajuste llega a producción dejando la conexión abierta a suplantación (*Man-in-the-Middle*).

> **Modelo mental:** HTTP plano es enviar una postal escrita a lápiz: cualquiera que toque el correo puede leerla o borrar una cifra. HTTPS con TLS es meter esa carta en una caja fuerte sellada cuya autenticidad garantiza un notario de confianza (**CA**) antes de intercambiar las llaves temporales de la sesión.

#### Cómo funciona

```mermaid
flowchart LR
  C["Cliente (curl / Navegador)"] -->|"1. ClientHello (TLS 1.3 + SNI)"| S["Servidor HTTPS"]
  S -->|"2. Certificado X.509 + Firma"| C
  C -->|"3. Verifica cadena con CA del sistema"| C
  C <-->|"4. Túnel cifrado simétrico + HTTP"| S
```

1. **Negociación y autenticidad:** El cliente saluda indicando versiones TLS soportadas; el servidor responde enviando su certificado público firmado por una CA confiable.
2. **Verificación de identidad:** El cliente comprueba que el certificado no expiró, coincide con el dominio solicitado (`SAN`) y remonta hasta una CA raíz de su sistema operativo.
3. **Cifrado de sesión:** Ambas partes acuerdan una clave simétrica efímera (con *Forward Secrecy*) para cifrar todo el tráfico HTTP a alta velocidad.

#### Glosario del tema
- **TLS (Transport Layer Security):** Protocolo criptográfico que provee confidencialidad, integridad y autenticación del servidor (y opcionalmente del cliente) sobre TCP.
- **Certificado X.509:** Documento digital que vincula un nombre de dominio con su clave pública y la firma de una Autoridad Certificadora (CA).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Auditoría de seguridad de una API web** · Carpeta `~/labs/seguridad/m0` · Archivo/entorno terminal en `~/labs/seguridad/m0` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/seguridad/m0` · Ejecución: `openssl req -x509 -newkey rsa:2048 -nodes \`.

Genera localmente un par clave privada + certificado autofirmado de laboratorio con OpenSSL e inspecciona sus metadatos (sin conectarte a servidores externos):

```bash
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout /tmp/lab-key.pem -out /tmp/lab-cert.pem \
  -days 30 -subj "/CN=api.local" -addext "subjectAltName=DNS:api.local"
openssl x509 -in /tmp/lab-cert.pem -noout -subject -dates -ext subjectAltName
rm -f /tmp/lab-key.pem /tmp/lab-cert.pem
```

> **Salida esperada:** OpenSSL genera el certificado de prueba e imprime `subject=CN = api.local`, las fechas `notBefore`/`notAfter` y `DNS:api.local`, confirmando qué campos valida todo cliente TLS antes de confiar.

> **Trampa común:** Resolver un error de certificado en pruebas añadiendo `curl -k` (`--insecure`) o deshabilitando la validación TLS en variables de entorno globales (`NODE_TLS_REJECT_UNAUTHORIZED=0`). En lugar de apagar la seguridad, importa tu CA de desarrollo o usa certificados locales válidos.

> **Si algo falla:**
> - **`unknown option -addext` en versiones muy antiguas de LibreSSL/OpenSSL:** Omite `-addext` para pruebas rápidas o instala OpenSSL 3 con Homebrew/apt.

> **Dudas frecuentes:**
> - *¿TLS 1.3 usa el certificado para cifrar cada petición HTTP?* No; el certificado y la criptografía asimétrica solo sirven al inicio para autenticar identidad e intercambiar claves efímeras. Los datos HTTP viajan cifrados con algoritmos simétricos rápidos como AES-GCM o ChaCha20-Poly1305.

#### Ejercicio verificable 3
¿Qué bandera peligrosa de `curl` desactiva la verificación del certificado TLS del servidor y nunca debe usarse en scripts de producción?

**Respuesta esperada:** -k|--insecure
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Cierra tu arranque en seguridad web verificando estos tres puntos:
1. Toma un endpoint de tu proyecto actual y marca con una línea dónde ocurre su **límite de confianza**.
2. Aplica las seis letras de **STRIDE** sobre el flujo de inicio de sesión o registro anotando una mitigación concreta para cada riesgo hallado.
3. Inspecciona con `openssl x509` un certificado local o de desarrollo verificando `subjectAltName` y fecha de expiración.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Documento de modelo de amenazas STRIDE y trazado verificado de un handshake TLS 1.3* en `~/labs/seguridad/m0`. En el [Módulo 1: Contraseñas y sesiones](/curso/seguridad/1) tomarás exactamente esta base para construir **Contraseñas, hashing seguro, sesiones y cookies endurecidas**.
