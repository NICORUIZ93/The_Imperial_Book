# Módulo 3: Fundamentos de web, redes y accesibilidad

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Fundamentos de web, redes y accesibilidad**, comprobando su comportamiento con pruebas reproducibles.

**Al terminar este módulo podrás:**
- trazar el camino desde una URL hasta una respuesta HTTP: nombre, IP, puerto y petición;
- inspeccionar peticiones y respuestas reales con `curl` y leer su código de estado;
- construir una página HTML semántica con un formulario etiquetado y recorrer su DOM;
- dar estilo responsive con CSS y medir el contraste de color con un número;
- auditar una página con un script y dejar evidencia HTTP de que funciona.

**Esquema del módulo:** Tema 1 (de la URL al servidor) → Tema 2 (HTTP) → Tema 3 (HTML, formularios y DOM) →
Tema 4 (CSS y accesibilidad) → Proyecto 3 → Tema 5 (proyecto integrador).

**Qué necesitas saber antes:** usar la terminal y ejecutar un archivo Java con `java Archivo.java` (Módulo 0);
variables, condiciones, bucles, métodos y mapas (Módulo 1). Comprueba `java --version`, `jwebserver --version` y
`curl --version` antes de empezar. `jwebserver` viene con el JDK: si `java` funciona, ya lo tienes.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **De una URL al servidor: red, DNS, IP y puertos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Fundamentos de web, redes y accesibilidad**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En programación e ingeniería web, cada instrucción manipula **datos en memoria**, **flujo de control** o **estado del DOM**. Antes de escribir código, distingue qué parte pertenece al modelo de datos (variables/objetos), qué reglas deciden qué rama ejecutar y cómo se refleja ese estado en la interfaz. En este módulo aplicas exactamente ese principio al trabajar con **Fundamentos de web, redes y accesibilidad**.

**Ficha conceptual (las 5 preguntas clave para Fundamentos de web, redes y accesibilidad):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Fundamentos de web, redes y accesibilidad** dentro de `foundations`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Fundamentos de web, redes y accesibilidad** en proyectos de foundations. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `foundations`. |
| **Por qué se aplica aquí** | Porque dominar **Fundamentos de web, redes y accesibilidad** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Fundamentos de web, redes y accesibilidad**. |


### Tema 1: De una URL al servidor: red, DNS, IP y puertos · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- separar una URL en protocolo, host, puerto, ruta y consulta;
- resolver un nombre a una dirección IP y reconocer cuándo la resolución falla;
- levantar un servidor HTTP local en un puerto y comprobar con `curl` que responde;
- distinguir una conexión rechazada de una respuesta de error del servidor.

**Conceptos clave:** red, cliente y servidor, URL, dirección IP, localhost, DNS, puerto, protocolo, curl

#### El problema
La coordinadora de RutaFlow escribe `http://127.0.0.1:8000/` en el navegador y ve la página de prueba. Su compañero
escribe lo mismo en su equipo y recibe «no se puede conectar». Es la misma URL. ¿Qué pasa entre escribir la dirección
y ver la página, y en qué paso se rompió para él?

#### Conceptos clave
- **red:** conjunto de dispositivos conectados que intercambian datos siguiendo reglas comunes; Internet es una red de redes.
- **cliente y servidor:** el cliente es el programa que inicia una comunicación y pide algo; el servidor es el programa que espera peticiones y responde.

#### CÓMO FUNCIONA
Abrir una URL son cuatro pasos. El cliente separa la URL en sus partes. Luego resuelve el nombre del host a una IP
con DNS. Después se conecta a esa IP en el puerto indicado. Solo si alguien escucha ahí, envía la petición y espera
la respuesta. Cada paso puede fallar con un mensaje distinto, y ese mensaje te dice dónde buscar.

```mermaid
flowchart LR
    URL["URL<br/>http://host:8000/ruta"] --> PARTES["1. separar partes"]
    PARTES --> DNS{"2. ¿el nombre<br/>tiene IP?"}
    DNS -->|no| E1["UnknownHostException:<br/>nombre desconocido"]
    DNS -->|sí| CONN{"3. ¿alguien escucha<br/>en IP:puerto?"}
    CONN -->|no| E2["curl: (7)<br/>conexión rechazada"]
    CONN -->|sí| PET["4. petición y respuesta"]
```

#### Problema resuelto 1.1
Descompón la URL de un envío de RutaFlow y averigua a qué IP apunta cada nombre de host.

**Razonamiento:**
1. La URL ya trae el protocolo, el host, el puerto y la ruta; solo hay que separarlos.
2. La clase `URI` de Java hace esa separación sin que escribas reglas a mano.
3. Para pasar de nombre a IP se pregunta al sistema con `InetAddress.getByName`; si el nombre no existe, falla.

```java
// PartesUrl.java — separa una URL en sus partes
void main() {
    URI url = URI.create("http://127.0.0.1:8000/envios/RF-4471?formato=json");

    IO.println("protocolo: " + url.getScheme());
    IO.println("host:      " + url.getHost());
    IO.println("puerto:    " + url.getPort());
    IO.println("ruta:      " + url.getPath());
    IO.println("consulta:  " + url.getQuery());
}
```

```text
$ java PartesUrl.java
protocolo: http
host:      127.0.0.1
puerto:    8000
ruta:      /envios/RF-4471
consulta:  formato=json
```

```java
// Resolver.java — pregunta al sistema qué IP corresponde a un nombre
import java.net.InetAddress;
import java.net.UnknownHostException;

void main() {
    for (String nombre : List.of("localhost", "rutaflow.invalid")) {
        try {
            InetAddress ip = InetAddress.getByName(nombre);
            IO.println(nombre + " -> " + ip.getHostAddress());
        } catch (UnknownHostException error) {
            IO.println(nombre + " -> sin respuesta: " + error.getMessage());
        }
    }
}
```

```text
$ java Resolver.java
localhost -> 127.0.0.1
rutaflow.invalid -> sin respuesta: rutaflow.invalid: Name or service not known
```

**Explicación por partes.**
- `PartesUrl.java`, línea 3: `URI.create` analiza el texto y devuelve un objeto con un método por cada parte de la URL. `URI` está en `java.net`, que los archivos compactos importan solos.
- `PartesUrl.java`, líneas 5–9: `getScheme` es el protocolo, `getHost` el host y `getPort` el puerto ya convertido a número.
- `Resolver.java`, líneas 2–3: `InetAddress` y `UnknownHostException` se importan a mano para que se vea de dónde vienen.
- `Resolver.java`, línea 8: `getByName` pide al sistema la IP del nombre; el sistema consulta su archivo de hosts y el DNS.
- `Resolver.java`, líneas 10–11: `.invalid` es un dominio reservado que nunca existe; la excepción `UnknownHostException` lo confirma. El texto del mensaje lo pone tu sistema operativo y puede cambiar en Windows o macOS.

La misma consulta existe como comando. `getent hosts localhost` imprime `127.0.0.1       localhost` en Linux.
Con un nombre inexistente no imprime nada y termina con código de salida `2`. En Windows y macOS el comando
equivalente es `nslookup`; con conexión a Internet, `nslookup ejemplo.com` lista la IP en la línea `Address`.

`curl` hace la misma resolución antes de conectarse. Si el nombre no existe, se detiene en el paso 2:

```text
$ curl -i http://rutaflow.invalid:8000/
curl: (6) Could not resolve host: rutaflow.invalid
```

#### Problema resuelto 1.2
Levanta un servidor local en el puerto 8000, pídele la página con `curl` y provoca a propósito una conexión rechazada.

**Razonamiento:**
1. El JDK trae un servidor de archivos: `jwebserver` sirve la carpeta actual. `-p 8000` elige el puerto.
2. `-b 127.0.0.1` lo limita a tu equipo; así nadie de la red puede entrar mientras practicas.
3. Un puerto sin programa escuchando (el 8001) muestra cómo se ve el fallo del paso 3.

Crea la carpeta `ejemplo-url-servidor` con este `index.html`:

```html
<!doctype html>
<html lang="es">
  <head><meta charset="utf-8"><title>Servidor local</title></head>
  <body><main><h1>Servidor Fundamentos activo</h1></main></body>
</html>
```

En una terminal, dentro de la carpeta, arranca el servidor:

```text
$ jwebserver -p 8000 -b 127.0.0.1
Serving /root/ejemplo-url-servidor and subdirectories on 127.0.0.1 port 8000
URL http://127.0.0.1:8000/
```

En **otra** terminal, haz de cliente:

```text
$ curl -i http://127.0.0.1:8000/
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 22:58:39 GMT
Last-modified: Tue, 24 Nov 2026 22:58:37 GMT
Content-type: text/html
Content-length: 173

<!doctype html>
<html lang="es">
  <head><meta charset="utf-8"><title>Servidor local</title></head>
  <body><main><h1>Servidor Fundamentos activo</h1></main></body>
</html>
```

Para ver los pasos 3 y 4 por dentro, pide la conexión en modo detallado (`-v`) y descarta el cuerpo:

```text
$ curl -sv -o /dev/null http://127.0.0.1:8000/
*   Trying 127.0.0.1:8000...
* Connected to 127.0.0.1 (127.0.0.1) port 8000
> GET / HTTP/1.1
> Host: 127.0.0.1:8000
> User-Agent: curl/8.5.0
> Accept: */*
> 
< HTTP/1.1 200 OK
< Date: Tue, 24 Nov 2026 22:58:39 GMT
< Last-modified: Tue, 24 Nov 2026 22:58:37 GMT
< Content-type: text/html
< Content-length: 173
< 
{ [173 bytes data]
* Connection #0 to host 127.0.0.1 left intact
```

Ahora pide un puerto donde no escucha nadie:

```text
$ curl -i http://127.0.0.1:8001/
curl: (7) Failed to connect to 127.0.0.1 port 8001 after 0 ms: Couldn't connect to server
```

**Explicación por partes.**
- La línea `Serving ... on 127.0.0.1 port 8000` confirma la carpeta servida, la IP y el puerto; en tu equipo verás la ruta de tu carpeta. El servidor queda esperando: no devuelve el prompt. Cada petición que reciba aparecerá ahí como una línea de registro, por ejemplo `"GET / HTTP/1.1" 200 -`.
- `Trying 127.0.0.1:8000...` y `Connected to` son el paso 3: la conexión al puerto funcionó.
- Las líneas con `>` son lo que envió el cliente; las líneas con `<`, lo que respondió el servidor. Las leerás en el Tema 2.
- `HTTP/1.1 200 OK` significa «encontré lo que pediste». El `Content-length: 173` coincide con el tamaño de `index.html`. Los nombres de cabecera no distinguen mayúsculas: `Content-length` y `Content-Length` son la misma.
- En el puerto 8001 no hubo respuesta de ningún servidor: el fallo ocurrió antes, en el paso 3.

