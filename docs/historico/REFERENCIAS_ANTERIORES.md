# Documentos anteriores de FaroLab

Compilación íntegra de guías y auditorías reemplazadas. Se conserva para consulta histórica; no es una fuente de instrucciones vigente. Sigue [ESTANDAR.md](../ESTANDAR.md) y [PLAN.md](../PLAN.md).

## Auditoría de contenido de mayo de 2026

Estado inicial antes de remediación "desde cero" solicitada por el usuario.

### Resumen
- Java: 23 módulos, 122 temas.
- Spring Boot: 21 módulos, 123 temas.
- Spring microservicios: 16 módulos, 68 temas. M0-M15 alineados con track, elevados al DoD libro vivo (definición, contrato/internals, cuándo sí/no, ejemplo mínimo ejecutable, caso real, error con síntoma/causa/corrección/señal, verificación/nota honesta). M3 reescrito con patrón de 5 pasos (dolor, intuición, construcción, experimento, cierre) como ejemplo canónico. Diseño de curso 22 semanas y guía editorial agregados en docs/.
- Node microservicios: 16 módulos, 61 temas (lote previo, verificado con Node 24.18.0).
- Módulos con compresión/tabla-sustituto detectada: 18 (auditoría inicial; Java/Spring Boot remediados, microservicios split/remediado).
- Estado actual repo: 17 tracks, 319 módulos, 1687 temas.

### Matriz

| Track | Módulo | Estado | Nota |
|---|---:|---|---|
| java | modulo-0..22 | REESCRITO | Verificado en lotes previos; mantener bajo gate. |
| spring-boot | modulo-0..20 | REESCRITO/AJUSTADO | Agregados puentes: Java moderno (M0), Floci tests (M6), HTTP Service Clients/IA (M8), AOT/CRaC (M19). Verificación pendiente en partes nuevas. |
| spring-microservices | modulo-0..3 | REESCRITO | Libro vivo, smokes Java, notas honestas donde aplica. |
| spring-microservices | modulo-4..15 | CREADO/AJUSTADO | Libro vivo; smokes Java/Node; añadidos HTTP Service Clients/Nacos/OTel/Zero-Trust/Floci/AOT-CRaC. Notas honestas para infra externa. |
| node-microservices | modulo-0..15 | REESCRITO | Verificado con Node 24.18.0; notas honestas para infra externa. |
| android | modulo-0..18 | PENDIENTE | 14 módulos con heredoc/cat>; auditar DoD completo. |
| angular | modulo-0..16 | PENDIENTE | Sin heredocs detectados; auditar DoD libro vivo. |
| cloud | modulo-0..34 | PENDIENTE | 11 módulos con heredoc/cat>; auditar DoD completo. |
| control-1 | modulo-0..29 | PENDIENTE | Auditar DoD completo. |
| devops | modulo-0..22 | PENDIENTE | 15 módulos con heredoc/cat>; auditar DoD completo. |
| flutter | modulo-0..22 | PENDIENTE | 1 heredoc/cat>; auditar DoD completo. |
| foundations | modulo-0..14 | PENDIENTE | Auditar DoD completo. |
| ios | modulo-0..14 | PENDIENTE | Auditar DoD completo. |
| javascript | modulo-0..14 | PENDIENTE | Auditar DoD completo. |
| kotlin-multiplatform | modulo-0..13 | PENDIENTE | 1 heredoc/cat>; auditar DoD completo. |
| node | modulo-0..13 | PENDIENTE | Auditar DoD completo. |
| react | modulo-0..14 | PENDIENTE | Auditar DoD completo. |
| reparto | modulo-0..7 | PENDIENTE | 1 heredoc/cat>; auditar DoD completo. |

### Prioridad de remediación
1. Spring Boot M2-M11: comprimidos por pases recientes, corregir primero.
2. Spring Boot M0-M1, M12-M20: auditar y reescribir a D+formal.
3. Java M14-M22: comprimidos, reescribir.
4. Java M0-M13: auditoría conceptual + ejecución; reescribir donde no cumpla cobertura por concepto.

### Regla
No marcar módulo como hecho sin verificación factible y evidencia por tema.

## Lista de calidad anterior

Esta checklist se aplica a **todos los cursos/tracks** y a **cada tema**. No marcar nada como revisado/hecho sin verificación ejecutada.

### 1) Formato tipo libro técnico (estilo "Java a fondo")

Mantener encabezado compatible: `### Tema N: ... · Nivel · min`.

Estructura por tema (orden flexible, pero con todos los elementos):
- **Apertura con problema/contexto real**: párrafo que motive el tema con un caso concreto y consecuencia de hacerlo mal.
- **Modelo mental y desarrollo conceptual en prosa**: explicar cómo funciona por dentro, no solo qué es. Definiciones claras, propósito, cuándo usar, cuándo no usar, alternativas, reglas/contrato/invariantes, trade-offs y riesgos. Cada concepto mencionado en el título/alcance debe quedar cubierto. **Las definiciones no tienen límite máximo**: deben ser tan extensas como haga falta para que el concepto quede claro; una frase escueta o circular no es suficiente. Explica mecanismo, por qué existe, qué implica y qué confusión común evita.
- **Diagrama cuando aporte**: no usar Mermaid. Usar herramientas aprobadas según `docs/VISUAL_DIAGRAM_GUIDE.md`: diagram-design (estático editorial), animdiagram/dashmotion (flujo animado con fallback estático), anatomy (anatomía de sistemas), manim_skill (algoritmo/matemática de alto valor). El visual debe explicar algo concreto; incluir breve lectura. No decorativo.
- **Contrato/API/configuración**: firmas, payloads, headers, esquemas, defaults, límites, compatibilidad o propiedades cuando aplique.
- **Ejemplo mínimo enfocado por concepto**: ejecutable, copy/paste runnable (ver sección 2). Presentar el código fuente para que el estudiante lo escriba (nombre de archivo + bloque de código), nunca con heredocs/`cat <<EOF`; separar comandos de compilación/ejecución.
- **Ejemplo realista/integrado**: caso cercano a producción que conecte varios conceptos del tema; puede apoyarse en el mínimo, pero no sustituye mínimos por concepto.
- **Recorrido del código**: explicar bloques relevantes, decisiones y trade-offs.
- **Ejecución y salida real**: comandos desde ruta clara; salida real observada cuando se ejecutó. Si no es factible ejecutar, incluir “Nota de verificación” honesta con razón concreta y setup completo, separando lo ejecutado de lo no ejecutado.
- **Errores frecuentes, edge cases y diagnóstico**: síntoma, causa probable, corrección, y cómo detectarlo (logs/métricas/tests) cuando aplique.
- **Observabilidad/seguridad/operación**: cuando el tema lo requiera (timeouts, métricas, secretos, despliegue, rollback, etc.).
- **Cierre/verificación**: checklist de comprobación y puente al siguiente tema.

