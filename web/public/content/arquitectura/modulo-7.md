# Módulo 7: Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ADRs (Architecture Decision Records): la memoria histórica de tu sistema**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura de software trata sobre las **decisiones difíciles de cambiar**: fronteras entre módulos, dirección de dependencias y flujo de datos. La regla de oro es proteger las reglas del negocio (dominio) de los detalles cambiantes (frameworks, bases de datos, APIs externas) logrando alta cohesión interna y bajo acoplamiento entre fronteras. En este módulo aplicas exactamente ese principio al trabajar con **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas**.

**Ficha conceptual (las 5 preguntas clave para Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** dentro de `arquitectura`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** en proyectos de arquitectura. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `arquitectura`. |
| **Por qué se aplica aquí** | Porque dominar **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas**. |


### Tema 1: ADRs (Architecture Decision Records): la memoria histórica de tu sistema · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar los adrs junto al código fuente en git para que pasen por pull request: Evolucionan con el sistema
- mantener los adrs **inmutables**: si cambias de opinión 1 año después, creas `adr-008` que marca a `adr-001` como *superseded*: Conservas el historial completo de aprendizaje
- escribir el primer adr real de tienda aurora en `docs/adr-001-monolito-modular.md`: Plantilla lista para tu trabajo

**Problema real:** Las decisiones clave se toman en chats de Slack que desaparecen a los 30 días.

**Modelo mental:** Un **ADR** es un archivo Markdown corto (1 página) dentro del repositorio (`docs/adr/001-...md`) con 4 secciones: **Contexto**, **Decisión**, **Alternativas descartadas** y **Consecuencias (pros y contras)**.

#### Cómo funciona

```mermaid
flowchart LR
  ADR["docs/adr/001-*.md (en Git)"] --> Ctx["Contexto"] & Dec["Decisión"] & Cons["Consecuencias (Trade-offs)"]
```

1. **Guardar los ADRs junto al código fuente en Git para que pasen por Pull Request:** Evolucionan con el sistema.
2. **Mantener los ADRs **inmutables**: si cambias de opinión 1 año después, creas `ADR-008` que marca a `ADR-001` como *Superseded*:** Conservas el historial completo de aprendizaje.
3. **Escribir el primer ADR real de Tienda Aurora en `docs/adr-001-monolito-modular.md`:** Plantilla lista para tu trabajo.

#### Conceptos clave
- **ADR (Architecture Decision Record):** Documento breve versionado en Git que registra una decisión arquitectónica relevante, su contexto y sus trade-offs para futura referencia del equipo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/adr-001-monolito-modular.md`:

```markdown
# ADR-001: Iniciar Tienda Aurora como Monolito Modular con Hexagonal en el Core
- **Estado:** Aceptado
- **Contexto:** Equipo de 6 ingenieros construyendo Tienda Aurora con requisitos cambiantes.
- **Decisión:** Desplegar un Monolito Modular con Bounded Contexts aislados y Arquitectura Hexagonal en el Core de Pedidos.
- **Consecuencias:** (+) Despliegues simples, transacciones ACID locales y pruebas en ms; (-) disciplina estricta en fronteras de módulos verificada con Fitness Functions.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/adr-001-monolito-modular.md && echo "ADR-001 creado"
```

Cualquier miembro nuevo del equipo entiende en 30 segundos el porqué exacto de la arquitectura.

**Salida esperada:**
```text
ADR-001 creado
```

> **Trampa común:** Escribir un documento gigante de 60 páginas al principio del proyecto que queda obsoleto en la semana 3: los ADRs pequeños sí se mantienen vivos.

**Si algo falla:**
- **Nota:** Escribe un ADR cada vez que elijas base de datos, broker, estilo arquitectónico, protocolo o estrategia de autenticación.

#### Ejercicio verificable 1
Cuando una decisión registrada en `ADR-001` deja de ser válida un año después, ¿qué debes hacer en lugar de borrar o sobrescribir el archivo viejo?

**Respuesta esperada:** Crear un nuevo ADR que explique la nueva decisión y marcar el ADR-001 anterior como Superseded (reemplazado), preservando la historia

</details>

### Tema 2: Modelo C4 (Context, Containers, Components, Code): diagramas que todos entienden · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- etiquetar siempre **tecnología y protocolo** en cada caja y flecha (ej. «https/json», «postgresql 16»): Cero flechas mudas
- mantener diagramas como código (**mermaid / structurizr**) dentro de git: Se actualizan en el mismo PR que el código
- crear el mapa c1/c2 de tienda aurora en `docs/c4-aurora.md`: Comunicación visual de nivel profesional

**Problema real:** Un diagrama confuso usa rectángulos y flechas sin etiquetas que significan cosas distintas para cada persona.

**Modelo mental:** El **Modelo C4** (Simon Brown) funciona como Google Maps con 4 niveles de zoom: **C1 Context** (sistema + usuarios + externos), **C2 Containers** (apps desplegables, BDs, brokers), **C3 Components** (módulos internos) y **C4 Code** (solo si hace falta). **C1 + C2** cubren el 90 % de las necesidades.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Nivel 1: System Context (Quién lo usa)"] --> C2["Nivel 2: Containers (Web, API, BD, Broker)"] --> C3["Nivel 3: Components (Módulos internos)"]
```

1. **Etiquetar siempre **tecnología y protocolo** en cada caja y flecha (ej. «HTTPS/JSON», «PostgreSQL 16»):** Cero flechas mudas.
2. **Mantener diagramas como código (**Mermaid / Structurizr**) dentro de Git:** Se actualizan en el mismo PR que el código.
3. **Crear el mapa C1/C2 de Tienda Aurora en `docs/c4-aurora.md`:** Comunicación visual de nivel profesional.

#### Conceptos clave
- **Modelo C4:** Estándar ligero de diagramación arquitectónica en 4 niveles jerárquicos de zoom: Context, Containers, Components y Code.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `docs/c4-aurora.md`:

```markdown
# Diagrama C4 (Niveles 1 y 2) — Tienda Aurora
- **Nivel 1 (Context):** Comprador y Admin -> Tienda Aurora -> Pasarela Stripe & Servicio Correo.
- **Nivel 2 (Containers):** Web Angular / App Flutter (HTTPS/JSON) -> API Modular (Node/Spring) -> PostgreSQL 16 + Redis + Broker Eventos.
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
test -f docs/c4-aurora.md && echo "Diagrama C4 documentado"
```

Tanto negocio (C1) como ingeniería (C2/C3) tienen el nivel de detalle exacto que necesitan.

**Salida esperada:**
```text
Diagrama C4 documentado
```

> **Trampa común:** Mantener diagramas C4 de nivel 4 (cada clase UML) a mano: se desactualizan al primer commit; deja que el IDE genere diagramas de código solo cuando haga falta.

**Si algo falla:**
- **Nota:** En el modelo C4, «Container» significa **unidad desplegable o almacén de datos** (una SPA, un backend, una BD PostgreSQL, una cola), NO necesariamente un contenedor Docker.

#### Ejercicio verificable 2
En el Modelo C4, ¿qué representa el nivel **C2 (Containers)**?

**Respuesta esperada:** Las unidades desplegables y almacenes de datos del sistema (aplicaciones web/móvil, APIs, bases de datos, brokers) y cómo se comunican entre sí

</details>

### Tema 3: Architectural Fitness Functions: automatizar tus reglas arquitectónicas en CI · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- escribir una fitness function real en `src/11_fitness_check.mjs` que verifica que `src/01_reglas_puras.mjs` y `src/06_ddd_agregado.mjs` tienen cero imports de infraestructura (`http`, `fs`, `pg`): Arquitectura verificada por máquina
- conocer herramientas reales: **archunit** (java/kotlin), **dependency-cruiser** (js/ts), **lighthouse ci** (rendimiento web): Automatización continua
- ejecutar `node src/11_fitness_check.mjs`: Confirmas 0 violaciones arquitectónicas

**Problema real:** Un desarrollador importa el driver de PostgreSQL dentro de `domain/` y nadie lo nota en el Code Review.

**Modelo mental:** Una **Fitness Function** es una prueba automatizada en CI que mide y protege objetivamente una propiedad arquitectónica (ej. «ningún archivo en `domain/` puede importar `pg` ni `express`», o «p95 de `/pedidos` < 150 ms»).

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> FF["Fitness Function en CI (reglas de dependencia + latencia)"] -->|"Viola frontera"| Fail["Build Rojo (bloqueado)"]
```

1. **Escribir una Fitness Function real en `src/11_fitness_check.mjs` que verifica que `src/01_reglas_puras.mjs` y `src/06_ddd_agregado.mjs` tienen CERO imports de infraestructura (`http`, `fs`, `pg`):** Arquitectura verificada por máquina.
2. **Conocer herramientas reales: **ArchUnit** (Java/Kotlin), **dependency-cruiser** (JS/TS), **Lighthouse CI** (rendimiento web):** Automatización continua.
3. **Ejecutar `node src/11_fitness_check.mjs`:** Confirmas 0 violaciones arquitectónicas.

#### Conceptos clave
- **Fitness Function:** Mecanismo automatizado en CI/CD que evalúa de forma objetiva si un sistema sigue cumpliendo sus restricciones arquitectónicas (dependencias, latencia, acoplamiento, seguridad).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/arquitectura/aurora-arq` y crea o actualiza `src/11_fitness_check.mjs`:

```js
import fs from 'node:fs';
const archivosDominio = ['src/01_reglas_puras.mjs', 'src/06_ddd_agregado.mjs'];
const prohibidos = ['node:http', 'node:fs', 'express', 'pg', 'mysql'];

for (const archivo of archivosDominio) {
  const contenido = fs.readFileSync(archivo, 'utf8');
  for (const p of prohibidos) {
    if (contenido.includes(p)) throw new Error(`Violacion arquitectonica en ${archivo}: importa ${p}`);
  }
}
console.log('FITNESS FUNCTION OK: Dominio 100% libre de infraestructura');
```

Ejecuta en tu terminal dentro de `~/labs/arquitectura/aurora-arq`:

```bash
node src/11_fitness_check.mjs
```

Tu propia Fitness Function analiza el código fuente del dominio y garantiza en CI que nadie acople infraestructura dentro del núcleo.

**Salida esperada:**
```text
FITNESS FUNCTION OK: Dominio 100% libre de infraestructura
```

**Trampa común:** Confiar únicamente en «le vamos a decir al equipo que respete Hexagonal» sin ninguna comprobación automática en el pipeline.

**Si algo falla:**
- **Evolución continua:** Las Fitness Functions permiten hacer *Evolutionary Architecture* (refactorizar con la red de seguridad de que los principios clave no se degradan).

#### Ejercicio verificable 3
¿Por qué las *Architectural Fitness Functions* son mucho más efectivas que un documento de estándares arquitectónicos en la Wiki?

**Respuesta esperada:** Porque validan automáticamente en cada Pull Request de CI que las fronteras, dependencias y atributos de calidad se respeten sin depender solo de memoria o revisiones manuales

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ADRs (Architecture Decision Records): la memoria histórica de tu sistema**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un controlador HTTP contiene 300 líneas con validaciones, SQL directo y envío de correos mezclados, impidiendo probar la lógica sin levantar servidor y BD.

#### Procedimiento recomendado antes de programar (Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Git modela el historial como un DAG inmutable de *snapshots*: `merge` preserva la topología real de ramas, `rebase` reescribe commits sobre una nueva base lineal y `reset`/`revert` controlan si se altera historial local o compartido.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Revisa el grafo resultante con `git log --oneline --graph --decorate` y confirma `git status` limpio.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/arquitectura/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/arquitectura/8).
