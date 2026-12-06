# Módulo 6: Inductores, transitorios RL y circuitos RLC de segundo orden

> **De dónde venimos:** Dominas transitorios RC. Ahora agregas inductores (bobinas), resuelves un problema real de conmutación RL y das el salto a los sistemas oscilatorios RLC.

## Objetivos de aprendizaje
- Aplicar \(v_L = L\frac{di_L}{dt}\), continuidad de \(i_L(t)\) y constante \(\tau = L/R_{th}\).
- Resolver paso a paso el circuito RL transitorio con conmutador en \(t=0\) (Enginerdmath #1995).
- Clasificar circuitos RLC serie en sobreamortiguado, crítico y subamortiguado.

## Aprende construyendo

### Tema 1: Inductores, transitorio RL real y clasificación RLC · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Al desconectar una bobina o relé, la corriente quiere seguir fluyendo y genera un pico de voltaje destructivo (\(v = L\frac{di}{dt}\)) si no se protege con un diodo.

> **Modelo mental:** El inductor es un volante de inercia pesado: en DC estable es un cable ideal (**cortocircuito**, \(v_L = 0\)), y se opone a cambios bruscos de **corriente** (\(i_L(0^+) = i_L(0^-)\)).

#### Cómo funciona

Para cualquier circuito RL de primer orden: 1) halla \(i_L(0^-)\) con la bobina en cortocircuito, 2) halla \(i_L(\infty)\) para \(t > 0\), 3) halla \(\tau = L / R_{th}\). En un circuito **RLC serie**, la ecuación característica es \(s^2 + \frac{R}{L}s + \frac{1}{LC} = 0\), con \(\alpha = \frac{R}{2L}\) y \(\omega_0 = \frac{1}{\sqrt{LC}}\): si \(\alpha < \omega_0\), oscila (subamortiguado).

\[
i_L(t) = i_L(\infty) + \left[i_L(0) - i_L(\infty)\right]e^{-t/(L/R_{th})}, \qquad \alpha = \frac{R}{2L}, \quad \omega_0 = \frac{1}{\sqrt{LC}}
\]

```mermaid
flowchart LR
  RLC["RLC serie: α = R/(2L), ω0 = 1/√(LC)"] --> C1{"Comparar α vs ω0"}
  C1 -->|"α > ω0"| Over["Sobreamortiguado (2 polos reales)"]
  C1 -->|"α = ω0"| Crit["Críticamente amortiguado"]
  C1 -->|"α < ω0"| Under["Subamortiguado (polos complejos, oscila)"]
```


> **En 60 segundos:** Inductor en DC estable = cortocircuito; \(i_L\) es continua; \(\tau = L/R_{th}\). En RLC serie, \(\alpha < \omega_0\) produce oscilación.

> **Sí vs No:**
> - **Sí:** Calcular \(v_o(t)\) en un transitorio RL siempre después de encontrar primero la variable continua \(i_L(t)\).
> - **No:** Suponer que el voltaje sobre el inductor es continuo al abrir o cerrar un interruptor.

> **Predice antes de ejecutar:** En un circuito RL con \(i_L(0^-) = 2\text{ A}\), \(L = 0.5\text{ H}\), y para \(t \ge 0\) la bobina se descarga sobre \(R_{th} = 10\,\Omega\) (con salida \(v_o\) sobre una resistencia de \(4\,\Omega\) en serie), ¿cuánto vale \(v_o(t)\)?
>
> **Respuesta:** \(\tau = 0.5/10 = 0.05\text{ s}\), \(i_L(t) = 2e^{-20t}\text{ A}\), por lo tanto \(v_o(t) = 4 \cdot i_L(t) = 8e^{-20t}\text{ V}\) para \(t \ge 0\).

> **Trampa común:** Escribir \(\tau = R \cdot L\) por costumbre del RC: en el RL es **cociente** \(\tau = L / R_{th}\).

#### Glosario del tema
- **Inductancia (H):** Propiedad de una bobina de oponerse a cambios de corriente almacenando energía magnética \(\frac{1}{2}LI^2\).
- **Amortiguamiento crítico:** Frontera \(\alpha = \omega_0\) que regresa al equilibrio lo más rápido posible sin oscilar.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/07_rl_rlc.py` · Comando de verificación: `python3 src/07_rl_rlc.py`.

**Paso 1 — Crea y ejecuta `src/07_rl_rlc.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/07_rl_rlc.py
import math
# Clasificador RLC serie
def clasificar_rlc(R, L, C):
    alpha = R / (2 * L)
    w0 = 1 / math.sqrt(L * C)
    tipo = "SOBREAMORTIGUADO" if alpha > w0 else ("CRÍTICO" if abs(alpha-w0)<1e-6 else "SUBAMORTIGUADO")
    print(f"R={R}Ω, L={L*1e3}mH, C={C*1e6}µF -> α={alpha:.1f}, ω0={w0:.1f} -> {tipo}")

clasificar_rlc(20, 10e-3, 10e-6)
clasificar_rlc(100, 10e-3, 10e-6)
EOF
python3 src/07_rl_rlc.py
```

#### Ejercicio verificable 1

Ejecuta `src/07_rl_rlc.py` y verifica qué valor de \(R\) hace críticamente amortiguado a \(L=10\text{ mH}, C=10\,\mu\text{F}\).

**Respuesta esperada:** \(R_{crit} = 2\sqrt{L/C} = 2\sqrt{1000} \approx 63.25\,\Omega\).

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
| **1** | \(L=200\text{ mH}, R=100\,\Omega \implies \tau\) | \(2\text{ ms}\) |
| **2** | Comportamiento de L en DC estable | Cortocircuito (\(v_L = 0\)) |
| **3** | Inductores \(4\text{ mH}\) y \(6\text{ mH}\) en serie | \(10\text{ mH}\) |
| **4** | Energía en \(L=2\text{ H}\) con \(I=3\text{ A}\) | \(\frac{1}{2}(2)(9) = 9\text{ J}\) |
| **5** | RLC con \(R=10\,\Omega, L=1\text{ H}, C=0.04\text{ F}\) | \(\alpha=5, \omega_0=5 \implies\) crítico |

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
printf -- "- [Módulo 6] %s | Script: src/07_rl_rlc.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Qué paralelo directo tiene la ecuación característica de un RLC serie con Control 1?

**Respuesta esperada:** Tiene exactamente la forma estándar de segundo orden \(s^2 + 2\zeta\omega_n s + \omega_n^2 = 0\) con \(\zeta = \alpha/\omega_0\).

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 7–8 (Circuitos RL y RLC de 2.º orden).

> **Hacia dónde vamos:** Ahora das el paso a la corriente alterna y el electromagnetismo en el [Módulo 7: AC, valor eficaz RMS y Biot-Savart](/curso/circuitos-electronica/7).
