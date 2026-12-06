# Módulo 10: Respuesta en frecuencia, resonancia RLC, filtros pasivos y dominio s

> **De dónde venimos:** Dominas circuitos AC a una frecuencia fija. Ahora haces barrido sobre TODAS las frecuencias: filtros, resonancia y funciones de transferencia \(H(s)\).

## Objetivos de aprendizaje
- Escribir la función de transferencia \(H(s)\) usando impedancias \(R, sL, 1/(sC)\).
- Diseñar filtros RC pasa-bajos con frecuencia de corte \(f_c = \frac{1}{2\pi RC}\) (−3 dB).
- Calcular frecuencia de resonancia \(f_0 = \frac{1}{2\pi\sqrt{LC}}\), factor \(Q\) y ancho de banda.

## Aprende construyendo

### Tema 1: H(s), filtros RC pasa-bajos y resonancia RLC · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un sensor llega contaminado con ruido de 60 Hz o alta frecuencia: necesitas diseñar un filtro que deje pasar la señal útil y elimine el ruido con precisión matemática.

> **Modelo mental:** Un filtro es un colador de frecuencias: un **pasa-bajos RC** deja pasar frecuencias lentas y envía las rápidas a tierra a través del capacitor; un **RLC en resonancia** sintoniza una única frecuencia como una radio.

#### Cómo funciona

Reemplaza \(j\omega\) por la variable compleja \(s\): \(Z_L = sL\), \(Z_C = 1/(sC)\). En un divisor RC pasa-bajos, \(H(s) = \frac{1/(sC)}{R + 1/(sC)} = \frac{1}{RCs + 1}\). Su frecuencia de corte es \(f_c = \frac{1}{2\pi RC}\), donde la amplitud cae a \(0.707\) (**−3 dB**) y la fase vale **−45°**. En un RLC serie, en \(f_0 = \frac{1}{2\pi\sqrt{LC}}\) se anulan \(X_L\) y \(X_C\).

\[
H_{RC}(s) = \frac{1}{RCs + 1}, \qquad f_c = \frac{1}{2\pi RC}, \qquad f_0 = \frac{1}{2\pi\sqrt{LC}}
\]

```mermaid
flowchart LR
  In["Señal + Ruido HF"] --> RC["Filtro RC: H(s) = 1 / (RCs + 1)"]
  RC --> Out["f < fc pasa (0 dB) · f > fc cae -20 dB/década"]
```


> **En 60 segundos:** Dominio \(s\): \(R, sL, 1/(sC)\). Filtro RC corta en \(f_c = 1/(2\pi RC)\) (−3 dB, −45°) y atenúa −20 dB/década. Resonancia RLC en \(f_0 = 1/(2\pi\sqrt{LC})\).

> **Sí vs No:**
> - **Sí:** Comprobar los límites extremos \(\omega \to 0\) (DC) y \(\omega \to \infty\) para saber en 2 segundos si un filtro es pasa-bajos o pasa-altos.
> - **No:** Olvidar el factor \(2\pi\) al convertir entre \(\omega_c\) (rad/s) y \(f_c\) (Hz).

> **Predice antes de ejecutar:** Para un filtro RC pasa-bajos con \(R = 1.59\text{ k}\Omega\) y \(C = 100\text{ nF}\), ¿cuál es su frecuencia de corte \(f_c\)?
>
> **Respuesta:** \(f_c = \frac{1}{2\pi (1590)(10^{-7})} \approx 1000\text{ Hz} = 1\text{ kHz}\).

> **Trampa común:** Conectar directamente una carga de baja resistencia a la salida de un filtro RC pasivo: altera \(R_{th}\) y mueve la frecuencia de corte.

#### Glosario del tema
- **Frecuencia de corte (-3 dB):** Frecuencia donde la potencia de salida cae a la mitad (amplitud \(0.707\)).
- **Factor de calidad (Q):** Medida de selectividad de un circuito resonante: \(Q = f_0 / \text{BW}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/11_filtros_s.py` · Comando de verificación: `python3 src/11_filtros_s.py`.

**Paso 1 — Crea y ejecuta `src/11_filtros_s.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/11_filtros_s.py
import math
R, C = 1590.0, 100e-9
fc = 1 / (2 * math.pi * R * C)
print(f"Filtro RC -> fc = {fc:.1f} Hz")
for f in [100, fc, 10*fc]:
    mag = 1 / math.sqrt(1 + (f/fc)**2)
    print(f"  f={f:7.1f} Hz -> |H|={mag:.3f} ({20*math.log10(mag):+6.2f} dB)")
EOF
python3 src/11_filtros_s.py
```

#### Ejercicio verificable 1

Calcula \(f_0\) y \(Q\) de un RLC serie con \(R = 20\,\Omega, L = 10\text{ mH}, C = 10\,\mu\text{F}\).

**Respuesta esperada:** \(f_0 \approx 503.3\text{ Hz}\) y \(Q = \frac{1}{R}\sqrt{\frac{L}{C}} = 1.58\).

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
| **1** | \(H(s)\) de un divisor \(R\) arriba y \(C\) abajo | \(\frac{1}{RCs + 1}\) |
| **2** | \(H(s)\) de un divisor \(C\) arriba y \(R\) abajo | \(\frac{RCs}{RCs + 1}\) (pasa-altos) |
| **3** | Pendiente de atenuación de un filtro de 1.º orden | \(-20\text{ dB/década}\) |
| **4** | Fase de un pasa-bajos RC justo en \(f = f_c\) | \(-45^\circ\) |
| **5** | Ancho de banda si \(f_0 = 1000\text{ Hz}\) y \(Q = 20\) | \(\text{BW} = 50\text{ Hz}\) |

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
printf -- "- [Módulo 10] %s | Script: src/11_filtros_s.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Cuál es el polo exacto en el plano \(s\) de \(H(s) = \frac{1}{RCs + 1}\)?

**Respuesta esperada:** \(s = -\frac{1}{RC} = -\omega_c\) (en el semiplano izquierdo real: siempre estable).

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 14 (Respuesta en frecuencia).

> **Hacia dónde vamos:** Ahora das el salto de componentes pasivos a semiconductores activos en el [Módulo 11: Diodos, rectificadores y Zener](/curso/circuitos-electronica/11).
