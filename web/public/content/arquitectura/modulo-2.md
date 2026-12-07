# Módulo 2: Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Arquitectura en Capas (N-Tier): cuándo brilla y dónde empieza a doler**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**.

**Ficha conceptual (las 5 preguntas clave para Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)**. |


### Tema 1: Arquitectura en Capas (N-Tier): cuándo brilla y dónde empieza a doler · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar n-tier simple cuando construyes cruds directos con pocas reglas complejas: Rápido, familiar y sin fricción
- nunca saltar capas haciendo sql directo desde el controlador http: Mantén al menos esa disciplina básica
- detectar el momento de evolucionar a hexagonal cuando el orm y los mocks de bd empiezan a frenar tus pruebas: Señal clara de madurez

**Problema real:** En proyectos grandes en capas clásicas, la capa de Negocio importa directamente anotaciones de Hibernate/Prisma y tablas SQL: tu negocio queda casado con la base de datos.

#### Cómo funciona

```mermaid
flowchart TB
  UI["1. Presentación (HTTP / CLI)"] --> Neg["2. Lógica de Negocio"] --> DB["3. Datos (SQL / ORM)"]
```

1. **Usar N-Tier simple cuando construyes CRUDs directos con pocas reglas complejas:** Rápido, familiar y sin fricción.
2. **Nunca saltar capas haciendo SQL directo desde el controlador HTTP:** Mantén al menos esa disciplina básica.
3. **Detectar el momento de evolucionar a Hexagonal cuando el ORM y los mocks de BD empiezan a frenar tus pruebas:** Señal clara de madurez.

#### Conceptos clave
- **Arquitectura en Capas (N-Tier):** Organización horizontal donde cada capa solo habla con la capa inmediatamente inferior (Presentación -> Servicio -> Repositorio).

