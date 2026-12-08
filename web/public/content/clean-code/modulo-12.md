# Módulo 12: Ensamblar con Spring y Gradle

**Objetivo:** crear el proyecto de Spring Boot 4.2, ordenar los paquetes por capa, unir puertos y adaptadores con `@Configuration` y `@Bean` sin anotar el dominio, y partir el proyecto en módulos de Gradle para que el compilador no deje mezclar capas.

**Fuente:** ideas de Robert C. Martin («Clean Architecture») y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»: ensamblar la aplicación y cuidar las fronteras con módulos), y documentación oficial de Spring Boot 4.2 y de Gradle. Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0 y Gradle 9.2.1: el proyecto generado con la API de start.spring.io, el proyecto de tres módulos, el error real de compilación cuando el dominio usa Spring y el error real de arranque cuando falta un bean.

Para practicar: genera el proyecto como dice el tema 1 y luego reorganízalo en tres carpetas (`domain`, `application`, `adapters`) como en el tema 4. Ejecuta los comandos de Gradle desde la carpeta raíz del proyecto.

## Aprende construyendo

### Tema 1: Crear el proyecto con Spring Initializr (start.spring.io) · Básico · 15 min

#### Explicación

**Spring Initializr** es el servicio oficial que arma un proyecto de Spring Boot listo para abrir: en la página start.spring.io eliges Gradle, Java 25, Spring Boot 4.2.0, el paquete y las dependencias, y descargas un `.zip`. La misma página tiene una API que se puede llamar con `curl`, con las mismas opciones.

Para Reparto se piden tres dependencias: **Spring Web** (`web`), **Spring Data JPA** (`data-jpa`) y **H2** (`h2`). El proyecto trae el **Gradle Wrapper** (`gradlew`), un script que descarga la versión de Gradle que el proyecto necesita: no hace falta instalar Gradle.

#### Ejemplos

```animacion
cc12-initializr
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Las opciones de la página
paso: Project: Gradle - Groovy. Language: Java. Spring Boot: 4.2.0.
paso: Group: `co.reparto`. Artifact: `reparto`. Package name: `co.reparto.pedidos`. Java: 25.
paso: Dependencies: Spring Web, Spring Data JPA y H2 Database. Botón GENERATE: descarga `reparto.zip`.
```

```pasos
titulo: Ejemplo 2 · La primera vez con el wrapper
paso: Descomprime el `.zip` y abre una terminal en la carpeta `reparto`.
paso: En Linux o macOS ejecuta `./gradlew bootRun`; en Windows, `gradlew.bat bootRun`.
paso: La primera vez descarga Gradle 9.9.3 y las librerías, y tarda unos minutos. Las siguientes veces arranca en segundos.
```

### Tema 2: Estructura de paquetes: domain, application, adapter · Básico · 15 min

#### Explicación

Los paquetes cuentan la arquitectura. Debajo de `co.reparto.pedidos` van cuatro: `domain` (el negocio), `application` (con `port.in`, `port.out` y `service`), `adapter` (con `in.web`, `out.persistence` y `out.notificacion`) y `config` (lo que une las piezas).

Quien abre el proyecto ve en segundos qué hace la aplicación (los nombres en `port.in`) y con qué tecnologías habla (los nombres en `adapter`). `RepartoApplication` queda en el paquete raíz para que Spring encuentre todo lo que está debajo.

#### Ejemplos

```animacion
cc12-paquetes
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Dónde va una clase nueva
paso: Un adaptador que lee pedidos desde un archivo CSV: `adapter.in.csv`.
paso: Un puerto para consultar el clima antes de despachar: `application.port.out`.
paso: Su implementación con RestClient: `adapter.out.clima`. La regla del negocio que use el clima: `domain`.
```

### Tema 3: Configuración con @Configuration y @Bean · Intermedio · 20 min

#### Explicación

Un **bean** es un objeto que Spring crea y guarda para pasárselo a quien lo pida. Hay dos formas de declararlo: anotar la clase (`@Component`, `@RestController`) o escribir un método con **`@Bean`** dentro de una clase con **`@Configuration`**, que devuelve el objeto creado con `new`.

Los adaptadores pueden llevar anotaciones, porque ya dependen de Spring. El dominio y la aplicación no: `PedidoService` se crea en `PedidoConfig` con un `@Bean`. Así el centro sigue siendo Java puro y se puede usar igual en una prueba o en otro framework.

#### Ejemplos

