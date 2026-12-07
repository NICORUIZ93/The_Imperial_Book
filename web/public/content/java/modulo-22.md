# Módulo 22: Proyecto final integrador: motor aurora-java de cero a producción

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final integrador: motor aurora-java de cero a producción**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura del núcleo de dominio inmutable y sellado**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final integrador: motor aurora-java de cero a producción**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final integrador: motor aurora-java de cero a producción**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final integrador: motor aurora-java de cero a producción):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final integrador: motor aurora-java de cero a producción** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final integrador: motor aurora-java de cero a producción** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final integrador: motor aurora-java de cero a producción** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final integrador: motor aurora-java de cero a producción**. |


### Tema 1: Arquitectura del núcleo de dominio inmutable y sellado · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- integrar `record`, `sealed interface`, `enum`, `BigDecimal`/`long` y reglas encapsuladas en un núcleo sin dependencias externas
- separar claramente dominio puro de infraestructura (puertos e interfaces)
- validar todas las invariantes de un pedido desde el constructor

**Problema real:** Muchos cursos terminan con fragmentos sueltos sin mostrar cómo encajan realmente `record`, `sealed`, `ConcurrentHashMap`, `ExecutorService` y `Optional` en una sola aplicación limpia.

**Modelo mental:** El núcleo de dominio es el motor del automóvil: funciona y se prueba en el banco de pruebas sin necesidad de conectar el chasis ni la base de datos.

#### Cómo funciona

```mermaid
flowchart LR
  Dom["Núcleo puro (record Pedido + sealed ResultadoPedido)"] --> Port["Puerto InventarioPort"]
  Port -.-> Mem["Adaptador ConcurrentHashMap"]
  Port -.-> Sql["Adaptador JDBC/H2"]
```

1. **Definir tipos de dominio sellados:** `sealed interface ResultadoReserva permits Aprobada, Rechazada` elimina estados ambiguos.
2. **Declarar el puerto de inventario:** Una interfaz pequeña desacopla el motor de si los datos viven en memoria o en PostgreSQL.
3. **Mantener cero librerías en el dominio:** Solo Java estándar (`java.util`, `java.time`, `java.math`).

#### Conceptos clave
- **Arquitectura por puertos y adaptadores:** Separación donde el dominio define interfaces (puertos) y la infraestructura las implementa (adaptadores).
- **Capstone:** Proyecto integrador final que sintetiza y verifica todas las competencias de la ruta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `MotorAuroraFinal.java` en `~/labs/java/tienda-aurora` combinando dominio sellado, concurrencia con Virtual Threads y verificación en vivo:

```java
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;

sealed interface ResultadoReserva permits Aprobada, Rechazada {}
record Aprobada(String pedidoId, String sku, long totalCentavos, Instant en) implements ResultadoReserva {}
record Rechazada(String pedidoId, String motivo) implements ResultadoReserva {}

interface InventarioPort {
    boolean reservar(String sku, int cantidad);
    int stockActual(String sku);
}

final class InventarioEnMemoria implements InventarioPort {
    private final ConcurrentHashMap<String, Integer> stock = new ConcurrentHashMap<>();
    InventarioEnMemoria(Map<String, Integer> inicial) { stock.putAll(inicial); }

    @Override
    public boolean reservar(String sku, int cantidad) {
        boolean[] ok = {false};
        stock.compute(sku, (k, disp) -> {
            if (disp != null && disp >= cantidad) { ok[0] = true; return disp - cantidad; }
            return disp;
        });
        return ok[0];
    }

    @Override
    public int stockActual(String sku) { return stock.getOrDefault(sku, 0); }
}

public class MotorAuroraFinal {
    private final InventarioPort inventario;
    private final Map<String, Long> precios;

    MotorAuroraFinal(InventarioPort inventario, Map<String, Long> precios) {
        this.inventario = inventario;
        this.precios = Map.copyOf(precios);
    }

    ResultadoReserva procesar(String pedidoId, String sku, int cantidad) {
        if (cantidad <= 0) return new Rechazada(pedidoId, "Cantidad inválida");
        Long precio = precios.get(sku);
        if (precio == null) return new Rechazada(pedidoId, "SKU inexistente");
        if (!inventario.reservar(sku, cantidad)) return new Rechazada(pedidoId, "Sin stock");
        return new Aprobada(pedidoId, sku, precio * cantidad, Instant.now());
    }

    public static void main(String[] args) throws Exception {
        InventarioPort inv = new InventarioEnMemoria(Map.of("CAF-001", 3));
        MotorAuroraFinal motor = new MotorAuroraFinal(inv, Map.of("CAF-001", 1490L));

        List<Future<ResultadoReserva>> futuros = new ArrayList<>();
        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 1; i <= 5; i++) {
                String id = "PED-" + i;
                futuros.add(exec.submit(() -> motor.procesar(id, "CAF-001", 1)));
            }
        }
        long aprobados = 0, rechazados = 0;
        for (Future<ResultadoReserva> f : futuros) {
            switch (f.get()) {
                case Aprobada a -> aprobados++;
                case Rechazada r -> rechazados++;
            }
        }
        System.out.println("Aprobados=" + aprobados + " | Rechazados=" + rechazados + " | Stock restante=" + inv.stockActual("CAF-001"));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac MotorAuroraFinal.java && java MotorAuroraFinal
```

