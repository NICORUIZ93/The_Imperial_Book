# Módulo 7: Modelado de sistemas físicos y analogías eléctrico–mecánico–térmico

> **De dónde venimos:** Dominas Laplace, Fourier y Z. Ahora modelas plantas mecánicas, hidráulicas y térmicas descubriendo que obedecen exactamente las mismas ecuaciones que los circuitos RLC.

## Objetivos de aprendizaje
- Derivar la función de transferencia \(G(s)\) de un sistema masa-resorte-amortiguador y de un tanque de nivel.
- Aplicar la tabla de analogías fuerza–voltaje para traducir sistemas entre dominios físicos.
- Simular respuestas al escalón de 2.º orden en el simulador de Control.

## Aprende construyendo

### Tema 1: Masa-resorte-amortiguador, tanques y analogías entre dominios · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Muchos estudiantes creen que necesitan aprender matemáticas distintas para mecánica, hidráulica, térmica y electricidad; en realidad las 4 comparten el mismo molde diferencial.

> **Modelo mental:** La naturaleza recicla sus ecuaciones: una **masa \(m\)** almacena energía cinética igual que un **inductor \(L\)**; un **amortiguador \(b\)** disipa calor igual que una **resistencia \(R\)**; un **resorte \(k\)** almacena energía elástica igual que \(1/C\).

#### Cómo funciona

Por segunda ley de Newton, un sistema masa-resorte-amortiguador cumple \(m\ddot{x} + b\dot{x} + kx = F(t)\), que en Laplace da \(G(s) = \frac{X(s)}{F(s)} = \frac{1}{ms^2 + bs + k}\) (idéntica a un RLC serie). Un tanque de área \(A\) con válvula de resistencia hidráulica \(R\) cumple \(AR\dot{h} + h = R q_{in}\), dando \(G(s) = \frac{R}{\tau s + 1}\) con \(\tau = AR\) (idéntica a un RC).

\[
G_{\text{mec}}(s) = \frac{1}{ms^2 + bs + k}, \qquad G_{\text{tanque}}(s) = \frac{R}{ARs + 1}
\]

```mermaid
flowchart LR
  Elec["Eléctrico: L·q'' + R·q' + (1/C)·q = V"] <-->|"Analogía exacta"| Mec["Mecánico: m·x'' + b·x' + k·x = F"]
```

[Simulador Interactivo: Respuesta al Escalón de 2.º Orden (Pestaña 2)](/visuals/temas/ingenieria/control-lab.html)

> **En 60 segundos:** \(m \leftrightarrow L\), \(b \leftrightarrow R\), \(k \leftrightarrow 1/C\). Un tanque simple es un circuito RC de 1.º orden; un masa-resorte-amortiguador es un RLC de 2.º orden.

> **Sí vs No:**
> - **Sí:** Identificar primero los elementos que almacenan energía (masas, resortes, tanques, L, C): su número define el orden del sistema.
> - **No:** Olvidar cancelar signos al dibujar el diagrama de cuerpo libre de fuerzas opositoras (resorte \(-kx\) y fricción \(-b\dot{x}\)).

> **Predice antes de ejecutar:** Para un sistema mecánico con \(m = 1\text{ kg}, b = 4\text{ N}\cdot\text{s/m}, k = 16\text{ N/m}\), ¿cuánto valen su frecuencia natural \(\omega_n\) y su amortiguamiento \(\zeta\)?
>
> **Respuesta:** \(\omega_n = \sqrt{k/m} = 4\text{ rad/s}\) y \(2\zeta\omega_n = b/m = 4 \implies \zeta = 4/8 = 0.5\) (subamortiguado).

> **Trampa común:** Confundir la ganancia estática \(K = 1/k\) con la frecuencia natural \(\omega_n = \sqrt{k/m}\).

#### Glosario del tema
- **Frecuencia natural (ωn):** Frecuencia a la que oscilaría el sistema si no existiera rozamiento (\(\zeta = 0\)).
- **Factor de amortiguamiento (ζ):** Número adimensional que define si la respuesta es subamortiguada (\(<1\)), crítica (\(=1\)) o sobreamortiguada (\(>1\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/08_modelado_fisico.py` · Comando de verificación: `python3 src/08_modelado_fisico.py`.

**Paso 1 — Crea y ejecuta `src/08_modelado_fisico.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/08_modelado_fisico.py
import math
m, b, k = 1.0, 4.0, 16.0
wn = math.sqrt(k / m)
zeta = b / (2 * math.sqrt(k * m))
mp = math.exp(-math.pi * zeta / math.sqrt(1 - zeta**2)) * 100
ts = 4 / (zeta * wn)
print(f"Masa-resorte (m={m}, b={b}, k={k}) -> ωn={wn:.2f} rad/s, ζ={zeta:.2f}, Mp={mp:.1f}%, ts≈{ts:.2f}s")
EOF
python3 src/08_modelado_fisico.py
```

#### Ejercicio verificable 1

Ejecuta `src/08_modelado_fisico.py` y verifica \(M_p\) y \(t_s\) en la Pestaña 2 del simulador de Control.

**Respuesta esperada:** \(\omega_n = 4.0\text{ rad/s}\), \(\zeta = 0.50\), \(M_p = 16.3\%\), \(t_s \approx 2.00\text{ s}\).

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
| **1** | Análogo eléctrico de una masa \(m\) (fuerza-voltaje) | Inductor \(L\) |
| **2** | Análogo eléctrico de fricción viscosa \(b\) | Resistencia \(R\) |
| **3** | Constante de tiempo de tanque con \(A=2\text{ m}^2, R=5\text{ s/m}^2\) | \(\tau = 10\text{ s}\) |
| **4** | Ganancia DC de \(G(s) = \frac{1}{s^2 + 4s + 16}\) | \(G(0) = 1/16 = 0.0625\) |
| **5** | ¿Qué ocurre con \(M_p\) si duplicas el rozamiento \(b\) (de 4 a 8)? | \(\zeta\) sube a 1.0 (crítico): \(M_p\) baja a \(0\%\) |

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
printf -- "- [Módulo 7] %s | Artefacto: src/08_modelado_fisico.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué un sistema de suspensión automotriz busca \(\zeta \approx 0.6\text{–}0.7\) en lugar de \(\zeta = 0.1\) o \(\zeta = 3.0\)?

**Respuesta esperada:** Porque \(\zeta = 0.1\) rebotaría peligrosamente y \(\zeta = 3.0\) sería rígido y lento; cerca de 0.7 absorbe el bache rápido con mínimo rebote.

</details>

## Bibliografía recomendada para profundizar
- **Ingeniería de Control Moderna (5ª ed.)** — Katsuhiko Ogata, Cap. 3–4 (Modelado de sistemas mecánicos, eléctricos y de fluidos).

> **Hacia dónde vamos:** Ahora bajas al piso de planta industrial para ver cómo se mide y se acciona todo esto en el [Módulo 8: Sensores, lazo 4–20 mA y motores trifásicos](/curso/senales-sistemas/8).
