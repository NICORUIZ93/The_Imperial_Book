# Módulo 7: Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ExecutorService y cierre ordenado sin fugas de hilos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads**.

**Ficha conceptual (las 5 preguntas clave para Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads**. |


### Tema 1: ExecutorService y cierre ordenado sin fugas de hilos · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar `new Thread(...)` manual por pools gestionados con `ExecutorService`
- recibir resultados tipados mediante `Callable<T>` y `Future<T>`
- cerrar siempre el ejecutor con `try-with-resources` (Java 19+) para evitar que la JVM quede colgada

**Problema real:** Un servicio crea un `ExecutorService`, termina `main` sin llamar a `shutdown()`, y el proceso Java jamás se cierra porque los hilos del pool siguen esperando tareas indefinidamente.

**Modelo mental:** Un `ExecutorService` es una flotilla fija de repartidores (`newFixedThreadPool(4)`): llegan 100 pedidos a la cola y los 4 repartidores los despachan en orden sin saturar la ciudad.

#### Cómo funciona

```mermaid
flowchart LR
  Tasks["3 tareas Callable"] --> Pool["ExecutorService (2 hilos)"]
  Pool --> F1["Future<Integer> stock"]
  Pool --> F2["Future<Long> envio"]
  F1 & F2 --> Close["try-with-resources -> close()"]
```

1. **Crear pool acotado:** `Executors.newFixedThreadPool(2)` limita la concurrencia máxima.
2. **Enviar trabajo con retorno:** `pool.submit(() -> ...)` devuelve un `Future<T>` que puedes consultar con `.get()`.
3. **Garantizar cierre:** Desde Java 19 `ExecutorService` implementa `AutoCloseable`, así que `try (var pool = ...)` espera las tareas y apaga el pool automáticamente.

#### Conceptos clave
- **`ExecutorService`:** Gestor de hilos que separa el envío de tareas de su ejecución física y administra su ciclo de vida.
- **`Future<T>`:** Promesa del resultado futuro de una tarea enviada a un ejecutor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoExecutor.java` en `~/labs/java/tienda-aurora` para consultar inventario y costo de envío en paralelo:

```java
import java.util.concurrent.*;

public class DemoExecutor {
    public static void main(String[] args) throws Exception {
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<Integer> stock = pool.submit(() -> {
                Thread.sleep(100);
                return 18;
            });
            Future<Long> envio = pool.submit(() -> {
                Thread.sleep(100);
                return 500L;
            });

            System.out.println("Stock disponible: " + stock.get(2, TimeUnit.SECONDS));
            System.out.println("Costo envío     : " + envio.get(2, TimeUnit.SECONDS) + " centavos");
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoExecutor.java && java DemoExecutor
```

Ambas tareas duermen `100 ms` en paralelo (tardan ~100 ms en total, no 200 ms). Pasar un timeout a `.get(2, TimeUnit.SECONDS)` evita bloqueos eternos si una tarea se cuelga.

**Salida esperada:**
```text
Stock disponible: 18
Costo envío     : 500 centavos
```

> **Trampa común:** Llamar a `future.get()` sin timeout en llamadas de red: si el servicio remoto no responde, tu hilo queda congelado para siempre.

**Si algo falla:**
- **`ExecutorService` no compila en `try (...)`:** Requiere JDK 19+; en versiones anteriores llama a `pool.shutdown()` dentro de un `finally`.

#### Ejercicio verificable 1
¿Por qué conviene usar `future.get(2, TimeUnit.SECONDS)` en vez de `future.get()` sin parámetros?

**Respuesta esperada:** Para acotar la espera máxima y evitar que el hilo quede bloqueado indefinidamente si la tarea no termina

</details>

### Tema 2: Coordinación asíncrona con CompletableFuture · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- combinar dos operaciones asíncronas independientes con `thenCombine`
- manejar fallos de forma declarativa con `exceptionally` y `orTimeout`
- evitar bloquear hilos innecesariamente mientras compones resultados

**Problema real:** Consultas precio y descuento en paralelo; si el servicio de descuentos tarda demasiado, toda la página del carrito falla en vez de continuar con descuento `0`.

**Modelo mental:** `CompletableFuture` es un contrato con cláusulas: «trae el precio, trae el descuento; si el descuento falla usa 0; cuando tengas ambos, súmalos».

#### Cómo funciona

```mermaid
flowchart LR
  P["precioAsync (14900)"] --> Comb["thenCombine"]
  D["descuentoAsync (falla -> exceptionally 0)"] --> Comb
  Comb --> Out["Total final sin caer la petición"]
```

1. **Lanzar operaciones en paralelo:** `CompletableFuture.supplyAsync(...)` ejecuta cada consulta en un ejecutor.
2. **Proteger con timeout y respaldo:** `.orTimeout(1, TimeUnit.SECONDS).exceptionally(ex -> 0L)` degrada elegantemente en caso de fallo.
3. **Combinar ambos resultados:** `precioF.thenCombine(descF, (p, d) -> p - d).join()` une ambos valores cuando están listos.

#### Conceptos clave
- **`CompletableFuture<T>`:** Futuro componible que soporta encadenamiento (`thenApply`, `thenCombine`), timeouts y recuperación de errores (`exceptionally`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoCompletableFuture.java` para combinar precio y un servicio de descuentos que falla con respaldo seguro:

```java
import java.util.concurrent.*;

public class DemoCompletableFuture {
    public static void main(String[] args) {
        try (ExecutorService ioPool = Executors.newFixedThreadPool(2)) {
            CompletableFuture<Long> precio = CompletableFuture.supplyAsync(() -> 14900L, ioPool);

            CompletableFuture<Long> descuento = CompletableFuture.<Long>supplyAsync(() -> {
                throw new IllegalStateException("Servicio de cupones caído");
            }, ioPool).exceptionally(ex -> 0L);

            long total = precio.thenCombine(descuento, (p, d) -> p - d).join();
            System.out.println("Total con degradación segura: " + total + " centavos");
        }
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoCompletableFuture.java && java DemoCompletableFuture
```

Cuando `descuento` lanza `IllegalStateException`, `.exceptionally(ex -> 0L)` absorbe el fallo devolviendo `0L` y `thenCombine` entrega el total sin tirar la compra.

**Salida esperada:**
```text
Total con degradación segura: 14900 centavos
```

> **Trampa común:** Usar `supplyAsync(fn)` sin pasar un ejecutor propio para llamadas lentas de red: satura el `ForkJoinPool.commonPool()` compartido por toda la JVM.

**Si algo falla:**
- **`CompletionException` al llamar `.join()`:** Significa que una etapa falló y no tenía `.exceptionally(...)` o `.handle(...)`.

#### Ejercicio verificable 2
¿Qué método de `CompletableFuture` te permite devolver un valor de respaldo si una etapa asíncrona lanza una excepción?

**Respuesta esperada:** exceptionally

</details>

### Tema 3: Virtual Threads (Java 21+): alta concurrencia en E/S con código simple · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- lanzar miles de tareas concurrentes de E/S con `Executors.newVirtualThreadPerTaskExecutor()`
- entender la diferencia entre hilos de plataforma (SO) e hilos virtuales montados por la JVM
- saber cuándo Virtual Threads brillan (E/S bloqueante) y cuándo no aceleran (cálculo intensivo de CPU)

**Problema real:** Un servidor recibe 5,000 peticiones HTTP que esperan a la base de datos; con 200 hilos de plataforma, 4,800 usuarios quedan haciendo cola aunque la CPU esté al 5 %.

**Modelo mental:** Un hilo de plataforma es un mesero contratado por el restaurante; un **Virtual Thread** es una nota de pedido ligera: mientras la cocina (BD o red) prepara un plato, el mesero atiende a cientos de otras mesas sin quedarse quieto mirando la puerta.

#### Cómo funciona

```mermaid
flowchart LR
  V["1,000 Virtual Threads (esperando red/BD)"] --> JVM["Planificador JVM"]
  JVM --> Carrier["Pocos hilos Carrier del SO (ej. 8 núcleos)"]
```

1. **Crear ejecutor virtual:** `Executors.newVirtualThreadPerTaskExecutor()` crea un hilo virtual nuevo por tarea sin necesidad de poolearlos.
2. **Escribir código lineal bloqueante:** Cuando un hilo virtual llama a `sleep`, socket o JDBC, la JVM lo desmonta del hilo carrier y deja correr otro.
3. **Evitar `synchronized` en I/O largo:** En Java 21, un bloqueo largo dentro de `synchronized` podía fijar (*pin*) el hilo carrier; usa `ReentrantLock` si bloqueas en I/O (Java 24 eliminó este pinning).

#### Conceptos clave
- **Virtual Thread:** Hilo ligero gestionado por la JVM (Project Loom, Java 21+) ideal para cargas con mucha espera de red o base de datos.
- **Carrier Thread:** Hilo real del sistema operativo sobre el cual la JVM monta temporalmente hilos virtuales activos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoVirtualThreads.java` para ejecutar 500 tareas concurrentes simulando espera de red en menos de medio segundo:

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class DemoVirtualThreads {
    public static void main(String[] args) {
        AtomicInteger completadas = new AtomicInteger();
        long inicio = System.currentTimeMillis();

        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 500; i++) {
                exec.submit(() -> {
                    try { Thread.sleep(50); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
                    completadas.incrementAndGet();
                });
            }
        }

        long ms = System.currentTimeMillis() - inicio;
        System.out.println("Tareas completadas: " + completadas.get() + " en ~" + ms + " ms");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoVirtualThreads.java && java DemoVirtualThreads
```

500 tareas con `50 ms` de espera corren todas en paralelo usando `AtomicInteger` (seguro entre hilos) y terminan casi en los mismos `50–150 ms`.

**Salida esperada:**
```text
Tareas completadas: 500 en ~90 ms
```

**Trampa común:** Agrupar Virtual Threads dentro de un pool fijo (`newFixedThreadPool`): los Virtual Threads NO se poolean; se crea uno por tarea y se limita acceso a recursos externos con `Semaphore`.

**Si algo falla:**
- **`cannot find symbol: newVirtualThreadPerTaskExecutor`:** Asegúrate de compilar y ejecutar con JDK 21 o superior (`java -version`).

#### Ejercicio verificable 3
¿Qué tipo de carga aprovecha realmente los Virtual Threads de Java 21: cómputo puro de CPU o alta concurrencia con espera de E/S (red/BD)?

**Respuesta esperada:** Alta concurrencia con espera de E/S (red/BD)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ExecutorService y cierre ordenado sin fugas de hilos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Concurrencia práctica: ExecutorService, CompletableFuture y Virtual Threads** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/java/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/java/8).
