# Módulo 18: Proyecto final y errores comunes

**Objetivo:** recorrer el servicio de pedidos de Reparto terminado (dominio, casos de uso, adaptadores, módulos y pruebas), usarlo de punta a punta con `./gradlew :adapters:bootRun` y `curl`, ver sus reglas desde HTTP, y reconocer la hexagonal de mentira y los casos en que no conviene usar arquitectura hexagonal.

**Fuente:** ideas de Alistair Cockburn («Hexagonal Architecture»), Robert C. Martin («Clean Architecture») y Tom Hombergs («Get Your Hands Dirty on Clean Architecture»: estrategias de mapeo y atajos conscientes), y documentación oficial de Spring Boot 4.2. Probado el 8 de diciembre de 2026 con Java 25, Spring Boot 4.2.0, Gradle 9.2.1 y Docker: `./gradlew test` con sus 25 pruebas en verde (incluida la de PostgreSQL con Testcontainers), `./gradlew :adapters:bootRun` con cada `curl` de este capítulo, y los ejemplos de Java puro con `java Archivo.java`.

**Para practicar:** el proyecto `reparto` como quedó en el capítulo 17. Los ejemplos de la hexagonal de mentira y de las capas que pasan datos son archivos sueltos: guárdalos en cualquier carpeta y ejecútalos con `java Mentira.java` o `java Mapeos.java`.

## Aprende construyendo

### Tema 1: Dónde estamos: el mapa del servicio · Básico · 10 min

#### Explicación

Desde el capítulo 9 escribiste, pieza por pieza, el mismo servicio: el dominio (10), los casos de uso y puertos (11), Spring (12), el adaptador web (13), el de persistencia (14), el notificador (15), los módulos y ArchUnit (16) y las pruebas por capa (17). Este capítulo lo recorre completo, lo usa de punta a punta y cierra con los errores que más se ven en proyectos reales.

```mermaid
flowchart LR
    curl["curl"] --> web["PedidoController<br/>ErroresWeb"]
    subgraph application
        uc(["4 casos de uso"]) --> svc["PedidoService"]
    end
    web --> uc
    svc --> dom["Pedido, Dinero,<br/>Direccion, PedidoId"]
    svc --> repo(["PedidoRepository"]) --> jpa["PedidoPersistenceAdapter"] --> db[("H2 / PostgreSQL")]
    svc --> notif(["Notificador"]) --> n2["NotificadorEnConsola<br/>NotificadorRestClient"]
```

#### Ejemplos

