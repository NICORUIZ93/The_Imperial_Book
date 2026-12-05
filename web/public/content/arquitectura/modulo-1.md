# Módulo 1: Requisitos, atributos de calidad y diseño modular limpio

> **Tu punto de partida real:** Ya sabes por qué se degrada el software y cómo mapearlo con C4. Ahora aprendes el motor real que decide toda arquitectura: convertir deseos vagos en **atributos de calidad medibles**, proteger la lógica del negocio con **inversión de dependencias (puertos y adaptadores)** y cerrar las fronteras con **DTOs**.

> **De dónde venimos:** En el [Módulo 0: Cohesión y acoplamiento](/curso/arquitectura/0) cerraste *Mapa C4 de arquitectura y refactorización de un módulo acoplado en componentes cohesivos*. Ahora abres `~/labs/arquitectura/m1` dentro del proyecto **Arquitectura de Tienda Aurora** para dar el siguiente paso lógico: **Requisitos, atributos de calidad y diseño modular limpio**.

## Aprende construyendo

### Tema 1: Requisitos funcionales frente a atributos de calidad (disponibilidad, latencia, mantenibilidad) · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- distinguir **qué hace** el sistema (requisitos funcionales) de **qué tan bien se comporta** bajo restricciones reales (atributos de calidad);
- transformar frases vagas como «debe ser rápido y seguro» en **escenarios verificables con números**;
- identificar por qué los atributos de calidad compiten entre sí (*trade-offs*).

> **Antes de seguir:** Diez arquitecturas distintas pueden implementar exactamente las mismas pantallas y reglas funcionales; lo que dicta si necesitas caché, colas, réplicas o un monolito simple son los **atributos de calidad**.

> **Problema real:** El cliente pide «un sistema de reservas rápido, siempre disponible y barato». Sin cifras concretas, el equipo sobre-diseña un clúster multi-región costosísimo para 50 usuarios diarios, o diseña un script síncrono que colapsa el día del Black Friday.

> **Modelo mental:** Los **requisitos funcionales** dicen que un coche debe arrancar, girar y frenar. Los **atributos de calidad** especifican si debe ir a 300 km/h en circuito (rendimiento), resistir 500.000 km sin averías (fiabilidad) o cambiarse de motor en 20 minutos (mantenibilidad). Como no puedes maximizar todos a la vez con presupuesto infinito, todo diseño arquitectónico es elegir conscientemente qué priorizas.

#### Cómo funciona

```mermaid
flowchart LR
  Vago["Vago: 'El buscador debe ser rápido'"] --> Escenario["Escenario medible"]
  Escenario --> Est["Estímulo: 200 req/s en catálogo"]
  Est --> Resp["Respuesta: p95 <= 150 ms + tasa error < 0.1%"]
```

1. **Anatomía de un escenario de calidad:** Define siempre **Estímulo** (qué ocurre), **Entorno** (carga normal o pico), **Respuesta** (qué hace el sistema) y **Métrica** (tiempo, porcentaje, disponibilidad).
2. **Percentiles frente a promedios:** Nunca midas latencia solo con promedio; un promedio de `80 ms` puede esconder que el 5 % más lento (`p95`) o el 1 % (`p99`) tarda `4 segundos` por basura de memoria o bloqueos SQL.
3. **Priorización explícita:** Ordena los 3 atributos críticos de cada producto (ej. 1. Consistencia financiera, 2. Auditabilidad, 3. Latencia < 300 ms).

#### Glosario del tema
- **Atributo de calidad:** Propiedad no funcional medible de un sistema (latencia, disponibilidad, escalabilidad, seguridad, modificabilidad) que determina su estructura arquitectónica.
- **Percentil `p95` / `p99`:** Valor por debajo del cual cae el 95 % o 99 % de las peticiones medidas, revelando la experiencia real de los usuarios afectados por colas largas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m1` · Archivo/entorno terminal en `~/labs/arquitectura/m1` · Estado previo: arrancas limpio en `~/labs/arquitectura/m1` tras completar la preparación inicial del capítulo · Ejecución: `python3 - << 'EOF'`.

Calcula en Python la diferencia entre latencia promedio y `p95`/`p99` sobre una muestra de tiempos de respuesta para validar un escenario de calidad realista:

```bash
python3 - << 'EOF'
latencias_ms = [18, 22, 20, 19, 25, 21, 23, 24, 19, 20,
                22, 21, 18, 26, 20, 22, 19, 21, 950, 1400]
ordenadas = sorted(latencias_ms)
promedio = sum(ordenadas) / len(ordenadas)
p95 = ordenadas[int(0.95 * len(ordenadas)) - 1]
p99 = ordenadas[int(0.99 * len(ordenadas)) - 1]

