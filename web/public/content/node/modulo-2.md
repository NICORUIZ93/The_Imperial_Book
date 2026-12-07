# Módulo 2: Sistema de archivos y streams

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Sistema de archivos y streams**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **fs/promises frente a callbacks**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Sistema de archivos y streams**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Node.js ejecuta JavaScript fuera del navegador sobre V8 y **libuv**, delegando I/O de red y disco de forma asíncrona no bloqueante. Su modelo brilla en aplicaciones intensivas en entrada/salida siempre que respetes el Event Loop, propagues errores en promesas/streams y gestiones correctamente la contrapresión (*backpressure*). En este módulo aplicas exactamente ese principio al trabajar con **Sistema de archivos y streams**.

**Ficha conceptual (las 5 preguntas clave para Sistema de archivos y streams):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Sistema de archivos y streams** dentro de `node`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Sistema de archivos y streams** en proyectos de node. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `node`. |
| **Por qué se aplica aquí** | Porque dominar **Sistema de archivos y streams** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Sistema de archivos y streams**. |


### Tema 1: fs/promises frente a callbacks · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Elegir conscientemente entre `node:fs/promises` (por defecto en servidores), callbacks clásicos (código heredado) y métodos `*Sync` (solo en scripts CLI o arranque previo a aceptar tráfico).
- Encadenar errores con `{ cause: error }` para conservar el código del sistema operativo (`ENOENT`, `EACCES`) o de parseo (`SyntaxError`) sin perder el contexto de negocio.
- Resolver rutas relativas al módulo actual usando `new URL(..., import.meta.url)` en lugar de depender del directorio de trabajo (`process.cwd()`).

**Problema real:** Un endpoint de lectura de plantillas usa `fs.readFileSync` bajo tráfico concurrente y bloquea el Event Loop en cada petición, disparando la latencia de toda la API; o bien envuelve `readFile` en un `try/catch` que descarta el error original y dificulta distinguir si el archivo no existe o tiene JSON corrupto.

**Modelo mental:** `node:fs/promises` expone el mismo I/O no bloqueante de `libuv` en forma de promesas componibles con `async/await`, permitiendo validar, parsear y propagar causas originales en un solo flujo legible sin congelar el hilo principal.

#### REGLA PRÁCTICA
En código nuevo, usa `fs/promises` con `async`/`await`: se compone directamente con otras operaciones asíncronas sin anidar callbacks ni olvidar comprobar `err`. Usa el callback clásico (`fs.readFile(..., cb)`) solo si mantienes código existente que ya lo usa; usa la versión síncrona (`readFileSync`) exclusivamente fuera del camino de tráfico activo (scripts de arranque, CLIs), porque bloquea el único hilo de Node mientras lee.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import * as fs from "node:fs";
import { readFile } from "node:fs/promises";

// Síncrono: bloquea el hilo; úsalo solo fuera del camino de tráfico activo.
const datos = fs.readFileSync("config.json", "utf8");

// Callback clásico: comprueba err antes de utilizar datosCallback.
fs.readFile("config.json", "utf8", (err, datosCallback) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log(datosCallback);
});

// fs/promises: se compone directamente con async/await.
const datosModernos = await readFile("config.json", "utf8");
```

```bash
mkdir ejemplo-fs-promises
cd ejemplo-fs-promises
npm init -y
mkdir src
```

```json
{
  "port": 3000,
  "maxUploadMb": 25
}
```

```js
import { readFile } from "node:fs/promises";

function validarConfig(valor) {
  if (!Number.isInteger(valor.port) || valor.port < 1 || valor.port > 65_535) {
    throw new Error("config.port debe ser un entero entre 1 y 65535");
  }
  if (!Number.isFinite(valor.maxUploadMb) || valor.maxUploadMb <= 0) {
    throw new Error("config.maxUploadMb debe ser un número positivo");
  }
  return Object.freeze(valor);
}

async function cargarConfig(ruta) {
  try {
    // readFile rechaza la promesa ante errores del sistema de archivos.
    const texto = await readFile(ruta, "utf8");
    return validarConfig(JSON.parse(texto));
  } catch (error) {
    // cause conserva ENOENT, SyntaxError u otra causa original para diagnóstico.
    throw new Error(`No fue posible cargar la configuración desde ${ruta}`, {
      cause: error,
    });
  }
}

