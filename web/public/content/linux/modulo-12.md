# Módulo 12: Proyecto final master Linux: suite operativa completa de administración de servidor

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Proyecto final master Linux: suite operativa completa de administración de servidor**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Construir el tablero operativo maestro scripts/23_ops_master.sh**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Proyecto final master Linux: suite operativa completa de administración de servidor**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
En sistemas tipo UNIX/Linux, «todo se comporta como un archivo» o flujo de bytes (archivos regulares, dispositivos, sockets, tuberías). Los permisos (`rwx` para usuario, grupo y otros), las variables de entorno y la redirección `stdin`/`stdout`/`stderr` permiten componer herramientas pequeñas y predecibles. En este módulo aplicas exactamente ese principio al trabajar con **Proyecto final master Linux: suite operativa completa de administración de servidor**.

**Ficha conceptual (las 5 preguntas clave para Proyecto final master Linux: suite operativa completa de administración de servidor):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Proyecto final master Linux: suite operativa completa de administración de servidor** dentro de `linux`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Proyecto final master Linux: suite operativa completa de administración de servidor** en proyectos de linux. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `linux`. |
| **Por qué se aplica aquí** | Porque dominar **Proyecto final master Linux: suite operativa completa de administración de servidor** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Proyecto final master Linux: suite operativa completa de administración de servidor**. |


### Tema 1: Construir el tablero operativo maestro scripts/23_ops_master.sh · Avanzado · 60 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- reutilizar los scripts reales creados en módulos anteriores: Cero duplicación y cero archivos fantasma
- generar un resumen claro listo para cron o `systemd timer`: Salida estructurada y fácil de leer
- ejecutar y comprobar código de salida `0`: Verificación end-to-end real

**Problema real:** Tener 15 comandos sueltos en notas personales hace que las comprobaciones diarias no se ejecuten de forma consistente.

**Modelo mental:** Tu script maestro ejecuta las 4 puertas operativas en cadena y devuelve `0` únicamente si todo el sistema está sano.

#### Cómo funciona

```mermaid
flowchart LR
  M["23_ops_master.sh"] --> A["1. Reporte inventario (awk)"] --> B["2. Errores en logs (grep)"] --> C["3. Backup + SHA-256"] --> D["4. Auditoría permisos"]
```

1. **Reutilizar los scripts reales creados en módulos anteriores:** Cero duplicación y cero archivos fantasma.
2. **Generar un resumen claro listo para cron o `systemd timer`:** Salida estructurada y fácil de leer.
3. **Ejecutar y comprobar código de salida `0`:** Verificación end-to-end real.

#### Conceptos clave
- **Orquestación operativa:** Script maestro que encadena validaciones, reportes y respaldos fallando rápido si alguna etapa se rompe.
- **Idempotencia operativa:** Propiedad de un script que puede ejecutarse repetidamente sin corromper datos ni duplicar efectos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/23_ops_master.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "=== AUDITORIA OPERATIVA TIENDA AURORA SYS ==="
bash scripts/07_awk_inventario.sh
echo "Errores en logs: $(grep -c "ERROR" logs/aurora.log || true)"
bash scripts/13_backup_checksum.sh
bash scripts/22_auditoria_permisos.sh
echo "=== ESTADO FINAL: TODO EN VERDE ==="
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/23_ops_master.sh
```

Cada línea invoca herramientas reales que construiste paso a paso en tu carpeta viva `~/labs/linux/aurora-sys`.

**Salida esperada:**
```text
=== AUDITORIA OPERATIVA TIENDA AURORA SYS ===
Unidades: 85 | Valor total: $2522.70
Errores en logs: 2
backups/aurora.tar.gz: OK
Permisos de secretos auditados: OK
=== ESTADO FINAL: TODO EN VERDE ===
```

> **Trampa común:** Tragarse errores con `|| true` en pasos críticos como el backup o la auditoría de permisos.

**Si algo falla:**
- **Si falla un paso:** Gracias a `set -euo pipefail`, el script se detiene inmediatamente y devuelve código distinto de `0` para que tu alerta te avise.

#### Ejercicio verificable 1
¿Por qué `scripts/23_ops_master.sh` usa `|| true` al contar errores con `grep -c`, pero NO lo usa en el paso del backup ni en la auditoría de permisos?

**Respuesta esperada:** Porque 0 errores en logs es un resultado válido (donde grep devuelve 1), mientras que un fallo en backup o permisos sí debe abortar y alertar

</details>

### Tema 2: Documentación operativa (Runbook) y verificación de portafolio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- documentar la arquitectura de carpetas (`datos/`, `logs/`, `scripts/`, `systemd/`, `backups/`, `docs/`): Mapa inmediato del proyecto
- incluir el comando de verificación única (`bash scripts/23_ops_master.sh`): Reproducible al instante
- revisar el árbol completo con `find . -maxdepth 2 | sort`: Confirmas que todo está ordenado y limpio

**Problema real:** Solo una persona sabe cómo operar el servidor y el equipo se paraliza cuando no está disponible.

**Modelo mental:** El `README.md` de `aurora-sys` documenta la estructura de carpetas, los servicios `systemd`, el firewall y el comando único de auditoría.

#### Cómo funciona

```mermaid
flowchart LR
  Sys["~/labs/linux/aurora-sys"] --> Doc["README.md (Runbook completo)"]