print(f"Promedio: {promedio:.1f} ms (engañoso)")
print(f"p95:      {p95} ms")
print(f"p99:      {p99} ms")
print("¿Cumple escenario 'p95 <= 150 ms'?:", p95 <= 150)
EOF
```

> **Salida esperada:** El promedio marca `138.0 ms` (aparentando ir bien), pero `p95` alcanza `950 ms` y `p99` alcanza `1400 ms`, fallando el criterio `p95 <= 150 ms`.

> **Trampa común:** Firmar acuerdos con «99,999 % de disponibilidad» sin calcular el presupuesto real: `99,9 %` permite ~`43 minutos` de caída al mes; `99,999 %` permite solo `26 segundos` al mes y multiplica por diez el costo operativo.

> **Si algo falla:**
> - **Negocio pide todo en «máxima prioridad»:** Pide elegir entre dos opciones concretas: «¿Si hay partición de red, preferimos rechazar la compra o aceptar la compra pendiente de validar después?». Eso fuerza decisiones reales.

> **Dudas frecuentes:**
> - *¿La mantenibilidad es un atributo de calidad?* Sí; se mide por tiempo medio para introducir un cambio pequeño, cobertura de pruebas aisladas del dominio y facilidad de reemplazo de un proveedor externo.

#### Ejercicio verificable 1
¿Por qué la latencia promedio suele ocultar problemas graves de experiencia de usuario que sí revela el percentil `p95` o `p99`?

**Respuesta esperada:** Porque un pequeño porcentaje de peticiones muy lentas queda diluido en el promedio por las peticiones rápidas
</details>

### Tema 2: Principio de inversión de dependencias: puertos, adaptadores y aislamiento del núcleo · Básico · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- aplicar el **Principio de Inversión de Dependencias (DIP)** para que las reglas de negocio no importen drivers SQL ni librerías HTTP;
- distinguir un **Puerto** (interfaz/contrato definido por el dominio) de un **Adaptador** (implementación concreta externa);
- probar casos de uso en milisegundos intercambiando un adaptador real por uno en memoria.

> **Antes de seguir:** Cambiar de motor de base de datos ocurre pocas veces, pero cambiar de librería, actualizar un SDK de pagos o probar reglas complejas sin levantar Docker ocurre **todos los días**.

> **Problema real:** Tu lógica para cancelar una suscripción importa directamente `pg` (PostgreSQL), `express.Request` y el SDK de Stripe dentro de la misma función. Para ejecutar una sola prueba unitaria, necesitas levantar toda la base de datos y mockear HTTP.

> **Modelo mental:** Tu **núcleo de dominio** es una consola de videojuegos; el **Puerto** es el conector estándar USB/HDMI que define la consola diciendo «necesito un mando que responda a `saltar()`»; el **Adaptador** es el mando físico de marca A o el teclado USB que se enchufa en ese puerto. La consola jamás sabe qué chip lleva el mando por dentro: la flecha de dependencia apunta **desde el adaptador externo hacia el puerto del núcleo**.

#### Cómo funciona

```mermaid
flowchart LR
  HTTP["Adaptador Entrada: HTTP REST"] -->|"Llama a"| UC["Caso de Uso (Núcleo)"]
  UC -->|"Usa interfaz"| Port["Puerto Salida: RepositorioPedidos"]
  SQL["Adaptador Salida: PostgreSQL"] -.->|"Implementa"| Port
  Mem["Adaptador Salida: Memoria (Tests)"] -.->|"Implementa"| Port
```

1. **El núcleo define lo que necesita:** El dominio declara una interfaz simple (`guardarPedido`, `buscarPorId`) expresada en términos del negocio, sin tipos de SQL ni JSON HTTP.
2. **Inyección desde el borde:** El punto de arranque de la app (*Composition Root*) instancia el adaptador concreto (`PostgresPedidoRepo` o `InMemoryPedidoRepo`) y lo pasa al caso de uso.
3. **Regla de dependencias:** El código de infraestructura puede importar al dominio; el dominio **jamás** importa infraestructura.

#### Glosario del tema
- **Puerto (Port):** Contrato o interfaz abstracta perteneciente al núcleo de la aplicación que define cómo entra una orden o cómo sale una necesidad hacia el exterior.
- **Adaptador (Adapter):** Componente externo que traduce entre un Puerto del dominio y una tecnología específica (HTTP, SQL, Redis, CLI, memoria).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m1` · Archivo/entorno terminal en `~/labs/arquitectura/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 1** dentro de `~/labs/arquitectura/m1` · Ejecución: `node - << 'EOF'`.

Implementa un caso de uso agnóstico al lenguaje en Node.js (`CrearReserva`) que opera contra un Puerto (`repositorio`) y demuéstralo ejecutándose con dos adaptadores intercambiables (Memoria y SQLite/Archivo):

```bash
node - << 'EOF'
// Núcleo puro: cero dependencias externas
function crearServicioReserva(repo) {
  return {
    reservar(usuario, plaza) {
      if (!usuario || plaza <= 0) throw new Error('Datos inválidos');
      if (repo.existePlaza(plaza)) throw new Error('Plaza ocupada');
      const reserva = { usuario, plaza, estado: 'CONFIRMADA' };
      repo.guardar(reserva);
      return reserva;
    },
  };
}

