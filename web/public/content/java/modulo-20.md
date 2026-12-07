# Módulo 20: Java Memory Model (JMM), sincronización y benchmarking con JMH

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Java Memory Model (JMM), sincronización y benchmarking con JMH**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Visibilidad entre hilos: volatile y relación happens-before**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Java Memory Model (JMM), sincronización y benchmarking con JMH**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Java Memory Model (JMM), sincronización y benchmarking con JMH**.

**Ficha conceptual (las 5 preguntas clave para Java Memory Model (JMM), sincronización y benchmarking con JMH):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Java Memory Model (JMM), sincronización y benchmarking con JMH** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Java Memory Model (JMM), sincronización y benchmarking con JMH** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Java Memory Model (JMM), sincronización y benchmarking con JMH** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Java Memory Model (JMM), sincronización y benchmarking con JMH**. |


### Tema 1: Visibilidad entre hilos: volatile y relación happens-before · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- explicar por qué un hilo puede no ver jamás un cambio hecho por otro hilo sobre un `boolean` normal
- garantizar visibilidad inmediata usando `volatile`
- distinguir visibilidad (`volatile`) de atomicidad compuesta (`contador++`)

**Problema real:** Un worker en segundo plano comprueba `while (activo) { ... }`; el hilo principal pone `activo = false` para apagarlo, pero el worker se queda girando en bucle infinito.

**Modelo mental:** `volatile` es un tablón público central: obliga a que toda escritura se publique inmediatamente en memoria principal y toda lectura mire el tablón real en lugar de una nota vieja en el bolsillo del hilo.

#### Cómo funciona

```mermaid
flowchart LR
  T1["Hilo A escribe: volatile detener = true"] -->|"happens-before"| Mem["Memoria principal visible"]
  Mem --> T2["Hilo B lee: detener == true -> sale limpio"]
```

1. **Marcar banderas de estado con `volatile`:** `private static volatile boolean detener = false;` garantiza parada visible en milisegundos.
2. **Recordar el límite de `volatile`:** `volatile int n; n++;` NO es atómico porque son tres pasos (leer, sumar, escribir); para contadores usa `AtomicInteger` o `LongAdder`.
3. **Preferir objetos inmutables:** Los campos `final` correctamente construidos se publican de forma segura sin `volatile`.

#### Conceptos clave
- **Java Memory Model (JMM):** Especificación que define cuándo las escrituras de un hilo son visibles para otros hilos mediante reglas *happens-before*.
- **`volatile`:** Modificador que garantiza visibilidad inmediata entre hilos y prohíbe reordenamientos peligrosos alrededor de esa variable.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `VisibilidadVolatile.java` en `~/labs/java/tienda-aurora` comprobando parada limpia entre hilos con `volatile`:

```java
public class VisibilidadVolatile {
    private static volatile boolean detener = false;

    public static void main(String[] args) throws InterruptedException {
        Thread worker = new Thread(() -> {
            long vueltas = 0;
            while (!detener) {
                vueltas++;
            }
            System.out.println("Worker detenido limpiamente tras vueltas=" + vueltas);
        });
        worker.start();
        Thread.sleep(50);
        detener = true;
        worker.join(2000);
        System.out.println("¿Worker terminó?: " + !worker.isAlive());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac VisibilidadVolatile.java && java VisibilidadVolatile
```

Gracias a `volatile`, la escritura `detener = true` en `main` establece una relación *happens-before* con la lectura `!detener` en `worker`, terminando de inmediato.

**Salida esperada:**
```text
Worker detenido limpiamente tras vueltas=...
¿Worker terminó?: true
```

> **Trampa común:** Creer que marcar un contador `volatile long total` hace seguro `total++` desde 10 hilos: perderás incrementos por condición de carrera.

**Si algo falla:**
- **Un hilo no sale de `sleep` o bloqueo al cambiar `detener`:** Además de la bandera, invoca `worker.interrupt()` para despertar hilos dormidos.

#### Ejercicio verificable 1
¿Por qué `volatile int contador` NO evita pérdidas de datos cuando varios hilos ejecutan `contador++` simultáneamente?

