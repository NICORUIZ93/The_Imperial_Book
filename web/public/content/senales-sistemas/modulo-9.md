# Módulo 9: Automatización secuencial estructurada con GRAFCET (IEC 60848)

> **De dónde venimos:** Conoces sensores y motores reales. Ahora aprendes a especificar procesos automáticos de múltiples etapas con claridad total usando GRAFCET antes de escribir una sola línea de PLC.

## Objetivos de aprendizaje
- Dibujar y leer diagramas GRAFCET respetando alternancia estricta etapa–transición.
- Modelar secuencias lineales, selección de ramas (divergencia en O) y procesos paralelos (divergencia en Y).
- Simular la evolución de etapas y acciones asociadas en Python.

## Aprende construyendo

### Tema 1: Etapas, transiciones, divergencias O/Y y reglas de evolución · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Programar una línea de llenado, tapado y etiquetado directo en Ladder sin un diagrama de estados genera código espagueti donde dos cilindros chocan.

> **Modelo mental:** GRAFCET es el **plano arquitectónico de una secuencia**: cada caja (etapa) dice *qué está haciendo la máquina ahora*, y cada rayita horizontal (transición) dice *qué sensor debe activarse para pasar al siguiente paso*.

#### Cómo funciona

Cinco reglas de oro de IEC 60848: 1) alternancia estricta **Etapa → Transición → Etapa** (nunca dos etapas seguidas ni dos transiciones seguidas); 2) la etapa inicial (doble cuadrado, E0) arranca activa; 3) una transición se franquea cuando su etapa previa está activa **Y** su receptividad es verdadera; 4) en **divergencia en O** (selección exclusiva), solo se toma una rama; 5) en **divergencia en Y** (doble línea horizontal), todas las ramas corren en paralelo y esperan sincronizadas al final.

\[
\text{Activar } E_{k+1} \iff E_k \land \text{Receptividad}_k, \qquad \text{Desactivar } E_k \text{ al franquear}
\]

```mermaid
flowchart TD
  E0[["E0: Reposo (Inicial)"]] --> T0["— Botón Marcha AND Sensor Botella —"]
  T0 --> E1["E1: Abrir Válvula Llenado"]
  E1 --> T1["— Sensor Nivel Alto —"]
  T1 --> E2["E2: Activar Tapadora (3 s)"]
  E2 --> T2["— Temporizador T=3s OK —"]
  T2 --> E0
```


> **En 60 segundos:** Alterna siempre Etapa y Transición; usa divergencia en O para elegir camino y doble línea (Y) para tareas simultáneas.

> **Sí vs No:**
> - **Sí:** Asegurar que las condiciones de una divergencia en O sean mutuamente excluyentes (ej. `PiezaGrande` vs `NOT PiezaGrande`).
> - **No:** Unir dos etapas directamente sin una transición intermedia o olvidar incluir el paro de emergencia.

> **Predice antes de ejecutar:** En una convergencia en Y (doble línea horizontal que reúne las etapas E3 y E5), ¿cuándo puede franquearse la transición hacia E6?
>
> **Respuesta:** Únicamente cuando **AMBAS** etapas E3 y E5 estén activas (sincronización) **Y** se cumpla la receptividad de la transición.

> **Trampa común:** Dejar que una divergencia en O pueda activar ambas ramas simultáneamente por no hacer exclusivas las condiciones.