```

1. **Documentar la arquitectura de carpetas (`datos/`, `logs/`, `scripts/`, `systemd/`, `backups/`, `docs/`):** Mapa inmediato del proyecto.
2. **Incluir el comando de verificación única (`bash scripts/23_ops_master.sh`):** Reproducible al instante.
3. **Revisar el árbol completo con `find . -maxdepth 2 | sort`:** Confirmas que todo está ordenado y limpio.

#### Conceptos clave
- **Runbook:** Manual operativo corto y ejecutable para tareas rutinarias y respuesta a incidentes.
- **Mantenibilidad operativa:** Capacidad de cualquier miembro del equipo para diagnosticar y operar un servidor sin conocimiento tribal oculto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `README.md`:

```markdown
# Tienda Aurora Sys — Linux de Cero a Master
- **Auditoría completa:** `bash scripts/23_ops_master.sh`
- **Servicios y automatización:** `systemd/aurora-api.service` y `systemd/aurora-backup.timer`
- **Guías de operación y hardening:** carpeta `docs/`
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
test -f README.md && bash scripts/23_ops_master.sh
```

Cierras el curso con un proyecto operativo real, probado y 100 % reproducible.

**Salida esperada:**
```text
=== ESTADO FINAL: TODO EN VERDE ===
```

> **Trampa común:** Dejar secretos reales (`datos/secreto.env`) si subes este proyecto a un repositorio público: exclúyelo siempre en `.gitignore`.

**Si algo falla:**
- **Siguientes cursos recomendados:** [Docker](/curso/docker/0), [Kubernetes](/curso/kubernetes/0) y [Seguridad](/curso/seguridad/0).

#### Ejercicio verificable 2
¿Qué elementos clave debe incluir un Runbook operativo profesional de Linux?

**Respuesta esperada:** Estructura del sistema, comandos de diagnóstico rápido, verificación de backups, recuperación de servicios y pasos ante incidentes comunes

</details>

### Tema 3: Simulacro final de incidente: diagnóstico en 60 segundos · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- aplicar el orden de triaje sin reiniciar a ciegas: Conservas evidencia para arreglar la causa raíz
- ejecutar un resumen rápido de estado de `aurora-sys`: Verificación final limpia
- celebrar el salto real de principiante absoluto a administrador linux completo: Listo para producción

**Problema real:** Ante un incidente, el nerviosismo lleva a reiniciar el servidor a ciegas destruyendo la evidencia del problema.

**Modelo mental:** Antes de reiniciar, recolecta en 30 segundos: estado del servicio (`systemctl status`), últimos errores (`journalctl -n 50`), disco/RAM (`df -h`, `free -h`) y puertos (`ss -tulpn`).

#### Cómo funciona

```mermaid
flowchart LR
  A["1. Logs (grep / journalctl)"] --> B["2. Recursos (df -h / free -h)"] --> C["3. Red (ss / curl)"] --> D["4. Mitigar + Postmortem"]
```

1. **Aplicar el orden de triaje sin reiniciar a ciegas:** Conservas evidencia para arreglar la causa raíz.
2. **Ejecutar un resumen rápido de estado de `aurora-sys`:** Verificación final limpia.
3. **Celebrar el salto real de principiante absoluto a administrador Linux completo:** Listo para producción.

#### Conceptos clave
- **Triaje (Triage):** Evaluación rápida y ordenada de síntomas para aislar la causa de un incidente y priorizar la mitigación.
- **Causa raíz:** Origen subyacente real de un fallo que debe corregirse para evitar que vuelva a ocurrir.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/linux/aurora-sys` y crea o actualiza `scripts/24_triaje_rapido.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
echo "1) Ultimos errores:" && grep "ERROR" logs/aurora.log | tail -n 2
echo "2) Disco disponible:" && df -h . | tail -n 1
echo "3) Carga del sistema:" && uptime
```

Ejecuta en tu terminal dentro de `~/labs/linux/aurora-sys`:

```bash
bash scripts/24_triaje_rapido.sh
```

En menos de 1 segundo obtienes los 3 datos críticos de cualquier incidente en un servidor Linux.

**Salida esperada:**
```text
1) Ultimos errores + 2) Disco disponible + 3) Carga del sistema
```

**Trampa común:** Reiniciar el servidor de inmediato ante un fallo sin mirar ni guardar antes los logs y métricas: el problema volverá a pasar sin que sepas por qué.

**Si algo falla:**
- **Nota:** Si el incidente impacta usuarios gravemente, captura un volcado rápido de logs (5 segundos) y luego mitiga/reinicia para restaurar servicio cuanto antes.

#### Ejercicio verificable 3
¿Por qué no conviene reiniciar un servidor a ciegas antes de capturar logs y revisar disco/RAM/kernel (`dmesg`)?

**Respuesta esperada:** Porque al reiniciar se pierde evidencia en memoria y procesos activos necesaria para descubrir y corregir la causa raíz

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Construir el tablero operativo maestro scripts/23_ops_master.sh**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Proyecto final master Linux: suite operativa completa de administración de servidor** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un script ejecuta `chmod 777 config.env` para 'que funcione rápido', exponiendo secretos de lectura/escritura a cualquier usuario del sistema.

#### Procedimiento recomendado antes de programar (Proyecto final master Linux: suite operativa completa de administración de servidor)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Proyecto final master Linux: suite operativa completa de administración de servidor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Proyecto final master Linux: suite operativa completa de administración de servidor** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Linux: suite operativa completa de administración de servidor** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Proyecto final master Linux: suite operativa completa de administración de servidor** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Proyecto final master Linux: suite operativa completa de administración de servidor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Proyecto final master Linux: suite operativa completa de administración de servidor** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En sistemas POSIX, todo recurso se expone como descriptor de archivo; los pipes (`|`) conectan `stdout` con `stdin` sin archivos temporales, y los permisos (`rwx` usuario/grupo/otros) junto con `systemd` gobiernan seguridad y ciclo de vida de servicios.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica código de salida (`echo $?` = 0), permisos efectivos (`ls -la` / `ss -tulpn`) y logs con `journalctl -u`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/linux/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Completaste todos los módulos de **linux**.