```animacion
cc18-donde-estamos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Todos los archivos del proyecto**

```salida
$ find . -type f \( -name "*.gradle" -o -name "*.java" \) | sort
./adapters/build.gradle
./adapters/src/main/java/co/reparto/pedidos/RepartoApplication.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/AsignarConductorRequest.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/CrearPedidoRequest.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/ErroresWeb.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/PedidoController.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/PedidoCreadoResponse.java
./adapters/src/main/java/co/reparto/pedidos/adapter/in/web/PedidoResponse.java
./adapters/src/main/java/co/reparto/pedidos/adapter/out/notificacion/NotificadorEnConsola.java
./adapters/src/main/java/co/reparto/pedidos/adapter/out/notificacion/NotificadorRestClient.java
./adapters/src/main/java/co/reparto/pedidos/adapter/out/persistence/PedidoJpaEntity.java
./adapters/src/main/java/co/reparto/pedidos/adapter/out/persistence/PedidoJpaRepository.java
./adapters/src/main/java/co/reparto/pedidos/adapter/out/persistence/PedidoPersistenceAdapter.java
./adapters/src/main/java/co/reparto/pedidos/config/PedidoConfig.java
./adapters/src/test/java/co/reparto/pedidos/RepartoApplicationTests.java
./adapters/src/test/java/co/reparto/pedidos/adapter/in/web/PedidoControllerTest.java
./adapters/src/test/java/co/reparto/pedidos/adapter/out/notificacion/NotificadorRestClientTest.java
./adapters/src/test/java/co/reparto/pedidos/adapter/out/persistence/PedidoPersistenceAdapterTest.java
./adapters/src/test/java/co/reparto/pedidos/adapter/out/persistence/PedidoPostgresTest.java
./adapters/src/test/java/co/reparto/pedidos/arquitectura/ArquitecturaTest.java
./application/build.gradle
./application/src/main/java/co/reparto/pedidos/application/port/in/AsignarConductorCommand.java
./application/src/main/java/co/reparto/pedidos/application/port/in/AsignarConductorUseCase.java
./application/src/main/java/co/reparto/pedidos/application/port/in/ConsultarPedidoUseCase.java
./application/src/main/java/co/reparto/pedidos/application/port/in/CrearPedidoCommand.java
./application/src/main/java/co/reparto/pedidos/application/port/in/CrearPedidoUseCase.java
./application/src/main/java/co/reparto/pedidos/application/port/in/MarcarEntregadoUseCase.java
./application/src/main/java/co/reparto/pedidos/application/port/in/PedidoCreado.java
./application/src/main/java/co/reparto/pedidos/application/port/out/Notificador.java
./application/src/main/java/co/reparto/pedidos/application/port/out/PedidoRepository.java
./application/src/main/java/co/reparto/pedidos/application/service/PedidoService.java
./application/src/test/java/co/reparto/pedidos/application/service/NotificadorFalso.java
./application/src/test/java/co/reparto/pedidos/application/service/PedidoRepositoryEnMemoria.java
./application/src/test/java/co/reparto/pedidos/application/service/PedidoServiceTest.java
./build.gradle
./domain/build.gradle
./domain/src/main/java/co/reparto/pedidos/domain/Dinero.java
./domain/src/main/java/co/reparto/pedidos/domain/Direccion.java
./domain/src/main/java/co/reparto/pedidos/domain/EstadoPedido.java
./domain/src/main/java/co/reparto/pedidos/domain/Pedido.java
./domain/src/main/java/co/reparto/pedidos/domain/PedidoId.java
./domain/src/main/java/co/reparto/pedidos/domain/PedidoNoEncontradoException.java
./domain/src/main/java/co/reparto/pedidos/domain/ReglaDeNegocioException.java
./domain/src/test/java/co/reparto/pedidos/domain/DineroTest.java
./domain/src/test/java/co/reparto/pedidos/domain/PedidoTest.java
./settings.gradle
```

Tres módulos, cada paquete en su lugar. Los archivos de `src/main` son exactamente los que escribiste en los capítulos 10 a 16; los de `src/test`, los del capítulo 17.

### Tema 2: El ciclo completo con bootRun y curl · Básico · 15 min

#### Explicación

**Qué es:** un simulacro completo de un envío real: Ana pide, Reparto calcula la tarifa, se asigna a Carlos Ruiz, se entrega y Ana recibe el aviso. Lo haces con la aplicación encendida (`./gradlew :adapters:bootRun`) y una petición **`curl`** por cada paso.

**Para qué sirve:** las pruebas revisan cada pieza por separado; el recorrido comprueba que las piezas están bien conectadas en `PedidoConfig` y que el ciclo del pedido funciona de verdad.

**Cómo se hace:** arrancas la aplicación desde el módulo `adapters`; en otra terminal creas el pedido, copias su id y lo usas en la consulta, la asignación y la entrega. El aviso aparece en la terminal de `bootRun`.

#### Ejemplos

```animacion
cc18-recorrido
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Arrancar**

```salida
$ ./gradlew :adapters:bootRun
> Task :domain:compileJava
> Task :domain:processResources NO-SOURCE
> Task :domain:classes
> Task :domain:jar
> Task :application:compileJava
> Task :application:processResources NO-SOURCE
> Task :application:classes
> Task :application:jar
> Task :adapters:compileJava
> Task :adapters:processResources
> Task :adapters:classes
> Task :adapters:resolveMainClassName
> Task :adapters:bootRun
2026-12-08T22:05:12.486-05:00  INFO 10568 --- [reparto] [           main] o.s.boot.tomcat.TomcatWebServer          : Tomcat started on port 8080 (http) with context path '/'
2026-12-08T22:05:12.563-05:00  INFO 10568 --- [reparto] [           main] co.reparto.pedidos.RepartoApplication    : Started RepartoApplication in 36.233 seconds (process running for 39.054)
```