[Laboratorio visual interactivo: Intercambia adaptadores sin tocar el dominio](/visuals/temas/arquitectura/hexagonal-circuit-breaker.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/capas-vs-hexagonal.md`:

```markdown
# Capas (N-Tier) vs Hexagonal
- **Capas:** ideal para CRUDs directos y prototipos rápidos.
- **Hexagonal:** ideal para dominios con reglas ricas, múltiples canales (REST, cola, CLI) y pruebas unitarias ultrarrápidas sin levantar BD.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/capas-vs-hexagonal.md && echo "Comparativa Capas vs Hexagonal lista"
```

Entiendes exactamente el problema que motivó la creación de la Arquitectura Hexagonal.

**Salida esperada:**
```text
Comparativa Capas vs Hexagonal lista
```

> **Trampa común:** Tratar la arquitectura en capas como «mala» en todos los casos: miles de sistemas exitosos funcionan con capas bien disciplinadas.

**Si algo falla:**
- **Nota:** Lo que arruina a N-Tier no son las capas, sino el «efecto pasamanos» donde el esquema de tablas SQL se convierte en la API pública.

#### Ejercicio verificable 1
¿Cuál es la principal limitación de la arquitectura clásica en capas cuando un dominio de negocio se vuelve complejo?

**Respuesta esperada:** Que la capa de negocio depende directamente de la capa de base de datos/ORM, acoplando las reglas del negocio a la persistencia y dificultando las pruebas rápidas

</details>

### Tema 2: Arquitectura Hexagonal real: Puertos primarios, Puertos secundarios y Adaptadores · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir el caso de uso `crearpedido` recibiendo `pedidorepo` y `notificador` (puertos secundarios): Cero imports de SQL, HTTP o SMTP dentro del núcleo
- implementar un adaptador en memoria para pruebas instantáneas en `src/05_hexagonal.mjs`: Verás el caso de uso funcionando en 1 ms
- reutilizar exactamente el mismo caso de uso desde http, cli o una cola sin duplicar reglas: El superpoder real de Hexagonal

**Problema real:** Un equipo quiere ejecutar el mismo caso de uso `CrearPedido` desde HTTP, desde un consumidor Kafka y desde tests unitarios, pero todo estaba pegado a `req` y `res` de Express.

#### Cómo funciona

```mermaid
flowchart LR
  HTTP["Adaptador HTTP (Driving)"] --> UC["Núcleo: Caso de Uso + Dominio"]
  UC -->|"Puerto (Interfaz)"| RepoPort["PedidoRepository"]
  SQL["Adaptador Postgres (Driven)"] -.->|"Implementa"| RepoPort
  Mem["Adaptador Memoria (Tests)"] -.->|"Implementa"| RepoPort
```

1. **Definir el caso de uso `CrearPedido` recibiendo `pedidoRepo` y `notificador` (puertos secundarios):** Cero imports de SQL, HTTP o SMTP dentro del núcleo.
2. **Implementar un adaptador en memoria para pruebas instantáneas en `src/05_hexagonal.mjs`:** Verás el caso de uso funcionando en 1 ms.
3. **Reutilizar exactamente el mismo caso de uso desde HTTP, CLI o una cola sin duplicar reglas:** El superpoder real de Hexagonal.

#### Conceptos clave
- **Puerto (Port):** Contrato/interfaz definida por la aplicación que describe qué necesita (puerto secundario) o qué operaciones ofrece (puerto primario).
- **Adaptador (Adapter):** Implementación concreta que conecta el mundo exterior (PostgreSQL, Express, Spring Web, Stripe) con un puerto del núcleo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/05_hexagonal.mjs`:

```js
// NUCLEO (sin HTTP ni SQL)
export function crearCasoUsoPedido({ repo, notificador }) {
  return function ejecutar({ id, cliente, total }) {
    if (total <= 0) throw new Error('Total debe ser positivo');
    const pedido = { id, cliente, total, estado: 'CONFIRMADO' };
    repo.guardar(pedido);
    notificador.enviar(cliente, `Pedido ${id} confirmado por $${total}`);
    return pedido;
  };
}

// ADAPTADORES (enchufables)
const bdMemoria = new Map();
const repoMem = { guardar: (p) => bdMemoria.set(p.id, p) };
const notifConsola = { enviar: (c, msg) => console.log(`[Notif a ${c}] ${msg}`) };

const crearPedido = crearCasoUsoPedido({ repo: repoMem, notificador: notifConsola });
crearPedido({ id: 'PED-7', cliente: 'ana@aurora.com', total: 85 });
console.log('Guardado en repo:', bdMemoria.get('PED-7').estado);
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/05_hexagonal.mjs
```

Cambiar mañana `repoMem` por PostgreSQL y `notifConsola` por SendGrid no toca ni una sola coma del caso de uso.

**Salida esperada:**
```text
[Notif a ana@aurora.com] Pedido PED-7 confirmado por $85
Guardado en repo: CONFIRMADO
```

> **Trampa común:** Importar `@Entity` de JPA o tipos de Express dentro de tu carpeta `domain/` diciendo que «usamos Hexagonal»: eso rompe la regla de independencia del núcleo.

**Si algo falla:**
- **Prueba ácida de Hexagonal:** ¿Puedes correr todos los casos de uso de negocio desde `node`/`junit` sin levantar Docker, HTTP ni base de datos? Si sí, es Hexagonal real.

#### Ejercicio verificable 2
En Arquitectura Hexagonal, ¿qué diferencia existe entre un adaptador *Driving* (primario) y un adaptador *Driven* (secundario)?

**Respuesta esperada:** El adaptador Driving inicia la interacción hacia la aplicación (HTTP, CLI, consumidor de cola), mientras el adaptador Driven es invocado por la aplicación (BD, email, API externa)

</details>

### Tema 3: Clean Architecture y pruebas ultrarrápidas en pirámide · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir tests unitarios del núcleo usando adaptadores en memoria (*fakes*): Feedback en milisegundos
- escribir tests de contrato/integración para verificar el adaptador sql real: Garantiza que las queries reales sí funcionan
- no confundir «clean architecture» con crear 40 archivos por cada endpoint trivial: Agrupa por módulo de negocio

**Problema real:** Una suite de pruebas tarda 45 minutos porque cada prueba levanta Spring/Express + base de datos completa solo para validar un descuento.

#### Cómo funciona

```mermaid
flowchart LR
  E["1. Entidades (Reglas puras)"] --- U["2. Casos de Uso"] --- A["3. Adaptadores"] --- F["4. Frameworks/BD"]
```

1. **Escribir tests unitarios del núcleo usando adaptadores en memoria (*fakes*):** Feedback en milisegundos.
2. **Escribir tests de contrato/integración para verificar el adaptador SQL real:** Garantiza que las queries reales sí funcionan.
3. **No confundir «Clean Architecture» con crear 40 archivos por cada endpoint trivial:** Agrupa por módulo de negocio.

#### Conceptos clave
- **Regla de Dependencia:** Principio central de Clean/Hexagonal: el código fuente de los anillos internos jamás conoce ni importa nada de los anillos externos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/clean-y-piramide.md`:

```markdown
# Clean Architecture + Pirámide de Pruebas
- **Base (70%):** Entidades y Casos de Uso probados en memoria en milisegundos.
- **Medio (20%):** Adaptadores SQL/HTTP/Broker probados contra infraestructura real (Testcontainers).
- **Cima (10%):** Flujos críticos de extremo a extremo.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/clean-y-piramide.md && echo "Guia Clean y pruebas lista"
```

Unes diseño limpio con una estrategia de testing rápida y confiable.

**Salida esperada:**
```text
Guia Clean y pruebas lista
```

**Trampa común:** Mockear tanto cada línea interna que tus tests se rompen con cualquier refactor pero nunca detectan bugs reales: prueba el **comportamiento del puerto**, no detalles privados.

**Si algo falla:**
- **Nota:** Prefiere *Fakes* en memoria simples (como `repoMem`) sobre cadenas frágiles de `mock.verifyCalledTimes(1)`.

#### Ejercicio verificable 3
¿Qué establece la *Regla de Dependencia* en Clean Architecture?

**Respuesta esperada:** Que las dependencias del código fuente solo pueden apuntar hacia adentro, de modo que las entidades y casos de uso nunca dependan de frameworks, UI ni bases de datos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Arquitectura en Capas (N-Tier): cuándo brilla y dónde empieza a doler**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Se introduce una arquitectura de microservicios distribuida para un equipo de 2 personas sin límites de dominio claros, multiplicando latencia y fallos parciales.

#### Procedimiento recomendado antes de programar (Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Arquitectura en Capas vs Arquitectura Hexagonal (Puertos y Adaptadores)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 1](/curso/arquitectura/1) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 3](/curso/arquitectura/3).
