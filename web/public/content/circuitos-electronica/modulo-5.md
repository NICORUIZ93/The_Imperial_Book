# Módulo 5: Capacitores y respuesta transitoria RC de primer orden

> **De dónde venimos:** Dominas circuitos DC resistivos. Ahora introduces el capacitor, elemento que almacena energía y hace que los voltajes evolucionen en el tiempo.

## Objetivos de aprendizaje
- Aplicar \(i_C = C \frac{dv_C}{dt}\), energía \(E = \frac{1}{2}CV^2\) y continuidad del voltaje del capacitor.
- Usar la fórmula universal de primer orden con constante \(\tau = R_{th} C\).
- Simular la carga RC en vivo en el simulador interactivo.

## Aprende construyendo

### Tema 1: Capacitor, constante de tiempo τ = RC y fórmula universal · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Cuando cierras un interruptor, el voltaje en un condensador NO salta instantáneamente: tarda aproximadamente \(5\tau\) en estabilizarse.

> **Modelo mental:** Un capacitor es un tanque de agua elástico: en DC constante (\(t \to \infty\)) ya está lleno y no deja pasar corriente (**circuito abierto**); al cambiar la presión, su nivel no puede teletransportarse (\(v_C(0^+) = v_C(0^-)\)).

#### Cómo funciona

Cualquier circuito RC con una sola constante de tiempo obedece la **fórmula universal de 3 pasos**: 1) halla \(v_C(0^-)\) justo antes del interruptor (capacitor abierto), 2) halla \(v_C(\infty)\) mucho después (capacitor abierto), 3) halla \(R_{th}\) vista por el capacitor para \(t > 0\) y calcula \(\tau = R_{th} C\).

\[
v_C(t) = v_C(\infty) + \left[v_C(0) - v_C(\infty)\right]e^{-t/\tau}, \qquad \tau = R_{th} C
\]

```mermaid
flowchart LR
  S1["1. Hallar vC(0⁻) (C abierto)"] --> S2["2. Hallar vC(∞) (C abierto)"]
  S2 --> S3["3. Hallar Rth vista por C -> τ = Rth·C"]
  S3 --> S4["Sustituir en vC(t) universal"]
```