**Respuesta esperada:** Porque contador++ es una operación compuesta (leer-sumar-escribir) y volatile solo garantiza visibilidad, no atomicidad

</details>

### Tema 2: Concurrencia sin carreras: Atomic, ConcurrentHashMap y ReentrantLock · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reemplazar sincronización gruesa por clases atómicas (`AtomicLong`) y `ConcurrentHashMap`
- usar operaciones compuestas atómicas como `map.merge(...)` y `computeIfAbsent(...)`
- evitar deadlocks bloqueando siempre recursos en un orden determinista

**Problema real:** Dos hilos ejecutan `int actual = stock.get(sku); stock.put(sku, actual - 1);` al mismo tiempo sobre stock `1` y ambos venden el último producto dejando `-1`.

**Modelo mental:** `ConcurrentHashMap.compute(sku, (k, v) -> ...)` bloquea únicamente la cubeta de ese SKU el microsegundo exacto de leer-validar-actualizar, sin frenar a otros clientes comprando otros productos.

#### Cómo funciona

```mermaid
flowchart LR
  T1["Hilo 1: compute('CAF-001')"] --> Lock["Cubeta CAF-001 atómica"]
  T2["Hilo 2: compute('CAF-001')"] --> Lock
  Lock --> Res["Stock exacto, cero sobreventa"]
```

1. **Usar `ConcurrentHashMap.compute`:** Agrupa lectura, validación y actualización en un solo paso atómico por clave.
2. **Evitar `check-then-act` manual:** Nunca escribas `if (!map.containsKey(k)) map.put(k, v)` en mapas concurrentes; usa `putIfAbsent` o `computeIfAbsent`.
3. **Prevenir deadlocks:** Si alguna vez tomas dos `ReentrantLock`, adquiérelos siempre en el mismo orden (ej. por ID ascendente) y libéralos en `finally`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `StockConcurrente.java` probando 100 compras concurrentes sobre 10 unidades reales de stock sin sobreventa:

```java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class StockConcurrente {
    public static void main(String[] args) {
        ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>();
        stock.put("CAF-001", 10);
        AtomicInteger vendidos = new AtomicInteger();

        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 100; i++) {
                exec.submit(() -> stock.compute("CAF-001", (sku, disp) -> {
                    if (disp != null && disp > 0) {
                        vendidos.incrementAndGet();
                        return disp - 1;
                    }
                    return disp;
                }));
            }
        }

        System.out.println("Unidades vendidas: " + vendidos.get() + " | Stock final: " + stock.get("CAF-001"));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac StockConcurrente.java && java StockConcurrente
```

Aunque 100 hilos compiten por el mismo SKU, `stock.compute(...)` serializa únicamente las operaciones sobre `"CAF-001"`, vendiendo exactamente `10` unidades y dejando `0` en stock.

**Salida esperada:**
```text
Unidades vendidas: 10 | Stock final: 0
```

> **Trampa común:** Hacer llamadas HTTP o lentas dentro de la lambda de `ConcurrentHashMap.compute`: mantienes bloqueada esa cubeta del mapa impidiendo que otros hilos accedan.

**Si algo falla:**
- **Stock negativo o mayor a 10 vendidos:** Revisa que tanto la lectura (`disp > 0`) como la resta (`disp - 1`) ocurran dentro de la misma llamada `.compute(...)`.

#### Ejercicio verificable 2
¿Qué método de `ConcurrentHashMap` permite leer, validar y actualizar el valor de una clave de forma atómica?

**Respuesta esperada:** compute (o merge / computeIfAbsent según el caso)

</details>

### Tema 3: Por qué System.nanoTime() engaña y cómo medir con JMH · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender las tres trampas de un microbenchmark ingenuo: falta de warmup JIT, eliminación de código muerto (*dead-code elimination*) y *constant folding*
- conocer las anotaciones base de JMH (`@Benchmark`, `@Warmup`, `@Measurement`, `Blackhole`)
- aplicar la regla de medir en condiciones realistas antes de concluir que una variante es más rápida

**Problema real:** Un equipo sustituye Streams por código ilegible tras un benchmark casero que midió en frío (sin warmup JIT) y en producción no mejoró ni un 1 %.