Cinco pedidos llegan en paralelo por Virtual Threads por solo 3 unidades de `CAF-001`: exactamente 3 resultan `Aprobada`, 2 `Rechazada("Sin stock")` y el stock termina en `0` sin ninguna condición de carrera.

**Salida esperada:**
```text
Aprobados=3 | Rechazados=2 | Stock restante=0
```

> **Trampa común:** Mezclar `System.out.println` o SQL directo dentro de `procesar(...)`: mantener el método retornando `ResultadoReserva` lo vuelve 100 % testeable.

**Si algo falla:**
- **Error en `switch (f.get())`:** Asegúrate de compilar con JDK 21+ que soporta *pattern matching for switch*.

#### Ejercicio verificable 1
En `MotorAuroraFinal`, si llegan 5 solicitudes simultáneas de 1 unidad para un stock inicial de 3, ¿cuántas se aprueban y cuánto stock queda?

**Respuesta esperada:** 3 aprobadas, 2 rechazadas y 0 de stock restante

</details>

### Tema 2: Auditoría de calidad: pruebas, cobertura y cierre sin fugas · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- verificar la suite completa del proyecto con un solo comando reproducible (`./gradlew clean check`)
- comprobar invariantes de concurrencia, validación de bordes y cierre limpio de recursos
- generar un informe de auditoría listo para portafolio o revisión técnica

**Problema real:** Entregas un repositorio donde el `README` no dice qué JDK usar, faltan pruebas de concurrencia y nadie logra reproducir la ejecución en otra máquina.

**Modelo mental:** La verificación automatizada es la firma de calidad del ingeniero: convierte «creo que funciona» en «estas pruebas reproducibles demuestran que funciona».

#### Cómo funciona

```mermaid
flowchart LR
  Code["aurora-java"] --> Check["./gradlew clean check"]
  Check --> Unit["Pruebas unitarias + concurrencia"]
  Check --> Jfr["Perfil JFR sin fugas"]
```

1. **Probar casos límite y concurrencia:** Verifica cantidad `0`, SKU inexistente y 100 hilos compitiendo por stock limitado.
2. **Documentar en `README.md`:** Incluye versión exacta del JDK (21+), comando de compilación/pruebas y salida esperada.
3. **Revisar salud con `jfr`:** Graba una corrida rápida confirmando memoria acotada y cero hilos colgados al salir.

#### Conceptos clave
- **Build reproducible:** Compilación y verificación que produce resultados consistentes en cualquier equipo siguiendo un único comando documentado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `VerificarMotor.java` en `~/labs/java/tienda-aurora` como verificación ejecutable rápida de los 3 casos clave de `MotorAuroraFinal`:

```java
import java.util.Map;

public class VerificarMotor {
    static void check(boolean condicion, String nombre) {
        if (!condicion) throw new AssertionError("Falló verificación: " + nombre);
        System.out.println("[OK] " + nombre);
    }

    public static void main(String[] args) {
        MotorAuroraFinal motor = new MotorAuroraFinal(
            new InventarioEnMemoria(Map.of("CAF-001", 2)),
            Map.of("CAF-001", 1490L)
        );
        check(motor.procesar("P1", "CAF-001", 0) instanceof Rechazada, "Rechaza cantidad cero");
        check(motor.procesar("P2", "NO-EXISTE", 1) instanceof Rechazada, "Rechaza SKU inexistente");
        check(motor.procesar("P3", "CAF-001", 2) instanceof Aprobada a && a.totalCentavos() == 2980L, "Aprueba compra válida con total exacto");
        check(motor.procesar("P4", "CAF-001", 1) instanceof Rechazada, "Rechaza cuando se agota el stock");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac MotorAuroraFinal.java VerificarMotor.java && java VerificarMotor
```

Cuatro aserciones cubren bordes (`0`), SKU inexistente, cálculo exacto (`2980` centavos) y agotamiento de stock.

**Salida esperada:**
```text
[OK] Rechaza cantidad cero
[OK] Rechaza SKU inexistente
[OK] Aprueba compra válida con total exacto
[OK] Rechaza cuando se agota el stock
```

