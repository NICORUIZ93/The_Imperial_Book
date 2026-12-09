# Nueva Parte 2 del curso Clean Code: Arquitectura hexagonal desde cero, paso a paso

Nicolás dijo: «no hay una sección completa de arquitectura hexagonal desde cero con implementación paso a paso, con ejemplos básicos a ejemplos más completos» y «algo está fallando en la forma de la explicación». La Parte 2 actual (capítulos 8 a 15) está ordenada por conceptos sueltos (puertos, adaptadores, ensamblar, probar…) y salta de un lado a otro. **Se reemplaza por una construcción progresiva**: el estudiante escribe, desde un archivo Java de 30 líneas, el mismo servicio que va creciendo capítulo a capítulo hasta el servicio completo de Reparto con Spring Boot.

Sigue también `/tmp/stage/INSTRUCCIONES.md`, `/tmp/stage/INSTRUCCIONES-CC.md` y `/tmp/stage/INSTRUCCIONES-EJEMPLOS.md` (formato del capítulo, ejemplos con código completo + `salida` real, animaciones, verificación, entrega). Lo que cambia está aquí.

## La forma de la explicación (aplica a TODOS los temas)

`#### Explicación` tiene siempre estas tres partes, en este orden, cada una en su propio párrafo corto (máximo 90 palabras):

1. **Qué es:** primero en palabras de todos los días, con una comparación concreta de la vida real (un enchufe y su adaptador de viaje, una ventanilla de un banco, un mesero…), y después la definición técnica con su nombre oficial en negrita.
2. **Para qué sirve:** el problema concreto que resuelve en Reparto (qué se rompe o qué cuesta si no lo haces).
3. **Cómo se hace:** los pasos en una o dos frases, en el orden en que los vas a ver en los ejemplos.

Nada de citas de autores dentro de la explicación (los autores van solo en la línea **Fuente** del capítulo). Nada de párrafos abstractos: cada idea se aterriza en una clase o un método de Reparto.

## Temario de la nueva Parte 2 (capítulos 8 a 18)

Todos los nombres de clases y paquetes siguen el proyecto final ya probado en `/tmp/stage/cc-lab-2/reparto` (léelo entero: es el destino al que se llega en el capítulo 18). Paquete `co.reparto.pedidos`.

- **Cap. 8 · Qué es la arquitectura hexagonal (desde cero):** el problema del controlador que lo hace todo (corto, con el código real que ya existe), la idea del hexágono (adentro: las reglas; afuera: web, base de datos, correo), puertos (los enchufes: interfaces) y adaptadores (los adaptadores de viaje: clases que conectan una tecnología), la regla de dependencias (todo apunta hacia adentro) y un diagrama mermaid. Sin código de Spring todavía.
- **Cap. 9 · Tu primera hexagonal en un solo archivo:** sin Spring ni Gradle, `java Reparto.java`. Ejemplo 1: una regla (calcular la tarifa de un envío). Ejemplo 2: un puerto de salida (`interface PedidoRepository`) y un adaptador en memoria. Ejemplo 3: un puerto de entrada (`interface CrearPedidoUseCase`) y el servicio que lo implementa. Ejemplo 4: cambiar el adaptador (memoria → archivo de texto) **sin tocar** las reglas: misma salida.
- **Cap. 10 · El dominio paso a paso:** `Pedido` (entidad con identidad `PedidoId`), `Dinero` y `Direccion` (records), invariantes en el constructor, `EstadoPedido`, excepciones del dominio. Cada tema agrega una pieza al mismo código y la ejecuta.
- **Cap. 11 · Casos de uso y puertos paso a paso:** `CrearPedidoCommand`, `CrearPedidoUseCase`, `PedidoService`, `PedidoRepository`, `Notificador`, adaptadores en memoria y la primera prueba con JUnit (proyecto Gradle de un módulo, sin Spring).
- **Cap. 12 · Llevarlo a Spring Boot:** crear el proyecto (start.spring.io), mover el código, `@Configuration` y `@Bean` para conectar puertos y adaptadores sin poner Spring en el dominio, `./gradlew bootRun`.
- **Cap. 13 · El adaptador web paso a paso:** `@RestController`, request/response (DTOs) y mapeo, errores del dominio a HTTP con `ProblemDetail`, probar con `curl` (salidas reales).
- **Cap. 14 · El adaptador de persistencia paso a paso:** Spring Data JPA con H2, `PedidoJpaEntity` separada de `Pedido`, mapeo, cambiar el adaptador en memoria por el de JPA sin tocar el dominio ni el servicio.
- **Cap. 15 · Un adaptador hacia afuera: el notificador:** `NotificadorEnConsola` y `NotificadorRestClient` con `RestClient`, elegir uno u otro con `@Bean`.
- **Cap. 16 · Separar en módulos y vigilar las reglas:** Gradle multimódulo (`domain`, `application`, `adapters`), el error real de compilación cuando el dominio importa Spring, ArchUnit y su falla real.
- **Cap. 17 · Probar cada capa:** dominio con JUnit puro, servicio con adaptadores falsos, `@WebMvcTest`, `@DataJpaTest`, `MockRestServiceServer`, Testcontainers (explicado sin ejecutar: no hay Docker).
- **Cap. 18 · Proyecto final y errores comunes:** completar asignar conductor y marcar entregado, las pruebas en verde, `bootRun` + `curl`; la hexagonal de mentira (interfaces para todo, capas que solo pasan datos) y cuándo NO usar hexagonal.

Cada capítulo empieza con un tema «Dónde estamos» de un párrafo + un diagrama mermaid pequeño que marque qué pieza se agrega en este capítulo. Los ejemplos de cada tema suben de a un escalón: del más básico (pocas líneas) al más completo, y **cada ejemplo muestra los archivos completos que cambian** y la `salida` real (`java`, `./gradlew test`, `./gradlew bootRun` + `curl`, errores de compilación).

## Reutilizar

- Proyecto final probado: `/tmp/stage/cc-lab-2/reparto` (con `mirror.gradle` para Maven Central). El controlador gordo: `/tmp/stage/cc-lab-2/gordo`. Logs reales: `/tmp/stage/cc-lab-2/logs`.
- Capítulos actuales 8 a 15 y sus animaciones (`/home/claude/wt/web/public/content/clean-code/`, `src/app/animations/codigo-vivo/clean-code-08.ts` … `-15.ts`): reutiliza lo que sirva, pero el orden y la forma son los de arriba.
- No ejecutes `./gradlew --stop`.

## Entrega

- `/tmp/stage/out3/modulo-8.md` … `modulo-18.md` (los de tu parte), animaciones nuevas en `/tmp/stage/out3/clean-code-NN.ts` (una por capítulo, nombres `ccNN-...`, constantes `CCNN_...`) con su `/tmp/stage/out3/clean-code-NN.json`, y `/tmp/stage/out3/track-<tu parte>.txt` (por capítulo: título, título corto, descripción de una línea, temas).
- Reporte final breve.
