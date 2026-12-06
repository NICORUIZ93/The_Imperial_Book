# Módulo 7: Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas

> **De dónde venimos:** En el [Módulo 6: Escala, Caché y CAP](/curso/arquitectura/6) dejaste listo en `~/labs/arquitectura/aurora-arq`: *Implementación ejecutable de Cache-Aside con TTL y Rate Limiter en src/09_cache_aside.mjs*. Seguimos trabajando dentro de **la misma carpeta `~/labs/arquitectura/aurora-arq`** de **Tienda Aurora Arquitectura (aurora-arq)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Atributos de calidad, ADRs, Diagramas C4 y Fitness Functions automatizadas**.

## Aprende construyendo

### Tema 1: ADRs (Architecture Decision Records): la memoria histórica de tu sistema · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- guardar los adrs junto al código fuente en git para que pasen por pull request: Evolucionan con el sistema
- mantener los adrs **inmutables**: si cambias de opinión 1 año después, creas `adr-008` que marca a `adr-001` como *superseded*: Conservas el historial completo de aprendizaje
- escribir el primer adr real de tienda aurora en `docs/adr-001-monolito-modular.md`: Plantilla lista para tu trabajo

> **Antes de empezar:** Un desarrollador nuevo llega al equipo y pregunta «¿por qué usamos PostgreSQL + Monolito Modular en lugar de MongoDB + Microservicios?». Sin ADRs, nadie recuerda por qué y vuelven a cometer el mismo error.

> **Problema real:** Las decisiones clave se toman en chats de Slack que desaparecen a los 30 días.

> **Modelo mental:** Un **ADR** es un archivo Markdown corto (1 página) dentro del repositorio (`docs/adr/001-...md`) con 4 secciones: **Contexto**, **Decisión**, **Alternativas descartadas** y **Consecuencias (pros y contras)**.

#### Cómo funciona

```mermaid
flowchart LR
  ADR["docs/adr/001-*.md (en Git)"] --> Ctx["Contexto"] & Dec["Decisión"] & Cons["Consecuencias (Trade-offs)"]
```

1. **Guardar los ADRs junto al código fuente en Git para que pasen por Pull Request:** Evolucionan con el sistema.
2. **Mantener los ADRs **inmutables**: si cambias de opinión 1 año después, creas `ADR-008` que marca a `ADR-001` como *Superseded*:** Conservas el historial completo de aprendizaje.
3. **Escribir el primer ADR real de Tienda Aurora en `docs/adr-001-monolito-modular.md`:** Plantilla lista para tu trabajo.

#### Glosario del tema
- **ADR (Architecture Decision Record):** Documento breve versionado en Git que registra una decisión arquitectónica relevante, su contexto y sus trade-offs para futura referencia del equipo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/adr-001-monolito-modular.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/` · Comando para probarlo: `test -f docs/adr-001-monolito-modular.md && echo "ADR-001 creado"`.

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

> **Salida esperada:**
> ```text
> ADR-001 creado
> ```

> **Trampa común:** Escribir un documento gigante de 60 páginas al principio del proyecto que queda obsoleto en la semana 3: los ADRs pequeños sí se mantienen vivos.

> **Si algo falla:**
> - **Nota:** Escribe un ADR cada vez que elijas base de datos, broker, estilo arquitectónico, protocolo o estrategia de autenticación.

> **Dudas frecuentes:**
> - *¿Quién debe aprobar un ADR?* El equipo técnico que vivirá con las consecuencias de esa decisión mediante un PR normal (RFC / ADR review).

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

> **Antes de empezar:** Muchos diagramas de arquitectura mezclan usuarios, bases de datos, clases Java y firewalls en una sola telaraña incomprensible.

> **Problema real:** Un diagrama confuso usa rectángulos y flechas sin etiquetas que significan cosas distintas para cada persona.

> **Modelo mental:** El **Modelo C4** (Simon Brown) funciona como Google Maps con 4 niveles de zoom: **C1 Context** (sistema + usuarios + externos), **C2 Containers** (apps desplegables, BDs, brokers), **C3 Components** (módulos internos) y **C4 Code** (solo si hace falta). **C1 + C2** cubren el 90 % de las necesidades.

#### Cómo funciona

```mermaid
flowchart LR
  C1["Nivel 1: System Context (Quién lo usa)"] --> C2["Nivel 2: Containers (Web, API, BD, Broker)"] --> C3["Nivel 3: Components (Módulos internos)"]
