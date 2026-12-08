# Plan de trabajo: Angular completo y curso de Clean Code + Arquitectura Hexagonal

Fecha: 8 de diciembre de 2026. Pedido de Nicolás: quitar las preguntas de los escalones, rehacer Angular con muchos más temas, nombres y explicación técnica correctos, más visualización y ayuda de maquetación, e implementar el curso de Clean Code y Arquitectura Hexagonal con Java y Spring.

## Reglas que aplican a todo

- Tema → explicación → ejemplos que suben de a un escalón → ejercicios.
- Los ejercicios **no son preguntas**: son **retos para construir** en tu computador, con lo que debe verse al final y la solución paso a paso escondida hasta que la abras.
- Nombres de tema que digan qué aprendes, en español claro (no «`set`» ni «Una clase»).
- Cada término técnico se define bien la primera vez, con el nombre oficial entre paréntesis.
- Todo el código se prueba con la versión actual (Angular 22.3, Spring Boot 4.2, Java 25) antes de publicar.
- Todo dentro de la página y sin internet; enlaces solo para ir más allá.
- Se publica en `main` al terminar cada fase.

## Fase 1 · Escalones sin preguntas

1. Nuevo bloque `reto` en la página: enunciado, «Debe verse así» (vista previa del resultado) y «Ver solución paso a paso» plegada.
2. El validador exige un `reto` por tema en lugar de una `practica`.
3. Cambiar todas las preguntas de Angular (cap. 0–16) por retos.
4. Pruebas de la página para el bloque nuevo.

## Fase 2 · Angular: temario completo y revisión técnica

Temario armado con las guías oficiales de angular.dev (Signals, Componentes, Plantillas, Directivas, Inyección de dependencias, Rutas, Formularios, Cliente HTTP, Renderizado en servidor, Pruebas, Angular Aria, Internacionalización, Animaciones, Arrastrar y soltar), de cero a experto:

- **Parte 0 · Antes de Angular:** HTML, CSS y TypeScript lo justo para empezar.
- **Parte 1 · Maquetación:** cajas, Flexbox, Grid, diseño adaptable a celular, estilos de un componente (`:host`, encapsulamiento), variables CSS, Tailwind y Angular Material/CDK.
- **Parte 2 · Componentes y plantillas:** componentes, enlaces, eventos, control de flujo, pipes, `@let`, `ng-content`, `ng-template`, ciclo de vida, `viewChild`.
- **Parte 3 · Signals a fondo:** `signal`, `computed`, `effect`, `linkedSignal`, `resource`, `untracked`.
- **Parte 4 · Directivas:** de atributo, propias, `host`, directivas compuestas.
- **Parte 5 · Inyección de dependencias:** servicios, proveedores, tokens, jerarquía.
- **Parte 6 · Rutas:** parámetros, consultas, rutas hijas, redirecciones, guardas, resolvers, títulos, carga perezosa.
- **Parte 7 · Formularios:** Signal Forms completo, formularios reactivos, validación propia, listas dinámicas.
- **Parte 8 · HTTP:** `httpResource`, `HttpClient`, POST/PUT/DELETE, interceptores, errores, autenticación con token.
- **Parte 9 · RxJS esencial.**
- **Parte 10 · Estado de la aplicación.**
- **Parte 11 · Pruebas:** componentes, servicios, HTTP, rutas, E2E con Playwright.
- **Parte 12 · Rendimiento:** `@defer`, imágenes, detección de cambios sin zone.js.
- **Parte 13 · Accesibilidad (Angular Aria), internacionalización, animaciones y arrastrar y soltar.**
- **Parte 14 · SSR, seguridad, publicación y actualización.**
- **Parte 15 · Angular Native (opcional) y proyecto final.**

Por cada capítulo: revisar cada término y cada explicación contra la documentación oficial, renombrar los temas y agregar visualización.

## Fase 3 · Visualización y maquetación

- Más animaciones «código vivo» (archivo, línea que cambia y página al lado).
- Diagramas de estructura: árbol de componentes, flujo de datos padre ↔ hijo, cómo viaja una ruta.
- En maquetación, vista lado a lado: el CSS que cambia y la caja que se mueve (Flexbox y Grid interactivos).
- Plantillas de maquetación listas para copiar (menú, tarjetas, formulario, tabla) para usar en los retos.

## Fase 4 · Curso nuevo: Clean Code y Arquitectura Hexagonal con Java y Spring

Parte 1 · Código limpio: por qué limpiar, nombres, métodos pequeños, comentarios y formato, errores y excepciones, clases y SOLID, pruebas limpias, refactorizar paso a paso.

Parte 2 · Arquitectura hexagonal: el problema, el dominio en Java puro, puertos, adaptadores, ensamblar con Spring y Gradle multimódulo, probar cada capa (JUnit, Testcontainers, ArchUnit), el error de la hexagonal de mentira y el proyecto final (servicio de pedidos de Reparto).

El tema de hexagonal del capítulo 17 de Spring Boot se mueve a este curso para no repetirlo.

## Orden y entregas

1. Fase 1 (retos) → publicar.
2. Fase 2 y 3 juntas, parte por parte de Angular, publicando cada parte.
3. Fase 4, capítulo por capítulo, publicando cada capítulo.