Gradle compila los tres módulos y arranca `RepartoApplication` en el puerto 8080. Déjala corriendo.

**Ejemplo 2 · De creado a entregado**

En otra terminal (tu id será distinto):

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","calle":"Calle 80 # 15-20","ciudad":"Bogotá","pesoKg":2}'
{"id":"9832dc0e-4f03-42e6-b817-d57097ebbc65","tarifa":9000}
$ curl -s localhost:8080/pedidos/9832dc0e-4f03-42e6-b817-d57097ebbc65
{"id":"9832dc0e-4f03-42e6-b817-d57097ebbc65","cliente":"Ana Gómez","destino":"Calle 80 # 15-20, Bogotá","pesoKg":2,"tarifa":9000,"estado":"CREADO","conductor":null}
$ curl -s -X PUT localhost:8080/pedidos/9832dc0e-4f03-42e6-b817-d57097ebbc65/conductor -H 'Content-Type: application/json' -d '{"conductor":"Carlos Ruiz"}'
{"id":"9832dc0e-4f03-42e6-b817-d57097ebbc65","cliente":"Ana Gómez","destino":"Calle 80 # 15-20, Bogotá","pesoKg":2,"tarifa":9000,"estado":"ASIGNADO","conductor":"Carlos Ruiz"}
$ curl -s -X POST localhost:8080/pedidos/9832dc0e-4f03-42e6-b817-d57097ebbc65/entrega
{"id":"9832dc0e-4f03-42e6-b817-d57097ebbc65","cliente":"Ana Gómez","destino":"Calle 80 # 15-20, Bogotá","pesoKg":2,"tarifa":9000,"estado":"ENTREGADO","conductor":"Carlos Ruiz"}
```

Y en la terminal de `bootRun` apareció:

```salida
$ ./gradlew :adapters:bootRun
2026-12-08T22:05:18.303-05:00  INFO 10568 --- [reparto] [nio-8080-exec-6] c.r.p.a.o.n.NotificadorEnConsola         : Aviso para Ana Gómez: Tu pedido fue entregado en Calle 80 # 15-20, Bogotá
```

Cada petición pasó por el adaptador web, un puerto de entrada, `PedidoService`, el dominio y los adaptadores de salida. El pedido cambió de estado solo por los métodos de `Pedido`.

### Tema 3: Las reglas del ciclo vistas desde HTTP · Intermedio · 15 min

#### Explicación

**Qué es:** el reglamento de la empresa aplicado en la ventanilla. Las **reglas del ciclo** viven en `Pedido` (capítulo 10): solo se asigna conductor a un pedido `CREADO`, el conductor no puede ir en blanco y solo se entrega un pedido `ASIGNADO`. `ErroresWeb` (capítulo 13) las traduce a HTTP.

**Para qué sirve:** comprobar que ninguna puerta de entrada se salta una regla. Como las reglas están en el centro, cualquier adaptador de entrada (web hoy, una cola de mensajes mañana) las respeta sin repetirlas.

**Cómo se hace:** con la aplicación encendida, haces a propósito las peticiones que rompen cada regla y revisas el código (`422`, `404`) y el `detail` de cada respuesta.

#### Ejemplos

```animacion
cc18-reglas-http
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Entregar sin conductor**