try {
  const config = await cargarConfig(new URL("../config.json", import.meta.url));
  console.log("Configuración válida:", config);
} catch (error) {
  console.error(error.message);
  console.error("Causa:", error.cause?.code ?? error.cause?.message);
  process.exitCode = 1;
}
```

```bash
node src/cargar-config.js
```

```json
{
  "maxRetries": 3,
  "timeoutMs": 5000
}
```

> **Trampa común:** Usar rutas relativas como `"./config.json"` en `readFile`; Node las resuelve respecto a `process.cwd()` (desde dónde lanzaste el comando), no respecto al archivo `.js`, por lo que el script falla si lo ejecutas desde otra carpeta. Usa `new URL("../config.json", import.meta.url)`.

#### Ejercicio verificable 1

Si renombras temporalmente `config.json` para que no exista y ejecutas `node src/cargar-config.js`, ¿qué valor imprime `error.cause?.code` y cuál será el código de salida del proceso?

<details>
<summary>Ver solución comentada</summary>

`readFile` rechaza la promesa con un error del sistema operativo cuyo `code` es `"ENOENT"` (*Error NO ENTry*, archivo inexistente). `cargarConfig` lo reenvuelve pasando `{ cause: error }`, el `catch` externo imprime `Causa: ENOENT` y asigna `process.exitCode = 1`, terminando el proceso con código de salida `1`.

</details>

**Respuesta esperada:** Imprime `Causa: ENOENT` y el proceso termina con código de salida `1` (`process.exitCode = 1`).

</details>

### Tema 2: Buffer, Blob y las Web APIs de Node: bytes, codificaciones y código compartido con el navegador · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Distinguir longitud en caracteres UTF-16 (`string.length`) frente a longitud real en bytes UTF-8 (`Buffer.byteLength` / `buffer.length`).
- Convertir datos binarios de ida y vuelta entre `Buffer`, `utf8`, `hex` y `base64` sin corromper caracteres multibyte.
- Interoperar entre `Buffer` y las Web APIs estándar de Node (`Blob`, `Response`, `ArrayBuffer`) para compartir código entre servidor y navegador.

**Problema real:** Un servicio calcula la cabecera `Content-Length` usando `texto.length` en una respuesta JSON con tildes o eñes (`"Calle 26 Ñ"`), truncando el último byte de la respuesta HTTP y rompiendo el `JSON.parse` en el cliente.

**Modelo mental:** JavaScript representa cadenas como texto abstracto (unidades UTF-16), pero la red y el disco solo entienden secuencias de bytes (`Buffer` / `Uint8Array`); una codificación como UTF-8 o Base64 es simplemente el diccionario para traducir entre ambos mundos.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    T["Texto<br/>'Calle 26 Ñ'"] -->|"Buffer.from(utf8)"| B["Buffer<br/>11 bytes"]
    B -->|"toString('base64')"| J["JSON<br/>Q2FsbGUg..."]
    J -->|"Buffer.from(base64)"| B
    B --> L["Blob"]
    L --> R["Response / fetch<br/>igual que en el navegador"]
```

1. **Texto a bytes reales (`Buffer`):** `'Calle 26 Ñ'` tiene 10 caracteres visuales pero ocupa 11 bytes en UTF-8 porque la `Ñ` necesita dos bytes; `Buffer.from(..., 'utf8')` convierte la cadena a su representación binaria exacta en memoria fuera del heap de cadenas de V8.
2. **Transporte seguro en JSON con Base64:** Como JSON no admite bytes crudos, `toString('base64')` los codifica en texto ASCII transportable y `Buffer.from(..., 'base64')` reconstruye los mismos 11 bytes sin pérdida en el destino.
3. **Puente hacia las Web APIs:** Envolver ese `Buffer` en un `Blob` permite pasarlo directamente a `Response` o `fetch` con exactamente la misma interfaz que en el navegador, facilitando compartir lógica entre cliente y servidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { Buffer } from 'node:buffer';

// Un Buffer es una vista de bytes. La "Ñ" ocupa 2 bytes en UTF-8.
const texto = 'Calle 26 Ñ';
const bytes = Buffer.from(texto, 'utf8');
console.log(`caracteres: ${texto.length}, bytes: ${bytes.length}`);
console.log(`hex: ${bytes.subarray(-2).toString('hex')}`);

// Cortar un Buffer por bytes puede partir un carácter.
console.log(`corte malo: ${bytes.subarray(0, bytes.length - 1).toString('utf8')}`);

