# Módulo 8: Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes

> **De dónde venimos:** En el [Módulo 7: Cloud y Zero Trust](/curso/seguridad/7) dejaste listo en `~/labs/seguridad/aurora-sec`: *Políticas de hardening de contenedores, IAM mínimo privilegio y guía Zero Trust*. Seguimos trabajando dentro de **la misma carpeta `~/labs/seguridad/aurora-sec`** de **Tienda Aurora Seguridad (aurora-sec)** (sin borrar nada ni empezar de cero) para dar el siguiente paso: **Auditoría de Seguridad, DevSecOps (SAST/DAST) y Respuesta a Incidentes**.

## Aprende construyendo

### Tema 1: Logs de auditoría de seguridad (Audit Trail) y detección temprana de anomalías · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- registrar quién (`actorid`), acción (`role_granted`), objetivo (`targetid`), resultado (`allowed/denied`), ip y `timestamp`: Base forense completa
- jamás registrar contraseñas, tokens, claves api ni números de tarjeta en logs: Evita convertir tus logs en una brecha secundaria
- implementar un generador de eventos de auditoría en `src/15_audit_log.mjs`: Verificación ejecutable real

> **Antes de empezar:** Cuando ocurre un acceso no autorizado, los logs de auditoría responden las 5 preguntas forenses: **quién, qué hizo, sobre qué recurso, cuándo y desde dónde**.

> **Problema real:** Alguien cambió permisos de administrador a las 3 a. m., pero el sistema solo guardó `INFO request ok` sin actor ni objeto afectado.

> **Modelo mental:** Un buen **Audit Log** registra eventos sensibles (login exitoso/fallido, cambio de rol, descarga masiva, revocación de tokens) en formato JSON estructurado, **sin secretos ni PII cruda**, enviado a almacenamiento central de solo anexado (*append-only*).

#### Cómo funciona

```mermaid
flowchart LR
  Ev["Evento sensible (login/rol/pago)"] --> Aud["Audit Log JSON (sin secretos)"] --> SIEM["Almacén central append-only + Alertas"]
```

1. **Registrar quién (`actorId`), acción (`ROLE_GRANTED`), objetivo (`targetId`), resultado (`ALLOWED/DENIED`), IP y `timestamp`:** Base forense completa.
2. **Jamás registrar contraseñas, tokens, claves API ni números de tarjeta en logs:** Evita convertir tus logs en una brecha secundaria.
3. **Implementar un generador de eventos de auditoría en `src/15_audit_log.mjs`:** Verificación ejecutable real.

#### Glosario del tema
- **Audit Trail (Registro de auditoría):** Historial cronológico inmutable de acciones relevantes para seguridad y cumplimiento normativo.
- **SIEM:** Plataforma centralizada que agrega eventos de seguridad y dispara alertas ante patrones sospechosos (ej. 500 logins fallidos seguidos de 1 éxito).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `src/15_audit_log.mjs` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `package.json` · Comando para probarlo: `node src/15_audit_log.mjs`.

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

> **Salida esperada:**
> ```text
> {"ts":"...","tipo":"AUDIT","actorId":"usr_admin","accion":"ROLE_UPDATED",...}
> ```

> **Trampa común:** Guardar logs de auditoría únicamente en disco local del servidor comprometido: lo primero que hace un atacante es borrarlos.

> **Si algo falla:**
> - **Regla:** Reenvía los audit logs en tiempo real a una cuenta/almacén centralizado donde la aplicación solo tenga permiso de escritura (*append*), nunca de borrado.

> **Dudas frecuentes:**
> - *¿Qué alerta es oro puro en seguridad?* Múltiples errores `401/403` desde la misma IP o un cambio de permisos de administrador fuera de horario.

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

> **Antes de empezar:** Confiar en una revisión de seguridad manual una vez al año deja miles de commits sin verificar entre auditorías.

> **Problema real:** Un equipo descubre un fallo crítico de SQLi y un token filtrado 6 meses después de haber llegado a producción.

> **Modelo mental:** Combina 4 escáneres automáticos rápidos en CI: **Secret Scanning** (gitleaks), **SCA** (dependencias con Trivy/OSV), **SAST** (análisis estático de tu código con Semgrep/CodeQL) y **DAST** (pruebas activas contra staging como OWASP ZAP).

#### Cómo funciona

```mermaid
flowchart LR
  PR["Pull Request"] --> S1["Secret Scan + SCA"] --> S2["SAST (Semgrep/CodeQL)"] --> S3["DAST en Staging (ZAP)"]
```

1. **Activar bloqueo inmediato ante secretos filtrados y vulnerabilidades críticas explotables:** Alta señal, bajo ruido.
2. **Ajustar reglas SAST para evitar fatiga de falsos positivos:** Si un escáner genera 400 alertas falsas, el equipo terminará ignorándolo.
3. **Acompañar herramientas automáticas con pruebas negativas de negocio (BOLA/RBAC):** Los escáneres no entienden tus reglas de negocio; tus tests sí.