**Error común.** Arrancar el servidor dos veces en el mismo puerto. El segundo intento termina con
`Error: server config failed: java.net.BindException: Address already in use`. Busca la terminal donde ya corre
el primero o usa otro puerto: `jwebserver -p 8080 -b 127.0.0.1`.

**Error común.** Confundir `curl: (7) Failed to connect ... Couldn't connect to server` con una página no
encontrada. El código 7 dice que nadie respondió en ese puerto. Revisa que el servidor esté corriendo y el puerto
de la URL.

**Buena práctica.** Escribe `-b 127.0.0.1` mientras practicas, aunque hoy `jwebserver` ya use esa dirección por defecto. Con `-b 0.0.0.0` el servidor acepta conexiones de toda
tu red y expone los archivos de la carpeta a cualquiera conectado.

**Prevenir errores.** Ante un fallo, recorre los pasos en orden: ¿el nombre resuelve?, ¿el puerto responde?, ¿qué
código devolvió? Cada pregunta descarta una causa antes de tocar el código.

#### Checkpoint 1.1
El compañero de la coordinadora abrió `http://127.0.0.1:8000/` en su propio equipo y vio «no se puede conectar».
¿En qué paso falló y por qué?

Respuesta: en el paso 3, la conexión. `127.0.0.1` siempre apunta al equipo que hace la petición. En el equipo del
compañero no hay ningún servidor escuchando en el puerto 8000.

#### Vista previa visual 1: HTML semántico + Box Model (`border-box`) + Flexbox y Grid

Observa cómo un marcado limpio (`<header>`, `<main>`, `<article>`, `<button>`) combinado con `box-sizing: border-box` y **CSS Grid** se adapta automáticamente sin romper medidas:

```preview
<style>
  .page { display: grid; gap: 12px; }
  header { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
  article { background: var(--card); border: 2px solid var(--border); border-radius: 8px; padding: 12px; }
  article h4 { margin: 0 0 4px; font-size: 14px; }
  article p { margin: 0 0 8px; font-size: 12px; opacity: .85; }
  .tag { display: inline-block; font-size: 11px; padding: 2px 7px; border-radius: 99px; background: var(--accent); color: #fff; }
  .toggle { border: 1px solid var(--accent); background: transparent; color: var(--fg); padding: 4px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; }
  .debug article { outline: 2px dashed #f59e0b; outline-offset: 2px; }
</style>
<div class="page" id="demo">
  <header>
    <strong>Tienda Aurora · Seguimiento</strong>
    <button class="toggle" id="btn">Mostrar cajas (Box Model)</button>
  </header>
  <main class="cards">
    <article><h4>Guía #RF-104</h4><p>En reparto local</p><span class="tag">A tiempo</span></article>
    <article><h4>Guía #RF-108</h4><p>Bodega central</p><span class="tag">Empacado</span></article>
    <article><h4>Guía #RF-112</h4><p>Entregado 14:20</p><span class="tag">Completo</span></article>
  </main>
</div>
<script>
  const demo = document.getElementById('demo');
  document.getElementById('btn').onclick = () => demo.classList.toggle('debug');
</script>
```

#### Vista previa visual 2: Formulario accesible con `<label>`, foco visible y validación nativa

```preview
<style>
  form { display: grid; gap: 8px; max-width: 320px; background: var(--card); padding: 12px; border: 1px solid var(--border); border-radius: 8px; }
  label { font-size: 12px; font-weight: 600; display: block; margin-bottom: 3px; }
  input { width: 100%; padding: 6px 8px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--fg); }
  input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  button { background: var(--accent); color: #fff; border: 0; padding: 7px 12px; border-radius: 6px; cursor: pointer; font-weight: 600; }
  .msg { font-size: 12px; min-height: 18px; }
</style>
<form id="f" novalidate>
  <div>
    <label for="guia">Número de guía (ej. RF-2026)</label>
    <input id="guia" name="guia" required pattern="RF-[0-9]{4}" placeholder="RF-1045" aria-describedby="ayuda" />
  </div>
  <button type="submit">Consultar envío</button>
  <div id="ayuda" class="msg" role="status" aria-live="polite"></div>
</form>
<script>
  const f = document.getElementById('f'), msg = document.getElementById('ayuda');
  f.onsubmit = (e) => {
    e.preventDefault();
    const val = f.guia.value.trim();
    msg.textContent = /^RF-\d{4}$/.test(val)
      ? '✓ Guía ' + val + ' válida: estado En tránsito.'
      : '⚠ Formato requerido: RF- seguido de 4 dígitos (ej. RF-1045).';
  };
</script>
```

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Prepara la carpeta
Crea la carpeta y entra en ella:

```bash
mkdir ejemplo-url-servidor
cd ejemplo-url-servidor
```

Guarda dentro el `index.html` del Problema resuelto 1.2.

#### Paso 2 · Arranca el servidor
Ejecuta `jwebserver -p 8000 -b 127.0.0.1`. Deja esa terminal abierta: es tu servidor.

#### Paso 3 · Pide la página como cliente
En otra terminal ejecuta `curl -i http://127.0.0.1:8000/`. Debes ver `HTTP/1.1 200 OK` y el HTML de tu archivo.

#### Paso 4 · Rompe y diagnostica
Pide `http://127.0.0.1:8001/` y anota el código de `curl`. Luego detén el servidor con Ctrl + C y repite el Paso 3.
Las dos veces debes ver `curl: (7)`.

#### Paso 5 · Resuelve nombres
Ejecuta `java Resolver.java` y cambia la lista para probar `localhost` y un nombre inventado terminado en `.invalid`.

#### Resumen
- Una **URL** reúne **protocolo**, host, **puerto**, ruta y consulta: dice a quién preguntar, por dónde y qué pedir.
- El **DNS** traduce nombres a una **dirección IP**; si el nombre no existe, falla antes de cualquier conexión.
- **localhost** (`127.0.0.1`) es siempre el propio equipo; no sirve para compartir tu servidor.
- Un **servidor** escucha en un puerto; el **cliente** se conecta y envía la petición.
- `curl: (7)` significa «nadie escucha»; una respuesta con código, aunque sea de error, significa que el servidor sí respondió.
- **curl** muestra la conversación completa con `-i` (cabeceras) y `-v` (detalle de la conexión).

#### Ejercicio verificable 1
Básico. Cambia la URL de `PartesUrl.java` por `https://rutaflow.test/envios?pagina=2` y predice la salida antes de ejecutar.

Respuesta esperada: protocolo `https`, host `rutaflow.test`, puerto `-1`, ruta `/envios`, consulta `pagina=2`.
El puerto sale `-1` porque la URL no lo escribe; `-1` es la forma de `URI` de decir «sin puerto». El cliente usará
el 443, el de HTTPS por defecto.

#### Ejercicio verificable 2
Intermedio. Arranca el servidor en el puerto 8080. ¿Qué URL debes pedir con `curl` y qué pasa si pides la del 8000?

Respuesta esperada: `curl -i http://127.0.0.1:8080/` devuelve `200 OK`. La del 8000 devuelve
`curl: (7) Failed to connect to 127.0.0.1 port 8000 ...`, porque ya nadie escucha ahí.

#### Ejercicio verificable 3
Reto. Agrega a `Resolver.java` un tercer nombre, `127.0.0.1`. ¿Falla o devuelve algo? Explica por qué.

Respuesta esperada: devuelve `127.0.0.1 -> 127.0.0.1`. Si el texto ya es una IP, no hace falta resolver nada y el
método la devuelve tal cual.

#### En el trabajo
Cuando un servicio «no carga», el primer diagnóstico en un equipo de soporte sigue este mismo orden. Primero se
revisa si el dominio resuelve, luego si el puerto responde y por último qué código devuelve. Los mensajes `Could not
resolve host` y `Couldn't connect to server` de `curl` aparecen a diario en tickets y en registros de despliegue.

</details>

### Tema 2: HTTP como contrato observable · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- leer línea por línea una petición y una respuesta HTTP capturadas con `curl -v`;
- elegir el método HTTP correcto para listar, consultar y crear un recurso;
- interpretar los códigos de estado 200, 201, 400, 404, 405 y 500;
- explicar por qué un 404 es una respuesta válida y un `curl: (52)` no lo es.

**Conceptos clave:** HTTP, petición, método HTTP, cabecera, cuerpo, respuesta, código de estado, JSON, API, idempotencia

#### El problema
La app móvil de RutaFlow consulta el estado de un envío y crea envíos nuevos. El equipo móvil pregunta: «¿qué
tenemos que enviar exactamente y qué nos van a devolver si la guía no existe?». En el Tema 1 viste que el servidor
responde. Ahora necesitas un **acuerdo escrito** sobre qué se pide y qué se responde.

#### Conceptos clave
- **HTTP:** protocolo de transferencia de hipertexto; protocolo de texto en el que el cliente envía una petición y el servidor devuelve una respuesta.
- **petición:** mensaje que el cliente envía al servidor: línea de inicio (método, ruta, versión), cabeceras, una línea vacía y un cuerpo opcional.

#### CÓMO FUNCIONA
HTTP es un intercambio de texto con forma fija. El cliente abre la conexión del Tema 1 y escribe la petición. El
servidor lee el método y la ruta, decide qué hacer y escribe la respuesta. El código de estado resume el resultado.
Las cabeceras dicen cómo leer el cuerpo.

```mermaid
sequenceDiagram
    participant C as Cliente (curl)
    participant S as API RutaFlow
    C->>S: GET /envios/RF-101 HTTP/1.1<br/>Host + Accept
    S-->>C: 200 OK<br/>Content-Type: application/json<br/>{"guia": "RF-101", ...}
    C->>S: GET /envios/RF-999
    S-->>C: 404 Not Found<br/>{"error": "Envío no encontrado"}
    C->>S: POST /envios<br/>{"guia": "RF-102"}
    S-->>C: 201 Created<br/>Location: /envios/RF-102
```

#### Problema resuelto 2.1
Escribe una API mínima de envíos que liste, consulte y cree envíos, y que responda con el código correcto en cada caso.

