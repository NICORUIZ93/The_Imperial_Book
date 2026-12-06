# Módulo 19: JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder

> **De dónde venimos:** En el [Módulo 18: Sistema de módulos JPMS](/curso/java/18) dejaste listo en `~/labs/java/tienda-aurora`: *Módulo com.aurora.dominio con encapsulación fuerte verificada por javac --module-path*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**.

## Aprende construyendo

### Tema 1: Anatomía de memoria JVM: Stack, Heap generacional y Metaspace · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir qué vive en el **Stack** (marcos de llamada y variables locales por hilo) frente al **Heap** (objetos compartidos)
- comprender la hipótesis generacional (la mayoría de objetos mueren jóvenes en Eden)
- diferenciar `StackOverflowError` de `OutOfMemoryError: Java heap space`

> **Antes de empezar:** Cada programa Java corre dentro de la JVM, que divide su memoria en regiones especializadas para asignar objetos rápido y reciclarlos sin pausar tu aplicación.

> **Problema real:** Un servicio muere con `OutOfMemoryError` y alguien sube `-Xmx` a ciegas sin saber si el problema era una caché sin límite en el Heap o una recursión infinita en el Stack.

> **Modelo mental:** El **Stack** es la libreta personal de cada hilo (se borra automáticamente al salir de cada método); el **Heap** es el almacén compartido donde nacen todos los `new ...` y donde pasa el camión recolector (GC); **Metaspace** guarda los planos de las clases cargadas.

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

#### Glosario del tema
- **Heap:** Región de memoria compartida por todos los hilos donde se alojan las instancias de objetos y arreglos.
- **Metaspace:** Memoria nativa fuera del Heap donde la JVM almacena metadatos de clases cargadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `InspeccionMemoria.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac InspeccionMemoria.java && java -Xms32m -Xmx64m InspeccionMemoria`.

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

> **Salida esperada:**
> ```text
> Heap máximo (-Xmx): 64 MB
> Heap reservado    : 32 MB
> Heap usado aprox. : 2 MB
> ```

> **Trampa común:** Llamar a `System.gc()` en código de producción esperando "limpiar memoria": suele forzar pausas *Stop-The-World* innecesarias empeorando la latencia.

> **Si algo falla:**
> - **`java.lang.OutOfMemoryError: Java heap space`:** Captura un heap dump automático añadiendo `-XX:+HeapDumpOnOutOfMemoryError` para ver qué clase acapara la RAM.

> **Dudas frecuentes:**
> - *¿Por qué la RAM del proceso `java` en Docker es mayor que `-Xmx`?* Porque `-Xmx` solo limita el Heap; aparte existen Metaspace, Stacks de hilos, código compilado por JIT y buffers directos.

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

> **Antes de empezar:** Al arrancar, la JVM interpreta el bytecode rápidamente; en cuanto detecta un método llamado miles de veces (*hotspot*), el compilador **JIT** (C1/C2) lo compila a código máquina nativo optimizado.

> **Problema real:** Un microservicio de pagos en tiempo real sufre picos de latencia de 250 ms cada dos minutos por pausas de recolección y nadie sabe si medir GC o cambiar de recolector.

> **Modelo mental:** G1GC es un servicio de limpieza general muy eficiente por regiones; **ZGC Generacional** (`-XX:+UseZGC -XX:+ZGenerational` en Java 21+) limpia casi todo en paralelo mientras la aplicación sigue atendiendo, manteniendo pausas por debajo de 1 ms.

#### Cómo funciona

```mermaid
flowchart LR
  BC["Bytecode (.class)"] -->|"Inicio rápido"| Int["Intérprete JVM"]
  Int -->|"Método caliente (>10k llamadas)"| JIT["Compilador JIT C2 -> Código máquina nativo"]
```

1. **Medir antes de tocar flags:** Añade `-Xlog:gc:stdout` para ver frecuencia y duración real de pausas antes de cambiar de GC.
2. **Usar G1GC por defecto:** Para la mayoría de APIs web con heaps de 1–16 GB, G1GC equilibra throughput y latencia.
3. **Considerar ZGC Generacional para p99 estricto:** Cuando tus SLO exigen pausas < 1 ms y cuentas con suficiente CPU libre, prueba `-XX:+UseZGC`.

