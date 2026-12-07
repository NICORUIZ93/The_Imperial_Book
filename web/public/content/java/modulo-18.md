# Módulo 18: Sistema de módulos de Java (JPMS y module-info.java)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Sistema de módulos de Java (JPMS y module-info.java)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Encapsulación fuerte: module-info.java, exports y requires**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Sistema de módulos de Java (JPMS y module-info.java)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Java combina tipado estático fuerte con compilación a bytecode ejecutado sobre la **JVM** (gestión automática de memoria Heap/Stack y recolección de basura). Los tipos primitivos viven por valor, mientras que las variables de objeto almacenan referencias; diseñar con interfaces, inmutabilidad y manejo explícito de excepciones previene fallos en tiempo de ejecución. En este módulo aplicas exactamente ese principio al trabajar con **Sistema de módulos de Java (JPMS y module-info.java)**.

**Ficha conceptual (las 5 preguntas clave para Sistema de módulos de Java (JPMS y module-info.java)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Sistema de módulos de Java (JPMS y module-info.java)** dentro de `java`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Sistema de módulos de Java (JPMS y module-info.java)** en proyectos de java. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `java`. |
| **Por qué se aplica aquí** | Porque dominar **Sistema de módulos de Java (JPMS y module-info.java)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Sistema de módulos de Java (JPMS y module-info.java)**. |


### Tema 1: Encapsulación fuerte: module-info.java, exports y requires · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir un descriptor `module-info.java` con `exports` y `requires`
- entender la diferencia entre el *classpath* plano tradicional y el *module-path* de JPMS
- verificar que un paquete no exportado queda inaccesible incluso si sus clases son `public`

**Problema real:** Un equipo importa una clase `public` de `com.aurora.interno.Parser` que pensabas mantener privada; al cambiarla rompes sus builds.

**Modelo mental:** Un módulo JPMS es una aduana: `exports com.aurora.api;` abre solo la ventanilla oficial; el resto de paquetes (`com.aurora.interno`) quedan sellados detrás del muro aunque tengan clases `public`.

#### Cómo funciona

```mermaid
flowchart LR
  App["module com.aurora.app (requires com.aurora.dominio)"] -->|"Solo paquetes exportados"| Exp["exports com.aurora.dominio.api"]
  App -.->|"BLOQUEADO"| Int["com.aurora.dominio.interno"]
```

1. **Declarar el descriptor:** Creas `module-info.java` en la raíz del código fuente del módulo.
2. **Exportar únicamente la API:** `exports com.aurora.dominio.api;` oculta automáticamente los demás paquetes.
3. **Declarar dependencias explícitas:** `requires java.sql;` o `requires com.aurora.dominio;` verifica que nada falte al arrancar la JVM.

#### Conceptos clave
- **JPMS (Java Platform Module System):** Sistema nativo de módulos del JDK (Java 9+) basado en `module-info.java`.
- **Encapsulación fuerte:** Regla de JPMS que impide acceder a paquetes no exportados incluso a sus clases `public`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/com.aurora.dominio
```

**Paso 2 — Escribe `src/com.aurora.dominio/module-info.java`** dentro de `~/labs/java/tienda-aurora`:

```java
// src/com.aurora.dominio/module-info.java
module com.aurora.dominio {
    exports com.aurora.dominio.api;
}
```

**Paso 3 — Escribe `src/com.aurora.dominio/com/aurora/dominio/api/SaludoModulo.java`**:

```java
// src/com.aurora.dominio/com/aurora/dominio/api/SaludoModulo.java
package com.aurora.dominio.api;

public class SaludoModulo {
    public static void main(String[] args) {
        System.out.println("Ejecutando dentro del módulo: " + SaludoModulo.class.getModule().getName());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
mkdir -p src/com.aurora.dominio/com/aurora/dominio/api out && javac -d out --module-source-path src -m com.aurora.dominio && java --module-path out -m com.aurora.dominio/com.aurora.dominio.api.SaludoModulo
```

Al arrancar con `--module-path` y `-m`, `SaludoModulo.class.getModule().getName()` confirma que corre como módulo nombrado `com.aurora.dominio`, no en el módulo anónimo del classpath.

**Salida esperada:**
```text
Ejecutando dentro del módulo: com.aurora.dominio
```

> **Trampa común:** Tener el mismo paquete (`com.aurora.util`) repartido en dos módulos distintos (*split package*): JPMS lo prohíbe y rechaza el arranque.

**Si algo falla:**
- **`package ... is not visible`:** El paquete no fue listado con `exports` en el `module-info.java` del módulo proveedor.

#### Ejercicio verificable 1
En JPMS, ¿puede otro módulo importar una clase `public` ubicada en un paquete que NO está declarado en `exports`?

**Respuesta esperada:** No, JPMS bloquea el acceso a paquetes no exportados aunque sus clases sean public

</details>

### Tema 2: Acceso reflexivo controlado con opens para frameworks (Jackson/JPA) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- distinguir `exports` (acceso en compilación y ejecución) de `opens` (acceso reflexivo en tiempo de ejecución)
- habilitar reflexión dirigida con `opens paquete to framework`
- diagnosticar `InaccessibleObjectException` en módulos Java 17/21

**Problema real:** Modularizas tu librería con `module-info.java` y de pronto Jackson lanza `InaccessibleObjectException: module com.aurora.dominio does not "opens com.aurora.dto"` al serializar un objeto.

**Modelo mental:** `exports` da permiso para **compilar y llamar métodos públicos**; `opens` entrega una llave especial de mantenimiento solo en tiempo de ejecución para que un framework lea campos privados con reflexión.

#### Cómo funciona

```mermaid
flowchart LR
  Exp["exports com.aurora.api"] --> Comp["Compilación + llamadas públicas"]
  Op["opens com.aurora.dto to com.fasterxml.jackson.databind"] --> Ref["Solo reflexión en runtime para Jackson"]
```

1. **Abrir solo paquetes de DTOs/Entidades:** `opens com.aurora.dominio.dto to com.fasterxml.jackson.databind;` aplica principio de mínimo privilegio.
2. **Evitar `open module` salvo migración temporal:** Marcar todo el módulo `open` desactiva la protección reflexiva de todos sus paquetes.
3. **Conocer el escape de emergencia en CLI:** En librerías heredadas que no controlas, `--add-opens modulo/paquete=ALL-UNNAMED` resuelve el bloqueo temporalmente.

#### Conceptos clave
- **`opens`:** Directiva de `module-info.java` que permite reflexión profunda (incluyendo miembros `private`) en tiempo de ejecución sin permitir compilación directa.
- **`InaccessibleObjectException`:** Excepción lanzada por `setAccessible(true)` cuando un módulo no abrió el paquete destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Paso 1 — Prepara la carpeta o dependencia** (ejecuta en tu terminal):

```bash
mkdir -p src/com.aurora.dominio
```

**Paso 2 — Escribe `src/com.aurora.dominio/module-info.java`** dentro de `~/labs/java/tienda-aurora`:

```java
module com.aurora.dominio {
    exports com.aurora.dominio.api;
    opens com.aurora.dominio.api to java.base;
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora` (recompilando `module-info.java` primero):

```bash
javac -d out --module-source-path src -m com.aurora.dominio && java -p out --describe-module com.aurora.dominio
```

`java -p out --describe-module com.aurora.dominio` inspecciona el descriptor compilado confirmando qué paquetes están exportados (`exports`), cuáles abiertos (`qualified opens`) y qué dependencias requiere (`requires java.base`).

**Salida esperada:**
```text
com.aurora.dominio
exports com.aurora.dominio.api
requires java.base mandated
qualified opens com.aurora.dominio.api to java.base
```

> **Trampa común:** Confundir `exports` con `opens`: un paquete únicamente en `exports` sigue bloqueando `Field.setAccessible(true)` sobre campos `private`.

**Si algo falla:**
- **`module not found` en `opens ... to`:** El módulo destino especificado después de `to` debe existir en el `--module-path` (o ser un módulo estándar como `java.base`).

#### Ejercicio verificable 2
¿Qué directiva de `module-info.java` permite que una librería inspeccione campos privados mediante reflexión en tiempo de ejecución?

**Respuesta esperada:** opens

</details>

### Tema 3: Desacoplamiento con ServiceLoader (provides / uses) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- descubrir implementaciones desacopladas en tiempo de ejecución usando `java.util.ServiceLoader`
- declarar proveedores y consumidores de servicios con `provides ... with` y `uses`
- entender cómo JDBC carga drivers automáticamente sin `Class.forName`

**Problema real:** Quieres soportar nuevos proveedores de envío (DHL, FedEx, Local) instalando un JAR adicional sin recompilar ni editar el núcleo de `aurora-java`.

**Modelo mental:** `uses` publica un anuncio de trabajo («necesito implementaciones de `Transportista`»); `provides ... with` entrega la hoja de vida; y `ServiceLoader.load(...)` realiza la conexión automática.

#### Cómo funciona

```mermaid
flowchart LR
  Core["Núcleo (uses Transportista)"] --> SL["ServiceLoader.load(Transportista.class)"]
  SL --> P1["Plugin A (provides Transportista with EnviosLocal)"]
  SL --> P2["Plugin B (provides Transportista with EnviosExpress)"]
```

1. **Definir la interfaz SPI:** Una interfaz pública en el módulo de API (`Transportista`).
2. **Registrar proveedor en `module-info.java`:** `provides com.aurora.spi.Transportista with com.aurora.local.EnvioLocal;` (o en `META-INF/services/` en classpath).
3. **Iterar proveedores con `ServiceLoader`:** `ServiceLoader.load(Transportista.class).stream()` carga implementaciones de forma perezosa.

#### Conceptos clave
- **SPI (Service Provider Interface):** Interfaz diseñada para ser implementada por plugins externos descubiertos en runtime.
- **`ServiceLoader`:** Utilidad estándar del JDK que localiza e instancia implementaciones de una SPI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/java/tienda-aurora` y Crea `DemoSpi.java` para comprobar cómo el JDK mismo descubre servicios con `ServiceLoader` (por ejemplo, proveedores de `ToolProvider` como `javac`):

```java
import java.util.ServiceLoader;
import java.util.spi.ToolProvider;

public class DemoSpi {
    public static void main(String[] args) {
        System.out.println("Herramientas descubiertas vía ServiceLoader en este JDK:");
        ServiceLoader.load(ToolProvider.class).stream()
            .map(p -> p.get().name())
            .sorted()
            .limit(6)
            .forEach(nombre -> System.out.println(" - " + nombre));
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/tienda-aurora`:

```bash
javac DemoSpi.java && java DemoSpi
```

Sin importar clases internas del compilador, `ServiceLoader` descubre dinámicamente herramientas del JDK como `jar`, `javac`, `javadoc` o `javap` registradas como proveedores `ToolProvider`.

**Salida esperada:**
```text
Herramientas descubiertas vía ServiceLoader en este JDK:
 - jar
 - javac
 - javadoc
 - javap
 - jdeps
 - jlink
```

**Trampa común:** Olvidar `uses MiInterfaz;` en el `module-info.java` del consumidor al trabajar en `--module-path`: `ServiceLoader` devuelve cero proveedores silenciosamente.

**Si algo falla:**
- **Lista vacía en classpath:** Asegúrate de tener el archivo `META-INF/services/<nombre.completo.Interfaz>` con el nombre de la clase proveedora dentro.

#### Ejercicio verificable 3
¿Qué clase estándar del JDK descubre implementaciones de una interfaz (SPI) registradas en `module-info.java` o `META-INF/services/`?

**Respuesta esperada:** ServiceLoader

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Encapsulación fuerte: module-info.java, exports y requires**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Sistema de módulos de Java (JPMS y module-info.java)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un endpoint compara tokens con `if (token == "secreto")` y devuelve `false` aunque el texto sea idéntico. ¿Qué compara `==` en objetos Java frente a `.equals()`?

#### Procedimiento recomendado antes de programar (Sistema de módulos de Java (JPMS y module-info.java))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Sistema de módulos de Java (JPMS y module-info.java)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Sistema de módulos de Java (JPMS y module-info.java)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Sistema de módulos de Java (JPMS y module-info.java)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Sistema de módulos de Java (JPMS y module-info.java)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Sistema de módulos de Java (JPMS y module-info.java)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Sistema de módulos de Java (JPMS y module-info.java)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 17](/curso/java/17) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 19](/curso/java/19).