// Base64 para mandar binario dentro de JSON.
const base64 = bytes.toString('base64');
console.log(`base64: ${base64}`);
console.log(`ida y vuelta: ${Buffer.from(base64, 'base64').toString('utf8')}`);

// Blob y las Web APIs: el mismo código sirve en el navegador.
const blob = new Blob([bytes], { type: 'text/plain' });
console.log(`blob: ${blob.size} bytes, ${blob.type}`);
console.log(`texto del blob: ${await blob.text()}`);
const respuesta = new Response(blob);
console.log(`Response.arrayBuffer: ${(await respuesta.arrayBuffer()).byteLength} bytes`);
```

```bash
cd academia-labs/node/buffers
node buffers.mjs
```

```text
caracteres: 10, bytes: 11
hex: c391
corte malo: Calle 26 �
base64: Q2FsbGUgMjYgw5E=
ida y vuelta: Calle 26 Ñ
blob: 11 bytes, text/plain
texto del blob: Calle 26 Ñ
Response.arrayBuffer: 11 bytes
```

> **Trampa común:** Usar `Base64` como si fuera cifrado o compresión; Base64 no protege ningún secreto (cualquiera lo decodifica) y además aumenta el tamaño del payload en aproximadamente un 33 %.

#### Ejercicio verificable 2

En `buffers.mjs`, ¿por qué `texto.length` vale `10` mientras que `bytes.length` vale `11`, y qué ocurre exactamente cuando `bytes.subarray(0, bytes.length - 1).toString('utf8')` emite el símbolo de reemplazo Unicode?

<details>
<summary>Ver solución comentada</summary>

`'Calle 26 Ñ'` tiene 9 caracteres ASCII (1 byte cada uno) más `'Ñ'`, que en UTF-8 se codifica con 2 bytes (`0xc3 0x91`), sumando 11 bytes. Al quitar el último byte con `subarray(0, 10)`, queda el byte `0xc3` incompleto sin su continuación `0x91`; el decodificador UTF-8 marca esa secuencia inválida con el carácter de reemplazo Unicode `U+FFFD`.

</details>

**Respuesta esperada:** Porque `'Ñ'` ocupa 2 bytes en UTF-8 (`c391`), sumando 11 bytes para 10 caracteres; al recortar el último byte queda `0xc3` huérfano y UTF-8 emite el carácter de reemplazo `U+FFFD`.

</details>

### Tema 3: Streams básicos: Readable, Writable y Transform · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar por qué procesar archivos grandes mediante streams (`Readable`, `Transform`, `Writable`) mantiene el consumo de RAM acotado y constante.
- Implementar un `Transform` personalizado que procese chunks, emita resultados con `this.push(...)` y propague errores de validación mediante `callback(error)`.
- Conectar una cadena de lectura, transformación y escritura de archivos CSV a JSONL usando `pipeline` de `node:stream/promises`.

**Problema real:** Un proceso de importación de manifiestos CSV de 2 GB usa `await readFile("manifiesto.csv", "utf8")` para convertir cada fila a JSON, agotando el límite de memoria del contenedor (`FATAL ERROR: JavaScript heap out of memory`) y tirando abajo el servicio.

**Modelo mental:** Un stream es una cinta transportadora que mueve datos por fragmentos (*chunks*) en vez de esperar a cargar todo el camión en la bodega: `Readable` alimenta la cinta, `Transform` modifica cada pieza al vuelo y `Writable` la deposita en el destino.

#### CÓMO FUNCIONA

`createReadStream` lee bloques acotados (por defecto 64 KB) desde el disco y los pasa al `Transform`. Dentro de `transform(chunk, _encoding, callback)`, el desarrollador procesa el bloque, empuja cero o más fragmentos de salida con `this.push(...)` y llama a `callback()` (o `callback(error)` si falla) para indicar que está listo para el siguiente bloque.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { createReadStream, createWriteStream } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const aMayusculas = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

await pipeline(
  createReadStream("entrada.txt"),
  aMayusculas,
  createWriteStream("salida.txt"),
);
```

```bash
mkdir ejemplo-streams
cd ejemplo-streams
npm init -y
mkdir src
```

```csv
A1,2.5
B2,4
```

