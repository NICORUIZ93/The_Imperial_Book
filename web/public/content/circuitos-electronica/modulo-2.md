# Módulo 2: Circuitos en paralelo, divisor de corriente y redes mixtas

> **De dónde venimos:** Dominas circuitos serie. Ahora abres múltiples caminos para la corriente y aprendes a reducir redes serie-paralelo con orden quirúrgico.

## Objetivos de aprendizaje
- Calcular resistencias en paralelo verificando que \(R_{eq}\) siempre es menor que la rama más pequeña.
- Aplicar la fórmula del divisor de corriente en dos ramas.
- Reducir redes mixtas desde el extremo más alejado hacia la fuente.

## Aprende construyendo

### Tema 1: Ramas paralelas, divisor de corriente y reducción mixta · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Al reducir redes mixtas, el error típico es sumar resistencias que NO están realmente en serie o paralelo por culpa de un nodo intermedio.

> **Modelo mental:** Añadir una resistencia en paralelo es abrir un carril adicional en una autopista: siempre **disminuye** la resistencia total y **aumenta** la corriente que sale de la fuente.

#### Cómo funciona

En paralelo, todas las ramas comparten el mismo voltaje. Para dos resistencias: \(R_{eq} = \frac{R_1 R_2}{R_1 + R_2}\); para \(n\) iguales: \(R_{eq} = R/n\). En el **divisor de corriente** de dos ramas, por \(R_1\) entra la fracción con la **otra resistencia** en el numerador: \(I_1 = I_T \frac{R_2}{R_1+R_2}\) (más corriente elige el camino más fácil).

\[
R_1 \parallel R_2 = \frac{R_1 R_2}{R_1 + R_2}, \qquad I_1 = I_T \cdot \frac{R_2}{R_1 + R_2}
\]

```mermaid
flowchart LR
  IT["IT = 10 mA"] --> N1(("Nodo A"))
  N1 --> R1["R1 = 1 kΩ -> I1 = 8 mA"]
  N1 --> R2["R2 = 4 kΩ -> I2 = 2 mA"]
  R1 & R2 --> N2(("Nodo B"))
```


> **En 60 segundos:** Paralelo: mismo voltaje, \(R_{eq} < \min(R_i)\), y el divisor de corriente lleva la resistencia **opuesta** arriba.

> **Sí vs No:**
> - **Sí:** Reducir redes mixtas empezando por el extremo más lejano a la fuente y redibujar el circuito en cada paso.
> - **No:** Poner \(R_1\) en el numerador del divisor de corriente al calcular \(I_1\).

> **Predice antes de ejecutar:** Si entran \(15\text{ mA}\) a dos ramas en paralelo de \(2\text{ k}\Omega\) y \(4\text{ k}\Omega\), ¿cuánta corriente pasa por la de \(2\text{ k}\Omega\)?
>
> **Respuesta:** \(15 \cdot \frac{4}{2+4} = 10\text{ mA}\) (el doble que por la de \(4\text{ k}\Omega\), que lleva \(5\text{ mA}\)).

> **Trampa común:** Olvidar invertir el resultado al usar \(\frac{1}{R_{eq}} = \frac{1}{R_1} + \frac{1}{R_2} + \frac{1}{R_3}\).

#### Glosario del tema
- **Nodo:** Punto de conexión eléctrica donde se unen dos o más terminales al mismo potencial.
- **Divisor de corriente:** Regla que reparte la corriente total de entrada inversamente proporcional a la resistencia de cada rama paralela.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/03_paralelo_mixtas.py` · Comando de verificación: `python3 src/03_paralelo_mixtas.py`.

**Paso 1 — Crea y ejecuta `src/03_paralelo_mixtas.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/03_paralelo_mixtas.py
par = lambda a, b: (a * b) / (a + b)
# Red mixta: 12V -> 100Ω en serie con (300Ω || 600Ω)
Req = 100 + par(300, 600)
It = 12.0 / Req
I_300 = It * (600 / (300 + 600))
print(f"Req = {Req} Ω | It = {It*1000:.1f} mA | I(300Ω) = {I_300*1000:.1f} mA")
EOF
python3 src/03_paralelo_mixtas.py
```

#### Ejercicio verificable 1

Calcula \(R_{eq}\) de \(100\,\Omega\) en serie con \((300\,\Omega \parallel 600\,\Omega)\) y la corriente total con \(12\text{ V}\).

**Respuesta esperada:** \(300 \parallel 600 = 200\,\Omega\), \(R_{eq} = 300\,\Omega\), \(I_T = 40\text{ mA}\).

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
| **1** | \(60\,\Omega \parallel 30\,\Omega\) | \(20\,\Omega\) |
| **2** | 4 resistencias de \(1\text{ k}\Omega\) en paralelo | \(250\,\Omega\) |
| **3** | \(I_T=12\text{ mA}\) dividido entre \(1\text{ k}\Omega\) y \(3\text{ k}\Omega\) | \(9\text{ mA}\) y \(3\text{ mA}\) |
| **4** | \(10\,\Omega \parallel 10\,\Omega \parallel 5\,\Omega\) | \(2.5\,\Omega\) |
| **5** | Comprobación rápida: ¿puede \(100\,\Omega \parallel 2\text{ k}\Omega\) dar \(110\,\Omega\)? | No, debe ser estrictamente menor que \(100\,\Omega\) (\(95.2\,\Omega\)) |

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
printf -- "- [Módulo 2] %s | Script: src/03_paralelo_mixtas.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué en una instalación doméstica todos los tomacorrientes están conectados en paralelo y no en serie?

**Respuesta esperada:** Para que cada aparato reciba el mismo voltaje nominal (120/230 V) y apagar uno no corte la corriente de los demás.

</details>

## Bibliografía recomendada para profundizar
- **Introducción al Análisis de Circuitos (12ª ed.)** — Boylestad, Cap. 6–7 (Paralelo y serie-paralelo).

> **Hacia dónde vamos:** Cuando un circuito tiene puentes o varias fuentes ya no bastan serie/paralelo: entra al [Módulo 3: Kirchhoff, nodos y mallas](/curso/circuitos-electronica/3).
