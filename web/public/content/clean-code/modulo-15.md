# Módulo 15: Proyecto final: el servicio de pedidos de Reparto

**Objetivo:** tener funcionando de punta a punta el servicio de pedidos de Reparto en arquitectura hexagonal (crear pedido, asignar conductor y marcar entregado), con sus pruebas por capa, ArchUnit, y ejecutarlo con `./gradlew bootRun` y peticiones `curl`.

**Fuente:** ideas de Alistair Cockburn («Hexagonal Architecture»), Robert C. Martin («Clean Architecture») y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»), y documentación oficial de Spring Boot 4.2. Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0 y Gradle 9.2.1: `./gradlew test` con sus 24 pruebas en verde, `./gradlew bootRun` y cada petición `curl` de este capítulo con su respuesta real, y el error de puerto ocupado provocado de verdad.

Para practicar: el proyecto `reparto` completo de los capítulos 9 a 13 (tres módulos: `domain`, `application`, `adapters`). Abre dos terminales en la carpeta raíz: una para `./gradlew bootRun` y otra para las peticiones `curl`. En Windows usa `gradlew.bat` y escribe el JSON de `curl` con comillas dobles escapadas.

## Aprende construyendo

### Tema 1: Mapa del servicio de pedidos · Básico · 15 min

#### Explicación

El servicio tiene tres módulos y un camino claro para cada petición: entra por un **adaptador de entrada** (el controlador REST), cruza un **puerto de entrada** (un caso de uso), el **servicio de aplicación** coordina, el **dominio** aplica las reglas y los **puertos de salida** llevan los datos a sus adaptadores (JPA con H2 y el notificador).

Son 30 clases de producción y 10 archivos de pruebas. Lo que más importa no es cuántas hay, sino que cada una tiene un solo motivo para cambiar.

```mermaid
flowchart LR
  C["curl"] --> W["PedidoController<br/>adapter.in.web"]
  W --> UC(["CrearPedidoUseCase<br/>AsignarConductorUseCase<br/>MarcarEntregadoUseCase<br/>ConsultarPedidoUseCase"])
  UC --> S["PedidoService<br/>application.service"]
  S --> D["Pedido, Dinero, Direccion<br/>domain"]
  S --> R(["PedidoRepository"])
  S --> N(["Notificador"])
  JPA["PedidoPersistenceAdapter + H2"] -.->|implementa| R
  LOG["NotificadorEnConsola / NotificadorRestClient"] -.->|implementa| N
```

#### Ejemplos

```animacion
cc15-mapa
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar dónde cambiar algo
paso: «La tarifa por kilo sube a $1.800»: `domain/…/Pedido.java`, constante `POR_KILO`.
paso: «La respuesta debe incluir la tarifa con formato $9.000»: `adapters/…/adapter/in/web/PedidoResponse.java`.
paso: «Los avisos ahora salen por un proveedor nuevo»: un adaptador nuevo en `adapter/out/notificacion` y una línea en `PedidoConfig`.
```

### Tema 2: Caso de uso: crear pedido · Intermedio · 20 min

#### Explicación

Crear un pedido recorre las cuatro capas. El controlador traduce el JSON a `CrearPedidoCommand`. `PedidoService` arma la `Direccion` y llama a `Pedido.crear`, que revisa el cliente y el peso, genera el id y calcula la tarifa ($6.000 más $1.500 por kilo). Luego lo guarda por el puerto `PedidoRepository`, que en ejecución es el adaptador JPA con H2.

La respuesta es `201 Created` con el id y la tarifa. Ese id es el que usarán las demás peticiones.

#### Ejemplos

```animacion
cc15-crear-pedido
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Las tarifas que puedes comprobar
paso: 1 kg: $6.000 + $1.500 = $7.500.
paso: 10 kg: $6.000 + $15.000 = $21.000.
paso: 50 kg: $6.000 + $75.000 = $81.000. Con 51 kg la respuesta es 422 con `El peso debe estar entre 1 y 50 kg: 51`.
```

### Tema 3: Caso de uso: asignar conductor · Intermedio · 15 min

#### Explicación

Asignar un conductor es `PUT /pedidos/{id}/conductor` con el nombre en el JSON. El controlador arma `AsignarConductorCommand` con el `PedidoId` de la ruta; el servicio busca el pedido, llama a `asignarConductor` y lo guarda.

La regla es del dominio: solo se asigna conductor a un pedido CREADO. Si el pedido ya tiene conductor, el dominio lanza `ReglaDeNegocioException` y el adaptador web responde 422 con el mensaje del negocio.

#### Ejemplos

```animacion
cc15-asignar-conductor
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Un id que no existe
paso: Envía el `PUT` con un id inventado, por ejemplo `00000000-0000-0000-0000-000000000001`.
paso: `buscarOFallar` lanza `PedidoNoEncontradoException`.
paso: La respuesta es `404` con `"detail":"No existe el pedido 00000000-0000-0000-0000-000000000001"`.
```