```js
import { createReadStream, createWriteStream } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const convertir = new Transform({
  transform(chunk, _encoding, callback) {
    try {
      for (const linea of chunk.toString().split("
").filter(Boolean)) {
        const [id, peso] = linea.split(",");
        const numero = Number(peso);
        if (!id || !Number.isFinite(numero)) {
          throw new Error(`Línea inválida: ${linea}`);
        }
        this.push(JSON.stringify({ id, peso: numero }) + "
");
      }
      callback();
    } catch (error) {
      callback(error);
    }
  },
});

await pipeline(
  createReadStream("datos.csv"),
  convertir,
  createWriteStream("salida.jsonl"),
);
console.log("Conversión completa: revisa salida.jsonl");
```

```bash
node src/convertir.js
```

```jsonl
{"id":"A1","peso":2.5}
{"id":"B2","peso":4}
```

**Trampa común:** Asumir que cada `chunk` de un `createReadStream` coincide con un salto de línea `
`. En archivos reales más grandes que 64 KB, una línea CSV puede quedar partida entre dos chunks; en producción debes guardar el residuo parcial entre chunks y emitirlo en `flush(callback)` (o usar `readline.createInterface`).

#### Ejercicio verificable 3

En `src/convertir.js`, si agregas la línea `C3,no-es-numero` a `datos.csv` y ejecutas `node src/convertir.js`, ¿qué método del `Transform` propaga el fallo hacia `pipeline` y por qué no basta con hacer solo `throw` sin `try/catch` dentro de un `transform` con callback?

<details>
<summary>Ver solución comentada</summary>

`Number("no-es-numero")` es `NaN`, por lo que `!Number.isFinite(numero)` lanza `Error("Línea inválida: C3,no-es-numero")`. El bloque `catch (error)` llama a `callback(error)`, que es la vía estándar para notificar un fallo al stream y que `pipeline` rechace su promesa cerrando toda la cadena. Un `throw` sin `try/catch` en un método basado en callbacks no es atrapado limpiamente por la máquina de estados del stream y puede dejar recursos abiertos o lanzar una excepción no controlada.

</details>

**Respuesta esperada:** El bloque `catch` invoca `callback(error)` para que el stream emita el error y `pipeline` aborte y cierre la cadena; un `throw` sin capturar dentro de un `transform` basado en callback rompe el contrato del stream.

</details>

### Tema 4: Compresión con zlib: gzip y Brotli por streams · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Comprimir y descomprimir archivos en streaming usando `createGzip()` y `createGunzip()` de `node:zlib` sin cargar el archivo completo en RAM.
- Comparar el ratio de compresión y el coste de CPU entre `gzip` y `Brotli` para datos textuales repetitivos (CSV, JSON, logs).
- Verificar integridad de ida y vuelta comprobando que el archivo descomprimido coincide en tamaño y contenido con el original.

**Problema real:** Un servicio de reportes logísticos almacena y transfiere exportaciones CSV de cientos de megabytes sin comprimir, disparando costos de ancho de banda y almacenamiento, o bien usa `gzipSync` en el hilo principal congelando el servidor durante segundos.

**Modelo mental:** Los compresores de `node:zlib` son streams `Transform` nativos respaldados por el *thread pool* de `libuv`: los enchufas en medio de un `pipeline` entre un archivo (o respuesta HTTP) y el destino, reduciendo drásticamente el volumen en disco o red con memoria constante.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["posiciones.csv<br/>134 KB"] --> G["createGzip()"]
    G --> Z["posiciones.csv.gz"]
    Z --> U["createGunzip()"]
    U --> C["copia.csv<br/>idéntica"]
