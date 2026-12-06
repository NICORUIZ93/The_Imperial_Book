# Módulo 17: Diseño de APIs públicas, compatibilidad binaria y evolución

> **De dónde venimos:** En el [Módulo 16: HTTP y seguridad JCA](/curso/java/16) dejaste listo en `~/labs/java/tienda-aurora`: *Cliente HTTP con timeouts explícitos y utilidad criptográfica HMAC-SHA256 + AES-256-GCM verificada*. Seguimos trabajando dentro de **la misma carpeta `~/labs/java/tienda-aurora`** de **Tienda Aurora Java (tienda-aurora)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Diseño de APIs públicas, compatibilidad binaria y evolución**.

## Aprende construyendo

### Tema 1: Minimizar la superficie pública y encapsular paquetes internos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener clases auxiliares con visibilidad de paquete (sin `public`) por defecto
- separar API pública estable de clases internas (`internal`)
- evitar exponer tipos de librerías de terceros en firmas públicas de tus métodos

> **Antes de empezar:** Cada clase o método `public` que publicas en una biblioteca es una promesa a largo plazo: si lo cambias después, rompes a todos los proyectos que dependen de ti.

> **Problema real:** Un método público devuelve `ArrayList<Producto>` en lugar de `List<Producto>`; meses después cambias a una lista inmutable y rompes la compilación de cinco microservicios.

> **Modelo mental:** La superficie pública es la fachada de una tienda: puedes reorganizar la bodega trasera cada semana sin molestar a nadie siempre que no muevas la puerta principal.

#### Cómo funciona

```mermaid
flowchart LR
  Pub["API pública mínima (interfaces + records)"] --> Int["Clases package-private (libres de refactorizar)"]
```

1. **Usar visibilidad mínima:** Empieza siempre sin `public` (package-private); solo haz `public` lo que realmente forma parte del contrato.
2. **Aceptar interfaces, devolver tipos estables:** Recibe `Collection`/`List` y devuelve `List`/`Optional` sin filtrar detalles internos.
3. **Validar fronteras con `Objects.requireNonNull`:** Documenta y verifica precondiciones al entrar en la API pública.

#### Glosario del tema
- **Superficie pública:** Conjunto de clases, métodos, campos y excepciones accesibles desde fuera del módulo o librería.
- **Visibilidad package-private:** Visibilidad por defecto en Java (sin modificador) que oculta clases de implementación a otros paquetes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `ContratoApi.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac ContratoApi.java && java ContratoApi`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `ContratoApi.java` en `~/labs/java/tienda-aurora` separando interfaz pública estable de una implementación oculta:

```java
import java.util.*;

interface CatalogoApi {
    Optional<Long> precioDe(String sku);
    static CatalogoApi enMemoria(Map<String, Long> datos) {
        return new CatalogoInterno(Map.copyOf(datos));
    }
}

final class CatalogoInterno implements CatalogoApi {
    private final Map<String, Long> datos;
    CatalogoInterno(Map<String, Long> datos) { this.datos = datos; }

    @Override
    public Optional<Long> precioDe(String sku) {
        return Optional.ofNullable(datos.get(Objects.requireNonNull(sku, "sku obligatorio")));
    }
}

public class ContratoApi {
    public static void main(String[] args) {
        CatalogoApi api = CatalogoApi.enMemoria(Map.of("CAF-001", 1490L));
        System.out.println("Precio CAF-001: " + api.precioDe("CAF-001").orElse(0L));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac ContratoApi.java && java ContratoApi
```

El cliente solo conoce `CatalogoApi` y el método fábrica estático `CatalogoApi.enMemoria(...)`; puedes cambiar `CatalogoInterno` por completo sin romper a nadie.

> **Salida esperada:**
> ```text
> Precio CAF-001: 1490
> ```

> **Trampa común:** Devolver `HashMap` o `ArrayList` concretos en la firma de una interfaz pública: congela para siempre tu implementación interna.

> **Si algo falla:**
> - **Un paquete externo no puede instanciar la implementación:** Eso es intencional; expón solo el factory method en la interfaz pública.

> **Dudas frecuentes:**
> - *¿Por qué `Objects.requireNonNull(sku, "sku obligatorio")`?* Falla rápido con un mensaje exacto en la frontera en vez de explotar diez capas más abajo.

#### Ejercicio verificable 1
¿Por qué conviene declarar las clases de implementación sin `public` (package-private) detrás de una interfaz pública?