// Adaptador 1: en memoria (para tests ultrarrápidos)
const adaptadorMemoria = () => {
  const datos = new Map();
  return { existePlaza: (p) => datos.has(p), guardar: (r) => datos.set(r.plaza, r) };
};

// Adaptador 2: simulando otro almacén (ej. tabla clave-valor)
const adaptadorAuditoria = () => {
  const log = [];
  return {
    existePlaza: (p) => log.some((x) => x.plaza === p),
    guardar: (r) => log.push({ ...r, ts: Date.now() }),
  };
};

for (const [nombre, repo] of [['Memoria', adaptadorMemoria()], ['Auditoria', adaptadorAuditoria()]]) {
  const svc = crearServicioReserva(repo);
  console.log(nombre, '->', svc.reservar('ana', 12));
}
EOF
```

> **Salida esperada:** Ambos adaptadores ejecutan exactamente la misma lógica de negocio de `crearServicioReserva` confirmando la reserva `{ usuario: 'ana', plaza: 12, estado: 'CONFIRMADA' }` sin tocar el núcleo.

> **Trampa común:** Crear una interfaz `IUsuarioService` por cada clase del sistema aunque solo exista una implementación sin frontera real de infraestructura, añadiendo indirección vacía donde no hay cambio de tecnología ni I/O.

> **Si algo falla:**
> - **Tu Puerto devuelve filas crudas con nombres de columnas SQL (`user_first_name`):** El adaptador está filtrando detalles de infraestructura hacia el dominio. Traduce las filas al modelo de dominio limpio dentro del propio adaptador antes de retornar.

> **Dudas frecuentes:**
> - *¿Arquitectura Hexagonal, Clean Architecture y Onion Architecture son cosas opuestas?* No; todas comparten la misma regla central: **las dependencias apuntan hacia adentro**, manteniendo el dominio aislado de base de datos, red y frameworks.

#### Ejercicio verificable 2
En la arquitectura de Puertos y Adaptadores, ¿en qué dirección apunta la dependencia de código fuente entre un adaptador de PostgreSQL y el núcleo de dominio?

**Respuesta esperada:** Del adaptador hacia el núcleo|el adaptador depende del núcleo/puerto
</details>

### Tema 3: Contratos explícitos, DTOs en la frontera y manejo limpio de errores sin filtrar infraestructura · Básico · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- separar los objetos de frontera (**DTOs** de entrada/salida) de las entidades internas del dominio;
- traducir errores técnicos de infraestructura (`ECONNREFUSED`, `23505 unique_violation`) en **errores semánticos** claros antes de salir al cliente;
- evitar romper clientes externos al refactorizar nombres internos de columnas o tablas.

> **Antes de seguir:** Si tu API devuelve directamente los objetos de tu base de datos (`SELECT *` serializado a JSON), cada vez que renombres una columna interna romperás a todas las apps móviles y clientes externos.

> **Problema real:** Un controlador devuelve directamente la entidad de base de datos incluyendo `passwordHash` y `internalNotes`, y cuando falla un constraint SQL devuelve el mensaje crudo `duplicate key value violates unique constraint "users_email_idx"` exponiendo el esquema de tablas al usuario final.

> **Modelo mental:** Un **DTO (*Data Transfer Object*)** es la tarjeta de presentación oficial en la recepción del edificio: muestra exactamente los campos acordados en el contrato público (`id`, `nombrePublico`) y oculta las anotaciones internas del archivo (`passwordHash`, `migratedFromLegacy`). Y el **traductor de errores en la frontera** convierte «se rompió la tubería SQL 23505» en un mensaje comprensible y seguro: `409 Conflict: El correo ya está registrado`.

#### Cómo funciona

```mermaid
flowchart LR
  Ext["Cliente HTTP"] -->|"1. Request DTO (validado)"| Ctrl["Frontera / Adaptador Entrada"]
  Ctrl -->|"2. Llama Dominio"| Dom["Entidad Dominio"]
  Dom -->|"3. Error semántico (ej. CorreoDuplicado)"| Ctrl
  Ctrl -->|"4. Mapea a HTTP 409 + Response DTO limpio"| Ext
