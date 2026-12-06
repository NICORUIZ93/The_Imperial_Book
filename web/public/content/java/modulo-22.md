# Módulo 22: Proyecto final integrador: motor aurora-java de cero a producción

> **De dónde venimos:** En el [Módulo 21: Producción y tuning JVM](/curso/java/21) dejaste listo en `~/labs/java/tienda-aurora`: *Runtime Java mínimo generado con jlink y archivo AppCDS verificado para arranque rápido*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Proyecto final integrador: motor aurora-java de cero a producción**.

## Aprende construyendo

### Tema 1: Arquitectura del núcleo de dominio inmutable y sellado · Avanzado · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- integrar `record`, `sealed interface`, `enum`, `BigDecimal`/`long` y reglas encapsuladas en un núcleo sin dependencias externas
- separar claramente dominio puro de infraestructura (puertos e interfaces)
- validar todas las invariantes de un pedido desde el constructor

> **Antes de empezar:** En este proyecto final reúnes los pilares de los Módulos 0–21 dentro de un único flujo coherente y verificable en `~/labs/java/tienda-aurora`.

> **Problema real:** Muchos cursos terminan con fragmentos sueltos sin mostrar cómo encajan realmente `record`, `sealed`, `ConcurrentHashMap`, `ExecutorService` y `Optional` en una sola aplicación limpia.

> **Modelo mental:** El núcleo de dominio es el motor del automóvil: funciona y se prueba en el banco de pruebas sin necesidad de conectar el chasis ni la base de datos.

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

#### Glosario del tema
- **Arquitectura por puertos y adaptadores:** Separación donde el dominio define interfaces (puertos) y la infraestructura las implementa (adaptadores).
- **Capstone:** Proyecto integrador final que sintetiza y verifica todas las competencias de la ruta.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `MotorAuroraFinal.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac MotorAuroraFinal.java && java MotorAuroraFinal`.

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

> **Salida esperada:**
> ```text
> Aprobados=3 | Rechazados=2 | Stock restante=0
> ```

> **Trampa común:** Mezclar `System.out.println` o SQL directo dentro de `procesar(...)`: mantener el método retornando `ResultadoReserva` lo vuelve 100 % testeable.

> **Si algo falla:**
> - **Error en `switch (f.get())`:** Asegúrate de compilar con JDK 21+ que soporta *pattern matching for switch*.

> **Dudas frecuentes:**
> - *¿Cómo conecto este mismo motor a PostgreSQL?* Creas un `InventarioJdbcAdapter implements InventarioPort` usando `PreparedStatement` y transacciones (Módulo 13) sin cambiar ni una línea de `MotorAuroraFinal`.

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

> **Antes de empezar:** Un proyecto profesional no termina cuando compila: termina cuando cualquiera puede clonarlo, ejecutar una sola orden y verificar que todas las pruebas y checks pasan en verde.

> **Problema real:** Entregas un repositorio donde el `README` no dice qué JDK usar, faltan pruebas de concurrencia y nadie logra reproducir la ejecución en otra máquina.

> **Modelo mental:** La verificación automatizada es la firma de calidad del ingeniero: convierte «creo que funciona» en «estas pruebas reproducibles demuestran que funciona».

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

#### Glosario del tema
- **Build reproducible:** Compilación y verificación que produce resultados consistentes en cualquier equipo siguiendo un único comando documentado.
- **Puerta de calidad (*quality gate*):** Conjunto mínimo de checks (compilación, pruebas, cobertura) que debe pasar antes de liberar una versión.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `VerificarMotor.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac MotorAuroraFinal.java VerificarMotor.java && java VerificarMotor`.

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

> **Salida esperada:**
> ```text
> [OK] Rechaza cantidad cero
> [OK] Rechaza SKU inexistente
> [OK] Aprueba compra válida con total exacto
> [OK] Rechaza cuando se agota el stock
> ```

