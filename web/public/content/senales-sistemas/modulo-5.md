# Módulo 5: Muestreo (Teorema de Nyquist-Shannon), aliasing y señales discretas

> **De dónde venimos:** Entiendes espectros continuos. Ahora digitalizas señales físicas con un ADC sin perder información ni caer en frecuencias fantasma (aliasing).

## Objetivos de aprendizaje
- Aplicar el Teorema de Nyquist-Shannon (\(f_s > 2 f_{max}\)) y reglas prácticas de ingeniería (\(f_s \ge 10 f_{max}\)).
- Predecir la frecuencia falsa exacta producida por aliasing al submuestrear.
- Calcular la resolución en mV de un conversor ADC de \(N\) bits.

## Aprende construyendo

### Tema 1: Nyquist-Shannon, filtro antialiasing y resolución ADC · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muestreas un motor que vibra a 50 Hz con un PLC leyendo solo a 60 Hz: en pantalla aparece una onda lenta falsa de 10 Hz que no existe físicamente (aliasing).

> **Modelo mental:** Es el mismo efecto de las ruedas de un auto que parecen girar hacia atrás en una película de 24 fotos por segundo: si tomas fotos demasiado lento, el cerebro reconstruye un movimiento falso.

#### Cómo funciona

El **Teorema de Nyquist-Shannon** exige muestrear estrictamente a más del doble de la frecuencia máxima presente: \(f_s > 2 f_{\max}\). Como ninguna señal real está perfectamente limitada, siempre se coloca un **filtro analógico pasa-bajos (antialiasing)** ANTES del ADC, y en control digital se elige en práctica \(f_s \approx 10\text{–}20\,f_{\max}\). La resolución de un ADC de \(N\) bits en rango \(V_{ref}\) es \(Q = \frac{V_{ref}}{2^N}\).

\[
f_s > 2 f_{\max}, \qquad f_{\text{alias}} = |f - k\cdot f_s|, \qquad \Delta V_{\text{ADC}} = \frac{V_{\text{ref}}}{2^N}
\]

```mermaid
flowchart LR
  Ana["Señal física x(t)"] --> Anti["Filtro analógico antialiasing"]
  Anti --> ADC["Muestreo ADC (fs > 2·fmax)"]
  ADC --> Dig["Secuencia discreta x[n] para PLC / MCU"]
```


> **En 60 segundos:** Muestrea siempre con \(f_s > 2 f_{\max}\) (en control real, 10× a 20×) y filtra analógicamente ANTES del ADC; el aliasing una vez digitalizado es irreversible.

> **Sí vs No:**
> - **Sí:** Instalar un filtro RC pasa-bajos analógico justo antes de la entrada del ADC.
> - **No:** Intentar quitar el aliasing con un filtro digital después de haber muestreado por debajo de Nyquist.

> **Predice antes de ejecutar:** Si muestreas una onda de \(50\text{ Hz}\) a solo \(f_s = 60\text{ Hz}\), ¿qué frecuencia falsa (alias) verás reconstruida?
>
> **Respuesta:** \(|50 - 60| = \mathbf{10\text{ Hz}}\) (la onda original de 50 Hz se disfrazó por completo de 10 Hz).

> **Trampa común:** Confundir *resolución* de bits del ADC (precisión vertical en voltios) con *frecuencia de muestreo* \(f_s\) (precisión horizontal en el tiempo).

#### Glosario del tema
- **Frecuencia de Nyquist:** Mitad de la frecuencia de muestreo (\(f_s/2\)); máxima frecuencia representable sin aliasing.
- **Aliasing:** Distorsión irreversible donde frecuencias superiores a \(f_s/2\) se pliegan y aparecen como frecuencias bajas falsas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/06_muestreo_nyquist.py` · Comando de verificación: `python3 src/06_muestreo_nyquist.py`.

**Paso 1 — Crea y ejecuta `src/06_muestreo_nyquist.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/06_muestreo_nyquist.py
import math
# Una señal de 50 Hz muestreada a fs = 60 Hz coincide exactamente con -sin(2*pi*10*t)
fs = 60.0
for n in range(6):
    t = n / fs
    x50 = math.sin(2 * math.pi * 50 * t)
    x10 = -math.sin(2 * math.pi * 10 * t)
    print(f"n={n}: sin(50Hz)={x50:+.4f} | alias -sin(10Hz)={x10:+.4f}")
print(f"Resolución ADC 12 bits (0-10V): {10 / (2**12) * 1000:.3f} mV/paso")
EOF
python3 src/06_muestreo_nyquist.py
```

#### Ejercicio verificable 1

Ejecuta `src/06_muestreo_nyquist.py` y confirma que todas las muestras de 50 Hz coinciden con la onda falsa de 10 Hz.

**Respuesta esperada:** Todas las filas coinciden al 4.º decimal; la resolución de 12 bits en 0–10 V es `2.441 mV/paso`.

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
| **1** | \(f_{\max} = 4\text{ kHz} \implies f_s\) mínima de Nyquist | \(> 8\text{ kHz}\) (por eso la telefonía usa 8 kHz) |
| **2** | Audio hasta 20 kHz → por qué CD usa 44.1 kHz | Supera \(2 \times 20 = 40\text{ kHz}\) con banda de guarda |
| **3** | Onda de 70 Hz muestreada a 100 Hz → alias | \(|70 - 100| = 30\text{ Hz}\) |
| **4** | Niveles de un ADC de 12 bits | \(2^{12} = 4096\) niveles |
| **5** | ¿Dónde se coloca el filtro antialiasing? | En el dominio analógico, **antes** del ADC |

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
printf -- "- [Módulo 5] %s | Artefacto: src/06_muestreo_nyquist.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

Un sensor de temperatura industrial cambia con constante de tiempo \(\tau = 10\text{ s}\). ¿Necesitas muestrear a 100 kHz o basta con 1–5 Hz?

**Respuesta esperada:** Basta con 1–5 Hz: muestrear demasiado rápido sin necesidad desperdicia CPU/memoria y puede amplificar ruido en derivadas numéricas.

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 5.6 (Teorema de muestreo).

> **Hacia dónde vamos:** Ahora analizarás sistemas digitales y filtros en el [Módulo 6: Transformada Z y estabilidad discreta](/curso/senales-sistemas/6).