### Tema 4: Caso de uso: marcar entregado · Intermedio · 15 min

#### Explicación

Marcar entregado es `POST /pedidos/{id}/entrega`. El servicio pide al dominio `marcarEntregado()` (solo se puede si el pedido está ASIGNADO), lo guarda y avisa al cliente por el puerto `Notificador`.

Sin configurar nada, el aviso lo hace `NotificadorEnConsola` y sale en el log de la terminal de `bootRun`. Con la propiedad `reparto.notificaciones.url`, el mismo aviso viaja por HTTP con `NotificadorRestClient`, sin cambiar el servicio.

#### Ejemplos

```animacion
cc15-marcar-entregado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Entregar antes de asignar
paso: Crea un pedido nuevo y, sin asignarle conductor, envía `POST /pedidos/{id}/entrega`.
paso: La respuesta es `"detail":"Solo se entrega un pedido ASIGNADO; este está CREADO"` con status 422.
paso: No sale ningún aviso en el log: la excepción ocurre antes de `notificador.avisar`.
```

### Tema 5: Pruebas por capa y ArchUnit · Intermedio · 20 min

#### Explicación

`./gradlew test` corre las pruebas de los tres módulos: 11 del dominio, 3 de los casos de uso con adaptadores falsos y 10 en `adapters` (4 reglas de ArchUnit, el arranque completo, la web con `@WebMvcTest`, RestClient con `MockRestServiceServer` y JPA con `@DataJpaTest`).

Cada capa se prueba con la herramienta más liviana que alcanza, y ArchUnit vigila lo que el compilador no puede. Con todo en verde, puedes cambiar el código y saber en un minuto si algo se rompió.

#### Ejemplos

```animacion
cc15-pruebas
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Correr solo lo que tocaste
paso: Cambiaste una regla del dominio: `./gradlew :domain:test`, en segundos.
paso: Cambiaste el controlador: `./gradlew :adapters:test --tests "*PedidoControllerTest"`.
paso: Antes de subir el cambio: `./gradlew test` completo.
```

```pasos
titulo: Ejemplo 2 · Ver el informe en el navegador
paso: Abre `adapters/build/reports/tests/test/index.html` en el navegador.
paso: Ahí ves cada clase de prueba, su tiempo y, si alguna falla, el mensaje completo.
paso: Cada módulo tiene su propio informe en `<módulo>/build/reports/tests/test/`.
```

### Tema 6: Ejecutarlo: ./gradlew bootRun y peticiones con curl · Básico · 20 min

#### Explicación

`./gradlew bootRun` compila los tres módulos y arranca la aplicación en `http://localhost:8080`. Cuando aparece `Started RepartoApplication`, ya acepta peticiones. **curl** es un programa de terminal que envía peticiones HTTP: `-X` elige el método, `-H` agrega una cabecera y `-d` envía el cuerpo.

La base de datos es H2 en memoria: vive mientras la aplicación está encendida. Al apagarla con Ctrl+C y volver a arrancar, los pedidos anteriores ya no existen.

#### Ejemplos

```animacion
cc15-ejecutar
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Guardar el id en una variable
paso: En Linux o macOS, crea el pedido y guarda la respuesta: `RESP=$(curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","calle":"Calle 80 # 15-20","ciudad":"Bogotá","pesoKg":2}')`.
paso: Saca el id: `ID=$(echo "$RESP" | cut -d'"' -f4)`.
paso: Úsalo en las demás peticiones: `curl localhost:8080/pedidos/$ID`.
```

```pasos
titulo: Ejemplo 2 · Ver los encabezados
paso: Agrega `-i` a curl para ver la línea de estado y los encabezados.
paso: Una respuesta correcta empieza con `HTTP/1.1 201` o `HTTP/1.1 200` y trae `Content-Type: application/json`.
paso: Un error del negocio trae `HTTP/1.1 422` y `Content-Type: application/problem+json`.
```

### Tema 7: El error más común: el puerto 8080 ocupado · Básico · 10 min

#### Explicación

El error más común al ejecutar es dejar una copia de la aplicación encendida (en otra terminal o en el IDE) y volver a ejecutar `bootRun`. Tomcat no puede usar un puerto que ya está ocupado, y Spring lo dice con `Web server failed to start. Port 8080 was already in use.`

Hay dos salidas: apagar la otra copia (Ctrl+C en su terminal) o usar otro puerto con la propiedad `server.port`.

#### Ejemplos

```animacion
cc15-puerto-ocupado
```

Más ejemplos, de a un escalón:

```pasos
titulo: Ejemplo 1 · Encontrar quién usa el puerto
paso: En Linux o macOS: `lsof -i :8080` muestra el programa y su número de proceso (PID).
paso: En Windows: `netstat -ano | findstr :8080` muestra el PID en la última columna.
paso: Si es una copia vieja de Reparto, ciérrala desde su terminal con Ctrl+C.
```
