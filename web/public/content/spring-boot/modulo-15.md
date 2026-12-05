# Módulo 15: Arquitectura hexagonal, C4, ADR y Spring Modulith

> Cuando un sistema crece, el reto deja de ser «cómo crear un controller» y pasa a ser **cómo proteger las reglas de negocio frente a cambios de framework o base de datos** y **cómo evitar que todo dependa de todo** mediante arquitectura hexagonal, diagramas C4, ADRs y verificación automática con Spring Modulith.

## Aprende construyendo

### Tema 1: Arquitectura hexagonal: puertos con tipos del dominio · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- separar el **dominio y casos de uso** (centro) de los **adaptadores** HTTP o JPA (borde);
- diseñar **puertos** expresados exclusivamente con tipos propios del dominio, sin `@Entity` ni `Pageable`;
- probar casos de uso complejos en milisegundos con Java puro sin arrancar Spring ni base de datos.

**Conceptos clave:** `arquitectura hexagonal`, `puertos y adaptadores`, `inversión de dependencias`, `dominio puro`

> **Problema real:** La regla crítica «un vehículo no puede reservarse dos veces en fechas que se cruzan» vive mezclada dentro de un controller con `@RequestBody` y un `JpaRepository`. Probar esa regla obliga a levantar Spring completo y cambiar de motor SQL obliga a tocar lógica de negocio.

> **Modelo mental:** La **arquitectura hexagonal** coloca tus reglas de negocio dentro de un salón blindado: nadie entra directo desde la calle; el mundo exterior habla por puertas estándar (**puertos** que define el propio negocio), y tú puedes enchufar hoy una base en memoria para tests rápidos y mañana un adaptador JPA real sin tocar ni una coma dentro del salón.

#### Glosario del tema

**puerto (arquitectura hexagonal)**
- **Definición técnica:** Interfaz definida por la capa de dominio o aplicación que expresa qué necesita hacer el negocio (puerto de salida) o qué ofrece (puerto de entrada) usando únicamente tipos del dominio.
- **En palabras sencillas:** El enchufe diseñado por la lógica de negocio al que luego se conecta cualquier base de datos o framework externo mediante un adaptador.
- **Dónde se rompe la comparación:** Si tu interfaz `ReservaRepository` devuelve `Page<ReservaEntity>`, el dominio ya quedó atado a Spring Data y JPA.
- **Ejemplo:** `List<Reserva> deVehiculo(Vehiculo vehiculo);` en vez de recibir entidades JPA.
- **Error típico:** Crear carpetas `domain/`, `application/`, `infrastructure/` mientras el código de `domain/` sigue importando `@Entity`, `HttpStatus` o `Spring Data`.

#### ► CÓMO FUNCIONA

```mermaid
flowchart LR
  HTTP["Controller REST (Adaptador entrada)"] --> UC["ReservarVehiculo (Caso de uso)"]
  UC --> P[("Puerto ReservaRepository (Dominio)")]
  P -. "implementa" .- MEM["Adaptador en memoria · Tests rápidos"]
  P -. "implementa" .- JPA["Adaptador JPA · Producción"]
```

```java
// ✗ Puerto atado al framework
public interface ReservaRepositoryAcoplado {
  Page<ReservaEntity> buscar(Pageable pageable);
}

// ✓ Puerto con tipos del dominio
public interface ReservaRepository {
  List<Reserva> deVehiculo(Vehiculo vehiculo);
  void guardar(Reserva reserva);
}
```

> **Trampa común:** No apliques arquitectura hexagonal completa sobre CRUDs triviales sin invariantes ni reglas; úsala donde existan reglas de negocio ricas que deban durar años y probarse sin infraestructura.

#### Checkpoint 1.1
En arquitectura hexagonal, ¿quién define la interfaz `ReservaRepository`: el módulo de infraestructura JPA o el dominio/aplicación?

Respuesta: El **dominio** (o aplicación), usando únicamente tipos del dominio; el adaptador JPA implementa esa interfaz hacia afuera (inversión de dependencias).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Ejecuta el dominio aislado en un archivo Java
Guarda y ejecuta `ReservasHexagonal.java` sin Spring ni base de datos:

