# Módulo 4: Teoremas de red: superposición, Thévenin, Norton y máxima transferencia

> **De dónde venimos:** Dominas nodos y mallas. Ahora aprenderás a resumir cualquier red lineal enorme en una sola fuente y una resistencia equivalente.

## Objetivos de aprendizaje
- Aplicar superposición apagando fuentes independientes una por una.
- Calcular el equivalente de Thévenin (\(V_{th}, R_{th}\)) y Norton (\(I_N, R_N\)).
- Determinar la carga óptima \(R_L = R_{th}\) para máxima transferencia de potencia.

## Aprende construyendo

### Tema 1: Superposición, Thévenin/Norton y máxima transferencia de potencia · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Si quieres probar 5 cargas distintas \(R_L\) en un circuito complejo, resolver todo el circuito 5 veces es un desperdicio; con Thévenin lo resuelves una sola vez.

> **Modelo mental:** Thévenin mete toda la red compleja dentro de una caja con dos bornes: desde afuera se comporta idénticamente a una batería \(V_{th}\) en serie con una resistencia \(R_{th}\).

#### Cómo funciona

Para hallar Thévenin en los bornes \(a\text{–}b\): 1) retira \(R_L\) y calcula el voltaje de circuito abierto \(V_{th} = V_{ab}\); 2) apaga todas las fuentes independientes (**fuente de voltaje → cortocircuito**, **fuente de corriente → circuito abierto**) y halla la resistencia vista desde \(a\text{–}b\) (\(R_{th}\)). Norton equivale a \(I_N = V_{th}/R_{th}\) en paralelo con \(R_{th}\). La máxima potencia ocurre en \(R_L = R_{th}\) y vale \(P_{max} = \frac{V_{th}^2}{4 R_{th}}\).

\[
I_N = \frac{V_{th}}{R_{th}}, \qquad P_{\max} = \frac{V_{th}^2}{4 R_{th}} \; (\text{cuando } R_L = R_{th})
\]

```mermaid
flowchart LR
  Net["Red lineal compleja"] --> Th["Thévenin: Vth en serie con Rth"]
  Th <-->|"Vth = In·Rth"| Nor["Norton: In en paralelo con Rth"]
  Th --> Max["Máxima potencia en RL = Rth"]
```


> **En 60 segundos:** Apagar fuente de V = corto; apagar fuente de I = abierto. Máxima potencia en \(R_L = R_{th}\) con eficiencia del 50 %.

> **Sí vs No:**
> - **Sí:** Usar superposición SOLO para voltajes y corrientes (lineales), y calcular la potencia al final con el resultado total.
> - **No:** Sumar potencias individuales de superposición: \(P = I^2 R\) es cuadrática, nunca se superpone.

> **Predice antes de ejecutar:** Un divisor de \(12\text{ V}\) con \(R_1 = 6\,\Omega\) y \(R_2 = 3\,\Omega\) alimenta bornes \(a\text{–}b\) sobre \(R_2\). ¿Cuánto valen \(V_{th}\) y \(R_{th}\)?
>
> **Respuesta:** \(V_{th} = 12\cdot\frac{3}{9} = 4\text{ V}\); al cortocircuitar la fuente de 12 V quedan \(6\,\Omega \parallel 3\,\Omega = 2\,\Omega = R_{th}\).

> **Trampa común:** Cortocircuitar una fuente de corriente al apagarla (debe quedar en **circuito abierto**).

#### Glosario del tema
- **Voltaje de Thévenin (Vth):** Voltaje medido en los terminales de salida sin carga conectada (circuito abierto).
- **Transferencia máxima:** Condición \(R_L = R_{th}\) donde la carga recibe la mayor potencia posible de una fuente fija.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/05_thevenin.py` · Comando de verificación: `python3 src/05_thevenin.py`.

**Paso 1 — Crea y ejecuta `src/05_thevenin.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/05_thevenin.py
Vth, Rth = 4.0, 2.0
Pmax = Vth**2 / (4 * Rth)
for RL in [1.0, 2.0, 4.0]:
    I = Vth / (Rth + RL)
    print(f"RL={RL:.1f} Ω -> P_RL = {I**2 * RL:.3f} W")
print(f"Máxima teórica en RL=Rth={Rth} Ω: Pmax = {Pmax:.3f} W")
EOF
python3 src/05_thevenin.py
```

#### Ejercicio verificable 1

Comprueba en `src/05_thevenin.py` que \(R_L = 2\,\Omega\) entrega exactamente \(2.000\text{ W}\), más que \(1\,\Omega\) o \(4\,\Omega\).

**Respuesta esperada:** \(1\,\Omega \to 1.778\text{ W}\), \(2\,\Omega \to 2.000\text{ W}\) (máximo), \(4\,\Omega \to 1.778\text{ W}\).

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
| **1** | Apagar fuente de 10 V | Cortocircuito (cable directo) |
| **2** | Apagar fuente de 2 A | Circuito abierto |
| **3** | Thévenin \(V_{th}=10\text{ V}, R_{th}=5\,\Omega\) → Norton | \(I_N = 2\text{ A}\) en paralelo con \(5\,\Omega\) |
| **4** | \(P_{max}\) para \(V_{th}=10\text{ V}, R_{th}=5\,\Omega\) | \(100/20 = 5\text{ W}\) |
| **5** | ¿Se puede usar superposición para sumar potencias? | No, solo voltajes y corrientes |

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
printf -- "- [Módulo 4] %s | Script: src/05_thevenin.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué las centrales eléctricas NO operan en condición de máxima transferencia (\(R_L = R_{th}\))?

**Respuesta esperada:** Porque la eficiencia sería solo del 50 % (la mitad de la energía se quemaría dentro del generador); buscan \(R_{th} \ll R_L\) para superar el 95 % de eficiencia.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 4 (Teoremas de circuitos).

> **Hacia dónde vamos:** Ahora el tiempo entra en juego: en el [Módulo 5: Capacitores y transitorios RC](/curso/circuitos-electronica/5) estudiarás respuestas exponenciales reales.
