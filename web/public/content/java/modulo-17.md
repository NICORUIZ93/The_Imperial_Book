# Módulo 17: Diseño de APIs públicas, compatibilidad binaria y evolución

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Diseño de APIs públicas, compatibilidad binaria y evolución**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Minimizar la superficie pública y encapsular paquetes internos**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Diseño de APIs públicas, compatibilidad binaria y evolución**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Diseño de APIs públicas, compatibilidad binaria y evolución**.

**Ficha conceptual (las 5 preguntas clave para Diseño de APIs públicas, compatibilidad binaria y evolución):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Diseño de APIs públicas, compatibilidad binaria y evolución** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Diseño de APIs públicas, compatibilidad binaria y evolución** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Diseño de APIs públicas, compatibilidad binaria y evolución** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Diseño de APIs públicas, compatibilidad binaria y evolución**. |


### Tema 1: Minimizar la superficie pública y encapsular paquetes internos · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- mantener clases auxiliares con visibilidad de paquete (sin `public`) por defecto
- separar API pública estable de clases internas (`internal`)
- evitar exponer tipos de librerías de terceros en firmas públicas de tus métodos

**Problema real:** Un método público devuelve `ArrayList<Producto>` en lugar de `List<Producto>`; meses después cambias a una lista inmutable y rompes la compilación de cinco microservicios.

**Modelo mental:** La superficie pública es la fachada de una tienda: puedes reorganizar la bodega trasera cada semana sin molestar a nadie siempre que no muevas la puerta principal.

#### Cómo funciona

```mermaid
flowchart LR
  Pub["API pública mínima (interfaces + records)"] --> Int["Clases package-private (libres de refactorizar)"]
```

1. **Usar visibilidad mínima:** Empieza siempre sin `public` (package-private); solo haz `public` lo que realmente forma parte del contrato.
2. **Aceptar interfaces, devolver tipos estables:** Recibe `Collection`/`List` y devuelve `List`/`Optional` sin filtrar detalles internos.
3. **Validar fronteras con `Objects.requireNonNull`:** Documenta y verifica precondiciones al entrar en la API pública.

#### Conceptos clave
- **Superficie pública:** Conjunto de clases, métodos, campos y excepciones accesibles desde fuera del módulo o librería.
- **Visibilidad package-private:** Visibilidad por defecto en Java (sin modificador) que oculta clases de implementación a otros paquetes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Precio CAF-001: 1490
```

> **Trampa común:** Devolver `HashMap` o `ArrayList` concretos en la firma de una interfaz pública: congela para siempre tu implementación interna.

**Si algo falla:**
- **Un paquete externo no puede instanciar la implementación:** Eso es intencional; expón solo el factory method en la interfaz pública.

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

**Problema real:** Cambias `int calcular()` a `long calcular()` pensando «es más grande y compatible»; el código que recompila pasa, pero los JARs ya compilados fallan en producción con `NoSuchMethodError: ()I`.

**Modelo mental:** El bytecode codifica el tipo de retorno dentro de la firma exacta del método (`()I` vs `()J`). Cambiarlo es cambiar la cerradura: la llave vieja simplemente ya no entra.

#### Cómo funciona

```mermaid
flowchart LR
  V1["v1.0: int calcular() -> firma ()I"] -->|"Cambio a long ()J"| Break["JAR viejo -> NoSuchMethodError!"]
  V1 -->|"Sobrecarga + nuevo nombre"| Safe["v1.1: 100% compatible binario"]
