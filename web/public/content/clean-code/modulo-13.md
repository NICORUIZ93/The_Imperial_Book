# Módulo 13: Probar cada capa

**Objetivo:** escribir la prueba adecuada para cada capa del servicio de pedidos: dominio con JUnit puro, casos de uso con adaptadores falsos, adaptador web con `@WebMvcTest`, persistencia con `@DataJpaTest` y H2, el cliente HTTP con `MockRestServiceServer`, y vigilar la arquitectura con ArchUnit.

**Fuente:** ideas de Tom Hombergs («Get Your Hands Dirty on Clean Architecture») y Robert C. Martin («Clean Code»), y documentación oficial de Spring Boot 4.2 y de ArchUnit. Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0, Gradle 9.2.1, JUnit 6.1.3 y ArchUnit 1.5.1: todas las pruebas, la falla real de `@WebMvcTest` sin un `@MockitoBean` y la de ArchUnit. Testcontainers 2.0.5 compila pero no se ejecutó: no hay Docker en la máquina de prueba (se muestra el error real).

Para practicar: el proyecto `reparto` de tres módulos del capítulo 12. Las pruebas van en `src/test/java` de cada módulo, en el mismo paquete que la clase que prueban. Ejecuta `./gradlew test` desde la raíz.

## Aprende construyendo

### Tema 1: Pruebas del dominio con JUnit puro · Básico · 15 min

#### Explicación

Cada capa se prueba con la herramienta más liviana que alcance. El **dominio** es la capa con más reglas, y como es Java puro, sus pruebas son las más rápidas y las más numerosas. Esa forma (muchas pruebas abajo, pocas arriba) se llama **pirámide de pruebas** (test pyramid).

Una **prueba parametrizada** (`@ParameterizedTest`) ejecuta el mismo método con varios datos. Con `@CsvSource` cada texto `"2, 9000"` es un caso: los valores llegan a los parámetros del método en orden.

#### Ejemplos

```animacion
cc13-pruebas-dominio
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Elegir los casos de una regla
paso: Para «entre 1 y 50 kg», prueba los bordes: 1 y 50 deben pasar.
paso: Prueba justo afuera: 0 y 51 deben fallar.
paso: Un caso del medio (10) basta para el resto. Los errores casi siempre están en los bordes.
```

### Tema 2: Casos de uso con adaptadores falsos · Básico · 15 min

#### Explicación

Para probar un **caso de uso** se crea el servicio real con adaptadores falsos en sus puertos de salida: `new PedidoService(new PedidoRepositoryEnMemoria(), new NotificadorFalso())`. Así se prueba la coordinación completa (buscar, cambiar, guardar, avisar) sin Spring, sin base de datos y sin red.

Después de actuar, la prueba revisa dos cosas: lo que respondió el caso de uso y lo que pasó en los puertos (qué quedó guardado, qué aviso salió).

#### Ejemplos

```animacion
cc13-casos-de-uso
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Falso o mock
paso: Un adaptador falso es una clase tuya que de verdad guarda y busca, en memoria.
paso: Un mock (con Mockito) es un objeto vacío al que le dices qué responder en cada prueba.
paso: Para los puertos de salida, el falso suele ser más claro: se escribe una vez y sirve para todas las pruebas del servicio.
```

### Tema 3: Adaptador web con @WebMvcTest · Intermedio · 25 min

#### Explicación

**`@WebMvcTest`** es una **prueba por porción** (test slice): Spring crea solo la parte web (el controlador, Jackson, el `@RestControllerAdvice`) y nada de JPA ni de la configuración. En Spring Boot 4.2 la anotación está en el paquete `org.springframework.boot.webmvc.test.autoconfigure` y llega con el starter `spring-boot-starter-webmvc-test`.

Los puertos de entrada se reemplazan con **`@MockitoBean`** (de Spring Framework), y las peticiones se hacen con **`MockMvcTester`**, que simula HTTP sin abrir un puerto y se revisa con `assertThat`. Se prueba lo que es del adaptador: rutas, JSON, códigos HTTP y traducción de excepciones.

#### Ejemplos

```animacion
cc13-webmvctest
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El cambio de paquete en Boot 4
paso: En Spring Boot 3 el import era `org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest`.
paso: En Spring Boot 4.2 es `org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest`.
paso: Si copias una prueba vieja y no compila, revisa primero este import y que esté `spring-boot-starter-webmvc-test` en el `build.gradle`.
```

```pasos
titulo: Ejemplo 2 · Comparar JSON sin importar el orden
paso: `.bodyJson().isLenientlyEqualTo("{…}")` compara el JSON sin importar el orden de las claves.
paso: `.bodyJson().extractingPath("$.detail")` saca un solo campo con una ruta JSONPath.
paso: Revisa solo lo que importa en cada prueba: si comparas todo el JSON, cualquier campo nuevo rompe pruebas que no tenían que ver.
```

### Tema 4: Adaptador de persistencia con @DataJpaTest y H2 · Intermedio · 20 min

#### Explicación