```salida
$ curl -s -X POST localhost:8080/pedidos -H 'Content-Type: application/json' -d '{"cliente":"Ana Gómez","calle":"Calle 80 # 15-20","ciudad":"Bogotá","pesoKg":2}'
{"id":"e50b739d-d87b-434d-9c3f-98fef5b94da6","tarifa":9000}
$ curl -si -X POST localhost:8080/pedidos/e50b739d-d87b-434d-9c3f-98fef5b94da6/entrega
HTTP/1.1 422 
Content-Type: application/problem+json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 03:20:45 GMT

{"detail":"Solo se entrega un pedido ASIGNADO; este está CREADO","status":422,"title":"Unprocessable Content"}
```

El pedido está `CREADO`, así que `marcarEntregado` lanza la regla y `ErroresWeb` la responde como `422`.

**Ejemplo 2 · Conductor en blanco, asignar dos veces y un id que no existe**

Con el mismo pedido:

```salida
$ curl -si -X PUT localhost:8080/pedidos/e50b739d-d87b-434d-9c3f-98fef5b94da6/conductor -H 'Content-Type: application/json' -d '{"conductor":"  "}'
HTTP/1.1 422 
Content-Type: application/problem+json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 03:20:45 GMT

{"detail":"El conductor es obligatorio","status":422,"title":"Unprocessable Content"}
$ curl -s -X PUT localhost:8080/pedidos/e50b739d-d87b-434d-9c3f-98fef5b94da6/conductor -H 'Content-Type: application/json' -d '{"conductor":"Carlos Ruiz"}'
{"id":"e50b739d-d87b-434d-9c3f-98fef5b94da6","cliente":"Ana Gómez","destino":"Calle 80 # 15-20, Bogotá","pesoKg":2,"tarifa":9000,"estado":"ASIGNADO","conductor":"Carlos Ruiz"}
$ curl -si -X PUT localhost:8080/pedidos/e50b739d-d87b-434d-9c3f-98fef5b94da6/conductor -H 'Content-Type: application/json' -d '{"conductor":"Carlos Ruiz"}'
HTTP/1.1 422 
Content-Type: application/problem+json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 03:20:46 GMT

{"detail":"Solo se asigna conductor a un pedido CREADO; este está ASIGNADO","status":422,"title":"Unprocessable Content"}
$ curl -si localhost:8080/pedidos/00000000-0000-0000-0000-000000000001
HTTP/1.1 404 
Content-Type: application/problem+json
Transfer-Encoding: chunked
Date: Wed, 09 Dec 2026 03:20:46 GMT

{"detail":"No existe el pedido 00000000-0000-0000-0000-000000000001","status":404,"title":"Not Found"}
```

El conductor en blanco se rechaza; con `Carlos Ruiz` pasa a `ASIGNADO`; una segunda asignación choca con la regla del estado; y un id inventado responde `404`. Ninguna de estas reglas está escrita en el controlador.

### Tema 4: Todas las pruebas en verde · Básico · 10 min

#### Explicación

**Qué es:** el examen completo antes de entregar el trabajo. **`./gradlew test`** ejecuta las pruebas de los tres módulos: las del dominio, las del servicio, las de cada adaptador, la de PostgreSQL con Testcontainers y las reglas de ArchUnit.

**Para qué sirve:** es la red de seguridad del proyecto. Antes de cada cambio que subas, este comando te dice si rompiste una regla del negocio, un mapeo, la traducción de errores o una frontera de la arquitectura.

**Cómo se hace:** con Docker encendido, ejecutas `./gradlew test` en la raíz del proyecto y lees una línea por prueba; al final debe decir `BUILD SUCCESSFUL`.

#### Ejemplos