#### Glosario del tema
- **Receptividad:** Condición booleana (sensores, temporizadores) asociada a una transición que habilita el paso a la etapa siguiente.
- **Divergencia en Y:** Bifurcación marcada con doble línea paralela que lanza varias secuencias simultáneas y las sincroniza al converger.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/10_grafcet.py` · Comando de verificación: `python3 src/10_grafcet.py`.

**Paso 1 — Crea y ejecuta `src/10_grafcet.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/10_grafcet.py
# Simulador de secuencia GRAFCET: llenado y tapado de tanque
etapa = "E0_REPOSO"
eventos = [{"marcha": True, "botella": True}, {"nivel_alto": True}, {"t_tapado_ok": True}]
for paso, ev in enumerate(eventos, 1):
    if etapa == "E0_REPOSO" and ev.get("marcha") and ev.get("botella"):
        etapa = "E1_LLENANDO"
    elif etapa == "E1_LLENANDO" and ev.get("nivel_alto"):
        etapa = "E2_TAPANDO"
    elif etapa == "E2_TAPANDO" and ev.get("t_tapado_ok"):
        etapa = "E0_REPOSO"
    print(f"Paso {paso} | sensores={ev} -> Etapa activa: {etapa}")
EOF
python3 src/10_grafcet.py
```

#### Ejercicio verificable 1

Ejecuta `src/10_grafcet.py` y explica qué sucede si en `E1_LLENANDO` llega un evento `{"t_tapado_ok": True}` sin `nivel_alto`.

**Respuesta esperada:** La máquina permanece segura en `E1_LLENANDO` porque la transición válida desde `E1` exige `nivel_alto`.

</details>

### Tema 2: Batería de agilidad y aplicación a Control / Planta · Aplicación · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Llegar al libro de Ogata o a programar un PLC sin haber ejercitado transformadas, muestreo y lógica secuencial convierte cada problema en una lectura lenta.

> **Modelo mental:** Cada ejercicio de esta batería entrena el paso directo entre una ecuación matemática y su comportamiento físico en un circuito, motor o planta industrial.

#### Cómo funciona

Resuelve los 5 ejercicios a mano y comprueba cada resultado. Cuando domines los 5 sin dudar, avanza al módulo siguiente.

| # | Problema de agilidad | Respuesta verificada |
|---|---|---|
| **1** | Símbolo de la etapa inicial en GRAFCET | Cuadrado doble |
| **2** | ¿Pueden conectarse dos etapas seguidas sin transición? | No (regla de alternancia estricta) |
| **3** | Divergencia para ejecutar 2 tareas en paralelo | Divergencia en Y (doble línea) |
| **4** | Divergencia para elegir entre 2 recetas distintas | Divergencia en O (selección exclusiva) |
| **5** | Ventaja de diseñar en GRAFCET antes de programar PLC | Elimina conflictos de estados y facilita el diagnóstico en planta |

> **En 60 segundos:** Conecta siempre la ecuación con su interpretación física (estabilidad, frecuencia, retardo o seguridad de planta).

> **Trampa común:** Memorizar fórmulas aisladas de Laplace, Fourier o Z sin recordar que las tres son vistas distintas del mismo sistema dinámico.

#### Glosario del tema
- **Dominio del tiempo vs frecuencia:** Dos formas equivalentes de describir la misma señal (evolución instante a instante vs mezcla de frecuencias).
- **Seguridad funcional (Fail-safe):** Diseño donde una pérdida de energía o cable roto lleva la máquina a estado seguro automáticamente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que actualizas ahora: `docs/bitacora-senales.md` · Comando de verificación: `tail -n 5 docs/bitacora-senales.md`.

**Paso 1 — Registra el cierre del módulo en tu bitácora:**
```bash
cd ~/labs/senales-sistemas/aurora-sig
printf -- "- [Módulo 9] %s | Artefacto: src/10_grafcet.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Cómo traduces cada etapa GRAFCET a un bit interno de memoria de un PLC (por ejemplo `M0.0, M0.1, M0.2`)?

**Respuesta esperada:** Cada etapa usa lógica Set/Reset: se activa (SET) cuando la etapa anterior y su transición son verdaderas, y desactiva (RESET) la etapa anterior.

</details>

## Bibliografía recomendada para profundizar
- **Automatización Industrial** — Cap. 5 (GRAFCET IEC 60848 y diseño estructurado).

> **Hacia dónde vamos:** Ahora llevas tu GRAFCET directo al hardware industrial en el [Módulo 10: Programación de PLCs IEC 61131-3](/curso/senales-sistemas/10).