```

1. **Mapeo en la frontera:** Valida el Request DTO a la entrada (tipos, rangos, campos permitidos) y proyecta explícitamente el Response DTO a la salida.
2. **Errores de dominio explícitos:** El núcleo lanza o devuelve errores tipados de negocio (`RecursoNoEncontrado`, `SaldoInsuficiente`, `ConflictoEstado`), jamás códigos HTTP (`404`, `409`) porque el dominio no sabe si lo llaman por HTTP, CLI o cola.
3. **Traducción única en el borde:** El adaptador HTTP mapea cada error de dominio a su código HTTP (`404`, `409`, `422`) y convierte cualquier fallo inesperado de infraestructura en un `500` genérico con identificador de correlación.

#### Glosario del tema
- **DTO (Data Transfer Object):** Objeto plano sin lógica de negocio diseñado exclusivamente para transportar datos estructurados a través de una frontera de proceso o red.
- **Traducción de errores en frontera:** Conversión de errores internos de dominio o excepciones técnicas en respuestas de protocolo seguras y estables para el consumidor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Arquitectura de Tienda Aurora** · Carpeta `~/labs/arquitectura/m1` · Archivo/entorno terminal en `~/labs/arquitectura/m1` · Estado previo: continúas sobre el trabajo verificado en el **Tema 2** dentro de `~/labs/arquitectura/m1` · Ejecución: `node - << 'EOF'`.

Implementa en Node.js la frontera completa con proyección explícita a Response DTO y mapeo de errores de dominio/infraestructura a HTTP sin filtrar detalles internos:

```bash
node - << 'EOF'
class ConflictoDominio extends Error {}

function crearUsuarioDominio(email, existeFn) {
  if (existeFn(email)) throw new ConflictoDominio('EMAIL_YA_REGISTRADO');
  return { id: 'u_9', email, passwordHash: 'scrypt$secreto', notasInternas: 'vip' };
}

function adaptadorHttp(body, repo) {
  try {
    const entidad = crearUsuarioDominio(body.email, repo.existe);
    // Proyección estricta a Response DTO: oculta passwordHash y notasInternas
    return { status: 201, body: { id: entidad.id, email: entidad.email } };
  } catch (err) {
    if (err instanceof ConflictoDominio) {
      return { status: 409, body: { error: err.message } };
    }
    return { status: 500, body: { error: 'INTERNAL_ERROR' } }; // Nunca expone stack ni SQL
  }
}

console.log('Nuevo:', adaptadorHttp({ email: 'a@b.com' }, { existe: () => false }));
console.log('Duplicado:', adaptadorHttp({ email: 'a@b.com' }, { existe: () => true }));
console.log('Fallo DB:', adaptadorHttp({ email: 'a@b.com' }, { existe: () => { throw new Error('ECONNREFUSED 10.0.0.5:5432'); } }));
EOF
```

> **Salida esperada:** Devuelve `201` solo con `{ id, email }`, `409` con `EMAIL_YA_REGISTRADO` y `500` con `INTERNAL_ERROR` ocultando la IP interna de la base de datos.

> **Trampa común:** Importar excepciones HTTP (como `HttpException` o códigos `res.status(400)`) dentro de las entidades o servicios del núcleo de dominio, atando la lógica de negocio a HTTP para siempre.

> **Si algo falla:**
> - **Al depurar un `500` genérico en producción no sabes qué pasó:** Registra el error real con su *stack trace* y un `traceId` en tus logs internos del servidor antes de devolver `500` con ese mismo `traceId` al cliente.

> **Dudas frecuentes:**
> - *¿Necesito DTOs separados si mi proyecto es un CRUD pequeño de 3 tablas?* En un CRUD trivial puedes simplificar sin clases extra, pero mantén siempre la regla de validar entrada y proyectar columnas de salida explícitas para nunca filtrar campos internos.

#### Ejercicio verificable 3
¿Por qué los casos de uso o entidades del dominio deberían lanzar errores semánticos (`SaldoInsuficiente`) en vez de excepciones HTTP (`422 Unprocessable Entity`)?

**Respuesta esperada:** Para no acoplar la lógica de negocio al protocolo HTTP permitiendo usarla desde colas, CLI o gRPC
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Valida la limpieza estructural de tu aplicación comprobando:
1. Que tus requisitos críticos tienen escenarios medibles con métricas de percentil (`p95`/`p99`) o disponibilidad concreta.
2. Que tu lógica de dominio interactúa con base de datos y servicios externos a través de Puertos sin importar drivers concretos.
3. Que tus fronteras validan Request DTOs, proyectan Response DTOs seguros y traducen errores sin exponer SQL ni IPs internas.

> **Hacia dónde vamos:** Con este capítulo dejaste listo *Especificación de calidad verificable y núcleo de dominio aislado con dos adaptadores probados* en `~/labs/arquitectura/m1`. En el [Módulo 2: Monolito modular y DDD](/curso/arquitectura/2) tomarás exactamente esta base para construir **Monolito modular, límites de dominio (DDD) y agregados**.