**Razonamiento:**
1. El contrato, antes del código: `GET /envios` → 200 con la lista; `GET /envios/{guia}` → 200 o 404; `POST /envios` → 201 o 400.
2. Todas las respuestas son JSON; un método `responder` arma siempre las mismas cabeceras para no repetirlas.
3. El JDK trae un servidor HTTP en el paquete `com.sun.net.httpserver`: le registras un método que recibe cada
   petición (un `HttpExchange`) y decide según el método HTTP y la ruta.
4. Si el cuerpo del `POST` no es JSON, se responde 400 en lugar de dejar que el programa falle.
5. Java no trae un lector de JSON en su biblioteca estándar. Aquí el JSON se escribe como texto y la guía se
   extrae con una expresión regular; es suficiente para este contrato pequeño. En el curso de Java usarás Jackson.

```java
// ApiEnvios.java — API mínima de envíos de RutaFlow
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final Map<String, String> ENVIOS = new LinkedHashMap<>(Map.of("RF-101", "pendiente"));
final Pattern CAMPO_GUIA = Pattern.compile("\"guia\"\\s*:\\s*\"([^\"]+)\"");

String envioJson(String guia) {
    return "{\"guia\": \"" + guia + "\", \"estado\": \"" + ENVIOS.get(guia) + "\"}";
}

String errorJson(String mensaje, int codigo) {
    return "{\"error\": \"" + mensaje + "\", \"code\": " + codigo + "}";
}

void responder(HttpExchange intercambio, int codigo, String json) throws IOException {
    byte[] cuerpo = json.getBytes(StandardCharsets.UTF_8);
    intercambio.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
    intercambio.sendResponseHeaders(codigo, cuerpo.length);   // línea de estado + cabeceras
    try (var salida = intercambio.getResponseBody()) {
        salida.write(cuerpo);
    }
    IO.println("\"" + intercambio.getRequestMethod() + " " + intercambio.getRequestURI() + "\" " + codigo);
}

void atenderGet(HttpExchange intercambio, String ruta) throws IOException {
    if (ruta.equals("/envios")) {
        List<String> lista = new ArrayList<>();
        for (String guia : ENVIOS.keySet()) lista.add(envioJson(guia));
        responder(intercambio, 200, "[" + String.join(", ", lista) + "]");
    } else if (ruta.startsWith("/envios/")) {
        String guia = ruta.substring("/envios/".length());
        if (ENVIOS.containsKey(guia)) {
            responder(intercambio, 200, envioJson(guia));
        } else {
            responder(intercambio, 404, errorJson("Envío no encontrado", 404));
        }
    } else {
        responder(intercambio, 404, errorJson("Ruta no existe", 404));
    }
}

void atenderPost(HttpExchange intercambio) throws IOException {
    String cuerpo = new String(intercambio.getRequestBody().readAllBytes(), StandardCharsets.UTF_8).strip();
    if (!cuerpo.startsWith("{") || !cuerpo.endsWith("}")) {
        responder(intercambio, 400, errorJson("JSON inválido", 400));
        return;
    }
    Matcher coincidencia = CAMPO_GUIA.matcher(cuerpo);
    coincidencia.find();
    String guia = coincidencia.group(1);
    ENVIOS.put(guia, "pendiente");
    intercambio.getResponseHeaders().set("Location", "/envios/" + guia);
    responder(intercambio, 201, envioJson(guia));
}

void atender(HttpExchange intercambio) throws IOException {
    try {
        String ruta = intercambio.getRequestURI().getPath();
        switch (intercambio.getRequestMethod()) {
            case "GET" -> atenderGet(intercambio, ruta);
            case "POST" -> atenderPost(intercambio);
            default -> {
                intercambio.getResponseHeaders().set("Allow", "GET, POST");
                responder(intercambio, 405, errorJson("Método no permitido", 405));
            }
        }
    } catch (RuntimeException error) {
        IO.println("error atendiendo la petición: " + error);
        intercambio.close();                                  // corta sin responder
    }
}

void main() throws IOException {
    HttpServer servidor = HttpServer.create(new InetSocketAddress("127.0.0.1", 8000), 0);
    servidor.createContext("/", this::atender);
    servidor.start();
    IO.println("API de envíos en http://127.0.0.1:8000/envios");
}
```

Ejecuta `java ApiEnvios.java` en una terminal. Imprime `API de envíos en http://127.0.0.1:8000/envios` y queda
escuchando en el puerto 8000. En otra terminal, prueba el contrato:

```text
$ curl -i http://127.0.0.1:8000/envios
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 22:59:44 GMT
Content-type: application/json; charset=utf-8
Content-length: 43

[{"guia": "RF-101", "estado": "pendiente"}]
```

```text
$ curl -i http://127.0.0.1:8000/envios/RF-999
HTTP/1.1 404 Not Found
Date: Tue, 24 Nov 2026 22:59:44 GMT
Content-type: application/json; charset=utf-8
Content-length: 46

{"error": "Envío no encontrado", "code": 404}
```

```text
$ curl -i -X POST -H 'Content-Type: application/json' -d '{"guia": "RF-102"}' http://127.0.0.1:8000/envios
HTTP/1.1 201 Created
Date: Tue, 24 Nov 2026 22:59:44 GMT
Content-type: application/json; charset=utf-8
Content-length: 41
Location: /envios/RF-102

{"guia": "RF-102", "estado": "pendiente"}
```

```text
$ curl -i -X POST -d 'guia=RF-103' http://127.0.0.1:8000/envios
HTTP/1.1 400 Bad Request
Date: Tue, 24 Nov 2026 22:59:44 GMT
Content-type: application/json; charset=utf-8
Content-length: 40

{"error": "JSON inválido", "code": 400}
```

```text
$ curl -s -o /dev/null -w '%{http_code}
' -X DELETE http://127.0.0.1:8000/envios/RF-101
405
```

Mientras tanto, la terminal del servidor registra cada petición con su código:

```text
$ java ApiEnvios.java
API de envíos en http://127.0.0.1:8000/envios
"GET /envios" 200
"GET /envios/RF-999" 404
"POST /envios" 201
"POST /envios" 400
"DELETE /envios/RF-101" 405
```

**Explicación por partes.**
- Líneas 2–7: las clases del servidor viven en `com.sun.net.httpserver`; ese paquete no entra en la importación automática de los archivos compactos, así que se importa a mano.
- Línea 9: `ENVIOS` es un mapa en memoria de guía a estado. Si detienes el servidor, los envíos creados se pierden.
- Línea 10: la expresión regular busca `"guia"`, dos puntos y un texto entre comillas; el paréntesis captura ese texto.
- Líneas 20–28: `responder` convierte el texto a bytes UTF-8 (línea 21), pone `Content-Type` (22), escribe la línea de estado y las cabeceras con el tamaño exacto del cuerpo (23) y luego el cuerpo (24–26). La línea 27 escribe el registro.
- Líneas 30–45: `atenderGet` decide por la ruta. Una guía desconocida recibe 404 con un cuerpo JSON que explica el error.
- Líneas 48–52: lee todo el cuerpo; si no parece un objeto JSON, responde 400.
- Línea 57: el 201 trae la cabecera `Location` con la ruta del recurso nuevo.
- Líneas 64–71: el `switch` reparte por método. Cualquier otro método recibe `405` y la cabecera `Allow`, que dice cuáles sí se aceptan.
- Líneas 72–75: si algo falla dentro, el error se imprime en el servidor y la conexión se cierra sin respuesta.
- Líneas 79–81: el servidor escucha en `127.0.0.1:8000`, envía todas las rutas a `atender` y arranca. `this::atender` pasa el método como valor.

#### Problema resuelto 2.2
Observa la petición real que escribe `curl` y comprueba que `GET` es idempotente.

**Razonamiento:**
1. `curl -v` marca con `>` lo que envía y con `<` lo que recibe; ahí se ve el mensaje completo.
2. Para la idempotencia, repite la misma petición dos veces y compara el estado del servidor.

```text
$ curl -sv -o /dev/null http://127.0.0.1:8000/envios/RF-101
*   Trying 127.0.0.1:8000...
* Connected to 127.0.0.1 (127.0.0.1) port 8000
> GET /envios/RF-101 HTTP/1.1
> Host: 127.0.0.1:8000
> User-Agent: curl/8.5.0
> Accept: */*
> 
< HTTP/1.1 200 OK
< Date: Tue, 24 Nov 2026 22:59:44 GMT
< Content-type: application/json; charset=utf-8
< Content-length: 41
< 
{ [41 bytes data]
* Connection #0 to host 127.0.0.1 left intact
```

```text
$ curl -s http://127.0.0.1:8000/envios
[{"guia": "RF-101", "estado": "pendiente"}, {"guia": "RF-102", "estado": "pendiente"}]
$ curl -s http://127.0.0.1:8000/envios
[{"guia": "RF-101", "estado": "pendiente"}, {"guia": "RF-102", "estado": "pendiente"}]
```

**Explicación por partes.**
- `> GET /envios/RF-101 HTTP/1.1` es la línea de inicio: método, ruta y versión.
- `> Host`, `> User-Agent` y `> Accept` son cabeceras que `curl` agrega solo. La línea `> ` vacía cierra la petición.
- Cliente y servidor hablan HTTP/1.1: `left intact` indica que la conexión quedó abierta para reutilizarla en otra petición.
- Las dos consultas a `/envios` dejan el servidor igual: dos `GET` no crean ni borran nada.

**Error común.** Olvidar un campo obligatorio del cuerpo. Con `-d '{"codigo": "RF-104"}'` la expresión regular no
encuentra la guía y la línea 55 falla: la terminal del servidor muestra
`error atendiendo la petición: java.lang.IllegalStateException: No match found`. El cliente no recibe respuesta y ve
`curl: (52) Empty reply from server`. Ese mensaje significa «la conexión se cortó sin respuesta»: revisa el registro
del servidor, no el cliente.

**Buena práctica.** Responde los errores con el código correcto y un cuerpo JSON con la misma forma siempre:
`{"error": "...", "code": 404}`. Los clientes pueden leer el error sin adivinar.

**Prevenir errores.** Escribe el contrato (método, ruta, códigos posibles) antes del código, como en el razonamiento.
Luego prueba cada fila con `curl -i` y compara el código recibido con el acordado.

#### Checkpoint 2.1
¿Por qué `404 Not Found` cuenta como una respuesta válida y `curl: (52) Empty reply from server` no?

Respuesta: el 404 es un mensaje HTTP completo: línea de estado, cabeceras y cuerpo que explican el problema. El
`(52)` significa que el servidor cerró la conexión sin escribir ninguna respuesta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Escribe el contrato
En un archivo `contrato.md`, anota en una tabla: método, ruta, cuerpo de entrada y códigos posibles para listar,
consultar y crear envíos.

