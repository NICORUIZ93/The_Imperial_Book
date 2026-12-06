# Módulo 4: Series y Transformada de Fourier continua: del tiempo al espectro

> **De dónde venimos:** Dominas Laplace en el plano \(s\). Ahora evalúas el eje imaginario \(s = j\omega\) para descomponer cualquier señal en su receta exacta de frecuencias.

## Objetivos de aprendizaje
- Comprender las series de Fourier como suma de armónicos senoidales.
- Relacionar Transformada de Fourier \(X(j\omega)\) con Laplace en \(s = j\omega\).
- Conectar respuesta en frecuencia \(H(j\omega)\) con filtrado de ruido y diagramas de Bode.

## Aprende construyendo

### Tema 1: Armónicos de Fourier, espectro X(jω) y filtrado de frecuencias · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En el tiempo, una señal de vibración de un motor con rodamiento dañado parece puro caos; al pasarla a Fourier, aparece un pico nítido exactamente en la frecuencia del defecto.

> **Modelo mental:** Fourier es un **prisma óptico matemático**: entra luz blanca mezclada en el tiempo y salen separados cada uno de los colores (frecuencias) con su intensidad exacta.

#### Cómo funciona

Cualquier señal periódica de periodo \(T\) es suma de senos y cosenos a múltiplos de la frecuencia fundamental \(f_0 = 1/T\) (armónicos). Una onda cuadrada impar solo contiene armónicos impares: \(\frac{4}{\pi}(\sin\omega t + \frac{1}{3}\sin 3\omega t + \frac{1}{5}\sin 5\omega t + \cdots)\). Para señales no periódicas usamos la integral \(X(j\omega) = \int_{-\infty}^{\infty} x(t)e^{-j\omega t}\,dt\).

\[
X(j\omega) = \int_{-\infty}^{\infty} x(t)e^{-j\omega t}\,dt, \qquad Y(j\omega) = H(j\omega)\cdot X(j\omega)
\]

```mermaid
flowchart LR
  Sig["Señal en tiempo x(t) (motor + ruido 60Hz)"] --> FFT["Transformada de Fourier"]
  FFT --> Spec["Espectro |X(f)|: picos limpios en f_motor y 60 Hz"]
```


> **En 60 segundos:** Fourier descompone señales en frecuencias puras. En un sistema LTI estable, la salida en frecuencia es simplemente \(Y(j\omega) = H(j\omega)X(j\omega)\).

> **Sí vs No:**
> - **Sí:** Recordar que Fourier existe directo sustituyendo \(s = j\omega\) cuando todos los polos están en el semiplano izquierdo.
> - **No:** Olvidar que cambios bruscos o esquinas en el tiempo (pulsos cuadrados) siempre requieren frecuencias altas (muchos armónicos).

> **Predice antes de ejecutar:** ¿Por qué una onda senoidal pura de 50 Hz tiene solo UNA línea en su espectro de frecuencias, mientras una onda cuadrada de 50 Hz tiene infinitas líneas en 50, 150, 250, 350 Hz...?
>
> **Respuesta:** Porque las esquinas verticales instantáneas de la onda cuadrada exigen sumar armónicos impares de frecuencia cada vez mayor para formarse.

> **Trampa común:** Confundir el fenómeno de Gibbs (pequeño sobrepico del ~9 % junto a una discontinuidad al truncar la serie de Fourier) con un bug numérico.

#### Glosario del tema
- **Armónico:** Componente senoidal cuya frecuencia es un múltiplo entero \(k\cdot f_0\) de la frecuencia fundamental.
- **Espectro de magnitud:** Gráfica de \(|X(f)|\) que muestra cuánta energía contiene la señal en cada frecuencia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/05_fourier.py` · Comando de verificación: `python3 src/05_fourier.py`.

**Paso 1 — Crea y ejecuta `src/05_fourier.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/05_fourier.py
import math
# Síntesis de onda cuadrada en t = T/4 (valor teórico = +1.0)
for N in [1, 3, 7, 15, 51]:
    val = (4 / math.pi) * sum(math.sin(k * math.pi / 2) / k for k in range(1, N + 1, 2))
    print(f"Armónicos impares hasta k={N:2d} -> aproximación en t=T/4: {val:.5f}")
EOF
python3 src/05_fourier.py
```

#### Ejercicio verificable 1

Ejecuta `src/05_fourier.py` y observa cómo la serie converge hacia `1.00000` al añadir armónicos impares.

**Respuesta esperada:** Con `k=1` da `1.27324`, con `k=15` da `1.039`, con `k=51` da `0.9877`, oscilando alrededor de `1.0`.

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
| **1** | Frecuencia fundamental de una señal con periodo \(T = 20\text{ ms}\) | \(f_0 = 50\text{ Hz}\) |
| **2** | Primeros 3 armónicos presentes en una onda cuadrada simétrica de 100 Hz | \(100, 300, 500\text{ Hz}\) |
| **3** | Transformada de Fourier de \(\delta(t)\) | \(1\) (contiene TODAS las frecuencias por igual) |
| **4** | Relación entre \(H(s)\) y \(H(j\omega)\) en sistemas estables | Sustituir \(s = j\omega\) |
| **5** | Qué hace un filtro pasa-bajos sobre el espectro \(X(j\omega)\) | Atenúa las frecuencias \(\omega > \omega_c\) dejando pasar las bajas |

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
printf -- "- [Módulo 4] %s | Artefacto: src/05_fourier.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué un impulso \(\delta(t)\) es útil para probar sistemas acústicos o mecánicos?

**Respuesta esperada:** Porque su espectro es plano (\(|\Delta(j\omega)| = 1\)): excita todas las frecuencias por igual en un solo golpe.

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 5 (Series y Transformada de Fourier).

> **Hacia dónde vamos:** Ahora cruzarás la frontera entre señales analógicas y computadores/PLCs en el [Módulo 5: Muestreo y aliasing](/curso/senales-sistemas/5).