```animacion
cc18-pruebas-verde
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · ./gradlew test**

```salida
$ ./gradlew test
ArquitecturaTest > elDominioNoConoceANadie PASSED
ArquitecturaTest > laAplicacionNoConoceLosAdaptadores PASSED
ArquitecturaTest > laWebNoTocaLaPersistencia PASSED
ArquitecturaTest > laWebSoloUsaPuertosDeEntrada PASSED
RepartoApplicationTests > laAplicacionArranca() PASSED
PedidoControllerTest > postPedidosResponde201ConElIdYLaTarifa() PASSED
PedidoControllerTest > unaReglaRotaRespondeConEl422() PASSED
NotificadorRestClientTest > siElServicioFallaLanzaUnaExcepcionHttp() PASSED
NotificadorRestClientTest > enviaElMensajeAlServicioExterno() PASSED
PedidoPersistenceAdapterTest > guardaYLeeElMismoPedido() PASSED
PedidoPostgresTest > guardaYLeeEnUnPostgresDeVerdad() PASSED
PedidoServiceTest > crearGuardaElPedidoYDevuelveSuTarifa() PASSED
PedidoServiceTest > unPedidoQueNoExisteDaError() PASSED
PedidoServiceTest > entregarAvisaAlCliente() PASSED
DineroTest > seMuestraComoPesosColombianos() PASSED
DineroTest > noExisteDineroNegativo() PASSED
DineroTest > dosDinerosConLosMismosPesosSonIguales() PASSED
DineroTest > laTarifaEsBaseMasPorKilo(int, long) > [1] "1", "7500" PASSED
DineroTest > laTarifaEsBaseMasPorKilo(int, long) > [2] "2", "9000" PASSED
DineroTest > laTarifaEsBaseMasPorKilo(int, long) > [3] "10", "21000" PASSED
DineroTest > laTarifaEsBaseMasPorKilo(int, long) > [4] "50", "81000" PASSED
PedidoTest > asignarConductorLoPasaAAsignado() PASSED
PedidoTest > noSeAceptaUnPedidoDeMasDe50Kilos() PASSED
PedidoTest > noSeEntregaUnPedidoSinConductor() PASSED
PedidoTest > unPedidoNuevoNaceCreadoYConSuTarifa() PASSED
BUILD SUCCESSFUL in 22s
12 actionable tasks: 3 executed, 9 up-to-date
```

25 pruebas, de la más rápida (el dominio, sin Spring) a la más completa (PostgreSQL en Docker). Las de `domain` y `application` no necesitan Spring; eso es posible porque el centro no depende de nada de afuera.

### Tema 5: El error más común: la hexagonal de mentira · Intermedio · 15 min

#### Explicación

**Qué es:** un local con letrero de banco, ventanillas y formularios, pero sin bóveda. La **hexagonal de mentira** copia los nombres (`PedidoInputPort`, `PedidoInputPortImpl`, `PedidoOutputPort`, `PedidoOutputAdapter`) sin la idea: cada capa llama a la siguiente con los mismos datos y ninguna decide nada.

**Para qué sirve:** reconocerla evita pagar el costo de la arquitectura (más archivos, más saltos al leer) sin recibir su beneficio. La prueba de fuego: ¿en qué clase está la regla del negocio? Si la respuesta es «en ninguna» o «en el adaptador», no hay hexágono.

**Cómo se hace:** buscas dónde se valida cada regla (el peso máximo, por ejemplo). En Reparto está en `Pedido.crear`; en la de mentira, en ningún lado.

#### Ejemplos

```animacion
cc18-hexagonal-mentira
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Cuatro capas y ninguna regla**

`Thread.dumpStack()` imprime por dónde pasó la llamada (se muestran las primeras líneas).

`Mentira.java`

```java
public class Mentira {
    public static void main(String[] args) {
        var salida = new PedidoOutputAdapter();
        var controlador = new PedidoController(new PedidoInputPortImpl(salida));
        controlador.crear("Ana Gómez", 2);
    }
}

class PedidoController {
    private final PedidoInputPort entrada;
    PedidoController(PedidoInputPort entrada) { this.entrada = entrada; }
    void crear(String cliente, int pesoKg) { entrada.crear(cliente, pesoKg); }
}

interface PedidoInputPort {
    void crear(String cliente, int pesoKg);
}

class PedidoInputPortImpl implements PedidoInputPort {
    private final PedidoOutputPort salida;
    PedidoInputPortImpl(PedidoOutputPort salida) { this.salida = salida; }
    public void crear(String cliente, int pesoKg) { salida.crear(cliente, pesoKg); }
}

interface PedidoOutputPort {
    void crear(String cliente, int pesoKg);
}

class PedidoOutputAdapter implements PedidoOutputPort {
    public void crear(String cliente, int pesoKg) {
        System.out.println("INSERT pedido de " + cliente + ", " + pesoKg + " kg");
        Thread.dumpStack();
    }
}
```