#### Paso 2 · Levanta la API
Copia `ApiEnvios.java` en una carpeta nueva y ejecútalo con `java ApiEnvios.java`. Si el puerto 8000 sigue ocupado por el Tema 1, detén ese servidor con Ctrl + C.

#### Paso 3 · Prueba cada fila del contrato
Ejecuta los cinco comandos `curl` del Problema resuelto 2.1. Marca en `contrato.md` si el código coincide.

#### Paso 4 · Mira el mensaje por dentro
Ejecuta `curl -sv -o /dev/null http://127.0.0.1:8000/envios/RF-101` y señala la línea de inicio, las cabeceras y la línea vacía.

#### Paso 5 · Provoca el corte
Envía `-d '{"codigo": "RF-104"}'` y lee la `IllegalStateException` en la terminal del servidor.

#### Resumen
- **HTTP** es un protocolo de texto: una **petición** del cliente y una **respuesta** del servidor.
- La petición lleva **método HTTP**, ruta, **cabeceras** y, a veces, **cuerpo**; la respuesta trae un **código de estado**.
- 2xx es éxito, 4xx error del cliente y 5xx error del servidor; un 404 sigue siendo una respuesta válida.
- **JSON** es el formato de datos más común en una **API**; `Content-Type` anuncia ese formato.
- `GET` es **idempotente**; `POST` no: repetirlo puede crear duplicados.
- `curl: (52)` indica que el servidor cortó sin responder: el error está en el servidor.

#### Ejercicio verificable 1
Básico. Sin ejecutar, di qué código devuelve `curl -i http://127.0.0.1:8000/clientes` contra la API del tema.

Respuesta esperada: `404 Not Found` con el cuerpo `{"error": "Ruta no existe", "code": 404}`, por la rama `else` de las líneas 42–43.

#### Ejercicio verificable 2
Intermedio. Escribe la tabla del contrato para listar, crear, editar y borrar envíos, indicando qué métodos son idempotentes.

Respuesta esperada: listar `GET /envios` (sí); crear `POST /envios` (no); editar `PUT /envios/RF-101` (sí);
borrar `DELETE /envios/RF-101` (sí). En la API del tema, `PUT` y `DELETE` responden `405` porque no están implementados.

#### Ejercicio verificable 3
Reto. Cambia `atenderPost` para que un cuerpo sin `"guia"` responda 400 en lugar de cortar la conexión.

Respuesta esperada: cambia la línea 54 por `if (!coincidencia.find()) {` con
`responder(intercambio, 400, errorJson("Falta la guía", 400));` y `return;` dentro. La misma petición del error común
devuelve `HTTP/1.1 400 Bad Request` y el cuerpo `{"error": "Falta la guía", "code": 400}`.

#### En el trabajo
En una empresa, el contrato de una API se escribe en un documento OpenAPI antes de programar. El equipo móvil y el de
backend lo revisan juntos. Cuando algo falla en producción, `curl -i` es la primera herramienta: muestra si el
problema es del cliente (4xx), del servidor (5xx) o de la red (`curl: (7)`, `curl: (52)`).

</details>

### Tema 3: HTML semántico, formularios y el DOM · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir una página HTML con elementos semánticos (`header`, `main`, `section`) y un formulario;
- asociar cada campo a su `label` y detectar con un script los campos sin nombre;
- dibujar el árbol DOM de una página y seleccionar elementos con `querySelector` y `getElementById`;
- validar un dato del formulario con JavaScript y probar la regla con Node.js.

**Conceptos clave:** HTML, elemento y atributo, HTML semántico, formulario, label, DOM, selector, JavaScript, evento, validación

#### El problema
Un repartidor de RutaFlow usa un lector de pantalla porque tiene baja visión. El formulario de registro le anuncia
«campo de texto, obligatorio», pero no le dice **qué** escribir. Visualmente todo parece correcto. ¿Qué le falta al
HTML para que la página tenga sentido sin verla?

#### Conceptos clave
- **HTML:** lenguaje de marcado de hipertexto; describe la estructura y el significado del contenido de una página con etiquetas.
- **elemento y atributo:** un elemento es una etiqueta de apertura, su contenido y su cierre; un atributo es un par `nombre="valor"` dentro de la apertura que lo configura.

#### CÓMO FUNCIONA
El navegador descarga el HTML con la petición del Tema 2. Luego lo lee de arriba abajo y construye el DOM. El
lector de pantalla, el teclado y JavaScript trabajan sobre ese árbol, no sobre el texto del archivo. Por eso un
`label` bien unido al campo cambia lo que oye el repartidor, aunque en pantalla todo se vea igual.

```mermaid
flowchart LR
    HTML["index.html<br/>(texto)"] --> NAV["navegador<br/>lee y construye"]
    NAV --> DOM["DOM<br/>(árbol)"]
    DOM --> LECTOR["lector de pantalla<br/>nombre de cada campo"]
    DOM --> JS["JavaScript<br/>querySelector + evento submit"]
    DOM --> ENVIO["envío del formulario<br/>GET /?guia=...&prioridad=..."]
```

#### Problema resuelto 3.1
Escribe el formulario de registro de envíos con HTML semántico y comprueba su estructura y sus etiquetas con dos scripts.

**Razonamiento:**
1. La página tiene cabecera, contenido principal y una sección con el formulario: `header`, `main` y `section`.
2. Cada campo necesita `id` (para su `label`) y `name` (para enviarse). La casilla de urgente puede ir envuelta en su `label`.
3. Un archivo `Html.java` encuentra las etiquetas en orden con una expresión regular. Dos programas lo usan: uno
   dibuja el árbol y otro busca campos sin `label`. Es un lector mínimo, suficiente para páginas bien escritas como
   las de este módulo; en proyectos reales se usa una biblioteca como jsoup, que entiende HTML con errores.

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Registrar envío</title>
  </head>
  <body>
    <header><h1>RutaFlow</h1></header>
    <main>
      <section aria-labelledby="nuevo-envio">
        <h2 id="nuevo-envio">Nuevo envío</h2>
        <form id="form-envio" action="/" method="get">
          <label for="guia">Número de guía</label>
          <input id="guia" name="guia" required>
          <label for="prioridad">Prioridad</label>
          <select id="prioridad" name="prioridad">
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
          <label><input id="urgente" name="urgente" type="checkbox" value="si"> Urgente</label>
          <button type="submit">Guardar</button>
          <p id="mensaje" role="alert"></p>
        </form>
      </section>
    </main>
    <script src="validacion.js"></script>
  </body>
</html>
```

Guarda los tres archivos Java siguientes juntos, en la carpeta que contiene a `formulario`:

```java
// Html.java — lector mínimo de etiquetas HTML para los scripts del módulo
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class Html {
    record Etiqueta(String nombre, boolean esCierre, Map<String, String> atributos) {}

    static final Set<String> VACIOS = Set.of("meta", "input", "br", "img", "link");   // etiquetas sin cierre
    private static final Pattern ETIQUETA = Pattern.compile("<(/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>");
    private static final Pattern ATRIBUTO = Pattern.compile("([a-zA-Z-]+)(?:=\"([^\"]*)\")?");

    static List<Etiqueta> etiquetas(String html) {
        List<Etiqueta> resultado = new ArrayList<>();
        Matcher m = ETIQUETA.matcher(html);
        while (m.find()) {
            Map<String, String> atributos = new LinkedHashMap<>();
            Matcher a = ATRIBUTO.matcher(m.group(3));
            while (a.find()) {
                atributos.put(a.group(1), a.group(2) == null ? "" : a.group(2));
            }
            resultado.add(new Etiqueta(m.group(2).toLowerCase(), m.group(1).equals("/"), atributos));
        }
        return resultado;
    }
}
```

```java
// ArbolDom.java — dibuja el árbol de elementos de un archivo HTML
void main(String[] args) throws IOException {
    String html = Files.readString(Path.of(args[0]));
    int nivel = 0;
    for (Html.Etiqueta etiqueta : Html.etiquetas(html)) {
        if (etiqueta.esCierre()) {
            nivel--;
            continue;
        }
        String id = etiqueta.atributos().get("id");
        IO.println("  ".repeat(nivel) + etiqueta.nombre() + (id != null ? "#" + id : ""));
        if (!Html.VACIOS.contains(etiqueta.nombre())) {
            nivel++;
        }
    }
}
```

```text
$ java ArbolDom.java formulario/index.html
html
  head
    meta
    meta
    title
  body
    header
      h1
    main
      section
        h2#nuevo-envio
        form#form-envio
          label
          input#guia
          label
          select#prioridad
            option
            option
            option
          label
            input#urgente
          button
          p#mensaje
    script
```

```java
// RevisarLabels.java — avisa qué campos de un formulario no tienen etiqueta
final Set<String> CAMPOS = Set.of("input", "select", "textarea");

record Campo(String id, boolean envuelto) {}

