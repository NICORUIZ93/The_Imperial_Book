# Módulo 21: Empaquetado para producción: jlink, CDS/AOT y diagnóstico

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Crear runtimes mínimos con jdeps y jlink para contenedores ligeros**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Empaquetado para producción: jlink, CDS/AOT y diagnóstico**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Empaquetado para producción: jlink, CDS/AOT y diagnóstico**.

**Ficha conceptual (las 5 preguntas clave para Empaquetado para producción: jlink, CDS/AOT y diagnóstico):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico**. |


### Tema 1: Crear runtimes mínimos con jdeps y jlink para contenedores ligeros · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir qué módulos del JDK usa realmente tu JAR mediante `jdeps`
- ensamblar un runtime a medida con `jlink` reduciendo de ~300 MB a ~45 MB
- integrar `jlink` en una etapa multi-stage de Docker

**Problema real:** Tu imagen Docker de Java pesa 480 MB porque copia todo el JDK entero, ralentizando despliegues y ampliando la superficie de vulnerabilidades CVE.

**Modelo mental:** `jdeps` lee la lista exacta de ingredientes que tu app necesita del JDK (`java.base`, `java.sql`, `java.net.http`) y `jlink` fabrica una caja con únicamente esos módulos.

#### Cómo funciona

```mermaid
flowchart LR
  Jar["aurora-app.jar"] -->|"jdeps --print-module-deps"| Mods["java.base,java.logging,java.sql"]
  Mods -->|"jlink --add-modules ..."| Jre["Runtime mínimo (~45 MB)"]
```

1. **Analizar módulos requeridos:** `jdeps --print-module-deps app.jar` lista exactamente los módulos del JDK usados.
2. **Construir el runtime con `jlink`:** `jlink --add-modules java.base --strip-debug --no-man-pages --no-header-files --output runtime-min`
3. **Ejecutar con tu runtime propio:** `./runtime-min/bin/java -version` corre completamente independiente del JDK instalado.

#### Conceptos clave
- **`jlink`:** Herramienta del JDK que ensambla un runtime Java personalizado conteniendo solo los módulos necesarios.
- **`jdeps`:** Analizador estático de dependencias de clases y módulos sobre archivos `.class` y `.jar`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y En `~/labs/java/tienda-aurora`, genera un runtime mínimo funcional solo con `java.base` usando `jlink` y mide su tamaño:

```bash
rm -rf runtime-min
jlink --add-modules java.base --strip-debug --no-man-pages --no-header-files --output runtime-min
./runtime-min/bin/java -version
du -sh runtime-min
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
rm -rf runtime-min && jlink --add-modules java.base --strip-debug --no-man-pages --no-header-files --output runtime-min && ./runtime-min/bin/java -version && du -sh runtime-min
```

`--strip-debug --no-man-pages --no-header-files` elimina documentación y símbolos de depuración, dejando un runtime completo y portable de unas pocas decenas de megabytes.

**Salida esperada:**
```text
openjdk version "21..." / "25..."
~45M    runtime-min
```

> **Trampa común:** Olvidar incluir `jdk.crypto.ec` cuando tu app hace llamadas HTTPS/TLS con `HttpClient`: las conexiones TLS fallan por falta de algoritmos elípticos.

**Si algo falla:**
- **`Error: directory already exists: runtime-min`:** Borra la carpeta destino (`rm -rf runtime-min`) antes de volver a correr `jlink`.

#### Ejercicio verificable 1
¿Qué herramienta del JDK analiza un JAR para indicarte exactamente qué módulos pasar a `jlink`?

**Respuesta esperada:** jdeps

</details>

### Tema 2: Acelerar el arranque con AppCDS (Class Data Sharing) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender por qué el arranque de Java dedica tiempo a cargar y verificar miles de clases
- generar un archivo compartido `.jsa` con `-XX:ArchiveClassesAtExit`
- arrancar más rápido y compartir memoria entre réplicas con `-XX:SharedArchiveFile`

**Problema real:** Un microservicio autoescalado en Kubernetes tarda 6 segundos en levantar nuevas réplicas bajo un pico de tráfico.

**Modelo mental:** Arrancar sin CDS es desempacar todas las cajas de una mudanza cada mañana; con **AppCDS** dejas los muebles ya armados en una foto de memoria lista para mapear al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Train["1. Corrida entrenamiento (-XX:ArchiveClassesAtExit=app.jsa)"] --> Jsa["app.jsa (clases preprocesadas)"]
  Jsa -->|"2. Arranque producción (-XX:SharedArchiveFile=app.jsa)"| Fast["Arranque 20–40 % más rápido"]
```

1. **Empaquetar clases en JAR:** AppCDS archiva clases cargadas desde archivos `.jar` (no carpetas sueltas `.class`).
2. **Generar el archivo `.jsa` en el build:** Corres un entrenamiento rápido con `-XX:ArchiveClassesAtExit=aurora.jsa`.
3. **Activar en producción:** Arrancas con `java -XX:SharedArchiveFile=aurora.jsa -jar aurora.jar` usando el mismo JDK exacto.

#### Conceptos clave
- **AppCDS (Application Class-Data Sharing):** Tecnología del JDK que preprocesa metadatos de clases en un archivo `.jsa` para reducir tiempo de arranque y consumo de RAM.
- **AOT Cache (Project Leyden / JDK 24+):** Evolución moderna de CDS que además pre-cachea perfiles y enlaces para arranques aún más veloces.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoCds.java`, empaquétalo en `demo-cds.jar` y genera su archivo AppCDS `demo.jsa`:

```java
public class DemoCds {
    public static void main(String[] args) {
        System.out.println("Aurora arrancado con AppCDS listo.");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoCds.java && jar cfe demo-cds.jar DemoCds DemoCds.class && java -XX:ArchiveClassesAtExit=demo.jsa -jar demo-cds.jar && java -XX:SharedArchiveFile=demo.jsa -jar demo-cds.jar
```

La primera ejecución genera `demo.jsa` al salir; la segunda lo carga directamente desde disco mapeado en memoria sin volver a parsear las clases archivadas.

**Salida esperada:**
```text
Aurora arrancado con AppCDS listo.
Aurora arrancado con AppCDS listo.
```

> **Trampa común:** Generar el `.jsa` con un JDK (ej. macOS arm64) e intentar cargarlo dentro de un contenedor Linux x86_64: el archivo `.jsa` debe crearse dentro del mismo `Dockerfile` y con el mismo JDK exacto del runtime.

**Si algo falla:**
- **`Unable to use shared archive`:** Confirma que tanto el entrenamiento como la ejecución usan exactamente la misma versión de Java y el mismo `-cp`/`-jar`.

#### Ejercicio verificable 2
¿Por qué el archivo `.jsa` de AppCDS debe generarse en la misma imagen/arquitectura donde correrá producción?

**Respuesta esperada:** Porque el archivo CDS depende de la versión exacta de la JVM, arquitectura y classpath

</details>

### Tema 3: Diagnóstico clínico en vivo: jcmd, thread dumps y apagado limpio SIGTERM · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- capturar un *thread dump* en vivo para localizar deadlocks o hilos bloqueados en E/S
- registrar un `ShutdownHook` para cerrar recursos ordenadamente ante `SIGTERM`
- aplicar un checklist sistemático ante CPU al 100 % o latencia degradada

**Problema real:** Kubernetes reinicia un pod enviando `SIGTERM`; la app muere en seco a mitad de un pago porque no registró cierre ordenado.

**Modelo mental:** Un `ShutdownHook` es la señal de «último pedido, cerramos en 5 minutos»: detiene entradas nuevas, deja terminar los pedidos en curso y cierra conexiones limpiamente antes de apagar las luces.

#### Cómo funciona

```mermaid
flowchart LR
  Sig["SIGTERM (Ctrl+C / K8s)"] --> Hook["Runtime.addShutdownHook(...)"]
  Hook --> Drain["Cerrar pool y volcar pendientes"]
  Drain --> Exit["Salida limpia código 0"]
```

1. **Registrar `ShutdownHook` breve:** No hagas trabajos eternos dentro del hook; Kubernetes envía `SIGKILL` tras `terminationGracePeriodSeconds` (por defecto 30 s).
2. **Inspeccionar hilos vivos con `jcmd`:** `jcmd <pid> Thread.print` muestra el estado (`RUNNABLE`, `BLOCKED`, `WAITING`) y stack trace de cada hilo.
3. **Correlacionar CPU con hilos:** Identifica el hilo en `RUNNABLE` consumiendo CPU o el candado que mantiene a otros en `BLOCKED`.

#### Conceptos clave
- **Thread dump:** Fotografía instantánea del estado y pila de llamadas de todos los hilos vivos dentro de la JVM.
- **Shutdown Hook:** Hilo registrado con `Runtime.getRuntime().addShutdownHook` que la JVM ejecuta al recibir una señal de apagado limpio (`SIGTERM`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ApagadoOrdenado.java` demostrando cómo capturar un cierre limpio con `ShutdownHook`:

```java
public class ApagadoOrdenado {
    public static void main(String[] args) {
        Runtime.getRuntime().addShutdownHook(new Thread(() ->
            System.out.println("[SHUTDOWN] Cerrando pools y guardando estado pendiente...")
        ));
        System.out.println("Servicio Aurora operativo (finalizando demo limpiamente).");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ApagadoOrdenado.java && java ApagadoOrdenado
```

Al terminar `main` (o al recibir `SIGTERM` / `Ctrl+C`), la JVM dispara automáticamente el `ShutdownHook` antes de salir.

**Salida esperada:**
```text
Servicio Aurora operativo (finalizando demo limpiamente).
[SHUTDOWN] Cerrando pools y guardando estado pendiente...
```

**Trampa común:** Llamar a `Runtime.getRuntime().halt(1)` o enviar `kill -9` (`SIGKILL`): salta todos los shutdown hooks dejando recursos y archivos a medias.

**Si algo falla:**
- **El hook no se ejecuta en `kill -9`:** Es el comportamiento del sistema operativo (`SIGKILL` no se puede interceptar); usa siempre `kill -15` (`SIGTERM`).

#### Ejercicio verificable 3
¿Qué comando del JDK imprime la pila de llamadas de todos los hilos de un proceso Java activo dado su PID?

**Respuesta esperada:** jcmd <pid> Thread.print (o jstack <pid>)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Crear runtimes mínimos con jdeps y jlink para contenedores ligeros**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Empaquetado para producción: jlink, CDS/AOT y diagnóstico)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Empaquetado para producción: jlink, CDS/AOT y diagnóstico** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 20](/curso/java/20) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 22](/curso/java/22).