```

1. **Compresión incremental por chunks:** Al encadenar `posiciones.csv` (134 KB) hacia `zlib.createGzip()`, Node no carga todo el archivo en RAM; lee bloques pequeños, los comprime al vuelo en el *thread pool* de `libuv` y escribe `posiciones.csv.gz`.
2. **Descompresión simétrica:** En el paso inverso, `zlib.createGunzip()` lee el flujo comprimido bloque a bloque y reconstruye `copia.csv` con exactamente los mismos bytes que el original.
3. **Causa y efecto en escala:** Como la memoria consumida depende del tamaño del búfer del stream y no del peso del CSV, el mismo flujo comprime tanto 134 KB como varios gigabytes sin provocar un *Out Of Memory*.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { createReadStream, createWriteStream } from 'node:fs';
import { stat, writeFile } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { createGzip, createGunzip, brotliCompressSync, gzipSync } from 'node:zlib';

// Un registro repetitivo, como los de posiciones de RutaFlow.
const lineas = Array.from({ length: 5000 }, (_, i) => `ENV-${i % 50},4.65,-74.05,EN_RUTA`).join('
');
await writeFile('posiciones.csv', lineas);

// Comprimir por streams: no carga el archivo entero en memoria.
await pipeline(createReadStream('posiciones.csv'), createGzip(), createWriteStream('posiciones.csv.gz'));

const original = (await stat('posiciones.csv')).size;
const gzip = (await stat('posiciones.csv.gz')).size;
console.log(`original: ${original} bytes`);
console.log(`gzip: ${gzip} bytes (${Math.round((gzip / original) * 100)} %)`);
console.log(`brotli: ${brotliCompressSync(lineas).length < gzipSync(lineas).length ? 'más pequeño que gzip' : 'no mejora a gzip'}`);

// Descomprimir y comprobar que no se perdió nada.
await pipeline(createReadStream('posiciones.csv.gz'), createGunzip(), createWriteStream('copia.csv'));
console.log(`copia idéntica: ${(await stat('copia.csv')).size === original}`);
```

```bash
cd academia-labs/node/compresion
node comprimir.mjs
```

```text
original: 133999 bytes
gzip: 901 bytes (1 %)
brotli: más pequeño que gzip
copia idéntica: true
```

**Trampa común:** Usar `gzipSync` o `brotliCompressSync` dentro de una ruta HTTP en lugar de sus equivalentes en streaming (`createGzip()`, `createBrotliCompress()`); las variantes `*Sync` bloquean el único hilo de V8 durante toda la compresión.

#### Ejercicio verificable 4

En `comprimir.mjs`, ¿por qué `posiciones.csv` (133 999 bytes) se comprime hasta ~901 bytes (1 % del tamaño original), y qué pasaría con ese porcentaje si el archivo contuviera 134 KB de bytes aleatorios generados con `crypto.randomBytes`?

<details>
<summary>Ver solución comentada</summary>

`posiciones.csv` contiene 5 000 líneas muy repetitivas (`ENV-0..49,4.65,-74.05,EN_RUTA`), por lo que el algoritmo DEFLATE encuentra patrones repetidos y los reemplaza por referencias cortas. En cambio, 134 KB de datos verdaderamente aleatorios tienen entropía máxima (sin patrones repetidos), por lo que `gzip` no puede reducirlos y el archivo `.gz` resultante sería ligeramente **más grande** que el original debido a las cabeceras y sumas de verificación de gzip.

</details>

**Respuesta esperada:** Porque el CSV tiene altísima redundancia repetitiva; con bytes aleatorios (`randomBytes`) no hay patrones que comprimir y el archivo `.gz` quedaría de tamaño igual o ligeramente mayor al original por las cabeceras.

</details>

### Tema 5: Backpressure: write() y el evento drain · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Explicar qué indica el valor booleano retornado por `writable.write(chunk)` respecto al `highWaterMark` del búfer interno.
- Implementar control manual de contrapresión esperando el evento `"drain"` antes de continuar escribiendo datos a un destino lento.
- Observar cómo respetar *backpressure* mantiene estable la memoria residente (`process.memoryUsage().rss`) incluso cuando el productor es mucho más rápido que el consumidor.

**Problema real:** Un servidor lee millones de filas de base de datos y llama `res.write(fila)` en un bucle sin revisar su valor de retorno mientras el cliente descarga por una red móvil lenta; Node acumula gigabytes en el búfer de escritura hasta que el contenedor muere por OOM (*Out Of Memory*).

**Modelo mental:** `backpressure` es el semáforo de flujo entre un productor rápido y un consumidor lento: cuando `write()` devuelve `false`, el búfer alcanzó su marca alta (`highWaterMark`) y debes detenerte hasta que el consumidor vacíe el búfer y encienda la luz verde emitiendo `"drain"`.

#### CÓMO FUNCIONA
```mermaid
sequenceDiagram
    participant R as Readable rápido
    participant B as Búfer
    participant W as Writable lento
    R->>B: write(chunk)
    B-->>R: false: pausa
    W->>B: consume
    B-->>R: drain: reanuda
```