**`@DataJpaTest`** es la porción de JPA: crea las entidades, los repositorios de Spring Data y una base de datos en memoria (H2), y deshace los cambios al final de cada prueba (**rollback**). En Spring Boot 4.2 está en `org.springframework.boot.data.jpa.test.autoconfigure` y llega con `spring-boot-starter-data-jpa-test`.

Lo que se prueba es el **mapeo** del adaptador: que un `Pedido` guardado y vuelto a leer llegue igual. Como el adaptador es un `@Component`, se agrega con `@Import`.

#### Ejemplos

```animacion
cc13-datajpatest
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Qué no probar aquí
paso: No pruebes `save` o `findById` de Spring Data: ya los probó Spring.
paso: Prueba tu código: `aEntidad`, `aDominio` y cualquier consulta que escribas tú.
paso: Las reglas del pedido no se prueban aquí: ya las cubren las pruebas del dominio.
```

### Tema 5: Adaptador externo con MockRestServiceServer · Intermedio · 15 min

#### Explicación

Para probar un adaptador que llama por HTTP a otro servicio no hace falta el otro servicio. **`MockRestServiceServer`** (de `spring-test`) se engancha a un `RestClient.Builder` y responde lo que le digas, sin red.

Se le dice qué petición debe llegar (URL, método, JSON del cuerpo) y qué contestar (éxito o error). Al final, `verify()` falla si la petición esperada nunca llegó.

#### Ejemplos

```animacion
cc13-restclient-test
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Comparar el JSON que sale
paso: `content().json("{…}")` compara el cuerpo enviado con el JSON esperado, sin importar el orden ni los espacios.
paso: Si el adaptador manda `"mensaje"` en vez de `"texto"`, la prueba falla con `Expected: texto` y `but none found`: falta el campo que el servicio espera.
paso: Así el contrato con el servicio externo queda escrito en una prueba.
```

### Tema 6: Testcontainers (explicado, sin ejecutar) · Avanzado · 20 min

#### Explicación

H2 es cómodo, pero no es la base de datos de producción: hay SQL que funciona en H2 y no en PostgreSQL, y al revés. **Testcontainers** es una librería que, durante la prueba, arranca un contenedor de **Docker** con la base de datos real y lo apaga al terminar.

Con Spring Boot se usa `@ServiceConnection`: Spring lee la dirección, el usuario y la clave del contenedor y configura la conexión sola. Necesita Docker instalado y encendido. En la máquina donde se probó este curso no hay Docker: la prueba compila, pero al ejecutarla falla con el error que ves en la animación.

#### Ejemplos

```animacion
cc13-testcontainers
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Los nombres de Testcontainers 2
paso: En Testcontainers 2 las librerías se llaman `testcontainers-postgresql` y `testcontainers-junit-jupiter` (antes `postgresql` y `junit-jupiter`).
paso: La clase está en `org.testcontainers.postgresql.PostgreSQLContainer` y ya no lleva `<?>`.
paso: Spring Boot 4.2 fija la versión 2.0.5: en el `build.gradle` no se escribe el número.
```

```pasos
titulo: Ejemplo 2 · Cuándo vale la pena
paso: Si solo usas `save` y `findById`, H2 basta.
paso: Si escribes SQL propio, usas funciones de PostgreSQL o migraciones con Flyway, usa Testcontainers en esas pruebas.
paso: Con Docker encendido, la primera ejecución descarga la imagen `postgres:18-alpine`; las siguientes arrancan en segundos.
```

### Tema 7: ArchUnit para vigilar las reglas · Avanzado · 25 min

#### Explicación

**ArchUnit** es una librería que revisa la arquitectura con pruebas de JUnit: lee las clases compiladas y comprueba reglas como «ninguna clase de `..domain..` depende de `org.springframework..`». Si alguien rompe la regla, la prueba falla y dice qué clase, qué línea y qué dependencia.

Complementa a los módulos de Gradle: el compilador vigila lo que está entre módulos, y ArchUnit vigila lo que está dentro de un mismo módulo, como «el controlador solo usa puertos de entrada, nunca `PedidoService`». En el patrón `..domain..`, los dos puntos significan «cualquier paquete antes o después».

#### Ejemplos

```animacion
cc13-archunit
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Agregar ArchUnit
paso: En `adapters/build.gradle`, agrega `testImplementation 'com.tngtech.archunit:archunit-junit5:1.5.1'`.
paso: Crea `ArquitecturaTest` con `@AnalyzeClasses(packages = "co.reparto.pedidos")`.
paso: `ImportOption.DoNotIncludeTests.class` deja afuera las clases de prueba, que sí pueden usar cualquier cosa.
```

```pasos
titulo: Ejemplo 2 · Leer la falla
paso: La primera línea repite la regla en inglés: `no classes that reside in a package '..adapter.in..' should depend on …`.
paso: `was violated (3 times)` cuenta los lugares: el parámetro del constructor, el campo y la llamada al método.
paso: `(PedidoController.java:47)` dice la línea. La solución es volver a pedir `CrearPedidoUseCase` en el constructor.
```
