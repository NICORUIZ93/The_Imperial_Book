# Módulo 8: Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Logs de auditoría de seguridad (Audit Trail) y detección temprana de anomalías**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**.

**Ficha conceptual (las 5 preguntas clave para Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**. |


### Tema 1: Logs de auditoría de seguridad (Audit Trail) y detección temprana de anomalías · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- registrar quién (`actorid`), acción (`role_granted`), objetivo (`targetid`), resultado (`allowed/denied`), ip y `timestamp`: Base forense completa
- jamás registrar contraseñas, tokens, claves api ni números de tarjeta en logs: Evita convertir tus logs en una brecha secundaria
- implementar un generador de eventos de auditoría en `src/15_audit_log.mjs`: Verificación ejecutable real

**Problema real:** Alguien cambió permisos de administrador a las 3 a. m., pero el sistema solo guardó `INFO request ok` sin actor ni objeto afectado.

**Modelo mental:** Un buen **Audit Log** registra eventos sensibles (login exitoso/fallido, cambio de rol, descarga masiva, revocación de tokens) en formato JSON estructurado, **sin secretos ni PII cruda**, enviado a almacenamiento central de solo anexado (*append-only*).

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Evento sensible (login/rol/pago)"] --> Aud["Audit Log JSON (sin secretos)"] --> SIEM["Almacén central append-only + Alertas"]
```

1. **Registrar quién (`actorId`), acción (`ROLE_GRANTED`), objetivo (`targetId`), resultado (`ALLOWED/DENIED`), IP y `timestamp`:** Base forense completa.
2. **Jamás registrar contraseñas, tokens, claves API ni números de tarjeta en logs:** Evita convertir tus logs en una brecha secundaria.
3. **Implementar un generador de eventos de auditoría en `src/15_audit_log.mjs`:** Verificación ejecutable real.

#### Conceptos clave
- **Audit Trail (Registro de auditoría):** Historial cronológico inmutable de acciones relevantes para seguridad y cumplimiento normativo.
- **SIEM:** Plataforma centralizada que agrega eventos de seguridad y dispara alertas ante patrones sospechosos (ej. 500 logins fallidos seguidos de 1 éxito).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/15_audit_log.mjs`:

```js
export function crearEventoAuditoria({ actorId, accion, recurso, resultado, ip }) {
  return JSON.stringify({
    ts: new Date().toISOString(),
    tipo: 'AUDIT',
    actorId,
    accion,
    recurso,
    resultado,
    ip,
  });
}
console.log(crearEventoAuditoria({ actorId: 'usr_admin', accion: 'ROLE_UPDATED', recurso: 'usr_42', resultado: 'ALLOWED', ip: '198.51.100.10' }));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/15_audit_log.mjs
```

Cada evento de auditoría queda estructurado, trazable y libre de datos secretos.

**Salida esperada:**
```text
{"ts":"...","tipo":"AUDIT","actorId":"usr_admin","accion":"ROLE_UPDATED",...}
```

> **Trampa común:** Guardar logs de auditoría únicamente en disco local del servidor comprometido: lo primero que hace un atacante es borrarlos.

**Si algo falla:**
- **Regla:** Reenvía los audit logs en tiempo real a una cuenta/almacén centralizado donde la aplicación solo tenga permiso de escritura (*append*), nunca de borrado.

#### Ejercicio verificable 1
¿Por qué los registros de auditoría de seguridad deben enviarse a un almacén central con permisos de solo escritura (*append-only*)?

**Respuesta esperada:** Para impedir que un atacante que comprometa el servidor de aplicación borre o altere las evidencias de su intrusión

</details>

### Tema 2: DevSecOps: combinar SAST, SCA, Secret Scanning y DAST en tu pipeline · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar bloqueo inmediato ante secretos filtrados y vulnerabilidades críticas explotables: Alta señal, bajo ruido
- ajustar reglas sast para evitar fatiga de falsos positivos: Si un escáner genera 400 alertas falsas, el equipo terminará ignorándolo
- acompañar herramientas automáticas con pruebas negativas de negocio (bola/rbac): Los escáneres no entienden tus reglas de negocio; tus tests sí

**Problema real:** Un equipo descubre un fallo crítico de SQLi y un token filtrado 6 meses después de haber llegado a producción.

**Modelo mental:** Combina 4 escáneres automáticos rápidos en CI: **Secret Scanning** (gitleaks), **SCA** (dependencias con Trivy/OSV), **SAST** (análisis estático de tu código con Semgrep/CodeQL) y **DAST** (pruebas activas contra staging como OWASP ZAP).

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> S1["Secret Scan + SCA"] --> S2["SAST (Semgrep/CodeQL)"] --> S3["DAST en Staging (ZAP)"]
```

1. **Activar bloqueo inmediato ante secretos filtrados y vulnerabilidades críticas explotables:** Alta señal, bajo ruido.
2. **Ajustar reglas SAST para evitar fatiga de falsos positivos:** Si un escáner genera 400 alertas falsas, el equipo terminará ignorándolo.
3. **Acompañar herramientas automáticas con pruebas negativas de negocio (BOLA/RBAC):** Los escáneres no entienden tus reglas de negocio; tus tests sí.

#### Conceptos clave
- **SAST vs DAST:** SAST analiza tu código fuente sin ejecutarlo buscando patrones inseguros; DAST prueba la aplicación corriendo desde fuera enviando peticiones como un atacante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/devsecops-pipeline.md`:

```markdown
# Controles DevSecOps por etapa
- **Pre-commit / PR:** Secret Scanning (gitleaks) + SAST (Semgrep/CodeQL) + SCA (Trivy).
- **Staging:** DAST (OWASP ZAP) + pruebas negativas de BOLA/RBAC.
- **Periódico:** Pentest externo y revisión de OWASP ASVS.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/devsecops-pipeline.md && echo "Guia DevSecOps lista"
```

Integras la seguridad al ritmo normal del desarrollo sin convertirte en un cuello de botella.

**Salida esperada:**
```text
Guia DevSecOps lista
```

> **Trampa común:** Bloquear todos los deploys por vulnerabilidades «Low» sin contexto en dependencias solo de desarrollo (`devDependencies` de tests): paraliza al equipo sin mejorar el riesgo real.

**Si algo falla:**
- **Priorización inteligente:** Evalúa explotabilidad real (*reachability*), exposición a internet y severidad CVSS/EPSS.

#### Ejercicio verificable 2
¿Qué diferencia práctica existe entre **SAST**, **SCA** y **DAST** dentro de un pipeline DevSecOps?

**Respuesta esperada:** SAST analiza tu propio código fuente, SCA analiza vulnerabilidades en librerías de terceros y DAST prueba la aplicación desplegada en ejecución desde fuera

</details>

### Tema 3: Respuesta a incidentes de seguridad: detectar, contener, erradicar, recuperar y aprender · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- definir un canal de incidentes y un comandante de incidente (ic) claros: Una sola coordinación evita caos
- preservar logs y snapshots antes de apagar o destruir instancias comprometidas: Sin evidencia no podrás saber qué datos salieron ni cerrar la puerta real
- documentar el playbook en `docs/playbook-incidentes.md`: Listo para actuar bajo presión

**Problema real:** Se detecta una filtración de credenciales a medianoche y nadie sabe a quién avisar, qué rotar primero ni cómo preservar evidencia sin destruir pistas.

**Modelo mental:** El ciclo NIST de respuesta a incidentes sigue 4 fases claras: **1) Detectar y triar**, **2) Contener** (revocar llaves/sesiones, aislar instancia sin borrar evidencias), **3) Erradicar y recuperar** (corregir causa raíz, rotar secretos, restaurar limpio) y **4) Postmortem**.

