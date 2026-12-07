# Módulo 5: TDD práctico y pruebas en CI

**Objetivo:** Ciclo Rojo-Verde-Refactor y métricas útiles (confianza ante refactorización, no cobertura vacía).

#### Problema de apertura
¿Cómo sabes si una prueba unitaria realmente detecta bugs?

### Tema 1: TDD práctico y pruebas en CI · Integración · 1,5 h

Escribir el test primero (Rojo) obliga a pensar la interfaz antes que la implementación; hacerlo pasar mínimo (Verde) y limpiar (Refactor) mantiene el código simple.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Introduce intencionalmente un bug en la condición (ej. `>` por `>=`). **Paso 2:** Verifica que el test falle.

#### Práctica guiada (predice antes de desplegar)
¿100 % de cobertura de líneas garantiza 0 bugs?

<details>
<summary>Comprobar predicción</summary>

No; puedes ejecutar todas las líneas sin validar casos borde ni requisitos faltantes.

</details>

#### Detecta el error
Un desarrollador desactiva tests en CI con `.skip` para que el pipeline pase en verde.

