# Módulo 6: Transformada Z, estabilidad en el círculo unitario y filtros digitales

> **De dónde venimos:** Ya sabes muestrear señales a secuencias \(x[n]\). Ahora aprendes el equivalente discreto exacto de Laplace: la Transformada Z.

## Objetivos de aprendizaje
- Traducir ecuaciones en diferencias a funciones de transferencia \(H(z)\) usando el retardo \(z^{-1}\).
- Aplicar el criterio de estabilidad discreta: todos los polos dentro del círculo unitario (\(|z| < 1\)).
- Implementar y verificar un filtro digital pasa-bajos IIR (suavizado exponencial) en Python.

## Aprende construyendo

### Tema 1: Operador retardo z⁻¹, círculo unitario |z| < 1 y filtro exponencial · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un microcontrolador o PLC no resuelve integrales continuas: ejecuta una ecuación en diferencias cada \(T_s\) milisegundos. La Transformada Z te dice si ese algoritmo será estable o explotará.

> **Modelo mental:** En el plano \(s\) la estabilidad vive a la **izquierda** (\(\text{Re}(s) < 0\)); al mapear con \(z = e^{sT}\), todo ese semiplano izquierdo se dobla exactamente hacia el **interior del círculo de radio 1** (\(|z| < 1\)).

#### Cómo funciona

El operador \(z^{-1}\) significa literalmente *"el valor de la muestra anterior"* (\(x[n-1]\)). Por ejemplo, el filtro suavizador más usado en PLCs es \(y[n] = \alpha x[n] + (1-\alpha)y[n-1]\) con \(0 < \alpha < 1\). Su función de transferencia es \(H(z) = \frac{\alpha}{1 - (1-\alpha)z^{-1}} = \frac{\alpha z}{z - (1-\alpha)}\), cuyo único polo está en \(z = 1 - \alpha\): al ser \(|1 - \alpha| < 1\), es siempre estable.

\[
z = e^{sT}, \qquad |p_i| < 1 \; (\text{estabilidad}), \qquad H(z) = \frac{\alpha z}{z - (1 - \alpha)}
\]

```mermaid
flowchart LR
  S["Plano s estable: Re(s) < 0"] -->|"z = e^(sT)"| Z["Plano z estable: |z| < 1 (círculo unitario)"]
  Z --> Algo["Ecuación en PLC: y[n] = α·x[n] + (1-α)·y[n-1]"]
```


> **En 60 segundos:** \(z^{-1}\) = retardo de 1 muestra; estable \(\iff\) todos los polos cumplen \(|z| < 1\). El filtro exponencial \(y[n] = \alpha x[n] + (1-\alpha)y[n-1]\) suaviza ruido en 1 línea de código.

> **Sí vs No:**
> - **Sí:** Verificar siempre \(|p_i| < 1\) para cada polo de un controlador o filtro digital IIR.
> - **No:** Confundir el criterio continuo (\(\text{Re}(s) < 0\)) con el discreto (\(|z| < 1\)): un polo en \(z = +0.8\) SÍ es estable, mientras que \(z = -1.2\) es inestable.

> **Predice antes de ejecutar:** Para el sistema discreto \(y[n] = 1.1\,y[n-1] + x[n]\), ¿dónde está su polo y qué ocurre ante un impulso?
>
> **Respuesta:** Su polo está en \(z = 1.1\). Como \(|1.1| > 1\), la salida \((1.1)^n\) crece sin límite (**inestable**).

> **Trampa común:** Olvidar que los filtros FIR (sin realimentación de \(y[n-k]\), solo polos en \(z=0\)) son siempre incondicionalmente estables.

#### Glosario del tema
- **Círculo unitario:** Circunferencia \(|z| = 1\) en el plano complejo que separa sistemas discretos estables (interior) de inestables (exterior).
- **Filtro IIR:** Filtro de respuesta al impulso infinita que usa realimentación de salidas previas \(y[n-k]\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `src/07_transformada_z.py` · Comando de verificación: `python3 src/07_transformada_z.py`.

**Paso 1 — Crea y ejecuta `src/07_transformada_z.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > src/07_transformada_z.py
# Filtro digital pasa-bajos IIR (suavizado exponencial) sobre señal ruidosa
ruidosa = [10.0, 14.0, 6.0, 13.0, 7.0, 12.0, 8.0, 11.0]
alpha = 0.25  # polo en z = 0.75 (|z| < 1 -> estable)
y = ruidosa[0]
filtrada = []
for x in ruidosa:
    y = alpha * x + (1 - alpha) * y
    filtrada.append(round(y, 2))
print("Señal cruda   :", ruidosa)
print("Señal filtrada:", filtrada)
EOF
python3 src/07_transformada_z.py
```

#### Ejercicio verificable 1

Ejecuta `src/07_transformada_z.py`. ¿Cuál es la ubicación del polo cuando `alpha = 0.25` y qué sucede si bajas `alpha` a `0.05`?

**Respuesta esperada:** Polo en \(z = 0.75\) (estable). Bajar `alpha` a `0.05` mueve el polo a `0.95`: filtra mucho más el ruido pero responde más lento a cambios reales.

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
| **1** | ¿Es estable \(H(z) = \frac{z}{z - 0.6}\)? | Sí (\(|0.6| < 1\)) |
| **2** | ¿Es estable \(H(z) = \frac{z}{z + 1.2}\)? | No (\(|-1.2| > 1\), oscila creciendo) |
| **3** | Mapeo de \(s = 0\) bajo \(z = e^{sT}\) | \(z = e^0 = 1\) |
| **4** | Ecuación en diferencias de \(H(z) = 0.5 + 0.5z^{-1}\) | \(y[n] = 0.5x[n] + 0.5x[n-1]\) (promedio móvil) |
| **5** | Polos de cualquier filtro FIR causal | Todos en el origen \(z = 0\) (siempre estable) |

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
printf -- "- [Módulo 6] %s | Artefacto: src/07_transformada_z.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Por qué un polo discreto real negativo como \(z = -0.8\) oscila en cada muestra mientras decae?

**Respuesta esperada:** Porque \((-0.8)^n\) alterna de signo (+, −, +, −) en cada paso mientras su magnitud \(0.8^n \to 0\).

</details>

## Bibliografía recomendada para profundizar
- **Señales y Sistemas (Serie Schaum)** — Hwei P. Hsu, Cap. 4 (Transformada Z).
- **Sistemas de Control en Tiempo Discreto** — Katsuhiko Ogata, Cap. 2.

> **Hacia dónde vamos:** Ahora conectas las matemáticas con la física real de plantas en el [Módulo 7: Modelado de sistemas físicos y analogías](/curso/senales-sistemas/7).
