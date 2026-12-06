# Módulo 0: Electricidad desde cero: carga, voltaje, corriente, potencia, Ley de Ohm y entorno

> **De dónde venimos:** Empiezas **Circuitos y Electrónica** sin asumir conocimientos previos de electricidad. Instalarás Python 3 y dominarás voltaje, corriente, resistencia, potencia y prefijos SI.

## Objetivos de aprendizaje
- Instalar Python 3 en Windows, macOS o Linux y preparar `~/labs/circuitos-electronica/aurora-elec`.
- Aplicar la Ley de Ohm (\(V = I\cdot R\)) y potencia (\(P = V\cdot I = I^2R = V^2/R\)).
- Convertir con agilidad prefijos de ingeniería (\(\mu, \text{m}, \text{k}, \text{M}\)).

## Aprende construyendo

### Tema 1: Voltaje, corriente, potencia, Ley de Ohm y simulador en vivo · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes memorizan el triángulo V-I-R pero queman resistencias reales por olvidar calcular la potencia disipada o por confundir mA con A.

> **Modelo mental:** Piensa en una tubería de agua: **Voltaje (V)** es la presión de la bomba, **Corriente (I)** es el caudal que fluye y **Resistencia (R)** es el estrechamiento de la tubería.

#### Cómo funciona

La Ley de Ohm relaciona linealmente tensión y corriente en un resistor ideal: \(V = I R\). La potencia absorbida (calor disipado) es \(P = V I = I^2 R = V^2 / R\). Atajo de oro: \(\text{V} / \text{k}\Omega = \text{mA}\) y \(\text{V} / \text{M}\Omega = \mu\text{A}\).

\[
V = I \cdot R, \qquad P = V \cdot I = I^2 R = \frac{V^2}{R}
\]

```mermaid
flowchart LR
  V["Voltaje V (presión)"] --> R["Resistencia R (oposición)"]
  R --> I["Corriente I = V / R (caudal)"]
  V & I --> P["Potencia P = V·I (Watts)"]
```

| Sistema Operativo | Comando oficial de instalación | Verificación inmediata |
|---|---|---|
| **Windows 11/10** (PowerShell) | `winget install -e --id Python.Python.3.12` | `python --version` |
| **macOS** (Terminal + Homebrew) | `brew install python` | `python3 --version` |
| **Linux** (Ubuntu / Debian) | `sudo apt update && sudo apt install -y python3 python3-venv python3-pip` | `python3 --version` |

> **Solución rápida de `PATH`:** si tras instalar Python la terminal no reconoce `python3`, abre una nueva terminal y comprueba la ruta de instalación en tu `PATH`.

[Simulador Interactivo: Ley de Ohm y Divisor de Voltaje en vivo](/visuals/temas/ingenieria/circuitos-dc-ac-lab.html)

> **En 60 segundos:** \(V = IR\), \(P = VI\). Atajo: \(\text{V}/\text{k}\Omega = \text{mA}\); verifica siempre que \(P\) no supere el vataje de tu resistor (ej. 0.25 W).

> **Sí vs No:**
> - **Sí:** Pasar todo a unidades SI base (V, A, Ω) o usar el atajo consistente V / kΩ = mA.
> - **No:** Conectar una resistencia estándar de 1/4 W (0.25 W) si tu cálculo indica que disipará 1.2 W.

> **Predice antes de ejecutar:** Una resistencia de \(1\text{ k}\Omega\) se conecta a \(12\text{ V}\). ¿Cuánta corriente circula y cuánta potencia disipa?
>
> **Respuesta:** \(I = 12\text{ V} / 1\text{ k}\Omega = 12\text{ mA}\), \(P = 12\text{ V} \times 12\text{ mA} = 144\text{ mW} = 0.144\text{ W}\) (segura para resistor de 0.25 W).

> **Trampa común:** Olvidar que la corriente fluye *a través* de un elemento, mientras el voltaje se mide *entre dos puntos* (diferencia de potencial).

#### Glosario del tema
- **Voltaje (V):** Energía por unidad de carga (Joules/Coulomb) entre dos nodos.
- **Potencia (W):** Tasa de transferencia o disipación de energía por segundo (\(1\text{ W} = 1\text{ J/s}\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/01_ohm_potencia.py` · Comando de verificación: `python3 src/01_ohm_potencia.py`.

**Paso 1 — Crea y ejecuta `src/01_ohm_potencia.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/01_ohm_potencia.py
V, R = 12.0, 2000.0
I = V / R
P = V * I
print(f"V={V} V, R={R/1000:.1f} kΩ -> I={I*1000:.2f} mA, P={P*1000:.1f} mW")
EOF
python3 src/01_ohm_potencia.py
```

#### Ejercicio verificable 1

Calcula corriente y potencia en una resistencia de \(470\,\Omega\) conectada a \(9\text{ V}\).

**Respuesta esperada:** \(I \approx 19.15\text{ mA}\) y \(P \approx 172.3\text{ mW}\).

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
| **1** | \(V=10\text{ V}, R=2\text{ k}\Omega \implies I, P\) | \(I = 5\text{ mA}, P = 50\text{ mW}\) |
| **2** | \(I=20\text{ mA}, R=330\,\Omega \implies V\) | \(V = 6.6\text{ V}\) |
| **3** | \(V=5\text{ V}, P=0.5\text{ W} \implies I, R\) | \(I = 100\text{ mA}, R = 50\,\Omega\) |
| **4** | Convertir \(0.00047\text{ F}\) a \(\mu\text{F}\) | \(470\,\mu\text{F}\) |
| **5** | Convertir \(150\,\mu\text{A}\) a \(\text{mA}\) | \(0.15\text{ mA}\) |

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
printf -- "- [Módulo 0] %s | Script: src/01_ohm_potencia.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué un resistor de \(100\,\Omega\) a \(12\text{ V}\) quema un componente comercial de \(0.25\text{ W}\)?

**Respuesta esperada:** Porque \(P = V^2/R = 144/100 = 1.44\text{ W}\), casi 6 veces superior a su límite de \(0.25\text{ W}\).

</details>

## Bibliografía recomendada para profundizar
- **Introducción al Análisis de Circuitos (12ª ed.)** — Robert L. Boylestad, Cap. 1–4.
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 1–2.

> **Hacia dónde vamos:** Ahora conectarás resistencias en cadena en el [Módulo 1: Circuitos en serie y divisor de voltaje](/curso/circuitos-electronica/1).