> **Trampa común:** Probar solo el camino feliz: la mayoría de bugs reales viven en entradas inválidas y condiciones límite.

**Si algo falla:**
- **`cannot find symbol: class MotorAuroraFinal`:** Compila ambos archivos juntos (`javac MotorAuroraFinal.java VerificarMotor.java`) dentro de `~/labs/java/tienda-aurora`.

#### Ejercicio verificable 2
¿Qué cuatro escenarios mínimos valida `VerificarMotor` sobre `MotorAuroraFinal`?

**Respuesta esperada:** Cantidad cero, SKU inexistente, compra válida con total exacto y rechazo por stock agotado

</details>

### Tema 3: Empaquetado final y puente directo hacia Spring Boot · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- empaquetar tu aplicación `aurora-java` en un JAR ejecutable reproducible
- identificar qué piezas del núcleo Java se reutilizan tal cual en Spring Boot (`record`, interfaces, `Optional`, `BigDecimal`, JUnit)
- dar el salto natural al curso de Spring Boot sin lagunas de fundamentos

**Problema real:** Muchos desarrolladores saltan a Spring Boot sin dominar Java y ven `@Service`, `@Transactional` o `CompletableFuture` como magia negra incomprensible.

**Modelo mental:** Ahora que construiste tu propio motor con inyección por constructor, decoradores, transacciones JDBC y Virtual Threads, Spring Boot simplemente automatiza el cableado repetitivo alrededor de tu dominio Java limpio.

#### Cómo funciona

```mermaid
flowchart LR
  J["Dominio puro aurora-java (M00–M22)"] --> SB["Spring Boot: expone REST, inyecta beans y gestiona @Transactional"]
  SB --> MS["Microservicios Spring: escala por límites de dominio"]
```

1. **Generar el JAR ejecutable:** `jar cfe aurora-java.jar MotorAuroraFinal *.class` empaqueta todas las clases compiladas con punto de entrada `Main-Class`.
2. **Probar el JAR aislado:** `java -jar aurora-java.jar` verifica que arranca limpio con un único comando.
3. **Continuar hacia Spring Boot:** Tu siguiente paso natural es el curso de [Spring Boot](/curso/spring-boot/0), donde expondrás Tienda Aurora como API REST de producción.

#### Conceptos clave
- **JAR ejecutable:** Archivo comprimido `.jar` cuyo manifiesto (`META-INF/MANIFEST.MF`) declara `Main-Class` para arrancar con `java -jar`.
- **Núcleo agnóstico a frameworks:** Lógica de negocio escrita en Java puro que puede exponerse por consola, REST o eventos sin reescribirse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Empaqueta y ejecuta `MotorAuroraFinal` como JAR autónomo dentro de `~/labs/java/tienda-aurora`:

```bash
javac MotorAuroraFinal.java
jar cfe aurora-java.jar MotorAuroraFinal *.class
java -jar aurora-java.jar
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac MotorAuroraFinal.java && jar cfe aurora-java.jar MotorAuroraFinal *.class && java -jar aurora-java.jar
```

`jar cfe` crea el archivo (`c`), fija el nombre (`f`) y escribe automáticamente `Main-Class: MotorAuroraFinal` en el manifiesto (`e`).

**Salida esperada:**
```text
Aprobados=3 | Rechazados=2 | Stock restante=0
```

**Trampa común:** Intentar correr un JAR que depende de librerías externas sin incluir el classpath o usar el plugin `shadow`/`bootJar`: lanza `NoClassDefFoundError` al arrancar.

**Si algo falla:**
- **`no main manifest attribute`:** Falta la bandera `e` y el nombre de la clase con `main` al invocar `jar cfe`.

#### Ejercicio verificable 3
¿Qué bandera de la herramienta `jar` establece automáticamente la clase principal (`Main-Class`) en el manifiesto?

**Respuesta esperada:** -e (en jar cfe nombre.jar ClasePrincipal ...)

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura del núcleo de dominio inmutable y sellado**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final integrador: motor aurora-java de cero a producción** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un método llama `optionalUsuario.get().getEmail()` sin verificar `isPresent()` ni usar `orElseThrow()`. ¿Qué excepción rompe la petición cuando no existe el registro?

#### Procedimiento recomendado antes de programar (Proyecto final integrador: motor aurora-java de cero a producción)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final integrador: motor aurora-java de cero a producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final integrador: motor aurora-java de cero a producción** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final integrador: motor aurora-java de cero a producción** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final integrador: motor aurora-java de cero a producción** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final integrador: motor aurora-java de cero a producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final integrador: motor aurora-java de cero a producción** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 21](/curso/java/21) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **java**.
