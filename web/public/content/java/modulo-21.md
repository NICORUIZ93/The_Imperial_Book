# Módulo 21: Empaquetado para producción: jlink, CDS/AOT y diagnóstico

> **De dónde venimos:** En el [Módulo 20: JMM y benchmarking JMH](/curso/java/20) dejaste listo en `~/labs/java/tienda-aurora`: *Demostración de visibilidad con volatile, contador atómico libre de carreras y guía de microbenchmarks con JMH*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Empaquetado para producción: jlink, CDS/AOT y diagnóstico**.

## Aprende construyendo

### Tema 1: Crear runtimes mínimos con jdeps y jlink para contenedores ligeros · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir qué módulos del JDK usa realmente tu JAR mediante `jdeps`
- ensamblar un runtime a medida con `jlink` reduciendo de ~300 MB a ~45 MB
- integrar `jlink` en una etapa multi-stage de Docker

> **Antes de empezar:** Un JDK completo incluye compilador, Swing, sonido, fuentes y decenas de módulos que un servicio backend jamás utiliza.

> **Problema real:** Tu imagen Docker de Java pesa 480 MB porque copia todo el JDK entero, ralentizando despliegues y ampliando la superficie de vulnerabilidades CVE.

> **Modelo mental:** `jdeps` lee la lista exacta de ingredientes que tu app necesita del JDK (`java.base`, `java.sql`, `java.net.http`) y `jlink` fabrica una caja con únicamente esos módulos.

#### Cómo funciona

```mermaid
flowchart LR
  Jar["aurora-app.jar"] -->|"jdeps --print-module-deps"| Mods["java.base,java.logging,java.sql"]
  Mods -->|"jlink --add-modules ..."| Jre["Runtime mínimo (~45 MB)"]
```

1. **Analizar módulos requeridos:** `jdeps --print-module-deps app.jar` lista exactamente los módulos del JDK usados.
2. **Construir el runtime con `jlink`:** `jlink --add-modules java.base --strip-debug --no-man-pages --no-header-files --output runtime-min`
3. **Ejecutar con tu runtime propio:** `./runtime-min/bin/java -version` corre completamente independiente del JDK instalado.

#### Glosario del tema
- **`jlink`:** Herramienta del JDK que ensambla un runtime Java personalizado conteniendo solo los módulos necesarios.
- **`jdeps`:** Analizador estático de dependencias de clases y módulos sobre archivos `.class` y `.jar`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `crear-runtime.sh` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `rm -rf runtime-min && jlink --add-modules java.base --strip-debug --no-man-pages --no-header-files --output runtime-min && ./runtime-min/bin/java -version && du -sh runtime-min`.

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

> **Salida esperada:**
> ```text
> openjdk version "21..." / "25..."
> ~45M    runtime-min
> ```

> **Trampa común:** Olvidar incluir `jdk.crypto.ec` cuando tu app hace llamadas HTTPS/TLS con `HttpClient`: las conexiones TLS fallan por falta de algoritmos elípticos.

> **Si algo falla:**
> - **`Error: directory already exists: runtime-min`:** Borra la carpeta destino (`rm -rf runtime-min`) antes de volver a correr `jlink`.

> **Dudas frecuentes:**
> - *¿Debo incluir `java.sql` o `java.net.http` en producción?* Añade siempre todo lo que reporte `jdeps` más `jdk.crypto.ec` si usas HTTPS.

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

> **Antes de empezar:** Cada vez que arranca la JVM, lee archivos `.jar`, parsea bytecode y construye metadatos en Metaspace. **AppCDS** guarda esos metadatos preprocesados en un archivo `.jsa` mapeable directamente a memoria.

> **Problema real:** Un microservicio autoescalado en Kubernetes tarda 6 segundos en levantar nuevas réplicas bajo un pico de tráfico.

> **Modelo mental:** Arrancar sin CDS es desempacar todas las cajas de una mudanza cada mañana; con **AppCDS** dejas los muebles ya armados en una foto de memoria lista para mapear al instante.

#### Cómo funciona

```mermaid
flowchart LR
  Train["1. Corrida entrenamiento (-XX:ArchiveClassesAtExit=app.jsa)"] --> Jsa["app.jsa (clases preprocesadas)"]
  Jsa -->|"2. Arranque producción (-XX:SharedArchiveFile=app.jsa)"| Fast["Arranque 20–40 % más rápido"]
```

