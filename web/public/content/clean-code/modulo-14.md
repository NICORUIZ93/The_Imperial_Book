# Módulo 14: El error más común: la hexagonal de mentira

**Objetivo:** reconocer la hexagonal de mentira (interfaces y mapeadores para todo, capas que solo pasan datos), decidir cuándo no usar arquitectura hexagonal y aplicar dos atajos aceptables: el mapeo mínimo y un solo módulo vigilado por ArchUnit.

**Fuente:** ideas de Tom Hombergs («Get Your Hands Dirty on Clean Architecture»: estrategias de mapeo y atajos conscientes), Robert C. Martin («Clean Architecture») y Alistair Cockburn («Hexagonal Architecture»), y documentación oficial de Spring Boot 4.2 y de ArchUnit. Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0 y Gradle 9.2.1: los ejemplos de Java puro con `java Archivo.java`, el CRUD de ciudades con `curl` y el proyecto de un solo módulo con ArchUnit 1.5.1, incluida su falla real.

Para practicar: los ejemplos de Java puro en un archivo suelto. El CRUD de ciudades en cualquier proyecto de Spring Boot con Web, JPA y H2 (capítulo 12, tema 1). El proyecto de un solo módulo es el de `reparto` con todo `src/` en la raíz y un solo `build.gradle`.

## Aprende construyendo

### Tema 1: La hexagonal de mentira: interfaces para todo · Intermedio · 20 min

#### Explicación

La **hexagonal de mentira** es copiar los nombres sin la idea: `PedidoInputPort`, `PedidoInputPortImpl`, `PedidoOutputPort`, `PedidoOutputAdapter`… cada uno llama al siguiente con los mismos datos y ninguno decide nada. Hay más archivos, más saltos al leer el código y la misma falta de reglas que en el controlador gordo.

La prueba de fuego es preguntar: ¿dónde está la regla del negocio? Si la respuesta es «en ningún lado» o «en el adaptador», hay capas, pero no hay dominio. Lo que protege no son las interfaces: es tener las reglas en el centro y que el centro no dependa de afuera.

#### Ejemplos

```animacion
cc14-hexagonal-mentira
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La interfaz con una sola implementación
paso: `PedidoService` (interfaz) con `PedidoServiceImpl` (única clase que la implementa) es el caso más común.
paso: Pregunta qué otra implementación tendrá: si la respuesta es «ninguna», la interfaz no aporta.
paso: En Reparto los puertos de entrada sí aportan: cada llamador ve solo su caso de uso, y en `@WebMvcTest` se reemplazan con `@MockitoBean`.
```

```pasos
titulo: Ejemplo 2 · Una interfaz que sí vale la pena
paso: `PedidoRepository` tiene dos implementaciones reales: JPA en producción y el `HashMap` en las pruebas.
paso: `Notificador` tiene tres: consola, RestClient y el falso.
paso: Un puerto se justifica cuando hay tecnología que cambia detrás, o una frontera que proteger.
```

### Tema 2: Capas vacías que solo pasan datos · Intermedio · 15 min

#### Explicación

Una **capa de paso** (pass-through) recibe datos y los entrega sin transformarlos. El caso típico son los mapeadores entre clases idénticas: `PedidoRequest` → `PedidoComando` → `PedidoModelo` → `PedidoEntidad`, todas con los mismos campos.

Su costo aparece con cada cambio: un dato nuevo obliga a tocar todas las clases y todos los mapeos, aunque nadie lo transforme. Mapear solo vale la pena donde las dos formas son de verdad distintas o cambian por razones distintas.

#### Ejemplos

```animacion
cc14-capas-pasan-datos
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Contar el costo de un campo
paso: Toma un dato nuevo, como el teléfono del cliente.
paso: Cuenta cuántos archivos hay que tocar para que viaje del JSON a la base de datos.
paso: Si son más que las capas donde ese dato tiene un significado distinto, sobran capas de paso.
```

### Tema 3: Cuándo NO usar hexagonal · Básico · 15 min

#### Explicación

