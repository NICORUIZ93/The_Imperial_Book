# Módulo 8: Sensores industriales, lazo 4–20 mA, actuadores y motores trifásicos

> **De dónde venimos:** Ya sabes modelar plantas físicas. Ahora conoces el hardware industrial que cierra el lazo real: sensores 4–20 mA, contactores, relés térmicos y control de motores trifásicos.

## Objetivos de aprendizaje
- Escalar señales industriales estándar 4–20 mA a unidades de ingeniería con detección de cable roto (< 3.6 mA).
- Comprender la lógica electromecánica de arranque, enclavamiento y paro de emergencia (NC) de un motor trifásico.
- Distinguir arranque directo, estrella-triángulo y variador de frecuencia (VFD).

## Aprende construyendo

### Tema 1: Lazo 4–20 mA (cero vivo) y control seguro de motores trifásicos · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Si un sensor envía 0–10 V a lo largo de 150 metros de cable cerca de motores, el ruido y la caída óhmica destruyen la medida; y si se rompe el cable, lees "0 °C" creyendo que el horno está frío.

> **Modelo mental:** El lazo **4–20 mA** resuelve ambos problemas a la vez: la corriente es idéntica en todo el cable sin importar su longitud, y **4 mA es el cero real** para que **0 mA signifique alarma inmediata de cable roto**.

#### Cómo funciona

La fórmula de escalado lineal desde corriente \(I\) (entre 4 y 20 mA) a una variable física \([Y_{\min}, Y_{\max}]\) es \(Y = Y_{\min} + \frac{I - 4}{16}(Y_{\max} - Y_{\min})\). En el circuito de mando de un **motor trifásico** (como el diagrama de tu captura), el botón de **Paro / Emergencia** siempre se cablea **Normalmente Cerrado (NC)** en serie con la bobina del contactor KM1, el botón de **Arranque (NO)** se enclava con un contacto auxiliar KM1 en paralelo, y el contacto **95–96 del relé térmico** corta el mando si hay sobrecarga.

\[
Y = Y_{\min} + \frac{I_{\text{mA}} - 4}{16}\left(Y_{\max} - Y_{\min}\right), \qquad I < 3.6\text{ mA} \implies \text{FALLA SENSOR}
\]

```mermaid
flowchart LR
  Em["Paro Emergencia (NC)"] --> Term["Relé Térmico 95-96 (NC)"]
  Term --> Start["Arranque (NO) || Aux KM1"]
  Start --> Coil["Bobina Contactor KM1 -> Motor 3φ"]
```


> **En 60 segundos:** 4 mA = mínimo real, 20 mA = máximo, < 3.6 mA = falla de lazo. En motores trifásicos: paro NC + térmico NC + enclavamiento auxiliar KM1.

> **Sí vs No:**
> - **Sí:** Cablear siempre seguridades, paros de emergencia y térmicos como contactos Normalmente Cerrados (NC) para diseño *fail-safe*.
> - **No:** Usar un contacto Normalmente Abierto (NO) para el botón de paro de emergencia: si se corta el cable, ¡el botón dejaría de detener la máquina!

> **Predice antes de ejecutar:** Un transmisor de presión 4–20 mA calibrado de 0 a 10 bar entrega \(12\text{ mA}\). ¿Qué presión está midiendo?
>
> **Respuesta:** \(12\text{ mA}\) es exactamente el 50 % del rango (\((12-4)/16 = 0.5\)) \(\implies \mathbf{5.0\text{ bar}}\).

> **Trampa común:** Olvidar que en un lazo 4–20 mA el span (amplitud) es **16 mA** (20 − 4), no 20 mA.

#### Glosario del tema
- **Cero vivo (4 mA):** Nivel mínimo no nulo que permite distinguir una medida de 0 % de una rotura de cable (0 mA).
- **Enclavamiento (Retención):** Contacto auxiliar del propio contactor en paralelo con el pulsador de marcha para mantener el motor encendido al soltar el botón.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/09_sensores_motores.py` · Comando de verificación: `python3 src/09_sensores_motores.py`.

**Paso 1 — Crea y ejecuta `src/09_sensores_motores.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/09_sensores_motores.py
def leer_4_20ma(i_ma: float, ymin=0.0, ymax=150.0):
    if i_ma < 3.6: return "ALARMA: cable roto / falla sensor"
    if i_ma > 20.5: return "ALARMA: sobre-rango / cortocircuito"
    val = ymin + ((i_ma - 4.0) / 16.0) * (ymax - ymin)
    return f"{val:.2f} °C"

for m in [0.0, 4.0, 12.0, 16.0, 20.0]:
    print(f"I = {m:4.1f} mA -> {leer_4_20ma(m)}")
EOF
python3 src/09_sensores_motores.py
```

#### Ejercicio verificable 1

Ejecuta `src/09_sensores_motores.py`. ¿Qué temperatura corresponde a `16.0 mA` en un rango 0–150 °C y qué devuelve `0.0 mA`?

**Respuesta esperada:** `16.0 mA -> 112.50 °C` (75 % del span) y `0.0 mA -> ALARMA: cable roto / falla sensor`.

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
| **1** | 4–20 mA para 0–100 °C con \(I = 8\text{ mA}\) | \(25\,^\circ\text{C}\) |
| **2** | 4–20 mA para 0–200 bar con \(I = 20\text{ mA}\) | \(200\text{ bar}\) |
| **3** | Corriente que corresponde al 50 % del rango 4–20 mA | \(12\text{ mA}\) |
| **4** | Tipo de contacto del pulsador de paro de emergencia | Normalmente Cerrado (NC) |
| **5** | ¿Qué equipo permite regular suavemente la velocidad de un motor trifásico? | Variador de frecuencia (VFD) |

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
printf -- "- [Módulo 8] %s | Artefacto: src/09_sensores_motores.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué un inversor de giro de motor trifásico (KM1 horario / KM2 antihorario) exige enclavamiento cruzado con contactos NC?

**Respuesta esperada:** Para impedir físicamente que KM1 y KM2 se cierren a la vez, lo cual provocaría un cortocircuito directo entre dos fases de potencia.

</details>

## Bibliografía recomendada para profundizar
- **Automatización Industrial** — Cap. 2–3 (Sensores 4–20 mA, contactores y accionamiento de motores).
- **Instrumentación Industrial (8ª ed.)** — Antonio Creus Solé, Cap. 1–2.

> **Hacia dónde vamos:** Ahora diseñarás secuencias industriales complejas sin enredos en el [Módulo 9: Automatización con GRAFCET](/curso/senales-sistemas/9).