Estilo:
- Prosa explicativa primero; código como soporte del razonamiento.
- Tono formal-neutro, didáctico, técnico.
- Sin andamiaje rígido de "Capa 1/Capa 2", "Caso guía" como plantilla mecánica, ni fichas/tablas como vehículo principal.
- Tablas solo como resumen compacto puntual cuando aporten valor real (p. ej. caracteres especiales, versiones). No usar tablas para definir todos los conceptos.
- No inventar APIs, salidas ni comportamientos.

### 2) Cobertura total de conceptos (crítico)

Si el título menciona varios conceptos (ej. `LAZY, EAGER y N+1`, `L1/L2/EntityGraph`, `pom.xml vs build.gradle.kts`), **cada concepto** debe tener su propio bloque explícito y debe incluir:
- Definición formal.
- Qué problema resuelve / para qué sirve.
- Contrato, reglas, defaults, trade-offs.
- Cuándo usarlo y cuándo no.
- **Ejemplo mínimo enfocado**: snippet o ejemplo corto que demuestre ese concepto (no vale un único ejemplo integrado donde el concepto solo aparece mencionado).
- Caso de uso real.
- Error común asociado (síntoma, causa, corrección).
- Verificación/evidencia (comando/salida real cuando sea ejecutable).

Además del tratamiento por concepto, el tema puede incluir un **ejemplo integrado desde cero** que combine los conceptos, con recorrido, ejecución real y verificación final.

No se permite explicar solo un concepto y mencionar los demás superficialmente. No se permite poner un solo bloque de código al final y asumir que cubre todos los conceptos del título.

### 3) Ejecutabilidad y contexto completo (crítico)

Nunca asumir proyecto existente, secuencia previa no explicada, datos, conexión, credenciales o infraestructura. **El código siempre se explica desde cero**: el estudiante debe poder crear el proyecto, archivo por archivo, sin adivinar.

Cuando aplique, incluir:
- **Prerequisitos**: runtime/SDK/JDK, versiones, herramientas, Docker, etc.
- **Bootstrap desde cero**: carpeta, comando de creación, estructura mínima.
- **Dependencias**: `pom.xml`, `build.gradle`, `package.json`, `pubspec.yaml`, Podfile, jars; versiones o nota de versión.
- **Configuración**: `application.properties/yml`, `.env`, `persistence.xml`, puertos, variables.
- **Datos/BD**: de dónde salen los datos; al menos opción local rápida (H2/SQLite/dev) y opción Docker/externa cuando sea relevante; credenciales/env; esquema/migraciones/seed.
- **Código desde cero, archivo por archivo**: indicar ruta/nombre de archivo, mostrar el código completo, y explicar qué hace cada bloque relevante justo en el punto donde aparece. No volcar código “mágico” sin recorrido.
- **Comandos**: desde qué ruta se ejecutan, en orden.
- **Salida real esperada**: y cómo interpretarla.
- **Nota de verificación**: si no se pudo ejecutar por dependencia externa, decirlo explícitamente y dar setup completo.

### 4) Calidad técnica y pedagógica

- Precisión técnica antes que analogía.
- Código idiomático y seguro; no enseñar malas prácticas sin marcarlas como “mal ejemplo”.
- Errores comunes reales, no genéricos.
- No copiar texto con copyright; reescribir con voz propia.
- Mantener consistencia con el temario/track y con el estándar del repo.

### 5) Verificación y flujo de trabajo

- No marcar hecho sin verificación ejecutada.
- Tras cambios de contenido: el índice `web/public/content/topic-index.json` refleja los temas y fragmentos nuevos, y la app compila (`npm run build`).
- Ejecutar compilación/ejecución de ejemplos cuando sea posible.
- No pisar trabajo concurrente; revisar `git status/diff` antes de commitear.
- Commits pequeños por módulo/lote, con mensaje claro; push tras verificar.
- No usar comandos destructivos sin confirmación explícita.

### 6) Hallazgos a erradicar (lecciones)

- Tablas usadas como sustituto de explicación.
- Temas multi-concepto que explican solo un concepto.
- Código que asume DB/proyecto/config existente.
- “Requiere X configurado” sin mostrar cómo configurarlo.
- Falta de ruta/comando/salida real.
- Dependencias externas mencionadas sin versión/instalación/comando.
- Ejemplos no ejecutables o sin contexto mínimo.

## Guía editorial anterior de cinco pasos

Guía de 1 página para redactar temas del curso *Microservicios con Java y Spring Boot: de Desarrollador a Arquitecto*. El objetivo es que cada tema se lea como capítulo técnico, no como formulario.

### Principios no negociables

