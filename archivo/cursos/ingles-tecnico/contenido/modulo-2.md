# Módulo 2: Lectura eficiente de Documentación Oficial y APIs

**Objetivo:** Estrategia de escaneo para MDN, Spring Docs, Kubernetes Docs y man pages (`Synopsis`, `Flags`, `Caveats`).

#### Problema de apertura
Necesitas usar una función nueva en 3 minutos sin leer un tutorial de 20 páginas.

### Tema 1: Lectura eficiente de Documentación Oficial y APIs · Aplicación · 1,5 h

La documentación oficial sigue un patrón estable: *Signature / Synopsis* (qué entra y qué sale), *Parameters / Flags*, *Return value*, *Throws / Errors* y *Caveats / Warnings*.

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Lee la firma y tipos de retorno. **Paso 2:** Revisa los *Warnings/Notes* (ahí viven las trampas). **Paso 3:** Copia el ejemplo mínimo verificable.

#### Práctica guiada (predice antes de desplegar)
En un `man page` de Linux, ¿qué indican los corchetes `[--flag]`?

<details>
<summary>Comprobar predicción</summary>

Que la bandera o argumento es **opcional**.

</details>

#### Detecta el error
Un desarrollador omite la sección *Thread safety / Caveats* y usa un objeto no seguro en paralelo.

