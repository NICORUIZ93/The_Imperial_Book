# Módulo 7: Exponenciales, número e y logaritmos (escala decibelios dB)

> **De dónde venimos:** Dominas funciones e inversas. Ahora estudias el par inverso rey de toda la ingeniería: la exponencial \(e^x\) y los logaritmos \(\ln x\) / \(\log_{10} x\).

## Objetivos de aprendizaje
- Interpretar el decaimiento exponencial \(e^{-t/\tau}\) en circuitos RC/RL y sistemas de control.
- Aplicar leyes de logaritmos para despejar tiempos y exponentes sin equivocarte.
- Convertir magnitudes a decibelios (\(20\log_{10}|G|\)) para leer diagramas de Bode desde ya.

## Aprende construyendo

### Tema 1: Decaimiento e^(-t/τ), leyes de logaritmos y decibelios (dB) · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** ¿Cuánto tarda un capacitor en llegar al 95 % de carga? ¿Por qué una caída de ganancia a \(0.707\) vale \(-3\text{ dB}\)? Todo se resuelve con \(\ln\) y \(\log_{10}\).

> **Modelo mental:** El logaritmo responde una sola pregunta: *"¿a qué exponente debo elevar la base para obtener este número?"*. Y los decibelios convierten multiplicaciones de ganancias en simples **sumas**.

#### Cómo funciona

Usa las tres reglas de oro de los logaritmos: producto → suma (\(\log(ab)=\log a+\log b\)), cociente → resta, potencia → baja multiplicando (\(\log(a^k)=k\log a\)). En Bode, la magnitud en decibelios es \(|G|_{dB} = 20\log_{10}|G|\): multiplicar por 10 suma **+20 dB**, dividir por 10 resta **−20 dB**, y \(1/\sqrt{2} \approx 0.707\) equivale a **−3 dB**.

\[
\ln(e^x) = x, \qquad |G|_{\text{dB}} = 20\log_{10}|G|, \qquad e^{-t/\tau} = 0.02 \implies t \approx 3.91\tau \approx 4\tau
\]

```mermaid
flowchart LR
  G["Ganancia |G| = 10"] --> dB["20·log10(10) = +20 dB"]
  G2["Ganancia |G| = 0.707"] --> dB2["20·log10(0.707) = -3.01 dB (frecuencia de corte)"]
```

> **En 60 segundos:** \(\ln\) deshace \(e^x\). En decibelios: \(\times 10 = +20\text{ dB}\), \(\times 1 = 0\text{ dB}\), \(\times 0.707 = -3\text{ dB}\).

> **Sí vs No:**
> - **Sí:** Recordar que \(t_s \approx 4\tau\) viene literalmente de resolver \(e^{-t/\tau} = 0.02 \implies t = -\tau\ln(0.02) = 3.91\tau\).
> - **No:** Inventar que \(\ln(a+b) = \ln(a) + \ln(b)\): el logaritmo solo separa **productos**, nunca sumas.

> **Predice antes de ejecutar:** Si una etapa amplifica \(\times 10\) (+20 dB) y la siguiente amplifica \(\times 100\) (+40 dB), ¿cuánto vale la ganancia total en dB?
>
> **Respuesta:** **+60 dB** (porque \(20 + 40 = 60\text{ dB}\), equivalente a \(10 \times 100 = 1000\)).

> **Trampa común:** Confundir logaritmo natural \(\ln\) (base \(e\)) con logaritmo decimal \(\log_{10}\) en la calculadora.

#### Glosario del tema
- **Constante de tiempo (τ):** Tiempo en el que una exponencial \(e^{-t/\tau}\) decae al 36.8 % (o una carga alcanza el 63.2 %).
- **Decibelio (dB):** Unidad logarítmica para expresar razones de amplitud (\(20\log_{10}\)) o potencia (\(10\log_{10}\)).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/08_exp_log.py` · Comando de verificación: `python3 src/08_exp_log.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/08_exp_log.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/08_exp_log.py
import math
for g in [0.1, 0.7071, 1, 2, 10, 100]:
    print(f"|G| = {g:6.4f} -> {20*math.log10(g):+6.2f} dB")
tau = 0.5
t_98 = -tau * math.log(0.02)
print(f"Tiempo al 98% con tau={tau}s: t = {t_98:.3f} s (aprox 4*tau = {4*tau} s)")
EOF
python3 src/08_exp_log.py
```

#### Ejercicio verificable 1

Despeja \(t\) de \(e^{-2t} = 0.05\) y convierte \(|G| = 0.01\) a decibelios.

**Respuesta esperada:** \(t = -\frac{\ln(0.05)}{2} \approx 1.498\text{ s}\) y \(20\log_{10}(0.01) = -40\text{ dB}\).

</details>

### Tema 2: Batería de agilidad graduada (5 problemas con solución paso a paso) · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En Cálculo, Circuitos y Control (Ogata) no te frenan los conceptos profundos, sino dudar 40 segundos en un signo, un despeje o un complejo. La agilidad mecánica libera tu mente para el problema de ingeniería.

> **Modelo mental:** Practicar matemáticas es como tocar escalas musicales: primero despacio y exacto, luego a velocidad fluida sin mirar las notas.

#### Cómo funciona

Resuelve primero los 5 problemas en papel sin mirar la columna derecha; luego comprueba cada respuesta y anota en tu cuaderno de errores cualquier fallo de signo o despeje para repetirlo en 48 horas.

| # | Problema de agilidad | Resultado exacto y clave rápida |
|---|---|---|
| **1** | \(\ln(e^5)\) | \(5\) |
| **2** | \(20\log_{10}(100)\) | \(+40\text{ dB}\) |
| **3** | \(20\log_{10}(0.5)\) | \(-6.02\text{ dB}\) |
| **4** | Despejar \(t\) de \(10(1 - e^{-t/2}) = 5\) | \(t = 2\ln(2) \approx 1.386\text{ s}\) |
| **5** | Simplificar \(\ln(x^3) - \ln(x)\) | \(2\ln(x)\) |


> **En 60 segundos:** Completa la batería de 5 ejercicios en menos de 8 minutos con 100 % de precisión antes de avanzar al siguiente módulo.

> **Trampa común:** Leer la solución creyendo que "ya la entendiste" sin haber resuelto el ejercicio a mano con lápiz y papel.

#### Glosario del tema
- **Agilidad algebraica:** Capacidad de transformar expresiones matemáticas sin errores de signo en pocos segundos.
- **Verificación simbólica:** Comprobación de tu resultado manual usando Python/SymPy para detectar fallos ocultos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que actualizas ahora: `docs/bitacora-agilidad.md` · Comando de verificación: `tail -n 5 docs/bitacora-agilidad.md`.

**Paso 1 — Registra tu tiempo y precisión en la batería de agilidad:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/docs
cd ~/labs/matematicas-base/aurora-math
printf -- "- [Módulo 7] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿A qué factor de ganancia lineal corresponde \(0\text{ dB}\)?

**Respuesta esperada:** \(|G| = 1\) (ni amplifica ni atenúa).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 4.1–4.5 (Funciones exponenciales y logarítmicas).

> **Hacia dónde vamos:** Ahora sumarás ángulos, vectores y ondas en el [Módulo 8: Trigonometría del triángulo](/curso/matematicas-base/8).