**Respuesta esperada:** Para poder refactorizar o reemplazar la implementación interna sin romper a los consumidores de la API

</details>

### Tema 2: Compatibilidad binaria frente a compatibilidad de código fuente · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- entender qué cambios rompen binarios ya compilados (`NoSuchMethodError`, `IncompatibleClassChangeError`)
- distinguir un cambio compatible en código fuente pero incompatible en bytecode (como cambiar el tipo de retorno de un método)
- aplicar Versionado Semántico (*SemVer*: MAJOR.MINOR.PATCH) con criterio real

> **Antes de empezar:** En ecosistemas con decenas de JARs, un consumidor puede actualizar tu librería en runtime sin recompilarse. Si cambiaste una firma binaria, el servidor falla con `NoSuchMethodError` al arrancar.

> **Problema real:** Cambias `int calcular()` a `long calcular()` pensando «es más grande y compatible»; el código que recompila pasa, pero los JARs ya compilados fallan en producción con `NoSuchMethodError: ()I`.

> **Modelo mental:** El bytecode codifica el tipo de retorno dentro de la firma exacta del método (`()I` vs `()J`). Cambiarlo es cambiar la cerradura: la llave vieja simplemente ya no entra.

#### Cómo funciona

```mermaid
flowchart LR
  V1["v1.0: int calcular() -> firma ()I"] -->|"Cambio a long ()J"| Break["JAR viejo -> NoSuchMethodError!"]
  V1 -->|"Sobrecarga + nuevo nombre"| Safe["v1.1: 100% compatible binario"]
```

1. **Conservar firmas existentes:** En versiones `MINOR` (`1.x`), añade métodos nuevos en vez de cambiar parámetros o retornos de métodos existentes.
2. **Evitar constantes `public static final` mutables de valor:** El compilador incrusta primitivos y `String` `static final` directo en el bytecode del llamador; cambiarlos no se refleja sin recompilar al cliente.
3. **Subir `MAJOR` (`2.0`) ante rupturas:** Solo elimina métodos deprecados en cambios de versión mayor bien comunicados.

#### Glosario del tema
- **Compatibilidad binaria:** Capacidad de sustituir un JAR por una versión nueva sin recompilar las aplicaciones que dependen de él.
- **`NoSuchMethodError`:** Error en tiempo de ejecución cuando el bytecode espera una firma de método que ya no existe en el classpath.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `EvolucionBinaria.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac EvolucionBinaria.java && java EvolucionBinaria`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `EvolucionBinaria.java` mostrando cómo añadir un método nuevo sin romper el método v1 existente:

```java
public class EvolucionBinaria {
    // v1.0: mantenido para compatibilidad binaria
    public int precioEnCentavos(String sku) {
        return (int) precioExactoCentavos(sku);
    }

    // v1.1: nueva firma segura para montos grandes sin romper v1.0
    public long precioExactoCentavos(String sku) {
        return "CAF-001".equals(sku) ? 1490L : 0L;
    }

    public static void main(String[] args) {
        EvolucionBinaria api = new EvolucionBinaria();
        System.out.println("Cliente v1.0 (int) : " + api.precioEnCentavos("CAF-001"));
        System.out.println("Cliente v1.1 (long): " + api.precioExactoCentavos("CAF-001"));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac EvolucionBinaria.java && java EvolucionBinaria
```

El cliente viejo sigue llamando `precioEnCentavos` sin `NoSuchMethodError`, mientras los clientes nuevos migran gradualmente a `precioExactoCentavos`.

> **Salida esperada:**
> ```text
> Cliente v1.0 (int) : 1490
> Cliente v1.1 (long): 1490
> ```

> **Trampa común:** Cambiar un parámetro `List<String>` a `Collection<String>` en una librería publicada: parece más general, pero rompe la compatibilidad binaria exacta de la firma.

> **Si algo falla:**
> - **Detectar rupturas antes de publicar:** En proyectos Gradle/Maven existen plugins como *japicmp* o *Revapi* que comparan automáticamente el bytecode de v1 vs v2 en CI.

> **Dudas frecuentes:**
> - *¿Añadir un parámetro a un `record` público es compatible?* No: cambia el constructor canónico y rompe tanto fuente como binario.

#### Ejercicio verificable 2
¿Por qué cambiar el tipo de retorno de un método público de `int` a `long` rompe la compatibilidad binaria en Java?