```java
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class ReservasHexagonal {
  record Vehiculo(String placa) {}

  record Periodo(LocalDate desde, LocalDate hasta) {
    Periodo {
      if (hasta.isBefore(desde)) throw new IllegalArgumentException("el periodo termina antes de empezar");
    }
    boolean seCruzaCon(Periodo otro) {
      return !hasta.isBefore(otro.desde) && !otro.hasta.isBefore(desde);
    }
  }

  record Reserva(Vehiculo vehiculo, Periodo periodo) {}

  interface ReservaRepository {
    List<Reserva> deVehiculo(Vehiculo vehiculo);
    void guardar(Reserva reserva);
  }

  static class ReservarVehiculo {
    private final ReservaRepository reservas;
    ReservarVehiculo(ReservaRepository reservas) { this.reservas = reservas; }

    Reserva ejecutar(Vehiculo vehiculo, Periodo periodo) {
      boolean ocupado = reservas.deVehiculo(vehiculo).stream()
        .anyMatch(r -> r.periodo().seCruzaCon(periodo));
      if (ocupado) throw new IllegalStateException(vehiculo.placa() + " ya está reservado en esas fechas");
      Reserva nueva = new Reserva(vehiculo, periodo);
      reservas.guardar(nueva);
      return nueva;
    }
  }

  static class ReservaRepositoryEnMemoria implements ReservaRepository {
    private final List<Reserva> datos = new ArrayList<>();
    public List<Reserva> deVehiculo(Vehiculo v) {
      return datos.stream().filter(r -> r.vehiculo().equals(v)).toList();
    }
    public void guardar(Reserva r) { datos.add(r); }
  }

  public static void main(String[] args) {
    var casoDeUso = new ReservarVehiculo(new ReservaRepositoryEnMemoria());
    var taxi = new Vehiculo("ABC-123");
    casoDeUso.ejecutar(taxi, new Periodo(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 5)));
    System.out.println("reserva 1-5 dic: aceptada");
    try {
      casoDeUso.ejecutar(taxi, new Periodo(LocalDate.of(2026, 12, 4), LocalDate.of(2026, 12, 8)));
    } catch (IllegalStateException e) {
      System.out.println("reserva 4-8 dic: rechazada -> " + e.getMessage());
    }
    casoDeUso.ejecutar(taxi, new Periodo(LocalDate.of(2026, 12, 6), LocalDate.of(2026, 12, 9)));
    System.out.println("reserva 6-9 dic: aceptada");
  }
}
```

```bash
java ReservasHexagonal.java
```

```text
reserva 1-5 dic: aceptada
reserva 4-8 dic: rechazada -> ABC-123 ya está reservado en esas fechas
reserva 6-9 dic: aceptada
```

#### Ejercicio verificable 1
Avanzado. En arquitectura hexagonal, ¿hacia qué zona deben apuntar siempre las dependencias de compilación entre adaptadores y dominio?

<details>
<summary>Ver solución comentada</summary>

Las dependencias apuntan siempre **hacia el centro (el dominio)**: la infraestructura/adaptadores conocen el dominio e implementan sus puertos, nunca al revés.

</details>

**Respuesta esperada:** dominio

</details>

### Tema 2: C4 y ADR: documentar estructura y decisiones · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- comunicar un sistema en los 4 niveles de zoom del modelo **C4** (Contexto, Contenedores, Componentes, Código);
- redactar **ADR** (*Architecture Decision Records*) breves junto al código para registrar contexto, decisión, alternativas y consecuencias;
- mantener el historial inmutable reemplazando decisiones pasadas sin borrar el porqué original.

**Conceptos clave:** `modelo C4`, `ADR`, `decisiones inmutables`

> **Problema real:** Un año después del despliegue, un ingeniero nuevo pregunta por qué el sistema usa Kafka en vez de HTTP directo o RabbitMQ. Como nadie lo documentó, vuelven a debatir semanas enteras o cambian la pieza rompiendo requisitos ocultos.

> **Modelo mental:** **C4** es el mapa con zoom (país → ciudad → barrio → edificio) que muestra *cómo es* el sistema; un **ADR** es la bitácora del arquitecto que explica *por qué* se construyó así y qué alternativas se descartaron.

#### ► CÓMO FUNCIONA

| Nivel C4 | Qué muestra | Ejemplo |
|---|---|---|
| 1. Contexto | Usuarios y sistemas externos | Cliente → Tienda → Pasarela pagos |
| 2. Contenedores | Apps, workers y bases desplegables | API Spring, PostgreSQL, Kafka |
| 3. Componentes | Módulos internos de un contenedor | Controller, Caso de uso, Repositorio |
| 4. Código | Clases concretas | Generado por IDE si hace falta |