1. **Saturación del búfer interno:** Cuando el `Readable` produce datos más rápido de lo que el `Writable` puede vaciarlos a disco o red, `write(chunk)` supera el `highWaterMark` del búfer y devuelve `false` como señal de alerta.
2. **Pausa coordinada (backpressure):** Al recibir `false`, el productor deja de leer o escribir nuevos chunks; si ignorara ese retorno, el búfer crecería sin límite hasta agotar la memoria del proceso Node.
3. **Reanudación con `drain`:** En cuanto el `Writable` termina de consumir los bytes acumulados y el búfer se libera, emite el evento `drain`, indicando al `Readable` que ya es seguro reanudar el flujo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { Writable } from "node:stream";

const destino = new Writable({
  highWaterMark: 2,
  write(chunk, _encoding, callback) {
    setTimeout(callback, 20);
  },
});

const puedeContinuar = destino.write("dato");
if (!puedeContinuar) {
  await new Promise((resolve) => destino.once("drain", resolve));
}
```

```bash
mkdir ejemplo-backpressure
cd ejemplo-backpressure
npm init -y
mkdir src
```

```js
import { Writable } from "node:stream";

let recibidos = 0;
const lento = new Writable({
  highWaterMark: 2,
  write(chunk, _encoding, callback) {
    setTimeout(() => {
      recibidos += 1;
      callback();
    }, 20);
  },
});

for (let i = 0; i < 10; i += 1) {
  const puedeContinuar = lento.write(`paquete-${i}`);
  console.log({ i, puedeContinuar });
  if (!puedeContinuar) {
    await new Promise((resolve) => lento.once("drain", resolve));
  }
}

lento.end(() => console.log("Procesados:", recibidos));
```

```bash
node src/medir.js
```

```js
import { once } from "node:events";
import { Writable } from "node:stream";

class DestinoLento extends Writable {
  _write(chunk, _encoding, callback) {
    setTimeout(() => {
      console.log("Consumido:", chunk.toString().trim());
      callback();
    }, 15);
  }
}

const destino = new DestinoLento({ highWaterMark: 12 });
let pausas = 0;

for (let indice = 1; indice <= 8; indice += 1) {
  const puedeContinuar = destino.write(`dato-${indice}
`);
  if (!puedeContinuar) {
    pausas += 1;
    console.log("Pausa: búfer lleno; esperando drain");
    await once(destino, "drain");
  }
}

destino.end();
await once(destino, "finish");
console.log({ pausas, rssMb: Math.round(process.memoryUsage().rss / 1024 / 1024) });
```

**Trampa común:** Registrar `destino.on("drain", ...)` dentro de un bucle en lugar de `destino.once("drain", ...)` o `once(destino, "drain")`; usar `.on()` acumula un listener nuevo en cada pausa y dispara advertencias de `MaxListenersExceededWarning` y fugas de memoria.

#### Ejercicio verificable 5

En `DestinoLento` con `highWaterMark: 12`, ¿qué ocurriría si cambiaras `if (!puedeContinuar)` por `await once(destino, "drain")` incondicional en cada iteración del bucle, incluso cuando `write()` devuelve `true`?

<details>
<summary>Ver solución comentada</summary>

Si `write()` devuelve `true` (porque el búfer no superó `highWaterMark`), el stream **nunca emite** el evento `"drain"`. Esperar `await once(destino, "drain")` incondicionalmente dejaría el proceso colgado esperando un evento que jamás llegará (o terminaría prematuramente sin completar el bucle al quedar sin referencias activas en el Event Loop).

</details>

**Respuesta esperada:** El bucle quedaría bloqueado esperando un evento `"drain"` que nunca se emite cuando `write()` devolvió `true`.

</details>

### Tema 6: pipeline() para componer streams de forma segura · Intermedio · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:
- Componer cadenas de streams con `pipeline()` de `node:stream/promises` para propagar errores, gestionar *backpressure* y cerrar descriptores automáticamente.
- Explicar por qué `source.pipe(dest)` por sí solo provoca fugas de descriptores de archivo cuando falla un stream intermedio.
- Implementar limpieza explícita de archivos parciales (`rm(..., { force: true })` o escritura temporal + `rename`) cuando un `pipeline` falla a mitad del proceso.

**Problema real:** Un servicio encadena `readStream.pipe(transform).pipe(writeStream)`; cuando el `Transform` falla por una línea corrupta, el `readStream` y el `writeStream` quedan abiertos fugando descriptores de archivo (`EMFILE: too many open files`) y dejando un archivo destino corrupto a medio escribir.

**Modelo mental:** `pipeline()` es el supervisor transaccional de la tubería de streams: coordina el *backpressure*, destruye ordenadamente todos los streams si cualquiera falla o se cancela, y te devuelve una sola `Promise` para decidir qué hacer con el archivo de salida parcial.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
  Input[Archivo de entrada] --> Validate[Transform valida y convierte]
  Validate --> Temp[Escritura temporal]
  Temp -->|pipeline completa| Publish[Publicar con rename]
  Validate -. error o abort .-> Cleanup[Borrar salida temporal]
```