> **Trampa común:** Probar solo el camino feliz: la mayoría de bugs reales viven en entradas inválidas y condiciones límite.

> **Si algo falla:**
> - **`cannot find symbol: class MotorAuroraFinal`:** Compila ambos archivos juntos (`javac MotorAuroraFinal.java VerificarMotor.java`) dentro de `~/labs/java/tienda-aurora`.

> **Dudas frecuentes:**
> - *¿En Gradle esto iría con JUnit 5?* Sí, cada `check(...)` se traduce 1-a-1 a un `@Test` en `src/test/java` como viste en el Módulo 12.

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

> **Antes de empezar:** Todo lo que construiste aquí —encapsulación, inyección por constructor, `record`, `Optional`, JDBC, JPA, concurrencia y JUnit— es exactamente la base sobre la que opera Spring Boot.

> **Problema real:** Muchos desarrolladores saltan a Spring Boot sin dominar Java y ven `@Service`, `@Transactional` o `CompletableFuture` como magia negra incomprensible.

> **Modelo mental:** Ahora que construiste tu propio motor con inyección por constructor, decoradores, transacciones JDBC y Virtual Threads, Spring Boot simplemente automatiza el cableado repetitivo alrededor de tu dominio Java limpio.

#### Cómo funciona

```mermaid
flowchart LR
  J["Dominio puro aurora-java (M00–M22)"] --> SB["Spring Boot: expone REST, inyecta beans y gestiona @Transactional"]
  SB --> MS["Microservicios Spring: escala por límites de dominio"]
```

1. **Generar el JAR ejecutable:** `jar cfe aurora-java.jar MotorAuroraFinal *.class` empaqueta todas las clases compiladas con punto de entrada `Main-Class`.
2. **Probar el JAR aislado:** `java -jar aurora-java.jar` verifica que arranca limpio con un único comando.
3. **Continuar hacia Spring Boot:** Tu siguiente paso natural es el curso de [Spring Boot](/curso/spring-boot/0), donde expondrás Tienda Aurora como API REST de producción.

#### Glosario del tema
- **JAR ejecutable:** Archivo comprimido `.jar` cuyo manifiesto (`META-INF/MANIFEST.MF`) declara `Main-Class` para arrancar con `java -jar`.
- **Núcleo agnóstico a frameworks:** Lógica de negocio escrita en Java puro que puede exponerse por consola, REST o eventos sin reescribirse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `aurora-java.jar` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac MotorAuroraFinal.java && jar cfe aurora-java.jar MotorAuroraFinal *.class && java -jar aurora-java.jar`.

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

> **Salida esperada:**
> ```text
> Aprobados=3 | Rechazados=2 | Stock restante=0
> ```

> **Trampa común:** Intentar correr un JAR que depende de librerías externas sin incluir el classpath o usar el plugin `shadow`/`bootJar`: lanza `NoClassDefFoundError` al arrancar.

> **Si algo falla:**
> - **`no main manifest attribute`:** Falta la bandera `e` y el nombre de la clase con `main` al invocar `jar cfe`.

> **Dudas frecuentes:**
> - *¿Estoy listo para Spring Boot?* Sí: dominas sintaxis, POO, colecciones, Streams, concurrencia, Gradle, JUnit, JDBC, JPA y JVM interna.

#### Ejercicio verificable 3
¿Qué bandera de la herramienta `jar` establece automáticamente la clase principal (`Main-Class`) en el manifiesto?

**Respuesta esperada:** -e (en jar cfe nombre.jar ClasePrincipal ...)

</details>

> **Hacia dónde vamos:** Completaste el recorrido de cero a master de **Tienda Aurora Java (tienda-aurora)** dentro de `~/labs/java/tienda-aurora` con *Motor completo aurora-java en ~/labs/java/tienda-aurora compilado, concurrente, persistente y verificado de punta a punta* verificado y listo para portafolio o producción.