[Simulador Interactivo: Carga de Capacitor RC (Pestaña 3)](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

> **En 60 segundos:** En DC estable el capacitor es circuito abierto; \(v_C\) nunca salta; en \(1\tau\) carga 63.2 % y en \(5\tau\) llega al 99.3 %.

> **Sí vs No:**
> - **Sí:** Hallar siempre \(R_{th}\) con la configuración del circuito **después** de conmutar (\(t > 0\)).
> - **No:** Suponer que la corriente \(i_C(t)\) es continua: el voltaje \(v_C\) es continuo, pero la corriente sí puede saltar al cerrar el interruptor.

> **Predice antes de ejecutar:** Un circuito RC con \(R = 10\text{ k}\Omega\) y \(C = 100\,\mu\text{F}\) se conecta a \(10\text{ V}\) estando descargado. ¿Cuánto vale \(v_C\) en \(t = 1\text{ s}\)?
>
> **Respuesta:** \(\tau = (10^4)(10^{-4}) = 1\text{ s}\). En \(t = 1\tau\), \(v_C(1) = 10(1 - e^{-1}) = 6.32\text{ V}\).

> **Trampa común:** Olvidar que capacitores en **paralelo** se suman (\(C_{eq} = C_1 + C_2\)) y en **serie** se combinan como resistencias en paralelo (¡al revés que las resistencias!).

#### Glosario del tema
- **Constante de tiempo (τ):** Producto \(R_{th} C\) en segundos que define la rapidez de carga o descarga.
- **Régimen permanente DC:** Estado alcanzado cuando \(t \to \infty\) donde derivadas valen 0 y el capacitor actúa como circuito abierto.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/06_rc_transitorio.py` · Comando de verificación: `python3 src/06_rc_transitorio.py`.

**Paso 1 — Crea y ejecuta `src/06_rc_transitorio.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/06_rc_transitorio.py
import math
V0, R, C = 10.0, 10e3, 100e-6
tau = R * C
for k in [0, 1, 2, 3, 5]:
    t = k * tau
    vc = V0 * (1 - math.exp(-t / tau))
    print(f"t = {k}*tau ({t:.1f} s) -> vC = {vc:.3f} V ({vc/V0*100:.1f}%)")
EOF
python3 src/06_rc_transitorio.py
```

#### Ejercicio verificable 1

Un capacitor de \(47\,\mu\text{F}\) cargado a \(12\text{ V}\) se descarga a través de \(10\text{ k}\Omega\). Calcula \(\tau\) y \(v_C(0.47\text{ s})\).

**Respuesta esperada:** \(\tau = 0.47\text{ s}\), \(v_C(0.47) = 12 e^{-1} = 4.415\text{ V}\).

</details>

### Tema 2: Batería de agilidad y verificación de ingeniería · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Resolver circuitos y electrónica con fluidez exige dominar unidades (\(\mu\text{A}, \text{mA}, \text{k}\Omega, \mu\text{F}\)) y reconocer la ecuación correcta sin titubear.

> **Modelo mental:** Cada ejercicio resuelto a mano y verificado con Python entrena tu intuición física: antes de mirar el número exacto, estima siempre si debe dar voltios, miliamperios o microamperios.

#### Cómo funciona

Trabaja estos 5 ejercicios graduados a mano y verifica tus resultados. Si fallas en prefijos o signos, anota la causa en tu bitácora y repite el ejercicio al día siguiente.

| # | Problema de agilidad | Solución verificada |
|---|---|---|
| **1** | \(R=2\text{ k}\Omega, C=50\,\mu\text{F} \implies \tau\) | \(0.1\text{ s} = 100\text{ ms}\) |
| **2** | Capacitores \(10\,\mu\text{F}\) y \(20\,\mu\text{F}\) en paralelo | \(30\,\mu\text{F}\) |
| **3** | Capacitores \(10\,\mu\text{F}\) y \(10\,\mu\text{F}\) en serie | \(5\,\mu\text{F}\) |
| **4** | Energía en \(100\,\mu\text{F}\) a \(10\text{ V}\) | \(\frac{1}{2}(10^{-4})(100) = 5\text{ mJ}\) |
| **5** | Comportamiento de C en DC estable | Circuito abierto (\(i_C = 0\)) |

> **En 60 segundos:** Verifica siempre unidades SI (\(\text{V}, \text{A}, \Omega, \text{F}, \text{H}\)) y haz un balance de potencia o prueba de límites para detectar errores en segundos.

> **Trampa común:** Mezclar \(\text{k}\Omega\) directamente con \(\text{A}\) sin pasar a \(\Omega\) (o recordar el atajo: \(\text{V} / \text{k}\Omega = \text{mA}\)).

#### Glosario del tema
- **Atajo de unidades:** Voltios divididos entre kiloohmios producen directamente miliamperios (\(\text{V}/\text{k}\Omega = \text{mA}\)).
- **Verificación física:** Comprobación de que voltajes y corrientes están dentro de los límites de la fuente de alimentación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que actualizas ahora: `docs/bitacora-circuitos.md` · Comando de verificación: `tail -n 5 docs/bitacora-circuitos.md`.

**Paso 1 — Registra el cierre verificado de este módulo en tu bitácora:**
```bash
cd ~/labs/circuitos-electronica/aurora-elec
printf -- "- [Módulo 5] %s | Script: src/06_rc_transitorio.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué es peligroso tocar un capacitor grande de fuente de alimentación recién desconectada de la red?

**Respuesta esperada:** Porque conserva energía almacenada \(\frac{1}{2}CV^2\) a alto voltaje hasta que se descarga a través de una resistencia de sangrado.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 6–7 (Capacitores y circuitos de 1.º orden).

> **Hacia dónde vamos:** Ahora estudias la pareja dual del capacitor y el problema real RL de tus capturas en el [Módulo 6: Transitorios RL y RLC](/curso/circuitos-electronica/6).