void main(String[] args) throws IOException {
    String html = Files.readString(Path.of(args[0]));
    boolean dentroDeLabel = false;
    Set<String> nombrados = new HashSet<>();      // ids con <label for="...">
    List<Campo> campos = new ArrayList<>();
    for (Html.Etiqueta etiqueta : Html.etiquetas(html)) {
        Map<String, String> datos = etiqueta.atributos();
        if (etiqueta.nombre().equals("label")) {
            dentroDeLabel = !etiqueta.esCierre();
            if (datos.containsKey("for")) nombrados.add(datos.get("for"));
        } else if (!etiqueta.esCierre() && CAMPOS.contains(etiqueta.nombre()) && !"hidden".equals(datos.get("type"))) {
            campos.add(new Campo(datos.getOrDefault("id", "(sin id)"), dentroDeLabel));
        }
    }

    List<String> sinNombre = new ArrayList<>();
    for (Campo campo : campos) {
        if (!campo.envuelto() && !nombrados.contains(campo.id())) sinNombre.add(campo.id());
    }
    IO.println("campos revisados: " + campos.size());
    for (String id : sinNombre) {
        IO.println("FALTA label: " + id);
    }
    IO.println("resultado: " + (sinNombre.isEmpty() ? "OK" : sinNombre.size() + " sin nombre"));
}
```

```text
$ java RevisarLabels.java formulario/index.html
campos revisados: 3
resultado: OK
```

Ahora reproduce el problema del repartidor. Copia la página como `sin_label.html` y cambia la línea 14 por
`<p>Número de guía</p>`:

```text
$ java RevisarLabels.java sin_label.html
campos revisados: 3
FALTA label: guia
resultado: 1 sin nombre
```

**Explicación por partes.**
- HTML, líneas 9–11: `header`, `main` y `section` dan el papel de cada zona. `aria-labelledby` nombra la sección con el texto de su `h2`.
- HTML, líneas 14–15: `for="guia"` une el rótulo con el campo de `id="guia"`; `required` impide enviar el campo vacío.
- HTML, línea 22: la casilla va envuelta en su `label`, la otra forma válida de unirlos.
- HTML, línea 24: `role="alert"` hace que el lector de pantalla lea en voz alta el texto que aparezca ahí.
- `Html.java`, línea 11: cada etiqueta encontrada es un record con su nombre, si es de cierre (`</...>`) y sus atributos.
- `Html.java`, líneas 14–15: la primera expresión regular reconoce `<nombre ...>` y `</nombre>`; la segunda, cada `atributo="valor"` o atributo suelto como `required`.
- `Html.java`, línea 26: guarda el nombre en minúsculas; `<!doctype html>` no coincide porque empieza con `!`.
- `ArbolDom.java`, línea 2: `main(String[] args)` recibe los argumentos de la terminal; `args[0]` es la ruta del HTML.
- `ArbolDom.java`, líneas 6–14: un cierre sube un nivel; una apertura imprime la etiqueta con su sangría y baja un nivel, salvo las etiquetas sin cierre de `Html.VACIOS`.
- `RevisarLabels.java`, líneas 13–18: anota los `for` de cada `label` y si cada campo está dentro de uno.
- `RevisarLabels.java`, líneas 21–24: un campo sin `label` envolvente y sin `for` que lo nombre es un campo sin nombre.

#### Problema resuelto 3.2
Valida el número de guía antes de enviar: debe tener la forma `RF-` seguida de dígitos. Prueba la regla sin abrir el navegador.

**Razonamiento:**
1. Separa la **regla** (una función pura que recibe texto y devuelve un mensaje) de la **conexión con el DOM**.
2. En el navegador, el evento `submit` llama a la regla; si hay error, cancela el envío y muestra el mensaje.
3. En Node.js no existe `document`; ahí el archivo solo exporta la función para probarla.

```javascript
// validacion.js — revisa la guía antes de enviar el formulario
function validarGuia(texto) {
  const guia = texto.trim();
  if (guia === "") return "Escribe el número de guía.";
  if (!/^RF-\d+$/.test(guia)) return "La guía debe tener la forma RF-123.";
  return "";
}

if (typeof document !== "undefined") {
  const formulario = document.querySelector("#form-envio");
  const campo = document.getElementById("guia");
  const mensaje = document.getElementById("mensaje");
  formulario.addEventListener("submit", (evento) => {
    const error = validarGuia(campo.value);
    if (error) {
      evento.preventDefault();
      mensaje.textContent = error;
      campo.focus();
    }
  });
} else {
  module.exports = { validarGuia };
}
```

```javascript
// prueba_validacion.js — prueba la regla sin abrir el navegador
const { validarGuia } = require("./formulario/validacion.js");

for (const entrada of ["RF-4471", "  RF-12 ", "", "rf-4471", "RF-"]) {
  const error = validarGuia(entrada);
  console.log(JSON.stringify(entrada), "->", error || "válida");
}
```

```text
$ node prueba_validacion.js
"RF-4471" -> válida
"  RF-12 " -> válida
"" -> Escribe el número de guía.
"rf-4471" -> La guía debe tener la forma RF-123.
"RF-" -> La guía debe tener la forma RF-123.
```

Sirve la carpeta `formulario` con `jwebserver -p 8000 -b 127.0.0.1` y simula el envío del formulario con `curl`:

```text
$ curl -I 'http://127.0.0.1:8000/?guia=RF-4471&prioridad=alta&urgente=si'
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 23:00:58 GMT
Last-modified: Tue, 24 Nov 2026 23:00:47 GMT
Content-type: text/html
Content-length: 1056

```

**Explicación por partes.**
- `validacion.js`, líneas 2–7: la regla. `trim()` quita espacios de los extremos; `/^RF-\d+$/` exige `RF-` y al menos un dígito.
- Línea 9: `typeof document` distingue navegador de Node.js.
- Líneas 10–12: dos formas de seleccionar en el DOM: con selector (`querySelector`) y por id (`getElementById`).
- Líneas 13–19: al intentar enviar, si hay error, `preventDefault()` cancela el envío, el mensaje se escribe en `#mensaje` y el foco vuelve al campo.
- Línea 22: en Node.js se exporta la función para que `prueba_validacion.js` la importe con `require`.
- `curl -I` pide solo las cabeceras (método `HEAD`). La ruta lleva los tres campos con `name`, tal como los enviaría el navegador.

En el navegador se observa lo siguiente: con el campo vacío, `required` hace que el propio navegador muestre su
aviso y el evento no llega a la función. Con `rf-4471`, el envío se cancela y debajo del botón aparece «La guía debe
tener la forma RF-123.». Este comportamiento se describe, no se capturó con una herramienta.

**Error común.** Ejecutar en Node.js un archivo que usa `document` sin comprobarlo antes. Node termina con
`ReferenceError: document is not defined`. El mensaje dice que ese nombre no existe fuera del navegador. La línea 9
de `validacion.js` evita el problema.

**Error común.** Olvidar el atributo `name`. El campo se ve y se llena, pero no aparece en la URL enviada.
Si en el registro del servidor falta `guia=...`, revisa el `name` antes que el JavaScript.

**Buena práctica.** Primero HTML semántico y `label`, después JavaScript. Un formulario bien marcado funciona y se
entiende aunque el script no cargue.

**Prevenir errores.** Ejecuta `RevisarLabels.java` cada vez que agregues un campo. Detecta el campo sin nombre antes
de que lo descubra un usuario.

#### Checkpoint 3.1
En el árbol de `ArbolDom.java`, ¿quién es el padre de `input#urgente` y por qué no aparece al mismo nivel que `input#guia`?

Respuesta: su padre es un `label`. La casilla está escrita **dentro** del `label` (línea 22 del HTML), mientras que
`input#guia` es hermano de su `label` y se une a él con `for`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Crea la página
En una carpeta `formulario`, guarda `index.html` y `validacion.js` del tema. En la carpeta de arriba, guarda `Html.java`, `ArbolDom.java` y `RevisarLabels.java`.

#### Paso 2 · Dibuja el árbol
Ejecuta `java ArbolDom.java formulario/index.html` desde la carpeta superior y compara el árbol con el HTML.

#### Paso 3 · Audita las etiquetas
Ejecuta `RevisarLabels.java` sobre la página buena y sobre `sin_label.html`. Debes ver `resultado: OK` y luego `FALTA label: guia`.

#### Paso 4 · Prueba la regla
Ejecuta `node prueba_validacion.js` (comprueba antes `node --version`). Agrega el caso `"RF-12a"` y predice su resultado.

#### Paso 5 · Prueba en el navegador
Sirve la carpeta `formulario` con `jwebserver -p 8000 -b 127.0.0.1`, abre `http://127.0.0.1:8000/` y envía `rf-4471`. Navega con Tab y comprueba que llegas a los cuatro controles.

#### Resumen
- **HTML** describe estructura y significado; cada **elemento** se configura con **atributos**.
- El **HTML semántico** (`header`, `main`, `section`, `button`) da información que el lector de pantalla y el teclado usan.
- Un **formulario** envía solo los campos con `name`; con `method="get"` viajan en la URL.
- Cada campo necesita un **label** unido con `for` o envolviéndolo; un texto cercano no basta.
- El navegador convierte el HTML en el **DOM**; **JavaScript** lo recorre con **selectores** y reacciona a **eventos**.
- La **validación** en el navegador ayuda al usuario; el servidor debe volver a validar.

#### Ejercicio verificable 1
Básico. ¿Qué imprime `node prueba_validacion.js` si agregas la entrada `"RF-12a"` a la lista?

Respuesta esperada: `"RF-12a" -> La guía debe tener la forma RF-123.`, porque `$` exige que después de los dígitos termine el texto.

#### Ejercicio verificable 2
Intermedio. Agrega un campo `<input id="peso" name="peso" type="number">` sin `label` y ejecuta `RevisarLabels.java`.

Respuesta esperada: `campos revisados: 4`, `FALTA label: peso` y `resultado: 1 sin nombre`. Se corrige con
`<label for="peso">Peso (kg)</label>` antes del campo.

#### Ejercicio verificable 3
Reto. Con el formulario servido, escribe la URL que pediría el navegador con guía `RF 44/71` y prioridad alta, sin marcar urgente.

Respuesta esperada: `/?guia=RF+44%2F71&prioridad=alta`. El espacio se codifica como `+` y la barra como `%2F`. Lo
confirma este archivo, que usa la misma codificación de los formularios:

```java
// Codificar.java — codifica campos como los envía un formulario con method="get"
void main() {
    String guia = URLEncoder.encode("RF 44/71", StandardCharsets.UTF_8);
    IO.println("guia=" + guia + "&prioridad=alta");
}
```

`java Codificar.java` imprime `guia=RF+44%2F71&prioridad=alta`. La casilla sin marcar no se envía.

#### En el trabajo
Muchas empresas y entidades públicas deben cumplir normas de accesibilidad web. Las auditorías revisan primero lo de
este tema: campos con nombre, estructura semántica y uso con teclado. En los equipos de frontend, la validación se
escribe como funciones puras con pruebas automáticas, igual que `validarGuia`, y el backend repite la validación.

</details>

### Tema 4: CSS, layout responsive y accesibilidad verificable · Básico · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir reglas CSS y predecir cuál gana con la cascada y la especificidad;
- construir un layout responsive con `grid` y una media query;
- calcular el contraste entre dos colores y decidir con un número si cumple WCAG AA;
- mantener un foco visible para quien navega con teclado.

**Conceptos clave:** CSS, regla CSS, cascada, especificidad, modelo de caja, layout responsive, media query, accesibilidad, contraste, foco visible

#### El problema
La página de tarifas de RutaFlow usa texto gris claro `#CCCCCC` sobre fondo blanco «porque se ve elegante». En el
celular, bajo el sol, los repartidores no la leen. El diseñador dice que «se ve bien». ¿Cómo se decide con un
número, y no a ojo, si un color se puede leer?

