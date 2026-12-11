# Pendientes del proyecto

> Estándar de contenido: [`PLANTILLA_CURSO.md`](PLANTILLA_CURSO.md) · Plan de migración: [`PLAN_PLANTILLA.md`](PLAN_PLANTILLA.md).

Lista generada en la revisión completa del 2026-11-24. Marcar con `[x]` al cerrar cada punto.

## P1 · Contenido (prioridad Java, Spring Boot, Microservicios)

- [x] **Quitar el texto de relleno repetido** (2026-11-24: 8 secciones de plantilla en 1.301 temas, más las plantillas «Entender X te permite…», «Este tema te guía por…» y la frase genérica de analogías; −53.000 líneas).
- [ ] **Reescribir con contenido propio de cada tema** las secciones quitadas (por qué existe, qué puede salir mal, regla práctica, preguntas), curso por curso: Flutter, iOS, Angular y luego el resto. Antes: el relleno era Unos 1.300 temas tienen exactamente las mismas frases: «Resuelve un problema real de diseño o implementación y evita decisiones a ciegas», «Verifica con evidencia observable», «Mide antes de adoptar complejidad», «Conoce el caso donde NO usarlo» y «Dónde se rompe la analogía: en software, los efectos dependen del contexto…» (1.146 veces). Cada tema necesita su propio porqué, su riesgo y su límite.

- [x] **Quitar notas internas de las lecciones.** (2026-11-24: rutas cambiadas a `~/labs/…`, notas de visual eliminadas, nombres `floci-` de Angular corregidos.) 38 archivos (23 de Java) citan rutas temporales como `/tmp/opencode/aurora-m16`; además hay textos como "No hay visual aprobado para M1 todavía" (Spring Boot M1–M2). Buscar con `grep -rnE '/tmp/|opencode|No hay visual aprobado' web/public/content`.
- [ ] **Revisar las notas de verificación internas** (conteo histórico: 106 notas en 41 archivos; volver a contar): ejecutar el laboratorio y poner la salida real, o reescribir la nota para el estudiante.
- [x] **Spring Boot: decidir Maven o Gradle.** (2026-12-11: decisión fijada en Gradle con Kotlin DSL y wrapper; los módulos 0–18 usan `./gradlew`, `build.gradle.kts` y `settings.gradle.kts`.).
- [ ] **Spring Boot M3–M18: verificar los laboratorios con Gradle, Java 25 y Docker.** Los capítulos ya fueron reescritos para Spring Boot 4.2; falta reproducir las prácticas completas y actualizar las salidas que no coincidan.
- [x] **Spring Boot M3–M20: corregir la fecha falsa de verificación.** (2026-12-05: retiradas las referencias falsas `2026-05-22` + `JDK 27` en 13 módulos de `spring-boot`.)
- [ ] **Microservicios con Spring Boot: ampliar módulos 7–15.** Los módulos iniciales tienen ejemplos desarrollados; los posteriores aún son breves para el curso más completo de arquitectura distribuida.
- [ ] **Microservicios con Node.js (16 módulos): ampliar.** ~1.300 palabras por módulo; M12–M15 anuncian 5 temas y desarrollan 4.
- [ ] **Alinear lo que se anuncia con lo que se escribe en todos los cursos.** El conteo histórico halló 85 de 319 módulos; en la auditoría actual Spring Boot quedó alineado y se corrigió el único desfase detectado en Microservicios con Spring Boot M15. La validación automatizada track/Markdown ahora cubre estos dos cursos Spring; falta recalcular y revisar los demás cursos.
- [ ] **Aplicar el formato único a todos los cursos.** Hoy conviven al menos 4 estructuras; el estilo nuevo (Mecanismo, Regla práctica) solo está en 7 módulos de Java y 3 de Spring Boot.
- [ ] **Agregar pantallazos reales.** Solo Control 1 tiene imágenes; el resto usa Mermaid o visuales HTML.

## P2 · Índice y navegación

- [x] **Sacar las secciones que no son temas del índice.** (2026-12-05: depuradas 67 entradas operacionales en `web/public/content/topic-index.json`, quedando 1.671 temas; `README.md` actualizado.)
- [x] **Recrear el chequeo de paridad de módulos.** (2026-12-05: creado `web/scripts/validate-content.mjs` con script `npm run validate:content` para paridad, enlaces, fechas y ruido en el índice.)

## P3 · Visuales

- [ ] **Decidir qué hacer con los 34 visuales HTML sin usar** (de 63; ~9,5 MB, 23 de Java): enlazarlos desde su lección o moverlos a la rama `archivo`.
- [ ] **Reducir el peso de los visuales** (~800 KB cada uno por fuentes incrustadas).
- [x] **Piloto de visuales animados** con Dashmotion y Animdiagram (ver `docs/referencias/REPOS_HERRAMIENTAS.md`).
- [ ] **Extender las figuras animadas** a más temas de Java, Spring Boot y Microservicios.

## P4 · Repositorio y herramientas

- [x] **Quitar o restaurar la insignia de CI del README.** (2026-12-04: retirada; 2026-12-05: creado `.github/workflows/ci.yml` para correr `validate:content`, tests y build.)
- [ ] **Crear la sincronización con Notion** (GitHub Action) que se había decidido; no existe en el repo.
- [ ] **Dejar el prompt de continuación para otra IA** (pedido el 2026-11-20); no existe.
- [x] **Dejar el repo solo con `main`.** (2026-12-11: eliminadas las 6 ramas locales integradas, los 2 stashes y podado el worktree prunable.)
- [x] **Decidir el cambio sin commitear de `web/package.json`** (bloque `allowScripts`). (2026-12-04: sin cambios pendientes.)
- [x] **Quitar locks viejos de git.** (2026-12-04: retirados.)
- [x] **Limpiar `.gitignore`.** (2026-12-04: sin referencias a skills inexistentes.)
- [x] **Carpetas vacías:** `scripts/tests/` y `docs/course-design/`. (2026-12-04: retiradas.)
- [x] **Actualizar el comentario de `web/src/app/course-data.ts`.** (2026-12-04: corregido; Cloud tiene 36 módulos, 0–35.)
- [ ] **Actualizar `docs/CONTENT_AUDIT_2026-05-22.md`** o reemplazarlo por esta lista.

## P5 · Código de la app

- [/] **Partir `web/src/app/course/lesson-viewer.ts`** (2026-12-05: extraídos `lesson-math.ts` y `lesson-diagrams.ts` con tests; queda pendiente extraer bloques educativos y ejercicios.)
- [/] **Agregarle tests al lector de lecciones** (2026-12-05: añadidos `lesson-math.spec.ts`, `lesson-diagrams.spec.ts`, `content.service.spec.ts` y prueba de cuota en `progress.service.spec.ts`.)
- [x] **Correr y dejar verde** `npm test -- --watch=false`, `npm run build` y `npm run e2e`. (2026-12-11: Vitest 157/157, build verde y Playwright 90/90.)