```salida
$ java Mentira.java
INSERT pedido de Ana Gómez, 2 kg
java.lang.Exception: Stack trace
	at java.base/java.lang.Thread.dumpStack(Thread.java:2018)
	at PedidoOutputAdapter.crear(Mentira.java:32)
	at PedidoInputPortImpl.crear(Mentira.java:22)
	at PedidoController.crear(Mentira.java:12)
```

La llamada salta del controlador al puerto de entrada, de ahí al de salida y llega al «INSERT». Hay cuatro tipos y dos interfaces, pero nadie revisó nada.

**Ejemplo 2 · Un pedido de 80 kg**

Solo cambia la línea de `main`: `controlador.crear("Ana Gómez", 80);`

```salida
$ java Mentira.java
INSERT pedido de Ana Gómez, 80 kg
```

Se guardó un pedido imposible. En Reparto, el mismo pedido choca con `Pedido.crear` y responde `422` (capítulo 13). Las interfaces no protegen nada; las reglas en el centro, sí.

### Tema 6: Capas que solo pasan datos · Intermedio · 10 min

#### Explicación

**Qué es:** una cadena de personas que se pasan el mismo balde sin echarle nada. Una **capa de paso** recibe datos y los entrega sin transformarlos; el caso típico son los mapeos entre records idénticos: `PedidoRequest` → `PedidoComando` → `PedidoModelo` → `PedidoEntidad`.

**Para qué sirve:** su costo aparece con cada cambio: un dato nuevo obliga a tocar todas las clases y todos los mapeos. Reparto mapea solo donde las formas son distintas: el JSON ↔ el comando, el dominio ↔ la tabla.

**Cómo se hace:** cuentas cuántos archivos tocas para agregar un dato. Si son más que los lugares donde ese dato cambia de forma o de significado, sobran capas.

#### Ejemplos

```animacion
cc18-capas-pasan-datos
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Cuatro records iguales**

`Mapeos.java`

```java
public class Mapeos {
    public static void main(String[] args) {
        var request = new PedidoRequest("Ana Gómez", 2);
        var entidad = aEntidad(aModelo(aComando(request)));
        System.out.println(entidad);
    }

    record PedidoRequest(String cliente, int pesoKg) {}
    record PedidoComando(String cliente, int pesoKg) {}
    record PedidoModelo(String cliente, int pesoKg) {}
    record PedidoEntidad(String cliente, int pesoKg) {}

    static PedidoComando aComando(PedidoRequest r) { return new PedidoComando(r.cliente(), r.pesoKg()); }
    static PedidoModelo aModelo(PedidoComando c) { return new PedidoModelo(c.cliente(), c.pesoKg()); }
    static PedidoEntidad aEntidad(PedidoModelo m) { return new PedidoEntidad(m.cliente(), m.pesoKg()); }
}
```

```salida
$ java Mapeos.java
PedidoEntidad[cliente=Ana Gómez, pesoKg=2]
```

Funciona, pero los tres métodos solo copian `cliente` y `pesoKg` de un record al siguiente.

**Ejemplo 2 · Agregar el teléfono**

Se agrega `String telefono` a los cuatro records y el compilador exige tocar los tres mapeos:

```salida
$ java Mapeos.java
Mapeos.java:13: error: constructor PedidoComando in record PedidoComando cannot be applied to given types;
    static PedidoComando aComando(PedidoRequest r) { return new PedidoComando(r.cliente(), r.pesoKg()); }
                                                            ^
  required: String,int,String
  found:    String,int
  reason: actual and formal argument lists differ in length