**Respuesta esperada:** Porque el bytecode incluye el tipo de retorno en el descriptor del método y los JARs viejos lanzarán NoSuchMethodError

</details>

### Tema 3: Evolucionar interfaces con default methods y @Deprecated(since, forRemoval) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir nuevas capacidades a una interfaz existente usando `default` sin romper implementaciones externas
- anotar reemplazos con `@Deprecated(since = "...", forRemoval = true)` y Javadoc `@deprecated`
- guiar migraciones limpias con avisos del compilador en lugar de eliminaciones bruscas

> **Antes de empezar:** Si agregas un método abstracto nuevo a una interfaz pública que 10 equipos implementan, todos dejan de compilar de golpe.

> **Problema real:** Tu interfaz `Notificador` necesita soportar notificaciones con prioridad; agregar el método abstracto rompe las 8 implementaciones personalizadas de clientes.

> **Modelo mental:** Un `default method` en una interfaz es un adaptador preinstalado: las implementaciones viejas siguen funcionando delegando al método original, y quien quiera optimizar el comportamiento nuevo puede sobrescribirlo.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface Notificador"] --> M1["enviar(msg) (v1.0)"]
  Int --> M2["default enviarUrgente(msg) -> enviar('[URG] '+msg) (v1.1)"]
```

1. **Usar `default` al extender interfaces:** Proporciona un comportamiento razonable en términos de los métodos ya existentes.
2. **Marcar retiros con `@Deprecated(since, forRemoval)`:** Informa desde qué versión quedó obsoleto y si se borrará en la próxima versión mayor.
3. **Documentar el reemplazo exacto:** Un `@Deprecated` sin indicar qué usar en su lugar frustra a quien mantiene el código.

#### Glosario del tema
- **`default method`:** Método con implementación concreta dentro de una interfaz que permite evolucionar contratos sin romper implementaciones previas.
- **`@Deprecated(since, forRemoval)`:** Anotación estándar (Java 9+) que marca APIs obsoletas indicando versión y si serán eliminadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (tienda-aurora)** · Carpeta única `~/labs/java/tienda-aurora` · Archivo que creas o editas ahora: `EvolucionInterfaz.java` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/java/tienda-aurora`: `build.gradle.kts` · Comando para probarlo: `javac EvolucionInterfaz.java && java EvolucionInterfaz`.

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `EvolucionInterfaz.java` evolucionando una interfaz con un `default method` y `@Deprecated`:

```java
interface Notificador {
    void enviar(String mensaje);

    default void enviarUrgente(String mensaje) {
        enviar("[URGENTE] " + mensaje);
    }

    @Deprecated(since = "1.2", forRemoval = true)
    default void notificarLegacy(String mensaje) {
        enviar(mensaje);
    }
}

public class EvolucionInterfaz {
    public static void main(String[] args) {
        Notificador consola = msg -> System.out.println("Notificación: " + msg);
        consola.enviar("Pedido recibido");
        consola.enviarUrgente("Pago rechazado");
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac EvolucionInterfaz.java && java EvolucionInterfaz
```

La lambda `consola` solo implementa `enviar(String)`, y aun así hereda automáticamente `enviarUrgente` sin romperse.

> **Salida esperada:**
> ```text
> Notificación: Pedido recibido
> Notificación: [URGENTE] Pago rechazado
> ```

> **Trampa común:** Abusar de `default methods` para meter estado o lógica compleja dentro de interfaces; úsalos para evolución compatible y métodos convenientes (como `Predicate.and`).

> **Si algo falla:**
> - **Conflicto diamante entre dos interfaces con el mismo `default`:** La clase que implementa ambas debe sobrescribir el método y elegir explícitamente `InterfazA.super.metodo()`.

> **Dudas frecuentes:**
> - *¿Qué hace el compilador cuando usas un método con `forRemoval = true`?* Emite una advertencia más severa (`removal warning`) para priorizar su migración.

#### Ejercicio verificable 3
¿Qué palabra clave permite añadir un método nuevo a una interfaz pública sin romper las clases que ya la implementaban?

**Respuesta esperada:** default

</details>

> **Hacia dónde vamos:** Ya tienes listo *Contrato público versionado con default methods y política de deprecación sin ruptura binaria* dentro de `~/labs/java/tienda-aurora`. En el [Módulo 18: Sistema de módulos JPMS](/curso/java/18) continuaremos sobre estos mismos archivos para avanzar a **Sistema de módulos de Java (JPMS y module-info.java)**.
