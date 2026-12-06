# Módulo 3: Transformada inversa de Laplace, fracciones parciales y circuitos en s

> **De dónde venimos:** Dominas ir al dominio \(s\). Ahora regresas con total agilidad al tiempo \(f(t)\) y resuelves circuitos RLC directamente en \(s\).

## Objetivos de aprendizaje
- Invertir \(F(s)\) en los 3 casos: polos reales simples, repetidos y complejos conjugados.
- Modelar circuitos RLC directamente con impedancias en \(s\) y hallar su función de transferencia.
- Experimentar en vivo la relación plano \(s\) ↔ respuesta temporal en el simulador de Control.

## Aprende construyendo

### Tema 1: Los 3 casos de transformada inversa y modelado de circuitos en s · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Cualquier respuesta de un circuito o planta en Control termina en un cociente racional \(Y(s)\); saber invertirlo en 2 minutos decide la agilidad en todo el Ogata.

> **Modelo mental:** Polos reales \(\to\) exponenciales puras \(e^{-at}\); polos repetidos \(\to\) \(t\cdot e^{-at}\); polos complejos \(-\sigma \pm j\omega_d \to\) exponencial multiplicada por seno/coseno \(e^{-\sigma t}\sin(\omega_d t)\).

#### Cómo funciona

1) **Polos reales simples**: método del tapado. 2) **Polos repetidos** \((s+a)^2\): el residuo sobre \((s+a)^2\) sale tapando; el de \((s+a)\) sale evaluando un punto fácil como \(s=1\). 3) **Polos complejos**: completa el cuadrado \((s+\sigma)^2 + \omega_d^2\) y ajusta el numerador en múltiplos de \((s+\sigma)\) (coseno) y \(\omega_d\) (seno).

\[
\mathcal{L}^{-1}\left\{\frac{\omega_d}{(s+\sigma)^2 + \omega_d^2}\right\} = e^{-\sigma t}\sin(\omega_d t)
\]

```mermaid
flowchart LR
  Fs["F(s) racional propio"] --> C1["Polos reales simples -> A·e^(-at)"]
  Fs --> C2["Polos repetidos -> (A + Bt)·e^(-at)"]
  Fs --> C3["Polos complejos -> e^(-σt)[Acos(ωdt) + Bsin(ωdt)]"]
```

[Simulador Interactivo: Plano s y respuesta temporal en vivo (Pestaña 1)](/visuals/temas/ingenieria/control-lab.html)

> **En 60 segundos:** Polo real → exponencial; polo repetido → \(t\cdot e^{-at}\); polo complejo → completar cuadrado y leer \(e^{-\sigma t}\cos/\sin(\omega_d t)\).

> **Sí vs No:**
> - **Sí:** Comprobar siempre tu \(f(t)\) evaluando \(f(0^+)\) y \(f(\infty)\) contra los teoremas de valor inicial y final.
> - **No:** Intentar factorizar con números reales un denominador cuadrático con discriminante negativo: completa el cuadrado directamente.

> **Predice antes de ejecutar:** ¿Cuál es la transformada inversa exacta de \(F(s) = \frac{20}{s^2 + 4s + 20}\)?
>
> **Respuesta:** Completando el cuadrado: \(\frac{20}{(s+2)^2 + 4^2} = 5 \cdot \frac{4}{(s+2)^2 + 4^2} \implies f(t) = 5e^{-2t}\sin(4t)\).

> **Trampa común:** Olvidar multiplicar y dividir por \(\omega_d\) (el número 4 en el ejemplo anterior) para empatar la fórmula exacta de \(\sin(\omega_d t)\).

#### Glosario del tema
- **Respuesta transitoria:** Parte de \(y(t)\) asociada a los polos propios del sistema que desaparece cuando \(t\to\infty\) si es estable.
- **Respuesta forzada:** Parte de \(y(t)\) impuesta por los polos de la entrada (ej. el escalón \(1/s\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/04_inversa_s.py` · Comando de verificación: `python3 src/04_inversa_s.py`.

**Paso 1 — Crea y ejecuta `src/04_inversa_s.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/04_inversa_s.py
import math
# Verificación numérica de f(t) = 5*e^(-2t)*sin(4t) para F(s) = 20/(s^2+4s+20)
for t in [0.0, 0.25, 0.5, 1.0, 2.0]:
    ft = 5 * math.exp(-2*t) * math.sin(4*t)
    print(f"t={t:.2f} s -> f(t) = {ft:+.4f}")
EOF
python3 src/04_inversa_s.py
```

#### Ejercicio verificable 1

Invierte a mano \(\frac{6}{s(s+3)}\) y \(\frac{20}{s^2 + 4s + 20}\).

**Respuesta esperada:** \(2(1 - e^{-3t})\) y \(5e^{-2t}\sin(4t)\).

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
| **1** | \(\mathcal{L}^{-1}\{6/[s(s+3)]\}\) | \(2 - 2e^{-3t}\) |
| **2** | \(\mathcal{L}^{-1}\{9/[s(s+3)^2]\}\) | \(1 - e^{-3t} - 3te^{-3t}\) |
| **3** | \(\mathcal{L}^{-1}\{(s+2)/[(s+2)^2 + 9]\}\) | \(e^{-2t}\cos(3t)\) |
| **4** | \(G(s) = V_C/V_{in}\) de un RLC serie | \(\frac{1/(LC)}{s^2 + (R/L)s + 1/(LC)}\) |
| **5** | ¿Qué indica un polo doble en el origen \(1/s^2\)? | Rampa creciente \(t\) (inestable si es polo de planta en lazo abierto ante escalón) |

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
printf -- "- [Módulo 3] %s | Artefacto: src/04_inversa_s.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Qué dos verificaciones rápidas te confirman que \(y(t) = 2 - 2e^{-3t}\) es la inversa correcta de \(\frac{6}{s(s+3)}\)?

**Respuesta esperada:** \(y(0) = 2 - 2 = 0\) (coincide con \(\lim_{s\to\infty} sY(s) = 0\)) y \(y(\infty) = 2\) (coincide con \(\lim_{s\to 0} sY(s) = 6/3 = 2\)).

</details>

## Bibliografía recomendada para profundizar
- **Ingeniería de Control Moderna (5ª ed.)** — Ogata, Cap. 2 (Transformada inversa de Laplace).

> **Hacia dónde vamos:** Ahora verás las señales desde su espectro de frecuencias en el [Módulo 4: Análisis de Fourier](/curso/senales-sistemas/4).