#### Cómo funciona

```mermaid
flowchart LR
  D["1. Detectar"] --> C["2. Contener (revocar + aislar)"] --> E["3. Erradicar y Recuperar"] --> P["4. Postmortem + mejoras"]
```

1. **Definir un canal de incidentes y un Comandante de Incidente (IC) claros:** Una sola coordinación evita caos.
2. **Preservar logs y snapshots antes de apagar o destruir instancias comprometidas:** Sin evidencia no podrás saber qué datos salieron ni cerrar la puerta real.
3. **Documentar el playbook en `docs/playbook-incidentes.md`:** Listo para actuar bajo presión.

#### Conceptos clave
- **Contención:** Acciones inmediatas para detener la propagación o fuga de datos de un ataque activo (ej. revocar tokens, bloquear cuenta/IP, aislar pod) preservando evidencia forense.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/playbook-incidentes.md`:

```markdown
# Playbook de respuesta a incidentes — Tienda Aurora
1. **Detectar:** confirmar severidad y abrir canal único con Comandante de Incidente.
2. **Contener:** revocar credenciales/sesiones comprometidas, aislar carga afectada (guardar logs/snapshots).
3. **Erradicar y Recuperar:** corregir vulnerabilidad raíz, rotar secretos, verificar integridad.
4. **Aprender:** comunicar según ley/afectación y ejecutar postmortem sin culpas con acciones concretas.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/playbook-incidentes.md && echo "Playbook incidentes listo"
```

Saber exactamente qué pasos seguir bajo estrés ahorra horas críticas durante un incidente real.

**Salida esperada:**
```text
Playbook incidentes listo
```

**Trampa común:** Reiniciar o destruir el servidor infectado inmediatamente sin capturar logs ni corregir la puerta de entrada: pierdes toda la evidencia y el atacante entra de nuevo en 10 minutos.

**Si algo falla:**
- **Nota legal:** Muchas jurisdicciones (GDPR, leyes locales de protección de datos) exigen notificar brechas de datos personales en plazos estrictos (ej. 72 horas).

#### Ejercicio verificable 3
Al detectar un servidor comprometido, ¿por qué debes aislarlo y preservar logs/snapshots en lugar de simplemente borrarlo y recrearlo de inmediato?

**Respuesta esperada:** Porque borrarlo destruye la evidencia forense necesaria para conocer el alcance de la brecha y cerrar la vulnerabilidad real por la que entró el atacante

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Logs de auditoría de seguridad (Audit Trail) y detección temprana de anomalías**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un JWT se acepta sin validar la firma o permitiendo `alg: none` en bibliotecas mal configuradas.

#### Procedimiento recomendado antes de programar (Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** El código idiomático aprovecha el sistema de tipos (interfaces, genéricos, `Result`/`Optional`, *type narrowing*) y el modelo de concurrencia del lenguaje para hacer inválidos los estados erróneos en tiempo de compilación o análisis estático.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Ejecuta el compilador/typechecker y pruebas unitarias confirmando cero advertencias de tipos y manejo correcto de errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La seguridad de aplicaciones valida entradas por lista blanca, usa consultas parametrizadas contra SQLi, cifra contraseñas con *hashing* lento y *salt* (`Argon2`/`bcrypt`) y exige autenticación/autorización explícita en cada endpoint.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Prueba casos autorizados, no autenticados (`401`) y sin permisos (`403`) verificando que no se filtren detalles internos.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las pruebas automatizadas siguen el patrón **Arrange–Act–Assert**, aíslan dependencias externas mediante *doubles* (*mocks/stubs*) en unitarias y validan contratos reales en pruebas de integración.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Ejecuta la suite de pruebas verificando que pase de forma determinista y cubra tanto el camino feliz como bordes.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 7](/curso/seguridad/7) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 9](/curso/seguridad/9).