1. **Empaquetar clases en JAR:** AppCDS archiva clases cargadas desde archivos `.jar` (no carpetas sueltas `.class`).
2. **Generar el archivo `.jsa` en el build:** Corres un entrenamiento rápido con `-XX:ArchiveClassesAtExit=aurora.jsa`.
3. **Activar en producción:** Arrancas con `java -XX:SharedArchiveFile=aurora.jsa -jar aurora.jar` usando el mismo JDK exacto.

#### Glosario del tema
- **AppCDS (Application Class-Data Sharing):** Tecnología del JDK que preprocesa metadatos de clases en un archivo `.jsa` para reducir tiempo de arranque y consumo de RAM.
- **AOT Cache (Project Leyden / JDK 24+):** Evolución moderna de CDS que además pre-cachea perfiles y enlaces para arranques aún más veloces.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `DemoCds.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac DemoCds.java && jar cfe demo-cds.jar DemoCds DemoCds.class && java -XX:ArchiveClassesAtExit=demo.jsa -jar demo-cds.jar && java -XX:SharedArchiveFile=demo.jsa -jar demo-cds.jar`.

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

> **Salida esperada:**
> ```text
> Aurora arrancado con AppCDS listo.
> Aurora arrancado con AppCDS listo.
> ```

> **Trampa común:** Generar el `.jsa` con un JDK (ej. macOS arm64) e intentar cargarlo dentro de un contenedor Linux x86_64: el archivo `.jsa` debe crearse dentro del mismo `Dockerfile` y con el mismo JDK exacto del runtime.

> **Si algo falla:**
> - **`Unable to use shared archive`:** Confirma que tanto el entrenamiento como la ejecución usan exactamente la misma versión de Java y el mismo `-cp`/`-jar`.

> **Dudas frecuentes:**
> - *¿En qué se diferencia AppCDS de GraalVM Native Image?* AppCDS conserva toda la JVM (JIT pico, JFR, reflexión completa) sin restricciones; GraalVM compila a binario nativo AOT con arranque de milisegundos pero mayor complejidad de build.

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

> **Antes de empezar:** En producción rara vez tienes un depurador conectado. Saber leer un *thread dump* y manejar `SIGTERM` distingue a un ingeniero senior.

> **Problema real:** Kubernetes reinicia un pod enviando `SIGTERM`; la app muere en seco a mitad de un pago porque no registró cierre ordenado.

> **Modelo mental:** Un `ShutdownHook` es la señal de «último pedido, cerramos en 5 minutos»: detiene entradas nuevas, deja terminar los pedidos en curso y cierra conexiones limpiamente antes de apagar las luces.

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

#### Glosario del tema
- **Thread dump:** Fotografía instantánea del estado y pila de llamadas de todos los hilos vivos dentro de la JVM.
- **Shutdown Hook:** Hilo registrado con `Runtime.getRuntime().addShutdownHook` que la JVM ejecuta al recibir una señal de apagado limpio (`SIGTERM`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ApagadoOrdenado.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac ApagadoOrdenado.java && java ApagadoOrdenado`.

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

> **Salida esperada:**
> ```text
> Servicio Aurora operativo (finalizando demo limpiamente).
> [SHUTDOWN] Cerrando pools y guardando estado pendiente...
> ```

> **Trampa común:** Llamar a `Runtime.getRuntime().halt(1)` o enviar `kill -9` (`SIGKILL`): salta todos los shutdown hooks dejando recursos y archivos a medias.

> **Si algo falla:**
> - **El hook no se ejecuta en `kill -9`:** Es el comportamiento del sistema operativo (`SIGKILL` no se puede interceptar); usa siempre `kill -15` (`SIGTERM`).

> **Dudas frecuentes:**
> - *¿Cómo sé el PID de mis procesos Java locales?* Ejecuta `jps -l` o `jcmd` sin argumentos para listar todos los procesos JVM activos.

#### Ejercicio verificable 3
¿Qué comando del JDK imprime la pila de llamadas de todos los hilos de un proceso Java activo dado su PID?

**Respuesta esperada:** jcmd <pid> Thread.print (o jstack <pid>)

</details>

> **Hacia dónde vamos:** Ya tienes listo *Runtime Java mínimo generado con jlink y archivo AppCDS verificado para arranque rápido* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 22: Proyecto final](/curso/java/22) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final integrador: motor aurora-java de cero a producción**.