```animacion
cc12-configuracion
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un bean, varias interfaces
paso: El método `@Bean` devuelve `PedidoService`, que implementa los cuatro puertos de entrada.
paso: Cuando `PedidoController` pide un `CrearPedidoUseCase`, Spring busca un bean que lo implemente y encuentra ese.
paso: Lo mismo para `AsignarConductorUseCase`, `MarcarEntregadoUseCase` y `ConsultarPedidoUseCase`: es el mismo objeto.
```

```pasos
titulo: Ejemplo 2 · Elegir el adaptador con una propiedad
paso: `@Value("${reparto.notificaciones.url:}") String url` lee la propiedad; lo que va después de `:` es el valor si no existe (aquí, vacío).
paso: Si `url` está vacía, el método devuelve `new NotificadorEnConsola()`.
paso: Si tiene una dirección, devuelve `new NotificadorRestClient(RestClient.create(url))`. El servicio no se entera del cambio.
```

### Tema 4: Gradle multimódulo · Intermedio · 25 min

#### Explicación

Un **proyecto multimódulo** de Gradle está partido en varios **módulos** (subproyectos): cada uno es una carpeta con su `build.gradle`, sus fuentes y sus dependencias. `settings.gradle` dice cuáles existen con `include`.

Reparto tiene tres: `domain` (sin dependencias), `application` (depende de `domain`) y `adapters` (depende de los dos y de Spring Boot). Una dependencia entre módulos se escribe `implementation project(':domain')`. Lo importante es lo que **no** está: ni `domain` ni `application` tienen Spring en su lista.

#### Ejemplos

```animacion
cc12-multimodulo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Mover las carpetas del proyecto generado
paso: Crea las carpetas `domain`, `application` y `adapters` en la raíz.
paso: Mueve `src/` dentro de `adapters/`, junto con el `build.gradle` generado.
paso: Crea `domain/src/main/java/co/reparto/pedidos/domain/` y pasa ahí las clases del capítulo 9, con `package co.reparto.pedidos.domain;` arriba.
paso: Crea `application/src/main/java/co/reparto/pedidos/application/` con `port/in`, `port/out` y `service`, y pasa ahí las clases del capítulo 10.
paso: Reemplaza `settings.gradle` y los cuatro `build.gradle` (raíz, `domain`, `application`, `adapters`) por los de la animación, y ejecuta `./gradlew projects` para ver los tres módulos.
```

```pasos
titulo: Ejemplo 2 · Ejecutar una tarea de un solo módulo
paso: `./gradlew :domain:test` corre solo las pruebas del dominio: segundos, sin Spring.
paso: `./gradlew test` corre las de los tres módulos.
paso: `./gradlew bootRun` funciona desde la raíz: Gradle busca la tarea en los módulos y solo `adapters` la tiene.
```

### Tema 5: El compilador impide mezclar capas · Intermedio · 15 min

#### Explicación

Con módulos separados, la regla de dependencias deja de ser un acuerdo y pasa a ser una ley: si el dominio importa algo de Spring o de la aplicación, **no compila**, porque esas clases no están en su lista de dependencias. El error aparece en tu computador antes de que el cambio llegue a nadie.

Es la protección más fuerte y la más barata: no necesita pruebas extra. Su costo es tener más archivos `build.gradle` que mantener.

#### Ejemplos

```animacion
cc12-compilador-vigila
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Leer el error
paso: `Pedido.java:4: error: package org.springframework.stereotype does not exist` dice archivo, línea y causa.
paso: «does not exist» no significa que Spring no esté instalado: significa que este módulo no lo tiene en sus dependencias.
paso: La solución no es agregar Spring a `domain/build.gradle`: es quitar la anotación del dominio y declarar el bean en `PedidoConfig`.
```

### Tema 6: El error más común: falta un bean · Básico · 15 min

#### Explicación

Al sacar las anotaciones del dominio y de la aplicación, Spring ya no encuentra esas clases solo. Si se olvida el `@Bean` en la configuración, la aplicación no arranca y muestra `APPLICATION FAILED TO START` con la frase «required a bean of type … that could not be found».

El mensaje dice exactamente qué falta: quién lo pidió (el parámetro y el constructor) y de qué tipo. La solución es declarar ese bean en una clase `@Configuration`.

#### Ejemplos

```animacion
cc12-bean-faltante
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · El mismo error en una prueba
paso: `@WebMvcTest` solo crea el controlador, no la configuración.
paso: Si a la prueba le falta un `@MockitoBean` de algún puerto, falla con `No qualifying bean of type 'co.reparto.pedidos.application.port.in.ConsultarPedidoUseCase' available`.
paso: Es el mismo problema con otras palabras: alguien pide un bean que nadie declaró. Lo verás en el capítulo 13.
```