3 errors
error: compilation failed
```

Con los tres mapeos corregidos (`r.telefono()`, `c.telefono()`, `m.telefono()`):

```salida
$ java Mapeos.java
PedidoEntidad[cliente=Ana Gómez, pesoKg=2, telefono=300 123 4567]
```

Ocho cambios para un dato que nadie transforma.

### Tema 7: Cuándo NO usar hexagonal · Básico · 10 min

#### Explicación

**Qué es:** no contratas un vigilante para cuidar una caja vacía. Una parte del sistema que solo guarda y lista datos, sin reglas, es un **CRUD** (crear, leer, actualizar, borrar), y no necesita puertos ni adaptadores: una entidad, un repositorio de Spring Data y un controlador bastan.

**Para qué sirve:** la arquitectura hexagonal se paga con archivos; se gana cuando hay reglas que proteger y tecnologías que cambian. En Reparto, los pedidos tienen reglas (peso, tarifa, estados); la lista de ciudades donde se entrega, no.

**Cómo se hace:** antes de crear puertos te preguntas si hay una regla que deba cumplirse siempre. Si no la hay, escribes el CRUD directo; el día que aparezca la primera regla, mueves esa parte al hexágono.

#### Ejemplos

```animacion
cc18-cuando-no
```

Más ejemplos, de a un escalón:

**Ejemplo 1 · Las ciudades, en tres archivos**

En el módulo `adapters`, un paquete aparte (`co.reparto.pedidos.ciudades`), sin dominio ni casos de uso:

`adapters/src/main/java/co/reparto/pedidos/ciudades/Ciudad.java`

```java
package co.reparto.pedidos.ciudades;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

@Entity
public class Ciudad {

    @Id
    @GeneratedValue
    private Long id;
    private String nombre;
    private boolean activa;

    protected Ciudad() {
    }

    public Long getId() { return id; }
    public String getNombre() { return nombre; }
    public boolean isActiva() { return activa; }
}
```

`adapters/src/main/java/co/reparto/pedidos/ciudades/CiudadRepository.java`

```java
package co.reparto.pedidos.ciudades;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CiudadRepository extends JpaRepository<Ciudad, Long> {
}
```

`adapters/src/main/java/co/reparto/pedidos/ciudades/CiudadController.java`

```java
package co.reparto.pedidos.ciudades;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Lista de ciudades donde Reparto entrega: un CRUD sin reglas. */
@RestController
@RequestMapping("/ciudades")
public class CiudadController {

    private final CiudadRepository repositorio;

    public CiudadController(CiudadRepository repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping
    List<Ciudad> listar() {
        return repositorio.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Ciudad crear(@RequestBody Ciudad ciudad) {
        return repositorio.save(ciudad);
    }
}
```

```salida
$ curl -s -X POST localhost:8080/ciudades -H 'Content-Type: application/json' -d '{"nombre":"Bogotá","activa":true}'
{"activa":true,"id":1,"nombre":"Bogotá"}
$ curl -s -X POST localhost:8080/ciudades -H 'Content-Type: application/json' -d '{"nombre":"Medellín","activa":true}'
{"activa":true,"id":2,"nombre":"Medellín"}
$ curl -s localhost:8080/ciudades
[{"activa":true,"id":1,"nombre":"Bogotá"},{"activa":true,"id":2,"nombre":"Medellín"}]
```

Funciona, y las reglas de ArchUnit siguen en verde porque el paquete `ciudades` no es ni `domain` ni `application`:

```salida
$ ./gradlew :adapters:test --tests '*ArquitecturaTest'
ArquitecturaTest > elDominioNoConoceANadie PASSED
ArquitecturaTest > laAplicacionNoConoceLosAdaptadores PASSED
ArquitecturaTest > laWebNoTocaLaPersistencia PASSED
ArquitecturaTest > laWebSoloUsaPuertosDeEntrada PASSED
BUILD SUCCESSFUL in 8s
```

Si mañana Reparto decide que una ciudad con pedidos sin entregar no se puede desactivar, esa es la primera regla y el momento de darle su propio dominio. No antes.
