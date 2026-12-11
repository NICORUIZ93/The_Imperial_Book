# Avance Spring Boot y Microservicios

Fecha: 11 de diciembre de 2026

## Alcance iniciado

Se trabaja secuencialmente desde el módulo 1, según el alcance acordado:

- Spring Boot, módulo 1: inversión de control y beans.
- Microservicios con Spring Boot, módulo 1: una base de datos por servicio.
- Spring Boot, módulo 2: Spring Web MVC.
- Microservicios con Spring Boot, módulo 2: comunicación síncrona.

## Resultado del módulo 1

- Los dos módulos están presentes y registrados en sus tracks.
- Ambos usan el formato vigente de explicación y ejemplos.
- Spring Boot módulo 1 ya usa Gradle con Kotlin DSL.
- Microservicios módulo 1 ya usa Gradle en un proyecto multiproyecto.
- Los dos módulos incluyen salida esperada y diagnóstico de errores.
- No se encontraron rutas personales, archivos huérfanos ni desalineación con el índice.

## Auditoría del módulo 2

| Curso | Palabras | Temas | Temas en índice | Reglas editoriales |
|---|---:|---:|---:|---|
| Spring Boot | 6.403 | 8 | 8 | Sin observaciones |
| Microservicios con Spring Boot | 3.037 | 6 | 6 | Sin observaciones |

Los dos módulos ya contienen explicación, ejemplos progresivos, comprobaciones y diagnóstico de fallos. El de Spring Boot cubre Web MVC, parámetros de ruta y consulta, records, códigos HTTP, validación y ProblemDetail. El de Microservicios recorre RestClient, HTTP Interface, timeouts, traducción de errores y respuesta 503.

No se modificaron esos capítulos: la auditoría automática reportó cero problemas de calidad y sus temas coinciden exactamente con `topic-index.json`. Evitar cambios cosméticos preserva ejemplos que ya están detallados y enlazados con la progresión del curso.

### Límite de verificación de laboratorio

Esta auditoría fue estática. No se repitieron las salidas del curso en el entorno actual:

- En la auditoría inicial Docker Desktop estaba instalado, pero el daemon no estaba iniciado.
- El JDK disponible es 27; los cursos declaran y muestran ejecuciones con Java 25.

Las salidas publicadas deben tratarse como ejemplos previamente documentados, no como una ejecución reproducida durante esta revisión.

### Actualización del entorno

En una comprobación posterior del 11 de diciembre de 2026, Docker Engine 29.10.1 respondió correctamente en el contexto `desktop-linux`. El contenedor `hello-world` se ejecutó correctamente. OpenJDK 25.0.5.1 ya estaba instalado por Homebrew; se registró en el directorio de JDK del usuario y Gradle 9.9.1 se verificó ejecutándose con Java 25. La selección predeterminada de `java` sigue siendo Java 27.

## Auditoría del módulo 3

| Curso | Módulo | Palabras | Temas | Coincidencia con índice | Reglas editoriales |
|---|---|---:|---:|---|---|
| Spring Boot | Persistencia SQL con JdbcClient | 5.946 | 7 | Sí | Sin observaciones |
| Microservicios con Spring Boot | Comunicación asíncrona con eventos | 3.904 | 6 | Sí | Sin observaciones |

Ambos módulos mantienen los temas anunciados, ejemplos y pasos para comprobar resultados. No se modificaron porque la auditoría de reglas e índice no detectó problemas.

La suite de validación global volvió a terminar con 0 errores y 0 advertencias. Docker está listo para levantar laboratorios; no se ejecutaron los proyectos completos de los capítulos, pues sus ejemplos describen proyectos progresivos que el estudiante construye y no existe una copia íntegra de esos proyectos en el repositorio.

## Auditoría del módulo 4

| Curso | Módulo | Palabras | Temas | Coincidencia con índice | Reglas editoriales |
|---|---|---:|---:|---|---|
| Spring Boot | Spring Data JPA | 7.068 | 8 | Sí | Sin observaciones |
| Microservicios con Spring Boot | Service Discovery y configuración centralizada | 3.759 | 6 | Sí | Sin observaciones |

