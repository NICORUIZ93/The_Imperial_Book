# Módulo 19: JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Anatomía de memoria JVM: Stack, Heap generacional y Metaspace**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**.

**Ficha conceptual (las 5 preguntas clave para JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**. |


### Tema 1: Anatomía de memoria JVM: Stack, Heap generacional y Metaspace · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir qué vive en el **Stack** (marcos de llamada y variables locales por hilo) frente al **Heap** (objetos compartidos)
- comprender la hipótesis generacional (la mayoría de objetos mueren jóvenes en Eden)
- diferenciar `StackOverflowError` de `OutOfMemoryError: Java heap space`

**Problema real:** Un servicio muere con `OutOfMemoryError` y alguien sube `-Xmx` a ciegas sin saber si el problema era una caché sin límite en el Heap o una recursión infinita en el Stack.

**Modelo mental:** El **Stack** es la libreta personal de cada hilo (se borra automáticamente al salir de cada método); el **Heap** es el almacén compartido donde nacen todos los `new ...` y donde pasa el camión recolector (GC); **Metaspace** guarda los planos de las clases cargadas.

#### Cómo funciona

```mermaid
flowchart LR
  Th["Cada Hilo"] --> St["Stack (frames + refs locales)"]
  St -->|"apunta a"| Heap["Heap compartido: Young (Eden/Survivor) -> Old"]
  JVM["JVM"] --> Meta["Metaspace (metadatos de clases)"]
```

1. **Acotar Heap explícitamente en contenedores:** Usa `-Xms` y `-Xmx` (o `-XX:MaxRAMPercentage=75.0`) para que la JVM respete el límite de RAM de Docker/Kubernetes.
2. **Comprender Young GC vs Full GC:** Recoger objetos efímeros en Young Generation toma pocos milisegundos; llenar Old Generation dispara pausas largas.
3. **Diagnosticar `StackOverflowError`:** Casi siempre indica recursión sin caso base (un método llamándose a sí mismo infinitamente).

#### Conceptos clave
- **Heap:** Región de memoria compartida por todos los hilos donde se alojan las instancias de objetos y arreglos.
- **Metaspace:** Memoria nativa fuera del Heap donde la JVM almacena metadatos de clases cargadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `InspeccionMemoria.java` en `~/labs/java/tienda-aurora` para inspeccionar el Heap configurado con `-Xmx64m`:

```java
public class InspeccionMemoria {
    public static void main(String[] args) {
        Runtime rt = Runtime.getRuntime();
        long maxMb = rt.maxMemory() / (1024 * 1024);
        long totalMb = rt.totalMemory() / (1024 * 1024);
        long usadaMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);

        System.out.println("Heap máximo (-Xmx): " + maxMb + " MB");
        System.out.println("Heap reservado    : " + totalMb + " MB");
        System.out.println("Heap usado aprox. : " + usadaMb + " MB");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac InspeccionMemoria.java && java -Xms32m -Xmx64m InspeccionMemoria
```

Pasar `-Xms32m -Xmx64m` fija el tamaño inicial y máximo del Heap, y `Runtime.getRuntime()` reporta exactamente ese techo de `64 MB`.

**Salida esperada:**
```text
Heap máximo (-Xmx): 64 MB
Heap reservado    : 32 MB
Heap usado aprox. : 2 MB
```

> **Trampa común:** Llamar a `System.gc()` en código de producción esperando "limpiar memoria": suele forzar pausas *Stop-The-World* innecesarias empeorando la latencia.

**Si algo falla:**
- **`java.lang.OutOfMemoryError: Java heap space`:** Captura un heap dump automático añadiendo `-XX:+HeapDumpOnOutOfMemoryError` para ver qué clase acapara la RAM.

#### Ejercicio verificable 1
¿Qué bandera de la JVM fija el tamaño máximo del Heap y qué bandera genera un volcado automático si ocurre un `OutOfMemoryError`?

**Respuesta esperada:** -Xmx y -XX:+HeapDumpOnOutOfMemoryError

</details>

### Tema 2: Garbage Collectors (G1 vs ZGC) y compilación JIT · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- elegir entre G1GC (defecto equilibrado) y Generational ZGC (pausas sub-milisegundo)
- entender cómo el compilador JIT (*Just-In-Time*) calienta y optimiza el código más ejecutado
- observar pausas reales de GC con `-Xlog:gc*`

**Problema real:** Un microservicio de pagos en tiempo real sufre picos de latencia de 250 ms cada dos minutos por pausas de recolección y nadie sabe si medir GC o cambiar de recolector.

**Modelo mental:** G1GC es un servicio de limpieza general muy eficiente por regiones; **ZGC Generacional** (`-XX:+UseZGC -XX:+ZGenerational` en Java 21+) limpia casi todo en paralelo mientras la aplicación sigue atendiendo, manteniendo pausas por debajo de 1 ms.

#### Cómo funciona

```mermaid
flowchart LR
  BC["Bytecode (.class)"] -->|"Inicio rápido"| Int["Intérprete JVM"]
  Int -->|"Método caliente (>10k llamadas)"| JIT["Compilador JIT C2 -> Código máquina nativo"]
```

1. **Medir antes de tocar flags:** Añade `-Xlog:gc:stdout` para ver frecuencia y duración real de pausas antes de cambiar de GC.
2. **Usar G1GC por defecto:** Para la mayoría de APIs web con heaps de 1–16 GB, G1GC equilibra throughput y latencia.
3. **Considerar ZGC Generacional para p99 estricto:** Cuando tus SLO exigen pausas < 1 ms y cuentas con suficiente CPU libre, prueba `-XX:+UseZGC`.

#### Conceptos clave
- **Compilador JIT:** Compilador *Just-In-Time* de la JVM que traduce métodos ejecutados frecuentemente a código máquina nativo optimizado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `CargaGc.java` y observa las pausas de G1GC con `-Xlog:gc`:

```java
import java.util.ArrayList;
import java.util.List;

public class CargaGc {
    public static void main(String[] args) {
        long suma = 0;
        for (int lote = 0; lote < 40; lote++) {
            List<byte[]> temp = new ArrayList<>();
            for (int i = 0; i < 50; i++) temp.add(new byte[64 * 1024]);
            suma += temp.size();
        }
        System.out.println("Lotes procesados sin fugas: " + suma);
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac CargaGc.java && java -Xmx64m -Xlog:gc CargaGc
```

Cada iteración asigna ~3.2 MB temporales y los libera al terminar el bloque. `-Xlog:gc` imprime en consola las recolecciones jóvenes (`Pause Young`) y cuántos milisegundos duraron.

**Salida esperada:**
```text
[...] GC(0) Pause Young (Normal) (G1 Evacuation Pause) ...ms
Lotes procesados sin fugas: 2000
```

> **Trampa común:** Copiar 25 flags viejas de GC encontradas en un blog de Java 8: muchas están obsoletas o empeoran la ergonomía moderna de G1/ZGC en Java 21+.

**Si algo falla:**
- **Pausas de GC cada vez más frecuentes sin liberar RAM:** Hay una fuga lógica (por ejemplo una `Map` estática creciendo sin límite).

#### Ejercicio verificable 2
¿Qué bandera de línea de comandos muestra en vivo las pausas del Garbage Collector en Java 21?

**Respuesta esperada:** -Xlog:gc

</details>

### Tema 3: Profiling de bajo impacto en producción con Java Flight Recorder (JFR) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- grabar un perfil de CPU, asignaciones y bloqueos con `-XX:StartFlightRecording`
- inspeccionar eventos reales desde la terminal usando `jfr summary` y `jfr print`
- medir con evidencia real en vez de adivinar dónde está el cuello de botella

**Problema real:** Un proceso de facturación tarda 8 segundos y el equipo discute si es el SQL, el JSON o un regex, sin ninguna medición objetiva.

**Modelo mental:** JFR es la caja negra de un avión: graba continuamente muestras de CPU, memoria asignada, pausas GC y bloqueos de hilos en un archivo `.jfr` para reconstruir con precisión qué pasó.

#### Cómo funciona

```mermaid
flowchart LR
  Run["java -XX:StartFlightRecording=filename=perfil.jfr"] --> File["perfil.jfr"]
  File -->|"jfr summary perfil.jfr"| Rep["Top eventos: CPU, GC, locks"]
```

1. **Grabar en arranque o en caliente:** Al arrancar usa `-XX:StartFlightRecording=filename=perfil.jfr,dumponexit=true`; en un proceso ya vivo usa `jcmd <pid> JFR.start`.
2. **Resumir eventos en terminal:** `jfr summary perfil.jfr` lista conteos de eventos capturados (muestras CPU, asignaciones, GC).
3. **Abrir visualmente cuando necesites flamas:** JDK Mission Control (JMC) o IntelliJ Profiler abren archivos `.jfr` mostrando flamegraphs exactos.

#### Conceptos clave
- **JFR (Java Flight Recorder):** Framework de perfilado y diagnóstico integrado en la JVM con sobrecosto mínimo (<1 %).
- **`jcmd`:** Herramienta del JDK para enviar comandos de diagnóstico (JFR, thread dumps, heap dumps) a una JVM en ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Reutiliza `CargaGc` del Tema 2 dentro de `~/labs/java/tienda-aurora` grabando un perfil JFR real e inspeccionándolo con `jfr summary`:

```bash
java -Xmx64m -XX:StartFlightRecording=filename=perfil.jfr,dumponexit=true CargaGc
jfr summary perfil.jfr | head -n 20
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
java -Xmx64m -XX:StartFlightRecording=filename=perfil.jfr,dumponexit=true CargaGc && jfr summary perfil.jfr | head -n 15
```

El primer comando ejecuta `CargaGc` escribiendo `perfil.jfr` al finalizar; `jfr summary` muestra inmediatamente el resumen de eventos grabados por la JVM.

**Salida esperada:**
```text
Lotes procesados sin fugas: 2000
Version: 2.1
Chunks: 1
... Event Type ...
```

**Trampa común:** Optimizar micro-detalles (como cambiar un `for-each` por un `for` clásico) antes de mirar JFR: el 90 % del tiempo suele estar en una consulta SQL, serialización o contención de locks.

**Si algo falla:**
- **`jfr: command not found`:** El binario `jfr` viene dentro de `$JAVA_HOME/bin` junto a `javac`.

#### Ejercicio verificable 3
¿Qué herramienta integrada del JDK permite grabar CPU, GC y locks en producción con menos de 1 % de sobrecosto?

**Respuesta esperada:** Java Flight Recorder (JFR)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Anatomía de memoria JVM: Stack, Heap generacional y Metaspace**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 18](/curso/java/18) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 20](/curso/java/20).
