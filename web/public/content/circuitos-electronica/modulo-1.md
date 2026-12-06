# Módulo 1: Circuitos en serie y divisor de voltaje

> **De dónde venimos:** Dominas Ley de Ohm y potencia. Ahora combinas dos o más resistencias en serie y diseñas divisores de voltaje precisos.

## Objetivos de aprendizaje
- Calcular resistencia equivalente y caídas individuales en circuitos serie.
- Aplicar la fórmula del divisor de voltaje sin pasar por la corriente intermedia.
- Evaluar el efecto de carga cuando conectas una resistencia externa \(R_L\).

## Aprende construyendo

### Tema 1: Mallas serie, divisor de voltaje y efecto de carga · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Diseñas un divisor para bajar de 12 V a 5 V, conectas tu sensor o circuito y de repente el voltaje cae a 3.1 V: olvidaste el efecto de carga.

> **Modelo mental:** En serie hay un único camino para el agua: la **corriente es idéntica** en todos los elementos y el voltaje de la fuente se reparte proporcionalmente al tamaño de cada resistencia.

#### Cómo funciona

Para \(R_1\) y \(R_2\) en serie, \(R_{eq} = R_1 + R_2\) y el voltaje en \(R_2\) es \(V_{out} = V_{in}\frac{R_2}{R_1+R_2}\). Si conectas una carga \(R_L\) en paralelo con \(R_2\), la resistencia inferior baja a \(R_2 \parallel R_L\) y el voltaje de salida cae (a menos que \(R_L \gg R_2\), idealmente \(R_L \ge 10 R_2\)).

\[
R_{eq} = R_1 + R_2 + \cdots, \qquad V_{out} = V_{in} \cdot \frac{R_2}{R_1 + R_2}
\]

```mermaid
flowchart LR
  Vin["Vin = 12 V"] --> R1["R1 = 1 kΩ (cae 4 V)"]
  R1 --> Node["Nodo Vout = 8 V"]
  Node --> R2["R2 = 2 kΩ (cae 8 V)"]
  R2 --> GND["Tierra 0 V"]
```


> **En 60 segundos:** En serie: misma corriente, resistencias suman, voltajes suman \(V_{in}\). Un divisor solo sirve para señales de alta impedancia, nunca para alimentar motores.

> **Sí vs No:**
> - **Sí:** Comprobar que la suma de todas las caídas de voltaje iguala exactamente al voltaje de la fuente.
> - **No:** Usar un divisor resistivo para alimentar una carga que consume corriente variable.

> **Predice antes de ejecutar:** En un divisor con \(R_1 = 1\text{ k}\Omega, R_2 = 1\text{ k}\Omega\) y \(V_{in} = 10\text{ V}\), ¿qué pasa con \(V_{out}\) si conectas en la salida una carga \(R_L = 1\text{ k}\Omega\)?
>
> **Respuesta:** Baja de \(5\text{ V}\) a **\(3.33\text{ V}\)**, porque \(R_2 \parallel R_L = 500\,\Omega\) y \(10 \cdot \frac{500}{1500} = 3.33\text{ V}\).

> **Trampa común:** Poner \(R_1\) en el numerador del divisor cuando buscas el voltaje sobre \(R_2\).

#### Glosario del tema
- **Divisor de voltaje:** Red serie que entrega una fracción exacta del voltaje de entrada.
- **Efecto de carga:** Caída del voltaje de salida de un divisor cuando la etapa siguiente absorbe corriente significativa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/02_serie_divisor.py` · Comando de verificación: `python3 src/02_serie_divisor.py`.

**Paso 1 — Crea y ejecuta `src/02_serie_divisor.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/02_serie_divisor.py
Vin, R1, R2, RL = 12.0, 2200.0, 1000.0, 10000.0
v_sin_carga = Vin * R2 / (R1 + R2)
r2_eq = (R2 * RL) / (R2 + RL)
v_con_carga = Vin * r2_eq / (R1 + r2_eq)
print(f"Vout sin carga = {v_sin_carga:.2f} V | con RL=10kΩ = {v_con_carga:.2f} V")
EOF
python3 src/02_serie_divisor.py
```

#### Ejercicio verificable 1

Con \(V_{in} = 12\text{ V}\), \(R_1 = 1\text{ k}\Omega\) y \(R_2 = 3\text{ k}\Omega\), calcula \(I, V_{R1}, V_{R2}\).

**Respuesta esperada:** \(I = 3\text{ mA}\), \(V_{R1} = 3\text{ V}\), \(V_{R2} = 9\text{ V}\).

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
| **1** | \(R_1=2\text{ k}\Omega, R_2=6\text{ k}\Omega, V=16\text{ V} \implies V_{R2}\) | \(12\text{ V}\) |
| **2** | 3 resistores de \(330\,\Omega\) en serie | \(990\,\Omega\) |
| **3** | Divisor 1:1 con \(9\text{ V}\) | \(4.5\text{ V}\) |
| **4** | Caída en \(R_1=4\text{ k}\Omega\) si \(R_2=1\text{ k}\Omega, V=10\text{ V}\) | \(8\text{ V}\) |
| **5** | Condición práctica para mínimo efecto de carga | \(R_L \ge 10 R_2\) |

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
printf -- "- [Módulo 1] %s | Script: src/02_serie_divisor.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

Si duplicas tanto \(R_1\) como \(R_2\) en un divisor sin carga, ¿cambia \(V_{out}\) o la corriente consumida?

**Respuesta esperada:** \(V_{out}\) permanece idéntico, pero la corriente y la potencia desperdiciada se reducen a la mitad.

</details>

## Bibliografía recomendada para profundizar
- **Introducción al Análisis de Circuitos (12ª ed.)** — Boylestad, Cap. 5 (Circuitos en serie).

> **Hacia dónde vamos:** Ahora sumarás ramas paralelas y redes mixtas en el [Módulo 2: Paralelo y redes mixtas](/curso/circuitos-electronica/2).
