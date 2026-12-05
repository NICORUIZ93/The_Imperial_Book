# Módulo 18: Sistema de módulos de Java (JPMS y module-info.java)

> **De dónde venimos:** En el [Módulo 17: APIs y compatibilidad](/curso/java/17) dejaste funcionando *Contrato público versionado con default methods y política de deprecación sin ruptura binaria*. Ahora abres `~/labs/java/aurora-java/m18` dentro de **Tienda Aurora Java (aurora-java)** para dar el siguiente paso natural: **Sistema de módulos de Java (JPMS y module-info.java)**.

## Aprende construyendo

### Tema 1: Encapsulación fuerte: module-info.java, exports y requires · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- escribir un descriptor `module-info.java` con `exports` y `requires`;
- entender la diferencia entre el *classpath* plano tradicional y el *module-path* de JPMS;
- verificar que un paquete no exportado queda inaccesible incluso si sus clases son `public`;

> **Antes de seguir:** En el *classpath* tradicional cualquier clase `public` de cualquier paquete puede importarse desde todo el proyecto. JPMS (Java 9+) añade una capa de encapsulación por encima de los paquetes.

> **Problema real:** Un equipo importa una clase `public` de `com.aurora.interno.Parser` que pensabas mantener privada; al cambiarla rompes sus builds.

> **Modelo mental:** Un módulo JPMS es una aduana: `exports com.aurora.api;` abre solo la ventanilla oficial; el resto de paquetes (`com.aurora.interno`) quedan sellados detrás del muro aunque tengan clases `public`.

#### Cómo funciona

```mermaid
flowchart LR
  App["module com.aurora.app (requires com.aurora.dominio)"] -->|"Solo paquetes exportados"| Exp["exports com.aurora.dominio.api"]
  App -.->|"BLOQUEADO"| Int["com.aurora.dominio.interno"]
```

1. **Declarar el descriptor:** Creas `module-info.java` en la raíz del código fuente del módulo.
2. **Exportar únicamente la API:** `exports com.aurora.dominio.api;` oculta automáticamente los demás paquetes.
3. **Declarar dependencias explícitas:** `requires java.sql;` o `requires com.aurora.dominio;` verifica que nada falte al arrancar la JVM.

#### Glosario del tema
- **JPMS (Java Platform Module System):** Sistema nativo de módulos del JDK (Java 9+) basado en `module-info.java`.
- **Encapsulación fuerte:** Regla de JPMS que impide acceder a paquetes no exportados incluso a sus clases `public`.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m18` · Archivo `src/com.aurora.dominio/module-info.java` · Estado previo: arrancas limpio en `~/labs/java/aurora-java/m18` con tu entorno verificado · Ejecución: `mkdir -p src/com.aurora.dominio/com/aurora/dominio/api out && javac -d out --module-source-path src -m com.aurora.dominio && java --module-path out -m com.aurora.dominio/com.aurora.dominio.api.SaludoModulo`.

En `~/labs/java/aurora-java/m18`, estructura un módulo `com.aurora.dominio` que exporta solo su paquete `api`:

```java
// src/com.aurora.dominio/module-info.java
module com.aurora.dominio {
    exports com.aurora.dominio.api;
}

// src/com.aurora.dominio/com/aurora/dominio/api/SaludoModulo.java
package com.aurora.dominio.api;

public class SaludoModulo {
    public static void main(String[] args) {
        System.out.println("Ejecutando dentro del módulo: " + SaludoModulo.class.getModule().getName());
    }
}
```

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m18`:

```bash
mkdir -p src/com.aurora.dominio/com/aurora/dominio/api out && javac -d out --module-source-path src -m com.aurora.dominio && java --module-path out -m com.aurora.dominio/com.aurora.dominio.api.SaludoModulo
```

Al arrancar con `--module-path` y `-m`, `SaludoModulo.class.getModule().getName()` confirma que corre como módulo nombrado `com.aurora.dominio`, no en el módulo anónimo del classpath.

> **Salida esperada:**
> ```text
> Ejecutando dentro del módulo: com.aurora.dominio
> ```