1. **Flujo seguro hacia archivo temporal:** `stream/promises.pipeline()` conecta la lectura del archivo de entrada con el `Transform` de validación y escribe el resultado en un archivo temporal, gestionando automáticamente el *backpressure* entre etapas.
2. **Publicación atómica al terminar:** Solo cuando el último chunk pasa la validación y el stream cierra limpiamente, el proceso ejecuta `rename` para publicar el archivo definitivo, evitando que otro lector vea un archivo a medio escribir.
3. **Limpieza garantizada ante fallos:** Si el `Transform` detecta un dato inválido o se dispara un `AbortSignal`, `pipeline()` destruye todos los streams encadenados y propaga el error para que el bloque de limpieza borre la salida temporal sin dejar descriptores abiertos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```js
import { pipeline } from "node:stream/promises";

try {
  await pipeline(lectura, transformacion, escritura);
  console.log("Pipeline completo");
} catch (error) {
  console.error("Falló y la cadena ya se cerró:", error.message);
  // La salida parcial todavía requiere una decisión explícita.
}
```

```bash
mkdir ejemplo-pipeline
cd ejemplo-pipeline
npm init -y
mkdir src
```

```text
guia E-001
entrega completada
```

```js
import { createReadStream, createWriteStream } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const mayusculas = new Transform({
  transform(chunk, _encoding, callback) {
    const texto = chunk.toString();
    if (texto.includes("ERROR")) {
      return callback(new Error("Entrada rechazada"));
    }
    callback(null, texto.toUpperCase());
  },
});

try {
  await pipeline(
    createReadStream("datos.txt"),
    mayusculas,
    createWriteStream("salida.txt"),
  );
  console.log("Pipeline completo");
} catch (error) {
  console.error("Importación cancelada:", error.message);
  process.exitCode = 1;
}
```

```js
import { rm } from "node:fs/promises";
```

```js
} catch (error) {
  await rm("salida.txt", { force: true });
  console.error("Importación cancelada:", error.message);
  process.exitCode = 1;
}
```

**Trampa común:** Olvidar `{ force: true }` en `rm("salida.txt", { force: true })` dentro del `catch`; si el error ocurrió antes de crear `salida.txt` (por ejemplo, `datos.txt` no existía), `rm` lanzará un segundo error `ENOENT` que ocultará la causa original.

#### Ejercicio verificable 6

Si `datos.txt` contiene `"guia E-001\nERROR\nentrega completada"` y ejecutas el `pipeline` con `mayusculas` y el `catch` que incluye `await rm("salida.txt", { force: true })`, ¿qué tres garantías se cumplen al terminar el script?

<details>
<summary>Ver solución comentada</summary>

1. `pipeline()` destruye y cierra automáticamente el `ReadStream`, el `Transform` y el `WriteStream` al recibir `callback(new Error("Entrada rechazada"))`, evitando fugas de descriptores.
2. El bloque `catch` elimina cualquier archivo `salida.txt` parcial con `rm(..., { force: true })`, evitando dejar resultados corruptos en disco.
3. El proceso registra el motivo en `stderr` y termina con `process.exitCode = 1` para señalizar el fallo a cualquier script o pipeline de CI que lo invoque.

</details>

**Respuesta esperada:** Se cierran todos los streams sin fugas, no queda ningún `salida.txt` parcial en disco gracias a `rm(..., { force: true })` y el proceso sale con código `1`.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **fs/promises frente a callbacks**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Sistema de archivos y streams** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un código concatena strings de usuario directo en un `child_process.exec(...)` permitiendo inyección de comandos. ¿Qué alternativa parametrizada (`execFile`/`spawn` sin shell) evita el riesgo?

#### Procedimiento recomendado antes de programar (Sistema de archivos y streams)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Sistema de archivos y streams** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Sistema de archivos y streams** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Sistema de archivos y streams** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Sistema de archivos y streams** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Sistema de archivos y streams** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Sistema de archivos y streams** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/node/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/node/3).