```

1. **Etiquetar siempre **tecnología y protocolo** en cada caja y flecha (ej. «HTTPS/JSON», «PostgreSQL 16»):** Cero flechas mudas.
2. **Mantener diagramas como código (**Mermaid / Structurizr**) dentro de Git:** Se actualizan en el mismo PR que el código.
3. **Crear el mapa C1/C2 de Tienda Aurora en `docs/c4-aurora.md`:** Comunicación visual de nivel profesional.

#### Glosario del tema
- **Modelo C4:** Estándar ligero de diagramación arquitectónica en 4 niveles jerárquicos de zoom: Context, Containers, Components y Code.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `docs/c4-aurora.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `docs/adr-001-monolito-modular.md` · Comando para probarlo: `test -f docs/c4-aurora.md && echo "Diagrama C4 documentado"`.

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

> **Salida esperada:**
> ```text
> Diagrama C4 documentado
> ```

> **Trampa común:** Mantener diagramas C4 de nivel 4 (cada clase UML) a mano: se desactualizan al primer commit; deja que el IDE genere diagramas de código solo cuando haga falta.

> **Si algo falla:**
> - **Nota:** En el modelo C4, «Container» significa **unidad desplegable o almacén de datos** (una SPA, un backend, una BD PostgreSQL, una cola), NO necesariamente un contenedor Docker.

> **Dudas frecuentes:**
> - *¿Qué herramienta open-source compila un solo archivo DSL a todos los niveles C4?* **Structurizr DSL** (del creador de C4) y **Mermaid C4**.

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

> **Antes de empezar:** Las reglas arquitectónicas escritas solo en un documento Wiki se rompen en 2 meses por prisas de entrega.

> **Problema real:** Un desarrollador importa el driver de PostgreSQL dentro de `domain/` y nadie lo nota en el Code Review.

> **Modelo mental:** Una **Fitness Function** es una prueba automatizada en CI que mide y protege objetivamente una propiedad arquitectónica (ej. «ningún archivo en `domain/` puede importar `pg` ni `express`», o «p95 de `/pedidos` < 150 ms»).

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> FF["Fitness Function en CI (reglas de dependencia + latencia)"] -->|"Viola frontera"| Fail["Build Rojo (bloqueado)"]
```

1. **Escribir una Fitness Function real en `src/11_fitness_check.mjs` que verifica que `src/01_reglas_puras.mjs` y `src/06_ddd_agregado.mjs` tienen CERO imports de infraestructura (`http`, `fs`, `pg`):** Arquitectura verificada por máquina.
2. **Conocer herramientas reales: **ArchUnit** (Java/Kotlin), **dependency-cruiser** (JS/TS), **Lighthouse CI** (rendimiento web):** Automatización continua.
3. **Ejecutar `node src/11_fitness_check.mjs`:** Confirmas 0 violaciones arquitectónicas.

#### Glosario del tema
- **Fitness Function:** Mecanismo automatizado en CI/CD que evalúa de forma objetiva si un sistema sigue cumpliendo sus restricciones arquitectónicas (dependencias, latencia, acoplamiento, seguridad).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Arquitectura (aurora-arq)** · Carpeta única `~/labs/arquitectura/aurora-arq` · Archivo que creas o editas ahora: `src/11_fitness_check.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/arquitectura/aurora-arq`: `src/01_reglas_puras.mjs`, `src/06_ddd_agregado.mjs` · Comando para probarlo: `node src/11_fitness_check.mjs`.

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

> **Salida esperada:**
> ```text
> FITNESS FUNCTION OK: Dominio 100% libre de infraestructura
> ```

> **Trampa común:** Confiar únicamente en «le vamos a decir al equipo que respete Hexagonal» sin ninguna comprobación automática en el pipeline.

> **Si algo falla:**
> - **Evolución continua:** Las Fitness Functions permiten hacer *Evolutionary Architecture* (refactorizar con la red de seguridad de que los principios clave no se degradan).

> **Dudas frecuentes:**
> - *¿Solo existen Fitness Functions de dependencias?* No: también existen de latencia (p95), tamaño de bundle web, cobertura mínima en Core Domain y escaneo de vulnerabilidades.

#### Ejercicio verificable 3
¿Por qué las *Architectural Fitness Functions* son mucho más efectivas que un documento de estándares arquitectónicos en la Wiki?

**Respuesta esperada:** Porque validan automáticamente en cada Pull Request de CI que las fronteras, dependencias y atributos de calidad se respeten sin depender solo de memoria o revisiones manuales

</details>

> **Hacia dónde vamos:** Ya tienes listo *ADR-001 real, diagrama C4 completo y Fitness Function ejecutable en src/11_fitness_check.mjs* dentro de `~/labs/arquitectura/aurora-arq`. En el [Módulo 8: Proyecto final Master](/curso/arquitectura/8) continuaremos sobre estos mismos archivos para avanzar a **Proyecto final Master: Blueprint Arquitectónico y Auditoría de Tienda Aurora**.