#### Glosario del tema
- **Compilador JIT:** Compilador *Just-In-Time* de la JVM que traduce métodos ejecutados frecuentemente a código máquina nativo optimizado.
- **Pausa *Stop-The-World* (STW):** Breve intervalo durante el cual la JVM detiene hilos de aplicación para completar una fase de recolección de basura.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CargaGc.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac CargaGc.java && java -Xmx64m -Xlog:gc CargaGc`.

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

> **Salida esperada:**
> ```text
> [...] GC(0) Pause Young (Normal) (G1 Evacuation Pause) ...ms
> Lotes procesados sin fugas: 2000
> ```

> **Trampa común:** Copiar 25 flags viejas de GC encontradas en un blog de Java 8: muchas están obsoletas o empeoran la ergonomía moderna de G1/ZGC en Java 21+.

> **Si algo falla:**
> - **Pausas de GC cada vez más frecuentes sin liberar RAM:** Hay una fuga lógica (por ejemplo una `Map` estática creciendo sin límite).

> **Dudas frecuentes:**
> - *¿Por qué los primeros segundos tras arrancar son más lentos?* Es el período de *warmup* mientras el JIT perfila y compila las rutas calientes a código nativo.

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

> **Antes de empezar:** Optimizar a ciegas suele hacer el código más complejo sin acelerar nada. **JFR** viene integrado en el JDK con un sobrecosto típico menor al 1 %, apto incluso para producción.

> **Problema real:** Un proceso de facturación tarda 8 segundos y el equipo discute si es el SQL, el JSON o un regex, sin ninguna medición objetiva.

> **Modelo mental:** JFR es la caja negra de un avión: graba continuamente muestras de CPU, memoria asignada, pausas GC y bloqueos de hilos en un archivo `.jfr` para reconstruir con precisión qué pasó.

#### Cómo funciona

```mermaid
flowchart LR
  Run["java -XX:StartFlightRecording=filename=perfil.jfr"] --> File["perfil.jfr"]
  File -->|"jfr summary perfil.jfr"| Rep["Top eventos: CPU, GC, locks"]
```

1. **Grabar en arranque o en caliente:** Al arrancar usa `-XX:StartFlightRecording=filename=perfil.jfr,dumponexit=true`; en un proceso ya vivo usa `jcmd <pid> JFR.start`.
2. **Resumir eventos en terminal:** `jfr summary perfil.jfr` lista conteos de eventos capturados (muestras CPU, asignaciones, GC).
3. **Abrir visualmente cuando necesites flamas:** JDK Mission Control (JMC) o IntelliJ Profiler abren archivos `.jfr` mostrando flamegraphs exactos.

#### Glosario del tema
- **JFR (Java Flight Recorder):** Framework de perfilado y diagnóstico integrado en la JVM con sobrecosto mínimo (<1 %).
- **`jcmd`:** Herramienta del JDK para enviar comandos de diagnóstico (JFR, thread dumps, heap dumps) a una JVM en ejecución.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `CargaGc.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `java -Xmx64m -XX:StartFlightRecording=filename=perfil.jfr,dumponexit=true CargaGc && jfr summary perfil.jfr | head -n 15`.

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

> **Salida esperada:**
> ```text
> Lotes procesados sin fugas: 2000
> Version: 2.1
> Chunks: 1
> ... Event Type ...
> ```

> **Trampa común:** Optimizar micro-detalles (como cambiar un `for-each` por un `for` clásico) antes de mirar JFR: el 90 % del tiempo suele estar en una consulta SQL, serialización o contención de locks.

> **Si algo falla:**
> - **`jfr: command not found`:** El binario `jfr` viene dentro de `$JAVA_HOME/bin` junto a `javac`.

> **Dudas frecuentes:**
> - *¿Puedo grabar JFR de forma continua en producción?* Sí, en modo anillo (`disk=true,maxsize=250m`) sobrescribiendo datos viejos y volcando solo cuando ocurre un incidente.

#### Ejercicio verificable 3
¿Qué herramienta integrada del JDK permite grabar CPU, GC y locks en producción con menos de 1 % de sobrecosto?

**Respuesta esperada:** Java Flight Recorder (JFR)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Grabación JFR analizada con jfr summary y reporte de memoria/asignaciones de un proceso Java real* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 20: JMM y benchmarking JMH](/curso/java/20) continuaremos sobre estos mismos archivos para avanzar a **Java Memory Model (JMM), sincronización y benchmarking con JMH**.