La arquitectura hexagonal se paga con más archivos y más saltos al leer. Se gana cuando hay **reglas del negocio** que proteger y **tecnologías que cambian** alrededor. Si una parte del sistema solo guarda y lista datos (un **CRUD**: crear, leer, actualizar y borrar), no hay nada que proteger.

En Reparto, la lista de ciudades donde se entrega es un CRUD: una entidad, un repositorio de Spring Data y un controlador. Los pedidos sí tienen reglas (peso, tarifa, estados) y por eso sí usan hexagonal. Las dos formas pueden convivir en el mismo proyecto.

#### Ejemplos

```animacion
cc14-cuando-no
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Tres preguntas antes de decidir
paso: ¿Hay reglas que deben cumplirse siempre (estados, límites, cálculos)? Si no, un CRUD basta.
paso: ¿Va a cambiar la tecnología de afuera (otra base, otro proveedor de mensajes)? Si sí, los puertos ayudan.
paso: ¿Lo van a mantener varias personas por años? Si sí, las fronteras claras evitan que se vuelva un controlador gordo.
```

```pasos
titulo: Ejemplo 2 · Cuando el CRUD crece
paso: Reparto decide que una ciudad no se puede desactivar si tiene pedidos sin entregar.
paso: Esa es la primera regla del negocio de las ciudades.
paso: Es el momento de mover `Ciudad` a un dominio con su método `desactivar()` y un caso de uso. No antes.
```

### Tema 4: Atajo aceptable: el mapeo mínimo · Intermedio · 15 min

#### Explicación

Tom Hombergs describe varias **estrategias de mapeo**: no mapear, mapear en los dos sentidos en cada frontera, o mapear todo con un modelo por caso de uso. Ninguna es la correcta siempre; se elige por caso.

Reparto usa el **mapeo mínimo**: se mapea donde las formas cambian por razones distintas (JSON ↔ comando, dominio → JSON, dominio ↔ tabla) y no se mapea donde no aportaría (el caso de uso de consulta devuelve el `Pedido` del dominio). Los mapeos son métodos cortos junto a la clase que los usa, sin clases `Mapper` aparte.

#### Ejemplos

```animacion
cc14-mapeo-minimo
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Por qué la tabla sí lleva su propia clase
paso: `PedidoJpaEntity` necesita un constructor vacío, `@Id` y campos que JPA pueda llenar.
paso: `Pedido` necesita un constructor privado y reglas en sus métodos.
paso: Son requisitos opuestos: aquí el mapeo sí paga su costo. Escribirlo una vez en el adaptador es más barato que llenar el dominio de anotaciones.
```

### Tema 5: Atajo aceptable: un solo módulo con ArchUnit · Intermedio · 20 min

#### Explicación

Los tres módulos de Gradle del capítulo 12 son la protección más fuerte, pero agregan archivos de configuración. Un atajo aceptable es dejar **un solo módulo** con los mismos paquetes y que **ArchUnit** vigile las fronteras en cada `./gradlew test`.

`onionArchitecture()` de ArchUnit describe la arquitectura de una vez: el dominio en el centro, la aplicación alrededor y cada adaptador afuera, sin que los adaptadores se usen entre sí. La diferencia con los módulos: el error aparece al correr las pruebas y no al compilar.

#### Ejemplos

```animacion
cc14-un-modulo-archunit
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · La primera falla de onionArchitecture
paso: Sin `withOptionalLayers(true)`, la regla falla con `Layer 'domain service' is empty`, porque Reparto no tiene servicios de dominio.
paso: Sin `ignoreDependency(resideInAPackage("..config.."), alwaysTrue())`, falla por `PedidoConfig`, que crea adaptadores y servicios.
paso: Con esas dos líneas, la regla describe tu proyecto real y pasa.
```

```pasos
titulo: Ejemplo 2 · Cuándo pasar a módulos
paso: Si el equipo es pequeño y todos corren las pruebas antes de subir cambios, un módulo con ArchUnit basta.
paso: Si el proyecto crece o el dominio se va a usar en otra aplicación, separa `domain` en su propio módulo.
paso: Los paquetes ya están bien puestos, así que el cambio es mover carpetas y escribir los `build.gradle`.
```