> **Trampa común:** Tener el mismo paquete (`com.aurora.util`) repartido en dos módulos distintos (*split package*): JPMS lo prohíbe y rechaza el arranque.

> **Si algo falla:**
> - **`package ... is not visible`:** El paquete no fue listado con `exports` en el `module-info.java` del módulo proveedor.

> **Dudas frecuentes:**
> - *¿Todos los proyectos Spring Boot necesitan `module-info.java`?* No: muchas aplicaciones empresariales corren perfecto en el classpath; JPMS brilla en librerías, plataformas modulares y runtimes reducidos con `jlink`.

#### Ejercicio verificable 1
En JPMS, ¿puede otro módulo importar una clase `public` ubicada en un paquete que NO está declarado en `exports`?

**Respuesta esperada:** No, JPMS bloquea el acceso a paquetes no exportados aunque sus clases sean public

</details>

### Tema 2: Acceso reflexivo controlado con opens para frameworks (Jackson/JPA) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir `exports` (acceso en compilación y ejecución) de `opens` (acceso reflexivo en tiempo de ejecución);
- habilitar reflexión dirigida con `opens paquete to framework`;
- diagnosticar `InaccessibleObjectException` en módulos Java 17/21;

> **Antes de seguir:** Frameworks como Jackson, Hibernate o Spring inspeccionan campos `private` usando reflexión. Con encapsulación fuerte, JPMS bloquea esa reflexión a menos que la autorices explícitamente.

> **Problema real:** Modularizas tu librería con `module-info.java` y de pronto Jackson lanza `InaccessibleObjectException: module com.aurora.dominio does not "opens com.aurora.dto"` al serializar un objeto.

> **Modelo mental:** `exports` da permiso para **compilar y llamar métodos públicos**; `opens` entrega una llave especial de mantenimiento solo en tiempo de ejecución para que un framework lea campos privados con reflexión.

#### Cómo funciona

```mermaid
flowchart LR
  Exp["exports com.aurora.api"] --> Comp["Compilación + llamadas públicas"]
  Op["opens com.aurora.dto to com.fasterxml.jackson.databind"] --> Ref["Solo reflexión en runtime para Jackson"]
```

1. **Abrir solo paquetes de DTOs/Entidades:** `opens com.aurora.dominio.dto to com.fasterxml.jackson.databind;` aplica principio de mínimo privilegio.
2. **Evitar `open module` salvo migración temporal:** Marcar todo el módulo `open` desactiva la protección reflexiva de todos sus paquetes.
3. **Conocer el escape de emergencia en CLI:** En librerías heredadas que no controlas, `--add-opens modulo/paquete=ALL-UNNAMED` resuelve el bloqueo temporalmente.

#### Glosario del tema
- **`opens`:** Directiva de `module-info.java` que permite reflexión profunda (incluyendo miembros `private`) en tiempo de ejecución sin permitir compilación directa.
- **`InaccessibleObjectException`:** Excepción lanzada por `setAccessible(true)` cuando un módulo no abrió el paquete destino.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m18` · Archivo `src/com.aurora.dominio/module-info.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 1** dentro de `~/labs/java/aurora-java/m18` · Ejecución: `java --describe-module -p out com.aurora.dominio`.

Ejemplo de `module-info.java` combinando `exports` para API pública y `opens` selectivo:

```java
module com.aurora.dominio {
    exports com.aurora.dominio.api;
    opens com.aurora.dominio.api to java.base;
}
```

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m18`:

```bash
java --describe-module -p out com.aurora.dominio
```

`java --describe-module` inspecciona el descriptor compilado confirmando qué paquetes están exportados (`exports`), cuáles abiertos (`opens`) y qué dependencias requiere (`requires java.base`).

> **Salida esperada:**
> ```text
> com.aurora.dominio
> exports com.aurora.dominio.api
> requires java.base mandated
> ```

> **Trampa común:** Confundir `exports` con `opens`: un paquete únicamente en `exports` sigue bloqueando `Field.setAccessible(true)` sobre campos `private`.

> **Si algo falla:**
> - **`module not found` en `opens ... to`:** El módulo destino especificado después de `to` debe existir en el `--module-path` (o ser un módulo estándar como `java.base`).

> **Dudas frecuentes:**
> - *¿Qué hace `requires transitive`?* Re-exporta una dependencia: si tu método público devuelve un tipo de `java.sql`, declara `requires transitive java.sql;` para que tus clientes también lo vean.

#### Ejercicio verificable 2
¿Qué directiva de `module-info.java` permite que una librería inspeccione campos privados mediante reflexión en tiempo de ejecución?

**Respuesta esperada:** opens

</details>

### Tema 3: Desacoplamiento con ServiceLoader (provides / uses) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- descubrir implementaciones desacopladas en tiempo de ejecución usando `java.util.ServiceLoader`;
- declarar proveedores y consumidores de servicios con `provides ... with` y `uses`;
- entender cómo JDBC carga drivers automáticamente sin `Class.forName`;

> **Antes de seguir:** `ServiceLoader` es el mecanismo nativo del JDK para arquitectura de plugins: el consumidor solo conoce la interfaz y descubre implementaciones conectadas en el módulo o JAR.

> **Problema real:** Quieres soportar nuevos proveedores de envío (DHL, FedEx, Local) instalando un JAR adicional sin recompilar ni editar el núcleo de `aurora-java`.

> **Modelo mental:** `uses` publica un anuncio de trabajo («necesito implementaciones de `Transportista`»); `provides ... with` entrega la hoja de vida; y `ServiceLoader.load(...)` realiza la conexión automática.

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

#### Glosario del tema
- **SPI (Service Provider Interface):** Interfaz diseñada para ser implementada por plugins externos descubiertos en runtime.
- **`ServiceLoader`:** Utilidad estándar del JDK que localiza e instancia implementaciones de una SPI.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Java (aurora-java)** · Carpeta `~/labs/java/aurora-java/m18` · Archivo `DemoSpi.java` · Estado previo: continúas sobre el trabajo probado en el **Tema 2** dentro de `~/labs/java/aurora-java/m18` · Ejecución: `javac DemoSpi.java && java DemoSpi`.

Crea `DemoSpi.java` para comprobar cómo el JDK mismo descubre servicios con `ServiceLoader` (por ejemplo, proveedores de `ToolProvider` como `javac`):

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

Ejecuta en tu terminal dentro de `~/labs/java/aurora-java/m18`:

```bash
javac DemoSpi.java && java DemoSpi
```

Sin importar clases internas del compilador, `ServiceLoader` descubre dinámicamente herramientas del JDK como `jar`, `javac`, `javadoc` o `javap` registradas como proveedores `ToolProvider`.

> **Salida esperada:**
> ```text
> Herramientas descubiertas vía ServiceLoader en este JDK:
>  - jar
>  - javac
>  - javadoc
>  - javap
>  - jdeps
>  - jlink
> ```

> **Trampa común:** Olvidar `uses MiInterfaz;` en el `module-info.java` del consumidor al trabajar en `--module-path`: `ServiceLoader` devuelve cero proveedores silenciosamente.

> **Si algo falla:**
> - **Lista vacía en classpath:** Asegúrate de tener el archivo `META-INF/services/<nombre.completo.Interfaz>` con el nombre de la clase proveedora dentro.

> **Dudas frecuentes:**
> - *¿JDBC usa esto hoy?* Sí: `DriverManager` usa `ServiceLoader<Driver>` para registrar H2 o PostgreSQL automáticamente apenas el JAR está en el classpath.

#### Ejercicio verificable 3
¿Qué clase estándar del JDK descubre implementaciones de una interfaz (SPI) registradas en `module-info.java` o `META-INF/services/`?

**Respuesta esperada:** ServiceLoader

</details>

> **Hacia dónde vamos:** Ya tienes listo *Módulo com.aurora.dominio con encapsulación fuerte verificada por javac --module-path* en `~/labs/java/aurora-java/m18`. En el [Módulo 19: JVM interna y profiling](/curso/java/19) reutilizarás exactamente estos conceptos para construir **JVM interna: memoria, Garbage Collectors, JIT y Java Flight Recorder**.