Los dos módulos pasan las reglas de calidad e índice; no se alteraron por no encontrar defectos concretos.

## Corrección aplicada

En Spring Boot módulo 12, un ejemplo de fallo de deserialización de Kafka incluía más de 65.000 líneas repetidas del mismo stack trace. Se conservó una muestra representativa y se explica el bucle, quitando 65.442 líneas duplicadas. El archivo pasó de 10.042.234 a 62.465 bytes (reducción aproximada del 99,4 %).

La suite de validación de contenido y el build de Angular pasaron después del cambio.

## Lote del módulo 5 y paridad

| Curso | Palabras | Temas | Coincidencia con índice | Reglas editoriales |
|---|---:|---:|---|---|
| Spring Boot, módulo 5: Pruebas | 3.641 | 8 | Sí | Sin observaciones |
| Microservicios, módulo 5: API Gateway | 3.101 | 7 | Sí | Sin observaciones |

No se reescribieron estos capítulos porque ya contienen ejemplos y verificaciones y pasan las reglas existentes. Al comparar los temas declarados en los tracks de estos cursos con los encabezados de sus lecciones, Spring Boot tenía cero desfases; Microservicios tenía uno en M15. Se alinearon los dos títulos de M15 en `spring-microservices.track.ts` con la lección publicada.

Para evitar regresiones, `validate:content` ahora compara mediante AST TypeScript las listas de temas de los tracks con los encabezados Markdown de estos dos cursos, además de la comprobación que ya compara Markdown con `topic-index.json`. Se añadió una prueba del extractor; las 11 pruebas del script pasan y la validación completa termina con cero errores y advertencias.

## Lote del módulo 6

| Curso | Palabras | Temas | Coincidencia con índice | Reglas editoriales |
|---|---:|---:|---|---|
| Spring Boot, módulo 6: Spring Security I | 5.128 | 8 | Sí | Sin observaciones |
| Microservicios, módulo 6: Resiliencia | 6.752 | 7 | Sí | Sin observaciones |

No se reescribieron estos capítulos porque los ejemplos cubren los objetivos descritos y pasan las comprobaciones automáticas. No se repitieron sus ejecuciones completas; para eso habrá que reconstruir los proyectos progresivos del curso.

Tras corregir el track de M15: `npm test -- --watch=false` aprobó 157/157; `npm run validate:content` terminó con 0 errores y advertencias; y `npm run build` finalizó correctamente.

## Decisión técnica

El proyecto Spring usa Gradle como herramienta de construcción.

Motivos:

- Todos los módulos revisados usan Gradle Wrapper y `build.gradle.kts`.
- Los módulos avanzados también usan Gradle multiproyecto.
- El proyecto evita mantener dos sistemas de dependencias durante las prácticas.
- La decisión queda uniforme para Spring Boot y Microservicios.

## Estado cuantificado

| Curso | Módulos | Palabras aproximadas | Temas detectados |
|---|---:|---:|---:|
| Spring Boot | 19 | 1.288.914 | 138 |
| Microservicios con Spring Boot | 16 | 44.841 | 75 |

La cifra de Spring Boot incluye módulos con texto y ejemplos muy desiguales. Antes de ampliar, debe normalizarse el tamaño y la estructura de los módulos 3–20.

## Pendiente próximo

1. Auditar el módulo 7 de ambos cursos antes de cambiarlo.
2. Revisar que los módulos 3–18 de Spring Boot mantengan el formato y dependencias de Gradle acordados.
3. Completar los módulos 7–15 de Microservicios, que son demasiado breves para algunos conceptos anunciados.
4. Mantener el proyecto integrador único `reparto-ms`.
5. Reproducir prácticas en el entorno ya validado con JDK 25 y Docker antes de publicar salidas nuevas.
6. La validación automática de paridad track/Markdown cubre por ahora los dos cursos Spring; extenderla a otros formatos de curso sin producir falsos positivos.