| Principio | Regla operativa | Se ve bien | Se ve mal |
|---|---|---|---|
| Dolor antes de herramienta | Ningún concepto nuevo entra sin fallo observable en Tienda Aurora. | “Con mil usuarios, la BD repite la misma consulta y se satura.” | “Redis es una base de datos en memoria muy usada.” |
| Narrativa continua | El tema se lee como capítulo; secciones organizan, no fragmentan. | Párrafos cortos conectados por causa y efecto. | Lista de bullets sin hilo conductor. |
| Voz y tono | Voz activa, presente, español neutro, cercano, sin condescendencia. | “Vas a configurar el TTL y observar el cambio.” | “Obviamente, simplemente debes poner un caché.” |
| Claridad | Máximo 5 líneas por párrafo y 25 palabras por frase. | Una idea por frase. | Párrafos densos con varias ideas técnicas. |
| Término nuevo | Definir en la misma frase o enlazar al glosario. | “TTL (*time to live*), el tiempo de vida de un dato en caché.” | Usar TTL sin definirlo. |
| Código con propósito | Cada bloque dice archivo, propósito y qué observar. | “Archivo `CacheConfig.java` → define el TTL.” | Código sin contexto. |
| Experimento real | Romper algo a propósito y mostrar salida esperada. | “Baja el TTL a 2s y verás dos DB hits.” | “Prueba diferentes valores.” |
| Cierre útil | Retomar analogía, trade-offs, error, entrevista, transferencia. | Tabla de cuándo usar/no usar. | Resumen genérico. |
| Decisión técnica | Toda decisión incluye al menos 2 alternativas y trade-off. | Cache-Aside vs Read-Through vs sin caché. | “Usa Redis.” |
| Honestidad técnica | No inventar APIs, salidas ni comportamientos. | “Nota de verificación: requiere Docker.” | Afirmar ejecución no realizada. |

### Patrón obligatorio de 5 pasos

| Paso | Peso | Qué debe contener | Error a evitar |
|---|---:|---|---|
| 1. El dolor | 10% | Problema real en Tienda Aurora, síntoma observable, comando/log. | Empezar con definición teórica. |
| 2. La intuición | 20% | Una sola analogía, diagrama con flechas, sin código. | Varias analogías o código prematuro. |
| 3. La construcción | 40% | Código desde cero, archivo por bloque, versiones reales, explicación relevante. | Copiar/pegar sin propósito ni ruta. |
| 4. El experimento | 20% | Cambiar un parámetro, romper a propósito, output esperado (máx. 3 líneas), qué observar. | “Prueba tú mismo” sin resultado esperado. |
| 5. El cierre | 10% | Retomar analogía, trade-offs, error común, entrevista con respuesta modelo, 3 transferencias. | Cerrar con resumen vacío. |

### Checklist de publicación

- [ ] El estudiante sintió el dolor antes de ver la herramienta.
- [ ] Hay una sola analogía sostenida y retomada en el cierre.
- [ ] Cada término nuevo se define en la misma frase o se enlaza.
- [ ] El código es ejecutable o tiene Nota de verificación honesta.
- [ ] Cada bloque tiene archivo, propósito y contexto.
- [ ] El laboratorio tiene comandos, salida esperada (máx. 3 líneas) y qué observar.
- [ ] Existe tabla de trade-offs con al menos 2 alternativas.
- [ ] Existe error común con síntoma, causa y arreglo.
- [ ] Existe pregunta de entrevista con respuesta modelo.
- [ ] Hay 3 preguntas de transferencia; al menos una con respuesta correcta “No usar X”.
- [ ] No hay “simplemente”, “obviamente”, “como todos saben”, ni condescendencia.
- [ ] El índice de temas está al día y la app compila sin errores.

## Instrucciones anteriores para agentes

Estas instrucciones son para cualquier agente o IA que continúe el trabajo. Léelas completas antes de empezar.

### Qué debes entregar