#### Glosario del tema
- **SAST vs DAST:** SAST analiza tu código fuente sin ejecutarlo buscando patrones inseguros; DAST prueba la aplicación corriendo desde fuera enviando peticiones como un atacante.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/devsecops-pipeline.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `docs/cloud-seguridad.md` · Comando para probarlo: `test -f docs/devsecops-pipeline.md && echo "Guia DevSecOps lista"`.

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

> **Salida esperada:**
> ```text
> Guia DevSecOps lista
> ```

> **Trampa común:** Bloquear todos los deploys por vulnerabilidades «Low» sin contexto en dependencias solo de desarrollo (`devDependencies` de tests): paraliza al equipo sin mejorar el riesgo real.

> **Si algo falla:**
> - **Priorización inteligente:** Evalúa explotabilidad real (*reachability*), exposición a internet y severidad CVSS/EPSS.

> **Dudas frecuentes:**
> - *¿Qué es EPSS?* Una métrica que estima la probabilidad real de que un CVE sea explotado activamente en internet en los próximos 30 días.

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

> **Antes de empezar:** Incluso las organizaciones más maduras sufren incidentes; lo que separa una crisis controlada de un desastre irreversible es tener un **playbook ensayado**.

> **Problema real:** Se detecta una filtración de credenciales a medianoche y nadie sabe a quién avisar, qué rotar primero ni cómo preservar evidencia sin destruir pistas.

> **Modelo mental:** El ciclo NIST de respuesta a incidentes sigue 4 fases claras: **1) Detectar y triar**, **2) Contener** (revocar llaves/sesiones, aislar instancia sin borrar evidencias), **3) Erradicar y recuperar** (corregir causa raíz, rotar secretos, restaurar limpio) y **4) Postmortem**.

#### Cómo funciona

```mermaid
flowchart LR
  D["1. Detectar"] --> C["2. Contener (revocar + aislar)"] --> E["3. Erradicar y Recuperar"] --> P["4. Postmortem + mejoras"]
```

1. **Definir un canal de incidentes y un Comandante de Incidente (IC) claros:** Una sola coordinación evita caos.
2. **Preservar logs y snapshots antes de apagar o destruir instancias comprometidas:** Sin evidencia no podrás saber qué datos salieron ni cerrar la puerta real.
3. **Documentar el playbook en `docs/playbook-incidentes.md`:** Listo para actuar bajo presión.

#### Glosario del tema
- **Contención:** Acciones inmediatas para detener la propagación o fuga de datos de un ataque activo (ej. revocar tokens, bloquear cuenta/IP, aislar pod) preservando evidencia forense.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Tienda Aurora Seguridad (aurora-sec)** · Carpeta única `~/labs/seguridad/aurora-sec` · Archivo que creas o editas ahora: `docs/playbook-incidentes.md` · Qué tienes listo antes de este paso: que creas ahora en `~/labs/seguridad/aurora-sec`: `src/15_audit_log.mjs`, `docs/devsecops-pipeline.md` · Comando para probarlo: `test -f docs/playbook-incidentes.md && echo "Playbook incidentes listo"`.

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

> **Salida esperada:**
> ```text
> Playbook incidentes listo
> ```

> **Trampa común:** Reiniciar o destruir el servidor infectado inmediatamente sin capturar logs ni corregir la puerta de entrada: pierdes toda la evidencia y el atacante entra de nuevo en 10 minutos.

> **Si algo falla:**
> - **Nota legal:** Muchas jurisdicciones (GDPR, leyes locales de protección de datos) exigen notificar brechas de datos personales en plazos estrictos (ej. 72 horas).

> **Dudas frecuentes:**
> - *¿Qué es un ejercicio *Tabletop*?* Un simulacro de 60 minutos en equipo («se filtró una API key de pagos, ¿qué hacemos paso a paso?») para detectar huecos del playbook antes de un incidente real.

#### Ejercicio verificable 3
Al detectar un servidor comprometido, ¿por qué debes aislarlo y preservar logs/snapshots en lugar de simplemente borrarlo y recrearlo de inmediato?

**Respuesta esperada:** Porque borrarlo destruye la evidencia forense necesaria para conocer el alcance de la brecha y cerrar la vulnerabilidad real por la que entró el atacante

</details>

> **Hacia dónde vamos:** Ya tienes listo *Registrador de auditoría seguro src/15_audit_log.mjs y playbook de respuesta a incidentes* dentro de `~/labs/seguridad/aurora-sec`. En el [Módulo 9: STRIDE y Proyecto final](/curso/seguridad/9) continuaremos sobre estos mismos archivos para avanzar a **Modelado de amenazas (STRIDE), auditoría y proyecto final master Seguridad**.
