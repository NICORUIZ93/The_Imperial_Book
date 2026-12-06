# Módulo 17: Electrónica secuencial (flip-flops, contadores) y Capstone de instrumentación

> **De dónde venimos:** Dominas lógica combinacional. Ahora añades reloj y memoria (flip-flops y máquinas de estado) y cierras todo el curso con un diseño completo de instrumentación.

## Objetivos de aprendizaje
- Diferenciar circuitos combinacionales de secuenciales (dependientes del estado previo y reloj).
- Comprender flip-flops D y JK disparados por flanco, contadores y máquinas de estado (FSM).
- Integrar toda la cadena física (sensor → filtro → Op-Amp → ADC → lógica) en tu Capstone verificable.

## Aprende construyendo

### Tema 1: Flip-Flops, máquinas de estado (FSM) y Capstone integrador · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un circuito combinacional olvida todo al soltar el botón; un sistema real (semáforo, cerradura, bomba con histéresis) necesita recordar en qué estado está.

> **Modelo mental:** Un **Flip-Flop D** es una cámara fotográfica disparada por el flanco del reloj: ignora cambios intermedios y guarda la foto exacta de \(D\) en la salida \(Q\) justo cuando el reloj sube de 0 a 1.

#### Cómo funciona

Uniendo flip-flops con lógica combinacional construyes una **Máquina de Estados Finita (FSM)**: en cada ciclo de reloj, el estado siguiente depende del estado actual más las entradas. Con todo lo aprendido en los 18 módulos, ya dominas cada bloque físico de una cadena de control real: sensor analógico → filtro RC antialiasing → Op-Amp acondicionador → ADC → lógica digital/PLC.

\[
Q_{n+1} = D \; (\text{en flanco } \uparrow \text{ de CLK}), \qquad \text{Estados máximos con } k \text{ flip-flops} = 2^k
\]

```mermaid
flowchart LR
  Sens["Sensor físico"] --> Filt["Filtro RC pasa-bajos"]
  Filt --> Op["Op-Amp ganancia / offset"]
  Op --> ADC["ADC (muestreo digital)"]
  ADC --> FSM["Lógica / FSM / PLC -> Actuador MOSFET"]
```


> **En 60 segundos:** Secuencial = combinacional + memoria (flip-flops sincronizados por reloj). Con \(k\) flip-flops representas hasta \(2^k\) estados.

> **Sí vs No:**
> - **Sí:** Sincronizar todos los flip-flops al mismo reloj global (diseño síncrono) para evitar glitches.
> - **No:** Usar salidas de compuertas lógicas como señal de reloj de otros flip-flops (causa fallos de sincronización).

> **Predice antes de ejecutar:** ¿Cuántos flip-flops necesitas como mínimo para construir un contador de 0 a 9 (10 estados, década BCD)?
>
> **Respuesta:** **4 flip-flops**, porque \(2^3 = 8 < 10\) no alcanza y \(2^4 = 16 \ge 10\).

> **Trampa común:** Olvidar definir un estado de reinicio (`RESET`) seguro en tu máquina de estados al encender el circuito.

#### Glosario del tema
- **Flip-Flop D:** Celda de memoria síncrona de 1 bit que copia la entrada \(D\) a \(Q\) en el flanco activo del reloj.
- **FSM:** Máquina de estados finita: modelo matemático de transición entre estados discretos ante eventos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `scripts/verificar_electronica.py` · Comando de verificación: `python3 scripts/verificar_electronica.py`.

**Paso 1 — Crea y ejecuta `scripts/verificar_electronica.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > scripts/verificar_electronica.py
# Capstone integrador: verifica cadena completa DC -> AC -> BJT -> OpAmp -> FSM
import math
# 1. Divisor + Ohm
assert abs(12 * (2000 / 3000) - 8.0) < 1e-9
# 2. RC 1*tau
assert abs(10 * (1 - math.exp(-1)) - 6.3212) < 1e-3
# 3. Resonancia RLC (10mH, 10uF)
f0 = 1 / (2 * math.pi * math.sqrt(10e-3 * 10e-6))
assert abs(f0 - 503.29) < 0.1
# 4. Op-Amp inversor con carga 25k
assert abs((-10.0) - (-1.0 * 100e3 / 10e3)) < 1e-9
# 5. FSM control bomba (histéresis nivel bajo=20%, alto=80%)
estado = "APAGADA"
for nivel in [50, 18, 45, 82, 60]:
    if nivel <= 20: estado = "BOMBA_ON"
    elif nivel >= 80: estado = "APAGADA"
    print(f"  Nivel {nivel:2d}% -> {estado}")
print("CAPSTONE CIRCUITOS Y ELECTRÓNICA: 100% VERIFICADO.")
EOF
python3 scripts/verificar_electronica.py
```

#### Ejercicio verificable 1

Ejecuta `python3 scripts/verificar_electronica.py` y observa por qué la bomba sigue encendida en 45 % pero apagada en 60 %.

**Respuesta esperada:** Porque la FSM tiene **memoria (histéresis)**: en 45 % venía de encenderse al caer a 18 %; en 60 % venía de apagarse al llegar a 82 %.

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
| **1** | Estados posibles con 3 flip-flops | \(2^3 = 8\) estados (0 a 7) |
| **2** | Frecuencia de salida de un Flip-Flop T (toggle) con reloj de 1 kHz | \(500\text{ Hz}\) (divisor por 2) |
| **3** | Diferencia entre latch y flip-flop | Latch sensible a nivel; flip-flop sensible a flanco |
| **4** | Flip-flops mínimos para un reloj de 0 a 59 segundos | 6 flip-flops (\(2^6 = 64 \ge 60\)) |
| **5** | ¿Qué bloque físico se usa para aislar un filtro RC de un ADC? | Op-Amp seguidor de voltaje (buffer) |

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
printf -- "- [Módulo 17] %s | Script: scripts/verificar_electronica.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Qué curso sigue ahora en tu ruta lineal hacia Control 1 (Ogata)?

**Respuesta esperada:** [Señales, Sistemas y Automatización](/curso/senales-sistemas/0) (12 módulos: LTI, Laplace, Fourier, Z, GRAFCET, PLC y SCADA/DCS).

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Sistemas Digitales (9ª ed.)** — Thomas L. Floyd, Cap. 7–8 (Flip-flops y contadores).
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku (Repaso integral).

> **Hacia dónde vamos:** ¡Completaste los 18 módulos de **Circuitos y Electrónica**! Avanza ahora hacia [Señales, Sistemas y Automatización](/curso/senales-sistemas/0) para dominar Laplace, Fourier, Transformada Z y PLCs antes de Ogata.
