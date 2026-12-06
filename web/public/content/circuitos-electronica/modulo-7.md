# Módulo 7: Corriente alterna (AC): senoidales, fase, valor eficaz (RMS) y electromagnetismo

> **De dónde venimos:** Dominas circuitos DC y transitorios. Ahora entras al mundo de la red eléctrica y las señales alternas (AC), más la conexión física con campos magnéticos.

## Objetivos de aprendizaje
- Calcular valor eficaz (RMS), valor pico y pico a pico de cualquier senoidal.
- Interpretar adelanto y atraso de fase entre voltaje y corriente.
- Resolver el ejemplo electromagnético real de la Ley de Biot-Savart (\(I = 12\text{ A}, R = 2\text{ cm}\)).

## Aprende construyendo

### Tema 1: Senoidales, valor eficaz RMS y campo magnético (Biot-Savart) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** El enchufe dice "120 V", pero si diseñas un rectificador esperando 120 V de pico, el capacitor de 160 V explota porque el pico real es \(120\sqrt{2} \approx 170\text{ V}\).

> **Modelo mental:** El **valor RMS** es el voltaje DC equivalente que produciría exactamente el mismo calor en una resistencia. Para una senoidal pura siempre vale \(V_{rms} = V_p / \sqrt{2}\).

#### Cómo funciona

Una señal alterna se escribe \(v(t) = V_p \cos(\omega t + \phi)\). Por otra parte, toda corriente eléctrica crea un campo magnético a su alrededor; para un conductor rectilíneo largo, la **Ley de Biot-Savart** (o Ampère) da \(B = \frac{\mu_0 I}{2\pi R}\), con \(\mu_0 = 4\pi \times 10^{-7}\text{ T}\cdot\text{m/A}\).

\[
V_{\text{rms}} = \frac{V_p}{\sqrt{2}}, \qquad B = \frac{\mu_0 I}{2\pi R}
\]

```mermaid
flowchart LR
  RMS["Red 120 Vrms (60 Hz)"] --> Peak["Pico Vp = 120·√2 ≈ 169.7 V"]
  Peak --> Vpp["Pico-Pico Vpp ≈ 339.4 V"]
  Curr["Cable I = 12 A, R = 2 cm"] --> Mag["Campo B = μ₀I/(2πR) = 120 µT"]
```


> **En 60 segundos:** \(V_p = V_{rms}\sqrt{2}\). Un alambre largo con corriente \(I\) genera a distancia \(R\) un campo magnético \(B = \frac{\mu_0 I}{2\pi R}\).

> **Sí vs No:**
> - **Sí:** Dimensionar siempre el aislamiento de diodos y capacitores de red con el valor **pico** \(V_p\) más margen de seguridad (≥ 250 V para red 120 Vrms).
> - **No:** Aplicar \(V_p / \sqrt{2}\) a una onda cuadrada o triangular (esa fórmula solo vale para senoidales puras).

> **Predice antes de ejecutar:** En el ejemplo real de Biot-Savart con \(I = 12\text{ A}\) a \(R = 2\text{ cm} = 0.02\text{ m}\), ¿cuánto vale el campo magnético \(B\)?
>
> **Respuesta:** \(B = \frac{4\pi\times 10^{-7} \cdot 12}{2\pi (0.02)} = \frac{2\times 10^{-7} \cdot 12}{0.02} = 1.2 \times 10^{-4}\text{ T} = 120\,\mu\text{T}\).

> **Trampa común:** Dejar \(R = 2\text{ cm}\) sin pasar a metros (\(0.02\text{ m}\)) en la fórmula de Biot-Savart.

#### Glosario del tema
- **Valor RMS:** Raíz cuadrática media (Root Mean Square); equivale al valor DC de igual potencia térmica.
- **Ley de Biot-Savart:** Ley fundamental del electromagnetismo que calcula el campo magnético \(\mathbf{B}\) producido por una corriente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/08_ac_rms.py` · Comando de verificación: `python3 src/08_ac_rms.py`.

**Paso 1 — Crea y ejecuta `src/08_ac_rms.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/08_ac_rms.py
import math
Vrms = 120.0
Vp = Vrms * math.sqrt(2)
print(f"Red {Vrms} Vrms -> Vp = {Vp:.2f} V | Vpp = {2*Vp:.2f} V")
mu0, I, R = 4 * math.pi * 1e-7, 12.0, 0.02
B = (mu0 * I) / (2 * math.pi * R)
print(f"Biot-Savart (I=12A, R=2cm): B = {B*1e6:.1f} µT ({B:.2e} T)")
EOF
python3 src/08_ac_rms.py
```

#### Ejercicio verificable 1

Calcula \(V_p\) para una red europea de \(230\text{ V}_{rms}\) y el campo magnético de \(I = 25\text{ A}\) a \(5\text{ cm}\).

**Respuesta esperada:** \(V_p \approx 325.3\text{ V}\) y \(B = 100\,\mu\text{T}\).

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
| **1** | \(V_p = 10\text{ V} \implies V_{rms}\) | \(7.071\text{ V}\) |
| **2** | \(V_{rms} = 24\text{ V} \implies V_p\) | \(33.94\text{ V}\) |
| **3** | Valor RMS de una onda cuadrada simétrica \(\pm 5\text{ V}\) | \(5\text{ V}\) |
| **4** | Periodo de una señal de \(1\text{ kHz}\) | \(1\text{ ms}\) |
| **5** | Biot-Savart con \(I=12\text{ A}, R=2\text{ cm}\) | \(120\,\mu\text{T}\) |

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
printf -- "- [Módulo 7] %s | Script: src/08_ac_rms.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué los cables de potencia con alta corriente se trenzan (par trenzado) cerca de cables de sensores?

**Respuesta esperada:** Para que los campos magnéticos opuestos de ida y vuelta se cancelen entre sí y no induzcan ruido electromagnético en los sensores.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 9.1–9.2.
- **Física Universitaria (Sears Zemansky)** — Cap. 28 (Fuentes de campo magnético y Biot-Savart).

> **Hacia dónde vamos:** Ahora convertirás ecuaciones diferenciales AC en álgebra simple con el [Módulo 8: Fasores e impedancia compleja](/curso/circuitos-electronica/8).