> **Trampa común:** Nunca borres ni edites el contenido de un ADR histórico aceptado para contradecirlo; crea un nuevo ADR (`0012-...`) marcando el anterior como reemplazado (*superseded*).

#### Checkpoint 2.1
En el modelo C4, ¿qué nivel muestra las aplicaciones desplegables por separado (API, frontend, PostgreSQL, Kafka) y cómo se comunican?

Respuesta: El nivel 2 (**Contenedores**).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Escribe un ADR de 1 página en `docs/adr/`
Documenta una decisión real con las 4 secciones: Contexto, Decisión, Alternativas consideradas y Consecuencias (+/-).

#### Ejercicio verificable 2
Avanzado. ¿Qué nivel del modelo C4 representa los procesos desplegables independientes (API, worker, base de datos, broker)?

<details>
<summary>Ver solución comentada</summary>

El nivel 2 de **Contenedores** muestra las unidades desplegables y almacenes de datos que componen el sistema y sus protocolos de comunicación.

</details>

**Respuesta esperada:** Contenedores

</details>

### Tema 3: Spring Modulith y verificación de fronteras · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- organizar un monolito modular en módulos de negocio claros (`pedido`, `inventario`, `envio`);
- hacer cumplir las fronteras de acceso entre módulos mediante pruebas automatizadas de **Spring Modulith** (`ApplicationModules.of(...).verify()`);
- comunicar módulos sin acoplar tablas mediante eventos internos de aplicación.

**Conceptos clave:** `Spring Modulith`, `monolito modular`, `ApplicationModules.verify()`

> **Problema real:** Un equipo organiza paquetes `pedido/`, `inventario/`, `envio/`, pero cualquiera inyecta `InventarioRepository` directamente dentro de `PedidoService`. En seis meses tienen un «monolito espagueti» imposible de separar.

> **Modelo mental:** Los nombres de carpetas solos son carteles de «prohibido el paso» sin candado; **Spring Modulith** pone guardias en los tests de CI (`verify()`) que hacen fallar el build si un módulo importa clases internas de otro módulo sin pasar por su API pública.

#### ► CÓMO FUNCIONA

```java
@Test
void verificaFronterasModulares() {
  ApplicationModules.of(TiendaApplication.class).verify();
}
```

**Requisito del entorno:** Requiere añadir la dependencia `spring-modulith-starter-core` y `spring-modulith-starter-test` para ejecutar `ApplicationModules.verify()` en tu suite JUnit.

> **Trampa común:** Dividir en paquetes por capa técnica (`controllers/`, `services/`, `repositories/`) en vez de por módulo de dominio (`pedido/`, `inventario/`) impide encapsular fronteras con Modulith.

#### Checkpoint 3.1
¿Qué ejecuta `ApplicationModules.of(App.class).verify()` en una prueba automatizada de Spring Modulith?

Respuesta: Analiza los paquetes de tu app, comprueba que no existan ciclos ni accesos ilegales a tipos internos de otros módulos y falla el test si alguien rompe la frontera.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Diseña paquetes por dominio
Reestructura paquetes raíz por capacidad de negocio (`com.tienda.pedido`, `com.tienda.inventario`) exponiendo solo eventos o fachadas públicas en la raíz de cada módulo y dejando los repositorios/entidades encapsulados.

#### Resumen
- La arquitectura hexagonal protege las reglas críticas usando puertos con tipos del dominio.
- C4 muestra la estructura a 4 niveles de zoom y los ADR conservan el *porqué* inmutable.
- Spring Modulith convierte las fronteras del monolito modular en reglas verificadas por pruebas automáticas.

#### Ejercicio verificable 3
Avanzado. ¿Qué método principal de `ApplicationModules` en Spring Modulith ejecutas dentro de un test JUnit para comprobar que ningún módulo viola las fronteras o crea ciclos?

<details>
<summary>Ver solución comentada</summary>

`ApplicationModules.of(App.class).verify()` inspecciona los límites de cada módulo en bytecode y falla el build ante dependencias prohibidas o cíclicas.

</details>

**Respuesta esperada:** verify()

#### En el trabajo
Empezar con un monolito modular limpio respaldado por hexagonal en zonas ricas en reglas, C4 + ADR y verificación automática de fronteras suele dar mucha mayor velocidad y menor coste operativo que saltar prematuramente a decenas de microservicios.

</details>