#### Conceptos clave
- **CSS:** hojas de estilo en cascada; lenguaje que describe la presentación de un documento HTML: colores, tipografía, tamaños y distribución.
- **regla CSS:** bloque formado por un selector y una lista de declaraciones `propiedad: valor;` entre llaves.

#### CÓMO FUNCIONA
El navegador descarga el HTML y, por cada `<link rel="stylesheet">`, pide la hoja de estilos con otra petición HTTP.
Para cada elemento del DOM busca las reglas cuyos selectores coinciden. Si dos declaraciones compiten, decide la
cascada. Después calcula cajas y posiciones según el ancho de la ventana.

```mermaid
flowchart TD
    DOM["elemento del DOM<br/>button"] --> MATCH["reglas que coinciden<br/>button · button:focus-visible"]
    MATCH --> ESP{"¿distinta<br/>especificidad?"}
    ESP -->|sí| GANA1["gana la más específica<br/>(0,1,1) > (0,0,1)"]
    ESP -->|no| ORDEN["gana la que aparece última"]
    GANA1 --> CAJA["modelo de caja<br/>y layout"]
    ORDEN --> CAJA
    CAJA --> MQ{"¿ventana < 40rem?"}
    MQ -->|sí| MOVIL["aplica @media"]
    MQ -->|no| ESCRITORIO["solo reglas generales"]
```

#### Problema resuelto 4.1
Mide el contraste de tres grises sobre blanco y decide cuáles cumplen WCAG AA para texto normal.

**Razonamiento:**
1. WCAG define la luminancia de un color a partir de sus canales rojo, verde y azul, corregidos por la curva de brillo de la pantalla.
2. El contraste es `(claro + 0.05) / (oscuro + 0.05)`; AA exige al menos 4.5 para texto normal y 3 para texto grande.
3. Se programa la fórmula una vez y se aplica a cada par de colores.

```java
// Contraste.java — calcula el contraste WCAG entre dos colores
double canal(int valor) {
    double c = valor / 255.0;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

double luminancia(String hexColor) {
    int r = Integer.parseInt(hexColor.substring(1, 3), 16);
    int g = Integer.parseInt(hexColor.substring(3, 5), 16);
    int b = Integer.parseInt(hexColor.substring(5, 7), 16);
    return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

double contraste(String colorA, String colorB) {
    double claro = Math.max(luminancia(colorA), luminancia(colorB));
    double oscuro = Math.min(luminancia(colorA), luminancia(colorB));
    return (claro + 0.05) / (oscuro + 0.05);
}

void main() {
    String[][] pares = {{"#CCCCCC", "#FFFFFF"}, {"#767676", "#FFFFFF"}, {"#333333", "#FFFFFF"}};
    for (String[] par : pares) {
        double razon = contraste(par[0], par[1]);
        String veredicto = razon >= 4.5 ? "cumple AA" : "NO cumple AA";
        IO.println(String.format(Locale.ROOT, "%s sobre %s: %.2f:1 -> %s", par[0], par[1], razon, veredicto));
    }
}
```

```text
$ java Contraste.java
#CCCCCC sobre #FFFFFF: 1.61:1 -> NO cumple AA
#767676 sobre #FFFFFF: 4.54:1 -> cumple AA
#333333 sobre #FFFFFF: 12.63:1 -> cumple AA
```

**Explicación por partes.**
- Líneas 8–10: `#CCCCCC` se corta en `CC`, `CC`, `CC` con `substring`; `Integer.parseInt(..., 16)` lee cada par en base 16.
- Línea 3: `/ 255.0` lleva el canal a un número entre 0 y 1; el `.0` obliga a dividir con decimales.
- Línea 4: `canal` deshace la curva de brillo de la pantalla, como indica WCAG; `Math.pow` eleva a 2.4.
- Línea 11: el ojo es más sensible al verde; por eso pesa 0.7152.
- Líneas 15–16: `Math.max` y `Math.min` separan el más claro del más oscuro, así el resultado siempre es mayor o igual a 1.
- Línea 24: el umbral 4.5 es el de AA para texto normal. `#767676` es casi el gris más claro que lo cumple.

#### Problema resuelto 4.2
Da estilo a la página de tarifas: tres tarjetas que se reacomodan según el ancho, colores que cumplen AA y foco visible. Comprueba cuál regla gana.

**Razonamiento:**
1. `box-sizing: border-box` para que los anchos incluyan relleno y borde.
2. `grid` con `auto-fit` y `minmax` reacomoda las tarjetas sin escribir una regla por dispositivo.
3. Colores medidos en 4.1: texto `#333333` y borde `#767676`. El foco usa `#6d5dfc`, que da 4.54:1 sobre blanco.
4. Para predecir qué regla gana, se calcula la especificidad de cada selector.

```html
<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tarifas RutaFlow</title>
    <link rel="stylesheet" href="estilos.css">
  </head>
  <body>
    <main>
      <h1>Tarifas</h1>
      <section class="productos" aria-label="Tarifas por peso">
        <article><h2>Hasta 1 kg</h2><p>8000</p><button type="button">Elegir</button></article>
        <article><h2>Hasta 5 kg</h2><p>12000</p><button type="button">Elegir</button></article>
        <article><h2>Más de 5 kg</h2><p>12000 + 1500 por kg extra</p><button type="button">Elegir</button></article>
      </section>
    </main>
  </body>
</html>
```

```css
:root { font-family: system-ui, sans-serif; }

* { box-sizing: border-box; }

body { margin: 0; line-height: 1.6; color: #333333; background: #FFFFFF; }
main { width: min(70rem, 100% - 2rem); margin-inline: auto; }

.productos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
}

.productos article { padding: 1rem; border: 1px solid #767676; }

button:focus-visible { outline: 3px solid #6d5dfc; outline-offset: 3px; }

@media (max-width: 40rem) {
  body { font-size: 1.125rem; }
}
```

```java
// Especificidad.java — cuenta ids, clases y etiquetas de un selector simple
final Pattern ID = Pattern.compile("#[\\w-]+");
final Pattern CLASE = Pattern.compile("\\.[\\w-]+|:[\\w-]+");
final Pattern ETIQUETA = Pattern.compile("\\b[a-z][\\w-]*");

long contar(Pattern patron, String texto) {
    return patron.matcher(texto).results().count();
}

String especificidad(String selector) {
    long ids = contar(ID, selector);
    long clases = contar(CLASE, selector);
    String sinIdsNiClases = selector.replaceAll("[#.:][\\w-]+", " ");
    long etiquetas = contar(ETIQUETA, sinIdsNiClases);
    return "(" + ids + ", " + clases + ", " + etiquetas + ")";
}

void main() {
    for (String selector : List.of("button", ".boton", "main .productos button", "#enviar", "button:focus-visible")) {
        IO.println(String.format("%-24s -> %s", selector, especificidad(selector)));
    }
}
```

```text
$ java Especificidad.java
button                   -> (0, 0, 1)
.boton                   -> (0, 1, 0)
main .productos button   -> (0, 1, 2)
#enviar                  -> (1, 0, 0)
button:focus-visible     -> (0, 1, 1)
```

Sirve la carpeta `sitio` con `jwebserver -p 8000 -b 127.0.0.1` y confirma que la hoja de estilos llega con su tipo correcto:

```text
$ curl -I http://127.0.0.1:8000/estilos.css
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 23:01:46 GMT
Last-modified: Tue, 24 Nov 2026 23:01:37 GMT
Content-type: text/css
Content-length: 528

```

**Explicación por partes.**
- HTML, línea 5: sin esta `meta viewport` el celular no aplica el layout responsive.
- HTML, línea 7: el navegador hará una segunda petición, `GET /estilos.css`.
- CSS, línea 3: `*` selecciona todos los elementos; todos usan `border-box`.
- CSS, línea 6: `min(70rem, 100% - 2rem)` limita el ancho en pantallas grandes y deja 1rem a cada lado en las pequeñas.
- CSS, líneas 8–12: la cuadrícula crea las columnas de al menos 15rem que quepan; en un celular queda una sola.
- CSS, línea 16: `button:focus-visible` pesa `(0, 1, 1)` y gana a cualquier regla de solo `button`.
- CSS, líneas 18–20: la media query agranda la letra en ventanas de menos de 40rem.
- `Especificidad.java`, líneas 2–4 y 10–15: cuenta ids (`#`), clases y pseudoclases (`.` y `:`) y etiquetas con tres expresiones regulares; `results().count()` cuenta las coincidencias. Solo sirve para selectores simples como estos.

En el navegador se observa: con la ventana ancha, tres tarjetas en fila. Al angostarla pasan a dos columnas y luego
a una; por debajo de 40rem, además, la letra crece. Al pulsar Tab, cada botón muestra un borde morado. Esto se describe; no es una
captura de herramienta.

**Error común.** Escribir mal el nombre de la hoja: `href="estilo.css"`. La página carga sin estilos y no aparece
ningún mensaje en pantalla. `curl -I http://127.0.0.1:8000/estilo.css` revela la causa: `HTTP/1.1 404 Not Found`.

**Error común.** Quitar el contorno con `:focus { outline: none; }`. No hay mensaje de error: el síntoma es que al
pulsar Tab no ves dónde estás. Prueba siempre la página solo con teclado.

**Buena práctica.** Guarda los colores medidos en un solo lugar y anota su contraste junto a cada uno. Así nadie
cambia un color sin volver a medirlo.

**Prevenir errores.** Antes de aprobar un color, ejecuta `Contraste.java` con el par texto y fondo. Si da menos de 4.5:1 para texto normal, no se usa.

#### Checkpoint 4.1
Un enlace tiene dos reglas: `.productos a { color: #767676; }` y `a { color: #333333; }`, esta última escrita después. ¿De qué color se ve?

Respuesta: `#767676`. La primera pesa `(0, 1, 1)` y la segunda `(0, 0, 1)`. La especificidad se compara antes que el
orden, así que la segunda pierde aunque esté después.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Crea la carpeta `sitio`
Guarda `index.html` y `estilos.css` del Problema resuelto 4.2.

#### Paso 2 · Sirve y verifica
Ejecuta `jwebserver -p 8000 -b 127.0.0.1` dentro de `sitio` y comprueba con `curl -I` que `estilos.css` responde `200` con `Content-type: text/css`.

#### Paso 3 · Mide los colores
Ejecuta `Contraste.java`. Agrega el par `{"#999999", "#FFFFFF"}` y anota si cumple.

#### Paso 4 · Prueba el layout
Abre `http://127.0.0.1:8000/` en el navegador y angosta la ventana. Anota en qué momentos cambia el número de columnas.