```

1. **Conservar firmas existentes:** En versiones `MINOR` (`1.x`), añade métodos nuevos en vez de cambiar parámetros o retornos de métodos existentes.
2. **Evitar constantes `public static final` mutables de valor:** El compilador incrusta primitivos y `String` `static final` directo en el bytecode del llamador; cambiarlos no se refleja sin recompilar al cliente.
3. **Subir `MAJOR` (`2.0`) ante rupturas:** Solo elimina métodos deprecados en cambios de versión mayor bien comunicados.

#### Conceptos clave
- **Compatibilidad binaria:** Capacidad de sustituir un JAR por una versión nueva sin recompilar las aplicaciones que dependen de él.
- **`NoSuchMethodError`:** Error en tiempo de ejecución cuando el bytecode espera una firma de método que ya no existe en el classpath.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Cliente v1.0 (int) : 1490
Cliente v1.1 (long): 1490
```

> **Trampa común:** Cambiar un parámetro `List<String>` a `Collection<String>` en una librería publicada: parece más general, pero rompe la compatibilidad binaria exacta de la firma.

**Si algo falla:**
- **Detectar rupturas antes de publicar:** En proyectos Gradle/Maven existen plugins como *japicmp* o *Revapi* que comparan automáticamente el bytecode de v1 vs v2 en CI.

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

**Problema real:** Tu interfaz `Notificador` necesita soportar notificaciones con prioridad; agregar el método abstracto rompe las 8 implementaciones personalizadas de clientes.

**Modelo mental:** Un `default method` en una interfaz es un adaptador preinstalado: las implementaciones viejas siguen funcionando delegando al método original, y quien quiera optimizar el comportamiento nuevo puede sobrescribirlo.

#### Cómo funciona

```mermaid
flowchart LR
  Int["interface Notificador"] --> M1["enviar(msg) (v1.0)"]
  Int --> M2["default enviarUrgente(msg) -> enviar('[URG] '+msg) (v1.1)"]
```

1. **Usar `default` al extender interfaces:** Proporciona un comportamiento razonable en términos de los métodos ya existentes.
2. **Marcar retiros con `@Deprecated(since, forRemoval)`:** Informa desde qué versión quedó obsoleto y si se borrará en la próxima versión mayor.
3. **Documentar el reemplazo exacto:** Un `@Deprecated` sin indicar qué usar en su lugar frustra a quien mantiene el código.

#### Conceptos clave
- **`default method`:** Método con implementación concreta dentro de una interfaz que permite evolucionar contratos sin romper implementaciones previas.
- **`@Deprecated(since, forRemoval)`:** Anotación estándar (Java 9+) que marca APIs obsoletas indicando versión y si serán eliminadas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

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

**Salida esperada:**
```text
Notificación: Pedido recibido
Notificación: [URGENTE] Pago rechazado
```

**Trampa común:** Abusar de `default methods` para meter estado o lógica compleja dentro de interfaces; úsalos para evolución compatible y métodos convenientes (como `Predicate.and`).

**Si algo falla:**
- **Conflicto diamante entre dos interfaces con el mismo `default`:** La clase que implementa ambas debe sobrescribir el método y elegir explícitamente `InterfazA.super.metodo()`.

#### Ejercicio verificable 3
¿Qué palabra clave permite añadir un método nuevo a una interfaz pública sin romper las clases que ya la implementaban?

**Respuesta esperada:** default

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Minimizar la superficie pública y encapsular paquetes internos**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Diseño de APIs públicas, compatibilidad binaria y evolución** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Mientras recorres una `List<Pedido>` con `for (Pedido p : pedidos)` llamas `pedidos.remove(p)` y salta `ConcurrentModificationException`. ¿Cómo eliminas de forma segura?

#### Procedimiento recomendado antes de programar (Diseño de APIs públicas, compatibilidad binaria y evolución)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Diseño de APIs públicas, compatibilidad binaria y evolución** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Diseño de APIs públicas, compatibilidad binaria y evolución** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño de APIs públicas, compatibilidad binaria y evolución** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño de APIs públicas, compatibilidad binaria y evolución** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Diseño de APIs públicas, compatibilidad binaria y evolución** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Diseño de APIs públicas, compatibilidad binaria y evolución** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 16](/curso/java/16) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 18](/curso/java/18).