Un archivo `web/public/content/<curso>/modulo-<N>.md` donde **cada** `### Tema …` cumple la
[plantilla académica v2](#plantilla-academica-v2).

### Antes de escribir

1. Lee `[plantilla académica v2](#plantilla-academica-v2)` completo.
2. Lee los temas de referencia ya migrados: `web/public/content/foundations/modulo-1.md`, Temas 1, 2 y 3. Ese es el
   nivel mínimo: mismo formato, misma profundidad, mismo tono.
3. Lee el módulo que vas a migrar completo y la definición del curso en `web/src/app/tracks/<curso>.track.ts`
   (o `course-data.ts` para `cloud`): los temas, ejercicios y entregables declarados ahí deben quedar cubiertos.

### Reglas obligatorias

- **Teoría extensa (plantilla v2):** el bloque `#### ► CÓMO FUNCIONA` es la explicación de libro de texto del tema:
  mínimo 700 palabras de prosa sin contar código, en las 5 subsecciones `##### 1.` a `##### 5.` de la plantilla.
  El validador lo mide. Las fichas del glosario no reemplazan la teoría.
- **Código solo en el lenguaje del curso.** Nunca sustituyas por Python u otro lenguaje porque falte una librería.

- **Español** neutro, segunda persona, frases de máximo 25 palabras.
- **Cada término técnico nuevo** del tema va en `**Conceptos clave:**` y tiene su ficha con los 5 puntos:
  `**Definición técnica:**`, `**En palabras sencillas:**`, `**Dónde se rompe la comparación:**`, `**Ejemplo:**`,
  `**Error típico:**`. Escribe la ficha como en el tema modelo (párrafo con el término en negrita y lista debajo).
  Si un término ya tiene ficha en un tema anterior del mismo módulo, no lo pongas en Conceptos clave: enlázalo.
- **Los 12 bloques en orden:** `#### Objetivos`, `**Conceptos clave:**`, `#### El problema`,
  `#### Glosario del tema`, `#### ► CÓMO FUNCIONA` (con un diagrama Mermaid propio), `#### Problema resuelto N.M`
  con `**Razonamiento:**`, recuadros (`> **Error común.**` obligatorio; `> **Buena práctica.**`,
  `> **Prevenir errores.**` cuando aplique), `#### Checkpoint N.M` con `Respuesta:`, y en la Capa 2:
  `#### Paso N · Título`, `#### Resumen`, tres `#### Ejercicio verificable N` (básico, intermedio, reto) con
  `Respuesta esperada:`, y `#### En el trabajo`.
- Conserva las capas: Capa 1 (`<details open>` … «Capa 1 — Lectura») y Capa 2 (`<details>` … «Capa 2 — Construcción»).
- **Mantén exacto el título** de cada `### Tema N: Título`; solo puedes cambiar la duración. No cambies el número de temas
  ni su orden.
- **Todo el código es completo y ejecutable**, va seguido de su salida en un bloque `text`, y la salida **es real**:
  ejecútalo antes de pegarla. Si el lenguaje no se puede ejecutar en tu entorno (Swift, Kotlin, Android, iOS), escribe
  código correcto y conservador, y en lugar de inventar la salida describe lo que se observa («la pantalla muestra…»)
  sin presentarlo como salida capturada.
- Las referencias a líneas («Línea 7») deben coincidir con el código mostrado.
- Los mensajes de error en los recuadros deben ser los **literales** que produce la herramienta.
- **Conserva** el código verificable que ya tenía el tema: reúsalo y explícalo. Borra fragmentos sueltos sin
  contexto, hojas con `_________`, restos como `> ````, diagramas duplicados y cualquier frase genérica que sirva
  igual para cualquier tema.
- Secciones que no son temas (introducción del módulo, laboratorio integrador): consérvalas, límpialas de relleno
  y de notas internas.
- Nada de rutas internas (`/tmp/opencode`), notas para el equipo ni menciones a herramientas de IA.
- No copies texto de libros: usa sus métodos, nunca sus frases ni ejemplos.

### Cómo trabajar sin pisar a otros

- Edita **solo** el archivo de tu módulo.
- No hagas `git add`, `commit` ni `push`: eso lo hace quien coordina.
- Si cambias títulos o el número de temas, avisa para regenerar `web/public/content/topic-index.json`.
- Escribe y edita con scripts de Python que lean y escriban el archivo; nunca reconstruyas el archivo copiando su
  contenido desde una salida de herramienta (puede venir cortada).

### Al terminar

Informa: temas migrados, resultado del validador para tu módulo, qué código ejecutaste y con qué versión, y cualquier
salida que no pudiste verificar.

### Notas por curso

#### Java
- El curso ya tiene prosa de calidad con el estilo «Mecanismo / Por qué existe / Implicación / Regla práctica» y
  salidas reales capturadas en el Mac del usuario (JDK 27 con toolchain Java 25, Gradle 9.9). **Consérvala**: reubícala
  dentro de los bloques de la plantilla (Cómo funciona, Problema resuelto, recuadros) en lugar de reescribirla.
- Las salidas que ya están en el módulo son reales: no las cambies salvo que el código cambie.
- Para código nuevo: el contenedor tiene JDK 21, Gradle y Maven. Si necesitas Java 25, intenta descargar Temurin 25
  desde `github.com/adoptium/temurin25-binaries/releases`; si no se puede, usa JDK 21 para lo que no dependa de Java 25
  y no inventes salidas de funciones exclusivas de Java 25.
- Build tool del curso: **Gradle** (Kotlin DSL). Maven solo donde el tema lo compara.
- Declara al inicio del módulo con qué entorno se capturaron las salidas nuevas, sin borrar la línea del entorno original.

#### Librerías Java sin internet (H2, Hibernate, JUnit, Mockito, jqwik, JaCoCo, Flyway, Spring Boot)
- El Mac del usuario tiene las librerías ya descargadas, montadas en solo lectura en el equipo:
  `$HOME/mnt/caches/modules-2/files-2.1/<grupo>/<artefacto>/<versión>/<hash>/<archivo>.jar` (caché de Gradle) y
  `$HOME/mnt/.m2/repository/...` (Maven). Rutas del equipo para `device_stage_files`:
  `/Users/nicolasruiz/.gradle/caches/modules-2/files-2.1/...` y `/Users/nicolasruiz/.m2/repository/...`.
- El JDK 25 está en tu contenedor (el equipo solo tiene Java 11). Copia al contenedor los `.jar` que necesites con
  `device_stage_files` (máximo 50 por llamada) y ejecuta con `java -cp` o con Gradle en modo `--offline` apuntando a
  un repositorio local (`flatDir` o `mavenLocal` con los jars copiados).
- No escribas nada en esas carpetas: son de solo lectura y pertenecen al usuario.

### Segunda pasada: ampliar la teoría (plantilla v2)
En módulos ya migrados con la v1, **conserva todo** (glosario, problemas resueltos, recuadros, laboratorio, cierre) y
**reescribe solo `#### ► CÓMO FUNCIONA`** de cada tema con las 5 subsecciones y 700+ palabras de prosa. La teoría
explica de verdad: qué es, por qué existe, cómo funciona por dentro paso a paso, qué dice la especificación, casos
límite y relación con otros temas. Fragmentos de código cortos intercalados, en el lenguaje del curso y ejecutados.

## Plantilla académica v2

Versión 2 · 2026-11-24. Cambios de la v2: teoría obligatoria y extensa en cada tema (bloque 5) y código solo en el lenguaje del curso. Aplica a **todos los cursos**. Este documento manda sobre cualquier guía anterior
(`EDITORIAL_GUIDE_5_STEPS.md`, `CONTENT_QUALITY_CHECKLIST.md`) cuando se contradigan.

### De dónde sale

La estructura toma el **método** de un libro de texto universitario de referencia —Deitel, *Cómo programar en C++*,
9.ª edición— y lo une con lo que ya funciona en el curso de Fundamentos. Del libro se toma solo la forma de
enseñar; todo el texto y los ejemplos son propios.

| Del libro de texto (Deitel) | De Fundamentos (lo que ya funciona) |
|---|---|
| Objetivos medibles al abrir cada capítulo | Términos definidos antes de usarlos, con tabla «qué es / qué haces» |
| Problema → pseudocódigo → refinamiento → código → salida → análisis | Laboratorios verificables con salida real y entorno declarado |
| Programa completo numerado, con salida y explicación por partes | Diagramas en cada tema (ahora animados) |
| Recuadros fijos: error común, buena práctica, prevenir errores, rendimiento, ingeniería | Caso guía único (Reparto) que crece de módulo en módulo |
| Resumen por sección al cerrar el capítulo | Capas: lectura primero, construcción después |
| Autoevaluación **con respuestas** + ejercicios graduados | Temas modernos (Git, CI, seguridad, contenedores) |
| Sección de impacto real («hacer la diferencia») | Verificación con fecha y versiones |
| Orden acumulativo: cada capítulo usa solo lo ya visto | |

### Principio rector: nadie aprende una palabra que nadie le explicó

El lector es alguien que quiere aprender y **no sabe nada**. Por eso:

1. **Ningún término técnico aparece sin explicarse** la primera vez que se usa en el curso. Esto incluye palabras
   que parecen obvias para un programador: *variable*, *archivo*, *terminal*, *función*, *servidor*, *petición*.
2. **Cada término se explica en dos idiomas a la vez**: el técnico (el que usará en su trabajo y en una
   entrevista) y el sencillo (el que le permite entenderlo hoy). Lo sencillo nunca reemplaza a lo técnico: lo
   acompaña. Simplificar no es quitar lo importante.
3. **Cada término trae su código**: un ejemplo mínimo, ejecutable, con su salida real y explicado línea por línea.
   Si el término no es de código (por ejemplo, *latencia*), trae una medición, un comando o una salida observable.
4. Si un término ya se explicó en un tema anterior, se **enlaza** a esa ficha en vez de repetirla.

### Estructura de un curso

```text
Curso
├── Mapa del curso: a quién va dirigido, prerrequisitos, qué sabrá hacer al final, orden de módulos
└── Módulo N (equivale a un capítulo del libro)
    ├── Apertura del módulo
    │   ├── Objetivos («Al terminar este módulo podrás…», 4–8 verbos medibles)
    │   ├── Esquema del módulo (lista de temas)
    │   └── Qué necesitas saber antes (enlaces a módulos previos)
    ├── Tema 1 … Tema K (estructura fija, abajo)
    ├── Laboratorio integrador del módulo (paso a paso, con salida real)
    └── Cierre del módulo
        ├── Resumen por tema (viñetas con los términos en negrita)
        ├── Autoevaluación con respuestas
        ├── Ejercicios graduados (básico, intermedio, reto)
        └── Aplicación real («En el trabajo»: cómo se usa en una empresa)
```

**Regla de orden.** Un tema solo puede usar términos y técnicas ya explicados antes en ese curso o en un
prerrequisito declarado. Si necesita uno nuevo, lo explica ahí mismo con su ficha.

### Estructura fija de un tema

Cada `### Tema N: Título · Nivel · Duración` lleva estos bloques, en este orden. Las marcas en
`monoespaciado` son las que el lector de la app ya reconoce y convierte en cajas.

| # | Bloque | Qué contiene | Marca en Markdown |
|---|---|---|---|
| 1 | **Objetivos** | 2–4 verbos medibles: «podrás declarar…, distinguir…, corregir…» | `#### Objetivos` |
| 2 | **Conceptos clave** | Lista de términos nuevos del tema | Párrafo `**Conceptos clave:** a, b, c` |
| 3 | **El problema** | Una situación concreta de Reparto que todavía no sabes resolver | `#### El problema` |
| 4 | **Glosario del tema** | Una ficha por término nuevo (formato abajo) | `#### Glosario del tema` |
| 5 | **Teoría** | Explicación de libro de texto, mínimo 700 palabras de prosa sin contar código, en 5 subsecciones fijas (abajo), con diagrama y ejemplos cortos intercalados | `#### ► CÓMO FUNCIONA` + `##### 1.` … `##### 5.` |
| 6 | **Ejemplo resuelto** | Pseudocódigo o plan → código completo → salida real → explicación por partes | `#### Problema resuelto N.M` + `**Razonamiento:**` |
| 7 | **Recuadros** | Error común (con el mensaje real), buena práctica, prevenir errores; rendimiento o ingeniería cuando aplique | `> **Error común.** …` |
| 8 | **Checkpoint** | 1–2 preguntas cortas en mitad de la lectura, respuesta oculta | `#### Checkpoint N.M` + `Respuesta:` |
| 9 | **Laboratorio** | Pasos para construirlo tú, con salida esperada y comandos | `#### Paso 1 · Título` + instrucciones |
| 10 | **Resumen** | 4–8 viñetas, términos en negrita | `#### Resumen` |
| 11 | **Ejercicios verificables** | 3 graduados, con respuesta esperada | `#### Ejercicio verificable N` + `Respuesta esperada:` |
| 12 | **En el trabajo** | Dónde aparece esto en una empresa o en un proyecto real | `#### En el trabajo` |

#### Teoría (bloque 5): el corazón del tema

El glosario define palabras; la teoría **explica**. Es prosa continua, como un capítulo de libro, que se lee de
principio a fin y deja al estudiante entendiendo el porqué antes de ver el ejemplo resuelto. Mínimo **700 palabras
de prosa** (sin contar bloques de código), repartidas en estas subsecciones, en este orden:

```markdown
#### ► CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Qué es y para qué existe, con una situación cotidiana y luego con el caso del curso.

##### 2. Definición formal y vocabulario
La definición técnica precisa, como la diría la documentación oficial, conectada con las fichas del glosario.

##### 3. Cómo funciona por dentro, paso a paso
Qué pasa en la máquina, el compilador, el intérprete o el framework, en orden. Diagrama aquí.
Fragmentos de código cortos intercalados, cada uno explicado.

##### 4. Reglas, variantes y casos límite
Qué dice la especificación del lenguaje o la documentación: reglas exactas, variantes, qué está permitido y qué no,
qué cambió entre versiones.

##### 5. Relación con lo que ya sabes y lo que viene
Con qué temas anteriores se conecta, en qué se diferencia de algo parecido y qué tema lo usa después.
```

#### Código solo en el lenguaje del curso

Todo ejemplo se escribe en el lenguaje del curso (Java en Java, Swift en iOS, Dart en Flutter…). Si falta una
librería o herramienta para ejecutarlo, **no se reemplaza por otro lenguaje**: se consigue la herramienta o se
conserva la salida real ya capturada. Excepción: Fundamentos, cuyo lenguaje es Python.

#### Formato de la ficha de término (bloque 4)

Cada término nuevo lleva estos cinco puntos. Ninguno se omite.

```markdown
**variable**
- **Definición técnica:** nombre que el programa asocia a un valor almacenado en memoria; al usar el nombre, el
  intérprete obtiene el valor.
- **En palabras sencillas:** una etiqueta pegada a una caja; la etiqueta es el nombre y lo que hay dentro es el valor.
- **Dónde se rompe la comparación:** en Python la etiqueta no es la caja: dos nombres pueden apuntar al mismo valor.
- **Ejemplo:** `peso_kg = 2.5` → el nombre `peso_kg` queda asociado al valor `2.5`.
- **Error típico:** usar el nombre con otra mayúscula: `print(Peso_kg)` produce `NameError`.
```

#### Recuadros (bloque 7)

| Recuadro | Cuándo usarlo |
|---|---|
| **Error común** | Lo que el principiante hace mal, con el mensaje exacto que verá y cómo leerlo |
| **Buena práctica** | Convención profesional (nombres, estilo, estructura) y por qué existe |
| **Prevenir errores** | Hábito que evita el fallo antes de que ocurra (validar, probar, nombrar) |
| **Rendimiento** | Solo si el tema tiene un costo medible |
| **Ingeniería de software** | Decisión de diseño que importa cuando el programa crece |

#### Reglas de redacción

- Frases de máximo 25 palabras; párrafos de máximo 5 líneas.
- Voz activa y segunda persona: «vas a declarar», «observa la salida».
- Primero el ejemplo concreto, después la generalización.
- Todo código es **completo y ejecutable** (nada de fragmentos sueltos sin contexto) y va seguido de su salida real.
- Toda salida mostrada se obtuvo ejecutando el código; se declara versión y fecha una vez por módulo.
- Cero texto de plantilla: si una frase sirve igual para cualquier tema, se borra.
- Sin rutas internas (`/tmp/…`), notas de trabajo ni comentarios para el equipo dentro de la lección.

### Esqueleto para copiar

````markdown
### Tema N: Título · Básico · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- …

**Conceptos clave:** término 1, término 2, término 3

#### El problema
…

#### Glosario del tema
**término 1**
- **Definición técnica:** …
- **En palabras sencillas:** …
- **Dónde se rompe la comparación:** …
- **Ejemplo:** …
- **Error típico:** …

#### ► CÓMO FUNCIONA
…

```mermaid
flowchart LR
  A --> B
```

#### Problema resuelto N.1
Enunciado…

**Razonamiento:**
1. …

```python

## archivo completo
```

```text
salida real
```

Explicación por partes…

> **Error común.** …

> **Buena práctica.** …

#### Checkpoint N.1
Pregunta…

Respuesta: …

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Paso 1 · Título
Instrucción…

#### Paso 2 · Título
Instrucción…

#### Resumen
- …

#### Ejercicio verificable 1
…

Respuesta esperada: …

#### En el trabajo
…

</details>
````

### Tema modelo (Fundamentos M1, Tema 2)

Este es el nivel mínimo esperado. Salidas obtenidas con Python 3.13 el 2026-11-24.


#### Tema 2: Variables, tipos y cambios de estado · Básico · 45 min

##### Objetivos
Al terminar este tema podrás:
- crear variables y explicar qué guarda cada una;
- reconocer los tipos `str`, `int`, `float` y `bool` y comprobarlos con `type()`;
- cambiar el valor de una variable y predecir lo que imprime el programa;
- leer los errores `NameError` y `TypeError` y corregirlos.

**Conceptos clave:** variable, valor, tipo de dato, asignación, reasignación, `print`, `type`

##### El problema
Reparto registra cada envío con su número de guía, su peso, cuántos paquetes lleva y si ya se entregó. El
programa necesita **recordar** esos datos mientras trabaja y **cambiarlos** cuando algo pasa: por ejemplo, cuando
el cliente agrega un paquete. ¿Cómo guarda un programa un dato y cómo lo cambia?

##### Glosario del tema

**valor**
- **Definición técnica:** dato concreto que el programa manipula, como `3`, `2.5` o `"RF-4471"`.
- **En palabras sencillas:** la información en sí: un número, un texto, un sí o un no.
- **Dónde se rompe la comparación:** para el computador `3` y `"3"` son valores distintos: uno es número y otro texto.
- **Ejemplo:** en `paquetes = 3`, el valor es `3`.
- **Error típico:** escribir texto sin comillas (`guia = RF-4471`): Python lo lee como una resta de nombres.

**variable**
- **Definición técnica:** nombre asociado a un valor guardado en la memoria del programa.
- **En palabras sencillas:** una etiqueta pegada a una caja: la etiqueta es el nombre y lo de adentro es el valor.
- **Dónde se rompe la comparación:** en Python el nombre apunta al valor; dos nombres pueden apuntar al mismo.
- **Ejemplo:** `peso_kg = 2.5` crea el nombre `peso_kg` y lo asocia a `2.5`.
- **Error típico:** usar el nombre con otra mayúscula: `Peso_kg` no es `peso_kg`.

**asignación (`=`)**
- **Definición técnica:** instrucción que evalúa la expresión de la derecha y asocia el resultado al nombre de la izquierda.
- **En palabras sencillas:** «guarda esto con este nombre». No es el «igual» de matemáticas.
- **Dónde se rompe la comparación:** `paquetes = paquetes + 1` es imposible en matemáticas y normal en programación.
- **Ejemplo:** `entregado = False`.
- **Error típico:** escribirla al revés: `2.5 = peso_kg` produce `SyntaxError`.

**tipo de dato**
- **Definición técnica:** categoría de un valor que define qué operaciones admite: `str` (texto), `int` (entero),
  `float` (número con decimales), `bool` (`True` o `False`).
- **En palabras sencillas:** la clase de dato; dice qué se puede hacer con él (sumar números, unir textos).
- **Dónde se rompe la comparación:** Python decide el tipo por el valor, no porque tú lo declares.
- **Ejemplo:** `type(2.5)` devuelve `<class 'float'>`.
- **Error típico:** mezclar tipos: `"Paquetes: " + 3` produce `TypeError`.

**`print` y `type`**
- **Definición técnica:** funciones integradas de Python; `print` escribe valores en la salida estándar y `type`
  devuelve el tipo de un valor.
- **En palabras sencillas:** `print` muestra en la terminal; `type` te dice qué clase de dato tienes.
- **Ejemplo:** `print(type(3))` muestra `<class 'int'>`.
- **Error típico:** olvidar los paréntesis: `print "hola"` produce `SyntaxError` en Python 3.

**reasignación y estado**
- **Definición técnica:** reasignar es asociar un nombre existente a un valor nuevo; el **estado** del programa es
  el conjunto de valores de todas sus variables en un instante.
- **En palabras sencillas:** cambiar lo que hay en la caja; el estado es la foto de todas las cajas en un momento.
- **Ejemplo:** después de `paquetes = paquetes + 1`, el estado tiene `paquetes` en `4`.
- **Error típico:** creer que el valor viejo sigue disponible: tras reasignar, el nombre solo da el nuevo.

##### ► CÓMO FUNCIONA
Python ejecuta el archivo de arriba abajo, una línea a la vez. En cada asignación, primero calcula el lado
derecho y después pega el nombre del lado izquierdo al resultado. Cuando un nombre se usa más adelante, Python
busca a qué valor está pegado **en ese momento**.

```mermaid
flowchart LR
  L1["paquetes = 3"] --> S1["estado: paquetes → 3"]
  S1 --> L2["paquetes = paquetes + 1"]
  L2 --> C["calcula 3 + 1 = 4"]
  C --> S2["estado: paquetes → 4"]
```

##### Problema resuelto 2.1
Registra un envío con sus cuatro datos, muéstralos con su tipo y agrega un paquete.

**Razonamiento:**
1. Cada dato necesita un nombre y un tipo: la guía es texto, el peso lleva decimales, los paquetes se cuentan y
   la entrega es sí o no.
2. Para mostrar valores se usa `print`; para comprobar el tipo, `type`.
3. Agregar un paquete es reasignar: calcular `paquetes + 1` y guardar el resultado con el mismo nombre.

```python
# variables.py — registra un envío de Reparto
guia = "RF-4471"      # str: texto, siempre entre comillas
peso_kg = 2.5         # float: número con parte decimal
paquetes = 3          # int: número entero
entregado = False     # bool: solo puede ser True o False

print(guia, peso_kg, paquetes, entregado)
print(type(guia), type(peso_kg), type(paquetes), type(entregado))

paquetes = paquetes + 1   # reasignación: el estado cambia
print("paquetes ahora:", paquetes)
```

```text
$ python3 variables.py
RF-4471 2.5 3 False
<class 'str'> <class 'float'> <class 'int'> <class 'bool'>
paquetes ahora: 4
```

**Explicación por partes.**
- Líneas 2–5: cuatro asignaciones. Cada una crea un nombre y le pega un valor de distinto tipo.
- Línea 7: `print` recibe cuatro valores separados por comas y los muestra separados por espacios.
- Línea 8: `type` confirma lo que dedujimos en el razonamiento.
- Línea 10: Python calcula primero `paquetes + 1` (que da `4`) y luego reasigna `paquetes`.

> **Error común.** Escribir el nombre con otra mayúscula. `print(Guia)` termina el programa con
> `NameError: name 'Guia' is not defined. Did you mean: 'guia'?`. Lee el mensaje de derecha a izquierda: Python no
> encontró `Guia` y te sugiere el nombre que sí existe.

> **Error común.** Unir texto y número con `+`. `print("Paquetes: " + 3)` produce
> `TypeError: can only concatenate str (not "int") to str`. Usa una coma: `print("Paquetes:", 3)`.

> **Buena práctica.** Los nombres dicen qué guardan y en qué unidad: `peso_kg` en vez de `p` o `dato1`. Se
> escriben en minúscula con guion bajo (*snake_case*), la convención oficial de Python (PEP 8).

##### Checkpoint 2.1
Si después del programa escribes `paquetes = paquetes * 2`, ¿qué valor queda en `paquetes`?

Respuesta: `8`. Antes de esa línea `paquetes` vale `4` (por la reasignación anterior), y `4 * 2 = 8`.

##### Resumen
- Una **variable** es un nombre asociado a un **valor**.
- La **asignación** `=` calcula la derecha y guarda el resultado con el nombre de la izquierda.
- Cada valor tiene un **tipo de dato** (`str`, `int`, `float`, `bool`) que define qué operaciones admite.
- **Reasignar** cambia el **estado** del programa; el valor anterior deja de estar disponible con ese nombre.
- `NameError` significa «ese nombre no existe»; `TypeError` significa «esa operación no sirve para esos tipos».

##### Ejercicio verificable 1
Calcula el costo de un envío: tarifa de 4200 por kg, peso de 2.5 kg y recargo urgente de 3000. Guarda cada dato en
una variable y muestra el total.

Respuesta esperada: `13500.0`. El resultado es `float` porque multiplicar un `int` por un `float` da `float`; con
`int(total)` se muestra `13500`.

##### En el trabajo
En un backend real, estas variables vienen de una petición y terminan en una base de datos. Los mismos errores
aparecen a otra escala: un `TypeError` por recibir el peso como texto (`"2.5"`) es uno de los fallos más comunes al
leer formularios y archivos CSV.


### Cómo se comprueba que un tema cumple la plantilla

Lista de verificación (la automatiza el validador del plan, fase 1):

- [ ] Tiene los 12 bloques en orden.
- [ ] Cada término de «Conceptos clave» tiene ficha completa (5 puntos) o enlace a una ficha anterior.
- [ ] Ningún término técnico se usa antes de explicarse en el curso.
- [ ] Todo bloque de código es ejecutable y va seguido de su salida real.
- [ ] Hay al menos un error común con su mensaje literal.
- [ ] Checkpoint y ejercicios tienen respuesta.
- [ ] No contiene frases de plantilla, rutas internas ni notas de trabajo.

## Plan anterior de migración de cursos

Versión 1 · 2026-11-24. Plantilla de referencia: [plantilla académica v2](#plantilla-academica-v2).

### Punto de partida (medido el 2026-11-24)

| Dato | Valor |
|---|---|
| Cursos / módulos / temas | 17 / 319 / ~1.300 |
| Explicación por tema en Fundamentos (mediana, sin código) | 55 palabras |
| Libro de referencia, un solo subtema (Deitel 4.8) | ~3.200 palabras |
| Glosario técnico de la app | 52 términos para todos los cursos |
| Temas con autoevaluación con respuesta | casi ninguno |
| Formatos distintos de tema hoy | al menos 4 |

**Meta:** que cada tema de cada curso cumpla la plantilla: objetivos, glosario con cada término explicado en
lenguaje técnico y sencillo con su código, ejemplo resuelto con salida real, errores comunes, checkpoint, resumen,
ejercicios con respuesta y aplicación en el trabajo.

### Fase 0 · Aprobar el estándar (1 sesión)

- [x] Nicolás revisa [plantilla académica v2](#plantilla-academica-v2) y el tema modelo (Fundamentos M1, Tema 2).
- [x] Aprobada el 2026-11-24 (vista previa visual).

**Listo cuando:** la plantilla está aprobada y ya no cambia sin una nueva versión.

### Fase 1 · Herramientas que hacen cumplir la plantilla (1–2 sesiones)

- [x] **Validador** `scripts/audit_template.py`, llamado desde `validate.sh`. Por tema comprueba: los 12 bloques en
      orden, una ficha completa (5 puntos) por cada término de «Conceptos clave», respuesta en checkpoints y
      ejercicios, ausencia de frases de plantilla y de rutas internas. Arranca en modo informe (no bloquea) y pasa
      a bloquear curso por curso a medida que se migra.
- [ ] **Glosario central por curso** `web/public/content/<curso>/glosario.json`, generado desde las fichas:
      término, definición técnica, definición sencilla, tema donde se define por primera vez. El validador lo usa
      para detectar **términos usados antes de explicarse**.
- [x] **Lector de la app:** (fichas, recuadros y bloques listos; falta enlazar términos del texto a su ficha)
  - fichas de término como tarjetas;
  - cada término del texto enlazado a su ficha (al pasar el cursor o al tocar);
  - estilo propio para los recuadros (error común, buena práctica, prevenir errores);
  - «Resumen» y «En el trabajo» como cajas de cierre.
- [ ] **Ejecutor de ejemplos:** script que corre los bloques de código marcados como ejecutables y compara su
      salida con el bloque `text` siguiente (empezando por Python, Java y JavaScript).

**Listo cuando:** `validate.sh` informa el cumplimiento de cada curso y el lector muestra las nuevas cajas.

### Fase 2 · Piloto completo: Fundamentos M0 y M1 (2–3 sesiones)

Fundamentos es la puerta de entrada: aquí nacen los términos básicos (computador, archivo, terminal, programa,
variable, función…) que los demás cursos enlazan en vez de repetir.

- [ ] Reordenar el curso para que sea acumulativo (propuesta abajo).
- [ ] Reescribir M0 y M1 con la plantilla completa, conservando los laboratorios verificables que ya existen.
- [ ] Glosario base de Fundamentos con cada término de M0–M1.
- [ ] Ejecutar todo el código y pegar salidas reales.
- [ ] Revisión de Nicolás en la app, en local.

**Listo cuando:** M0 y M1 pasan el validador en modo bloqueante y Nicolás los aprueba.

#### Orden propuesto para Fundamentos

| Bloque | Módulos (contenido actual) |
|---|---|
| 1. El computador y el entorno | M0 entorno · M8 sistemas operativos (parte básica) |
| 2. Programar | M1 pensamiento computacional · M14 código limpio · M5 testing, depuración y Git |
| 3. Datos y algoritmos | M9 lógica y matemática discreta · M2 estructuras y complejidad · M12 algoritmos clásicos |
| 4. Sistemas | M4 datos y SQL · M3 web y redes · M6 seguridad |
| 5. Diseño | M7 requisitos y arquitectura · M13 patrones de diseño |
| 6. Escala | M8 concurrencia y contenedores · M10 sistemas distribuidos · M11 mapa de especializaciones |

### Fase 3 · Migración curso por curso

Orden por prioridad. Cada módulo se entrega en su propio commit, pasa el validador y se revisa en la app.

| Orden | Curso | Temas aprox. | Nota |
|---|---|---|---|
| 1 | Fundamentos | 88 | ✅ Completo (2026-11-24); validador bloqueante |
| 2 | Java | ~130 | Ya tiene el estilo «Mecanismo / Regla práctica»: se adapta, no se reescribe de cero |
| 3 | Spring Boot | ~80 | Antes: decidir Maven o Gradle y reescribir M3–M20 |
| 4 | Microservicios con Spring Boot | ~150 | Debe ser el curso más completo |
| 5 | Flutter | 114 | M1 ya tiene secciones propias (piloto anterior) |
| 6 | iOS | 73 | |
| 7 | Angular | 77 | Incluye completo Angular Native (ng-native.com) |
| 8 | JavaScript, Node.js, Microservicios Node | ~260 | |
| 9 | React, Kotlin Multiplatform, Android | ~225 | |
| 10 | DevOps, Cloud | ~365 | |
| 11 | Reparto, Control 1 | ~135 | Control 1 usa fórmulas: el «código» puede ser cálculo o simulación |

**Cómo se migra un módulo (receta fija):**
1. Listar los temas y los términos nuevos de cada uno; comprobar en el glosario cuáles ya existen.
2. Escribir apertura del módulo: objetivos, esquema y prerrequisitos.
3. Por cada tema, escribir los 12 bloques. Conservar el código verificable existente y explicarlo; borrar
   fragmentos sueltos sin contexto.
4. Ejecutar todo el código y pegar la salida real.
5. Escribir el cierre del módulo: resumen, autoevaluación con respuestas, ejercicios graduados y «En el trabajo».
6. Pasar `validate.sh` y revisar en la app.
7. Commit del módulo y marcar avance en el plan vigente (`../PLAN.md`).

### Fase 4 · Control de calidad continuo

- El validador pasa a modo bloqueante en cada curso terminado: ningún cambio futuro puede volver a meter
  plantilla, términos sin definir o código sin salida.
- Revisión de muestra: cada 10 módulos, Nicolás lee un tema al azar en la app.
- Revisión de temarios contra fuentes oficiales (con Crawl4AI, ver [guía de referencias](../REFERENCIAS.md#repositorios-y-herramientas)) antes de
  migrar cada curso, para agregar los temas que falten.

### Tamaño real del trabajo

Un tema completo con la plantilla ocupa entre 2.000 y 3.500 palabras. Con ~1.300 temas, la academia completa
supera los 3 millones de palabras: es un trabajo de muchas sesiones. Por eso el orden importa: primero el
estándar y las herramientas (fases 0–1), después el piloto y luego los cursos prioritarios. Si una sesión se
interrumpe, otra persona o IA continúa leyendo este plan, la plantilla y el plan vigente (`../PLAN.md`).