#### Paso 5 · Prueba el teclado
Recorre la página solo con Tab y Shift + Tab. Cada botón debe mostrar el contorno de foco.

#### Resumen
- **CSS** se escribe en **reglas CSS**: selector y declaraciones `propiedad: valor;`.
- Cuando dos reglas compiten, la **cascada** decide: primero la **especificidad** `(ids, clases, etiquetas)` y después el orden.
- El **modelo de caja** con `border-box` evita que el relleno saque las cajas de su sitio.
- Un **layout responsive** usa `grid`, unidades relativas y **media queries**, más la `meta viewport`.
- La **accesibilidad** se mide: el **contraste** AA para texto normal es al menos 4.5:1.
- El **foco visible** con `:focus-visible` es obligatorio para quien navega con teclado.

#### Ejercicio verificable 1
Básico. Calcula con `Contraste.java` el contraste de `#999999` sobre `#FFFFFF`. ¿Cumple AA para texto normal?

Respuesta esperada: `2.85:1`, no cumple. Tampoco cumple el 3:1 de texto grande.

#### Ejercicio verificable 2
Intermedio. Predice con `Especificidad.java` el peso de `#enviar:focus-visible` y di si gana a `main .productos button`.

Respuesta esperada: `(1, 1, 0)`. Gana, porque tiene un id y `main .productos button` tiene cero `(0, 1, 2)`.

#### Ejercicio verificable 3
Reto. El texto de la página del Tema 5 usa `#17253b` sobre blanco y su foco `#315bcc`. Mide ambos y di si cumplen AA para texto normal.

Respuesta esperada: `#17253b` da 15.39:1 y `#315bcc` da 6.00:1. Los dos cumplen AA para texto normal.

#### En el trabajo
Los equipos de diseño definen una paleta con el contraste ya medido, y nadie usa colores fuera de ella. En revisión
de código es habitual rechazar un `outline: none` sin reemplazo. Las herramientas automáticas, como Lighthouse en
las DevTools del navegador, calculan el mismo contraste de este tema en cada página.

</details>

### Proyecto 3: sitio profesional accesible desde carpeta vacía

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

El proyecto del módulo une los cuatro temas en un sitio pequeño de RutaFlow, construido desde una carpeta vacía y sin
frameworks. La construcción guiada está en el Tema 5. Al terminar debes entregar:

- el sitio servido localmente con `jwebserver`, con HTML semántico y formulario etiquetado;
- un layout que pase de dos columnas a una en pantallas angostas;
- un informe de red con la salida de `curl -I` de cada archivo del sitio y su código de estado;
- una auditoría de teclado: orden de foco, foco visible y resultado de `Auditar.java`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

Sigue los pasos del Tema 5 y guarda las salidas en un archivo `evidencia.txt` dentro de la carpeta del proyecto.

</details>

### Tema 5: Proyecto integrador — sitio de seguimiento accesible · Básico · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- construir desde una carpeta vacía una página de seguimiento con formulario etiquetado y dos columnas adaptables;
- explicar qué hace un servidor de archivos estáticos con la cadena de consulta;
- auditar la página con un script que revisa idioma, título, viewport, encabezados, etiquetas y foco;
- guardar en un archivo la evidencia HTTP y de accesibilidad de que el sitio funciona.

**Conceptos clave:** cadena de consulta, servidor de archivos estáticos, orden de foco, auditoría de accesibilidad, código de salida, evidencia

#### El problema
Los clientes de RutaFlow llaman a preguntar «¿dónde está mi paquete?». La empresa quiere una página donde escriban el
código del envío y consulten. Debe servir en celular, con lector de pantalla y solo con teclado. Además, el jefe pide
**pruebas** de que funciona, no un «a mí me abre». ¿Cómo construyes la página y cómo demuestras que cumple?

#### Conceptos clave
- **cadena de consulta:** parte de la URL después de `?`, formada por pares `nombre=valor` separados por `&`, con los caracteres especiales codificados.
- **servidor de archivos estáticos:** servidor HTTP que responde cada ruta con el archivo correspondiente del disco, sin ejecutar lógica propia.

#### CÓMO FUNCIONA
El proyecto junta los cuatro temas en una sola página. El HTML semántico y el `label` vienen del Tema 3. La cuadrícula
de dos columnas y el foco visible vienen del Tema 4. El servidor y `curl` son los de los Temas 1 y 2. Al final, un
script audita la página y todo queda escrito en un archivo de evidencia.

```mermaid
flowchart LR
    VACIA["carpeta vacía"] --> PAGINA["index.html<br/>HTML + CSS"]
    PAGINA --> SERVIR["http.server<br/>puerto 8000"]
    SERVIR --> CURL["curl -I<br/>200 text/html"]
    PAGINA --> AUDIT["Auditar.java<br/>6 revisiones"]
    CURL --> EVID["evidencia.txt"]
    AUDIT --> EVID
    AUDIT -->|exit 1| CORREGIR["corregir y repetir"]
    CORREGIR --> PAGINA
```

#### Problema resuelto 5.1
Construye la página «Consulta una entrega» con un formulario y una sección de ayuda en dos columnas que pasan a una en pantallas angostas.

**Razonamiento:**
1. Un solo archivo con el CSS en `<style>`: así el proyecto arranca desde una carpeta vacía sin dependencias.
2. Estructura: `main` con el `h1`, y dentro un `div.panel` con el formulario y la sección de ayuda.
3. Colores ya medidos en el Tema 4: texto `#17253b` (15.39:1) y foco `#315bcc` (6.00:1).
4. Por debajo de 40rem, la media query deja una sola columna.

