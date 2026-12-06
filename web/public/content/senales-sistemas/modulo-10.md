# Módulo 10: Programación de PLCs (IEC 61131-3: Ladder, FBD y Texto Estructurado)

> **De dónde venimos:** Tienes tu secuencia especificada en GRAFCET. Ahora entiendes cómo ejecuta programas un PLC industrial real (Siemens Step 7 / Allen-Bradley) con el estándar IEC 61131-3.

## Objetivos de aprendizaje
- Comprender el ciclo determinista de barrido (*Scan Cycle*) y la supervisión *Watchdog*.
- Leer y escribir lógica equivalente en Ladder (LD) y Texto Estructurado (ST), incluyendo temporizadores TON.
- Organizar proyectos modulares en bloques OB1, FC, FB y DB (arquitectura Step 7 / TIA Portal).

## Aprende construyendo

### Tema 1: Ciclo de barrido (Scan Cycle), Ladder, Structured Text y bloques FB/DB · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un programador de software tradicional intenta poner un `while(true)` esperando un sensor dentro de un PLC y dispara el *Watchdog*, deteniendo toda la fábrica.

> **Modelo mental:** Un PLC nunca se detiene a esperar: da vueltas rapidísimas cada 5–20 ms (**1. Leer todas las entradas → 2. Ejecutar tu programa de arriba abajo → 3. Actualizar todas las salidas → 4. Repetir**).

#### Cómo funciona

El estándar **IEC 61131-3** define 5 lenguajes; los tres reyes en industria son **Ladder (LD)** (contactos y bobinas, ideal para mantenimiento eléctrico), **FBD** (bloques funcionales) y **Structured Text (ST)** (sintaxis tipo Pascal, ideal para cálculos PID y recetas). Para temporizar sin bloquear el scan se usa un bloque **TON (Timer On-Delay)** que cuenta tiempo mientras la entrada siga en `TRUE`.

\[
T_{\text{scan}} = T_{\text{leer I}} + T_{\text{lógica}} + T_{\text{escribir Q}} < T_{\text{watchdog}}
\]

```mermaid
flowchart LR
  R["1. Leer entradas físicas -> Imagen I"] --> E["2. Ejecutar OB1 / FBs / FCs"]
  E --> W["3. Escribir Imagen Q -> Salidas físicas"]
  W --> D["4. Diagnóstico / Comms + Reset Watchdog"]
  D --> R
```


> **En 60 segundos:** El PLC ejecuta un ciclo determinista continuo (nunca bloquees con `sleep` ni bucles infinitos). Usa Ladder para enclavamientos, ST para matemática y bloques FB+DB para reutilizar código por motor/válvula.

> **Sí vs No:**
> - **Sí:** Encapsular la lógica de un motor o válvula en un **Function Block (FB)** reutilizable con su propio bloque de datos de instancia (**DB**).
> - **No:** Escribir la misma bobina física (`Q0.0`) en dos renglones distintos de Ladder (la última sobrescribe a la primera y crea fallos fantasma).

> **Predice antes de ejecutar:** ¿Qué diferencia existe entre una Función (**FC**) y un Bloque de Función (**FB**) en Siemens Step 7 / IEC 61131-3?
>
> **Respuesta:** Un **FB** posee **memoria persistente propia** (un Data Block de instancia para guardar estados y temporizadores); una **FC** no conserva memoria propia entre ciclos.

> **Trampa común:** Usar doble bobina sobre la misma salida `Q0.0` en dos lugares del programa: solo cuenta el último renglón ejecutado al final del scan.

#### Glosario del tema
- **Scan Cycle:** Ciclo repetitivo determinista de lectura de entradas, ejecución de lógica y escritura de salidas de un PLC.
- **Watchdog:** Temporizador de seguridad hardware que pasa el PLC a estado STOP seguro si un ciclo de programa excede el tiempo máximo permitido.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/11_plc_scan.py` · Comando de verificación: `python3 src/11_plc_scan.py`.

**Paso 1 — Crea y ejecuta `src/11_plc_scan.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/11_plc_scan.py
# Simulación de 5 ciclos de scan (100 ms c/u) con enclavamiento y temporizador TON (300 ms)
Q_motor = False
ton_ms = 0
entradas = [
    {"paro_nc": True, "marcha": True},
    {"paro_nc": True, "marcha": False},
    {"paro_nc": True, "marcha": False},
    {"paro_nc": True, "marcha": False},
    {"paro_nc": False, "marcha": False},  # se pulsa paro NC (abre)
]
for ciclo, I in enumerate(entradas, 1):
    # Equivalente Structured Text: Q_motor := I.paro_nc AND (I.marcha OR Q_motor);
    Q_motor = I["paro_nc"] and (I["marcha"] or Q_motor)
    ton_ms = ton_ms + 100 if Q_motor else 0
    Q_bomba_aux = ton_ms >= 300
    print(f"Scan {ciclo}: Q_motor={Q_motor!s:5s} | TON={ton_ms:3d}ms | Q_bomba_aux={Q_bomba_aux}")
EOF
python3 src/11_plc_scan.py
```

#### Ejercicio verificable 1

Ejecuta `src/11_plc_scan.py`. ¿En qué número de scan se activa `Q_bomba_aux` y qué ocurre en el scan 5 al abrirse `paro_nc`?

**Respuesta esperada:** `Q_bomba_aux` se activa en el Scan 3 (al alcanzar 300 ms) y en el Scan 5 tanto `Q_motor` como `Q_bomba_aux` pasan a `False` de inmediato.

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
| **1** | Fórmula ST del enclavamiento arranque/paro NC | `Q := Paro_NC AND (Marcha OR Q);` |
| **2** | ¿Qué hace un temporizador TON? | Retarda el encendido (activa Q tras mantener IN=TRUE por PT tiempo) |
| **3** | ¿Qué hace un temporizador TOF? | Retarda el apagado tras caer IN a FALSE |
| **4** | Bloque con memoria propia en Step 7 | FB (Function Block) con su DB de instancia |
| **5** | Regla contra "doble bobina" | Cada salida física `Qx.y` se escribe en un único punto del programa |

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
printf -- "- [Módulo 10] %s | Artefacto: src/11_plc_scan.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué los 4 pasos del ciclo de scan garantizan que una entrada que parpadea a mitad del cálculo no produzca resultados contradictorios en el mismo ciclo?

**Respuesta esperada:** Porque el programa lee la **Imagen de Proceso de Entradas (PII)** congelada al inicio del ciclo, manteniendo consistencia lógica durante todo el barrido.

</details>

## Bibliografía recomendada para profundizar
- **Programación de Autómatas Siemens Step 7** — Cap. 1–4 (OB1, FC, FB, DB y temporizadores).
- **Autómatas Programables (PLCs)** — William Bolton, Cap. 1–5.

> **Hacia dónde vamos:** Cierra este curso conectando PLCs a redes industriales, SCADA, DCS y abriendo la puerta directa a Control 1 (Ogata) en el [Módulo 11: SCADA, DCS y puente al Ogata](/curso/senales-sistemas/11).