**Modelo mental:** Medir con `System.nanoTime()` en frío es cronometrar a un corredor mientras todavía se está atando los cordones; **JMH** calienta primero el JIT en una JVM aislada (`@Fork`), consume cada resultado con `Blackhole` y entrega promedios estadísticos reales.

#### Cómo funciona

```mermaid
flowchart LR
  Fork["JMH @Fork (JVM limpia)"] --> Warm["@Warmup (JIT compila a nativo)"]
  Warm --> Meas["@Measurement + Blackhole.consume()"]
  Meas --> Stat["ns/op con margen de error"]
```

1. **Consumir siempre el retorno:** En JMH devuelves el valor calculado desde el método `@Benchmark` o lo pasas a `Blackhole.consume(res)` para que el JIT no lo elimine.
2. **Separar warmup de medición:** `@Warmup(iterations = 3)` deja al JIT estabilizarse antes de `@Measurement(iterations = 5)`.
3. **Evitar constantes fijas:** Guarda las entradas en un `@State(Scope.Thread)` para evitar que el JIT precalcule el resultado en compilación (*constant folding*).

#### Conceptos clave
- **JMH (Java Microbenchmark Harness):** Herramienta oficial de OpenJDK para construir y ejecutar microbenchmarks fiables en la JVM.
- **Dead-code elimination (DCE):** Optimización del JIT que elimina cálculos cuyo resultado nunca se observa, invalidando benchmarks ingenuos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `BenchmarkGuiaJmh.java` demostrando la diferencia medible entre ejecución en frío (intérprete) y tras warmup JIT (paso conceptual previo a usar JMH en Gradle):

```java
public class BenchmarkGuiaJmh {
    static long sumarBucle(int n) {
        long s = 0;
        for (int i = 1; i <= n; i++) s += i;
        return s;
    }

    public static void main(String[] args) {
        long tFrio0 = System.nanoTime();
        long r1 = sumarBucle(1_000_000);
        long frioUs = (System.nanoTime() - tFrio0) / 1_000;

        // Calentamiento simple para que JIT compile el método
        long acum = 0;
        for (int w = 0; w < 500; w++) acum += sumarBucle(10_000);

        long tCaliente0 = System.nanoTime();
        long r2 = sumarBucle(1_000_000);
        long calienteUs = (System.nanoTime() - tCaliente0) / 1_000;

        System.out.println("Checksum=" + (r1 + r2 + (acum & 1)) + " | Frío: " + frioUs + " us | Caliente: " + calienteUs + " us");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac BenchmarkGuiaJmh.java && java BenchmarkGuiaJmh
```

Al imprimir el checksum evitamos que el JIT descarte el cálculo, y verás cómo la ejecución caliente tras warmup corre varias veces más rápido que la fría. Para decisiones reales de ingeniería usa el plugin Gradle de JMH.

**Salida esperada:**
```text
Checksum=... | Frío: ... us | Caliente: ... us (significativamente menor tras JIT)
```

**Trampa común:** Sacar conclusiones de rendimiento midiendo una única corrida fría sin warmup ni `Blackhole`.

**Si algo falla:**
- **Resultados muy variables entre corridas:** Cierra aplicaciones pesadas, usa `JMH` con `@Fork(2)` y mide varias iteraciones.

#### Ejercicio verificable 3
¿Qué optimización del compilador JIT puede borrar un cálculo entero en un microbenchmark si el resultado nunca se devuelve ni se consume?

**Respuesta esperada:** Eliminación de código muerto (Dead-Code Elimination)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Visibilidad entre hilos: volatile y relación happens-before**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Java Memory Model (JMM), sincronización y benchmarking con JMH** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Java Memory Model (JMM), sincronización y benchmarking con JMH)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Java Memory Model (JMM), sincronización y benchmarking con JMH** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Java Memory Model (JMM), sincronización y benchmarking con JMH** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Java Memory Model (JMM), sincronización y benchmarking con JMH** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Java Memory Model (JMM), sincronización y benchmarking con JMH** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Java Memory Model (JMM), sincronización y benchmarking con JMH** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Java Memory Model (JMM), sincronización y benchmarking con JMH** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 19](/curso/java/19) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 21](/curso/java/21).