```bash
mkdir seguimiento-html
cd seguimiento-html
```

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Consulta una entrega</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font: 1rem/1.6 system-ui; color: #17253b; }
    main { max-width: 60rem; margin: auto; padding: 1.5rem; }
    .panel { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    label { display: block; }
    input, button { font: inherit; padding: .7rem; max-width: 100%; }
    input { width: 100%; }
    button { margin-top: 1rem; }
    :focus-visible { outline: 3px solid #315bcc; outline-offset: 3px; }
    @media (max-width: 40rem) { .panel { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <main>
    <h1>Consulta una entrega</h1>
    <div class="panel">
      <form action="/" method="get">
        <label for="codigo">Código de envío</label>
        <input id="codigo" name="codigo" required maxlength="30">
        <button type="submit">Consultar</button>
      </form>
      <section aria-labelledby="ayuda">
        <h2 id="ayuda">¿Dónde encuentro el código?</h2>
        <p>Está en el comprobante de tu entrega. Ejemplo: ENV-42.</p>
      </section>
    </div>
  </main>
</body>
</html>
```

Sirve la carpeta con `jwebserver -p 8000 -b 127.0.0.1` y simula una consulta como lo haría el formulario:

```text
$ curl -I 'http://127.0.0.1:8000/?codigo=ENV-42'
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 23:02:34 GMT
Last-modified: Tue, 24 Nov 2026 23:02:21 GMT
Content-type: text/html
Content-length: 1261

```

```text
$ curl -s 'http://127.0.0.1:8000/?codigo=ENV-42' | diff -q - index.html && echo identicos
identicos
```

**Explicación por partes.**
- Líneas 1–6: `doctype`, idioma `es`, codificación, viewport y título: lo mínimo de cualquier página.
- Línea 11: `grid-template-columns: 1fr 1fr` crea dos columnas iguales.
- Línea 16: el foco visible con contraste 6.00:1 sobre el fondo blanco.
- Línea 17: en ventanas de menos de 40rem, una sola columna.
- Líneas 24–28: formulario `get` con `label` unido por `for`; `maxlength="30"` limita lo que se puede escribir.
- Líneas 29–32: la ayuda es una `section` nombrada por su `h2`.
- `diff -q` no encuentra diferencias: el servidor estático ignoró `?codigo=ENV-42` y devolvió el mismo archivo.

#### Problema resuelto 5.2
Audita la página con un script, provoca tres fallos a propósito y guarda la evidencia en un archivo.

**Razonamiento:**
1. Elige revisiones que se puedan comprobar leyendo el HTML: `lang`, título, viewport, un solo `h1`, campos con `label` y foco visible.
2. Recorre las etiquetas con `Html.java`, el lector del Tema 3, y anota lo que encuentras. El texto de `title` y de `style` se toma con una expresión regular aparte.
3. Imprime OK o FALLA por revisión, el orden de foco y termina con código de salida 1 si algo falla.
4. Para comprobar que el auditor detecta fallos, crea `roto.html` sin `lang`, sin `label` y con `outline: none`.

```java
// Auditar.java — revisión automática de accesibilidad básica de una página
final Set<String> ENFOCABLES = Set.of("a", "button", "input", "select", "textarea");
final Set<String> CAMPOS = Set.of("input", "select", "textarea");

String textoDentroDe(String html, String etiqueta) {
    Matcher m = Pattern.compile("<" + etiqueta + "[^>]*>(.*?)</" + etiqueta + ">", Pattern.DOTALL).matcher(html);
    StringBuilder texto = new StringBuilder();
    while (m.find()) texto.append(m.group(1));
    return texto.toString().strip();
}

void main(String[] args) throws IOException {
    String html = Files.readString(Path.of(args[0]));
    String lang = null;
    boolean viewport = false, dentroDeLabel = false;
    int h1 = 0;
    Set<String> conLabel = new HashSet<>();
    List<String> campos = new ArrayList<>(), foco = new ArrayList<>();

    for (Html.Etiqueta e : Html.etiquetas(html)) {
        Map<String, String> a = e.atributos();
        if (e.esCierre()) {
            if (e.nombre().equals("label")) dentroDeLabel = false;
            continue;
        }
        switch (e.nombre()) {
            case "html" -> lang = a.get("lang");
            case "meta" -> viewport |= "viewport".equals(a.get("name"));
            case "h1" -> h1++;
            case "label" -> {
                dentroDeLabel = true;
                conLabel.add(a.get("for"));
            }
            default -> { }
        }
        if (CAMPOS.contains(e.nombre())) {
            String campo = a.getOrDefault("id", "(sin id)");
            campos.add(campo);
            if (dentroDeLabel) conLabel.add(campo);
        }
        if (ENFOCABLES.contains(e.nombre())) {
            foco.add(a.containsKey("id") ? e.nombre() + "#" + a.get("id") : e.nombre());
        }
    }

    String titulo = textoDentroDe(html, "title");
    String css = textoDentroDe(html, "style");
    Map<String, Boolean> revisiones = new LinkedHashMap<>();
    revisiones.put("idioma declarado (lang)", lang != null && !lang.isBlank());
    revisiones.put("título no vacío", !titulo.isEmpty());
    revisiones.put("meta viewport", viewport);
    revisiones.put("exactamente un h1", h1 == 1);
    revisiones.put("todos los campos con label", conLabel.containsAll(campos));
    revisiones.put("foco visible en CSS", css.contains(":focus-visible") && !css.contains("outline: none"));

    int fallas = 0;
    for (var revision : revisiones.entrySet()) {
        IO.println("[" + (revision.getValue() ? "OK" : "FALLA") + "] " + revision.getKey());
        if (!revision.getValue()) fallas++;
    }
    IO.println("orden de foco: " + String.join(" -> ", foco));
    IO.println("resultado: " + (revisiones.size() - fallas) + "/" + revisiones.size() + " revisiones superadas");
    System.exit(fallas > 0 ? 1 : 0);
}
```

Guarda `Auditar.java` y `Html.java` (el del Tema 3) en la carpeta superior. Desde la carpeta superior:

```text
$ java Auditar.java seguimiento-html/index.html
[OK] idioma declarado (lang)
[OK] título no vacío
[OK] meta viewport
[OK] exactamente un h1
[OK] todos los campos con label
[OK] foco visible en CSS
orden de foco: input#codigo -> button
resultado: 6/6 revisiones superadas
$ echo $?
0
```

`roto.html` es una copia con tres cambios: `<html>` sin `lang`, `<p>Código de envío</p>` en lugar del `label` y
`:focus-visible { outline: none; }`.

```text
$ java Auditar.java roto.html
[FALLA] idioma declarado (lang)
[OK] título no vacío
[OK] meta viewport
[OK] exactamente un h1
[FALLA] todos los campos con label
[FALLA] foco visible en CSS
orden de foco: input#codigo -> button
resultado: 3/6 revisiones superadas
$ echo $?
1
```

Con la página buena servida, guarda la evidencia:

```text
$ curl -sI http://127.0.0.1:8000/ > evidencia.txt
$ java ../Auditar.java index.html >> evidencia.txt
$ cat evidencia.txt
HTTP/1.1 200 OK
Date: Tue, 24 Nov 2026 23:02:35 GMT
Last-modified: Tue, 24 Nov 2026 23:02:21 GMT
Content-type: text/html
Content-length: 1261

[OK] idioma declarado (lang)
[OK] título no vacío
[OK] meta viewport
[OK] exactamente un h1
[OK] todos los campos con label
[OK] foco visible en CSS
orden de foco: input#codigo -> button
resultado: 6/6 revisiones superadas
```

**Explicación por partes.**
- Líneas 2–3: los elementos que reciben foco con Tab en esta página y los que son campos de formulario.
- Líneas 5–10: `textoDentroDe` junta el texto entre `<title>` y `</title>` (o `<style>`); `Pattern.DOTALL` deja que `.` cruce saltos de línea.
- Líneas 14–18: el estado de la auditoría: idioma, viewport, cantidad de `h1`, `label` encontrados, campos y orden de foco.
- Líneas 22–25: al cerrar un `label` se sale de él; los demás cierres no cambian nada.
- Líneas 26–35: cada etiqueta de apertura actualiza un dato. `viewport |= ...` lo vuelve verdadero si alguna `meta` lo declara.
- Líneas 36–40: un campo dentro de un `label` cuenta como nombrado.
- Líneas 48–54: las seis revisiones, cada una con un nombre y un resultado verdadero o falso. `LinkedHashMap` conserva el orden en que se agregaron.
- Línea 63: `System.exit(1)` deja el código de salida en 1 si hubo al menos una falla.
- `java ../Auditar.java` funciona desde dentro de la carpeta: Java busca `Html.java` junto a `Auditar.java`, no en la carpeta actual.
- En `evidencia.txt`, `>` crea el archivo y `>>` agrega al final sin borrar lo anterior.

**Error común.** Abrir `index.html` con doble clic y probar el formulario. La barra de direcciones muestra
`file:///...` y no pasa por ningún servidor: no habrá cabeceras ni registro. Sirve la carpeta y entra por
`http://127.0.0.1:8000/`.

**Error común.** Ejecutar `java Auditar.java index.html` desde una carpeta equivocada. Java termina con
`Exception in thread "main" java.nio.file.NoSuchFileException: index.html`. Comprueba con `pwd` dónde estás o pasa la ruta completa.

**Buena práctica.** Guarda en la evidencia el comando, la fecha y la versión además de la salida. Quien la lea
debe poder repetirla y obtener lo mismo.

**Prevenir errores.** Ejecuta `Auditar.java` antes de cada entrega y revisa su código de salida. Si da 1, no se
entrega: primero se corrige.

#### Checkpoint 5.1
`Auditar.java` da 6/6 en la página del tema. ¿Significa eso que la página es accesible para cualquier persona?

Respuesta: no. Significa que pasó esas seis revisiones automáticas. Faltan pruebas manuales: recorrerla con
teclado, escucharla con un lector de pantalla y medir el contraste de cada color.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Parte de una carpeta vacía
Crea `seguimiento-html` y guarda dentro el `index.html` del Problema resuelto 5.1. No necesitas JavaScript ni un framework.

#### Paso 2 · Sirve la página
Ejecuta `jwebserver -p 8000 -b 127.0.0.1` dentro de la carpeta y abre `http://127.0.0.1:8000/`.

#### Paso 3 · Prueba con teclado
Pulsa Tab desde la barra de direcciones. El foco debe ir al campo y luego al botón, con el contorno azul visible.

#### Paso 4 · Audita
Guarda `Auditar.java` y `Html.java` en la carpeta superior y ejecuta el auditor sobre `index.html` y sobre `roto.html`. Comprueba `echo $?` en los dos casos.

#### Paso 5 · Guarda la evidencia
Genera `evidencia.txt` con `curl -sI` y `Auditar.java`, y agrega a mano la fecha y las versiones de `java --version` y `curl --version`.

#### Resumen
- Un **servidor de archivos estáticos** devuelve archivos tal cual e ignora la **cadena de consulta**.
- El **orden de foco** sigue el orden del HTML; escribe el HTML en el orden en que se debe recorrer.
- Una **auditoría de accesibilidad** automática revisa lo que se puede contar; el teclado y el lector de pantalla se prueban a mano.
- El **código de salida** 0 o 1 de `Auditar.java` permite que otros programas decidan si la página pasa.
- La **evidencia** reúne comando, salida, fecha y versión para que cualquiera la repita.

#### Ejercicio verificable 1
Básico. Ejecuta `Auditar.java` sobre el formulario del Tema 3. ¿Qué revisión falla y por qué?

Respuesta esperada: falla solo `foco visible en CSS` y el resultado es `5/6 revisiones superadas`. Esa página no tiene
bloque `<style>` con `:focus-visible`. El orden de foco que muestra es `input#guia -> select#prioridad -> input#urgente -> button`.

#### Ejercicio verificable 2
Intermedio. Ejecuta `Auditar.java` sobre la página de tarifas del Tema 4. Explica por qué falla el foco visible aunque `estilos.css` lo define.

Respuesta esperada: da `5/6` con `[FALLA] foco visible en CSS` y orden `button -> button -> button`. El auditor solo
lee el CSS dentro de `<style>`; no descarga hojas externas. Es un límite del script, no de la página.

#### Ejercicio verificable 3
Reto. Agrega a `revisiones` una séptima comprobación: que la página tenga un elemento `main`.

Respuesta esperada: declara `boolean tieneMain = false;` junto a los demás datos, agrega al `switch` el caso
`case "main" -> tieneMain = true;` y suma `revisiones.put("tiene main", tieneMain);`. La página del tema da `7/7` y la del Tema 4 también tiene `main`.

#### En el trabajo
En un equipo profesional, revisiones como las de `Auditar.java` corren en la integración continua en cada cambio, con
herramientas como axe o Lighthouse. Si el código de salida no es 0, el cambio no se publica. La evidencia con comandos
y salidas es lo que se adjunta en un ticket o en una revisión de código para demostrar que algo funciona.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **De una URL al servidor: red, DNS, IP y puertos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Fundamentos de web, redes y accesibilidad** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un formulario calcula totales sumando precios como texto (`'10' + '5' = '105'`) en lugar de convertir y validar tipos numéricos.

#### Procedimiento recomendado antes de programar (Fundamentos de web, redes y accesibilidad)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Fundamentos de web, redes y accesibilidad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Fundamentos de web, redes y accesibilidad** desde cero en tu carpeta viva, modifica uno de los datos de entrada y comprueba el nuevo resultado en consola o navegador. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** 1. Verifica tu carpeta actual con `pwd` y confirma que estás dentro de tu carpeta viva del curso.
2. Ejecuta el ejemplo base sin errores y cambia un valor concreto (por ejemplo, un texto, número o estado inicial).
3. Vuelve a ejecutar y verifica que la salida o la vista previa refleja exactamente el cambio esperado.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos de web, redes y accesibilidad** para evitar fallos silenciosos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Introduce una validación de borde (entrada vacía, valor `0` o estado inválido) sobre el ejercicio principal de **Fundamentos de web, redes y accesibilidad** para evitar fallos silenciosos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Los fundamentos de ingeniería exigen descomponer el problema en entradas, procesamiento determinista y salidas verificables, usando control de flujo claro, tipos adecuados y pruebas de escritorio.
- **Paso 1 · Desarrollo paso a paso:** 1. Identifica qué entrada puede romper el comportamiento normal (cadena vacía, `null`, `undefined` o número negativo).
2. Agrega una guarda explícita al inicio de la función o componente que devuelva un mensaje o estado seguro.
3. Prueba tanto el caso válido como el caso inválido y confirma que ninguno lanza una excepción sin controlar.
- **Comprobación:** Comprueba el resultado con un caso nominal, un caso vacío/cero y un valor límite.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Extiende la solución de **Fundamentos de web, redes y accesibilidad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Extiende la solución de **Fundamentos de web, redes y accesibilidad** separando la lógica pura de cálculo/estado de la presentación visual y escribe una comprobación automática o paso reproducible que verifique ambos casos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Extrae la transformación de datos a una función pura sin dependencias del DOM.
2. Invoca esa función tanto desde la interfaz como desde un archivo de verificación rápida o prueba unitaria.
3. Confirma con entrada válida y entrada límite que el resultado coincide con lo esperado.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/foundations/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/foundations/4).
