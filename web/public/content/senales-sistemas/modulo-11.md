# Módulo 11: Redes industriales (Modbus/Profinet), SCADA, DCS/ISA-88 y puente al Ogata

> **De dónde venimos:** Dominas señales, transformadas, modelado físico, sensores, GRAFCET y PLC. En este cierre integras toda la arquitectura de planta y quedas 100 % listo para Control 1 (Ogata).

## Objetivos de aprendizaje
- Ubicar cada tecnología en la pirámide de automatización **ISA-95** (campo → PLC → SCADA → MES → ERP).
- Comprender protocolos industriales (Modbus TCP, Profinet, OPC UA), **DCS (PlantPAx)** y control por lotes **ISA-88**.
- Ejecutar la suite verificadora Capstone y arrancar Control 1 (Ogata) con agilidad total.

## Aprende construyendo

### Tema 1: Pirámide ISA-95, Modbus/OPC UA, SCADA vs DCS e ISA-88 · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un PLC aislado controla una máquina, pero una planta farmacéutica o química coordina cientos de lazos PID, históricos, alarmas, recetas y trazabilidad sin parar 24/7.

> **Modelo mental:** Un **PLC + SCADA** es como varios artesanos rápidos coordinados por un tablero central; un **DCS** (como Rockwell PlantPAx) es una orquesta integrada con base de datos única, redundancia nativa y alta disponibilidad para procesos continuos.

#### Cómo funciona

La norma **ISA-95** organiza la fábrica en 5 niveles (0: sensores/actuadores, 1: PLC/DCS, 2: SCADA/HMI, 3: MES producción, 4: ERP negocio). En comunicaciones de campo y supervisión dominan **Modbus TCP** (registros simples), **Profinet/EtherNet-IP** (tiempo real) y **OPC UA** (estándar seguro e interoperable). Para fabricación por lotes (*batch* en alimentos/farma), **ISA-88** separa la *receta* (procedimiento) del *equipo físico* (unidades/módulos de control).

\[
\text{Nivel 0 (4–20 mA)} \to \text{Nivel 1 (PLC/PID)} \to \text{Nivel 2 (SCADA/DCS)} \to \text{Nivel 3–4 (MES/ERP)}
\]

```mermaid
flowchart TD
  N4["Nivel 4 · ERP (Negocio)"] --> N3["Nivel 3 · MES (Producción / Trazabilidad)"]
  N3 --> N2["Nivel 2 · SCADA / HMI / DCS (OPC UA)"]
  N2 --> N1["Nivel 1 · PLC / Controladores PID (Profinet / Modbus)"]
  N1 --> N0["Nivel 0 · Sensores 4-20mA / Motores / Válvulas"]
```


> **En 60 segundos:** ISA-95 estructura la planta; OPC UA y Profinet conectan capas; ISA-88 ordena procesos por lotes; y ahora estás listo para diseñar los lazos PID y compensadores en Control 1 (Ogata).

> **Sí vs No:**
> - **Sí:** Segmentar estrictamente la red OT (PLCs y SCADA) de la red IT corporativa mediante firewalls y zonas DMZ industriales (IEC 62443).
> - **No:** Conectar un PLC con Modbus TCP (protocolo sin autenticación nativa) directamente a Internet.

> **Predice antes de ejecutar:** ¿Por qué **ISA-88** separa las recetas del equipamiento físico en una planta farmacéutica o de bebidas?
>
> **Respuesta:** Para poder cambiar fórmulas, temperaturas o tiempos de una receta sin tener que reprogramar ni revalidar el código base de válvulas y motores del PLC.

> **Trampa común:** Subestimar la ciberseguridad OT: un protocolo industrial clásico como Modbus TCP no cifra ni autentica tramas, por lo que requiere segmentación de red y transición hacia OPC UA con TLS.

#### Glosario del tema
- **SCADA:** Supervisory Control and Data Acquisition: sistema de supervisión, alarmas, tendencias históricas y operación de planta.
- **DCS:** Distributed Control System: arquitectura integrada y redundante diseñada para grandes plantas de proceso continuo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Señales y Automatización (aurora-sig)** · Carpeta única `~/labs/senales-sistemas/aurora-sig` · Archivo que creas ahora: `scripts/verificar_senales_sistemas.py` · Comando de verificación: `python3 scripts/verificar_senales_sistemas.py`.

**Paso 1 — Crea y ejecuta `scripts/verificar_senales_sistemas.py`:**
```bash
mkdir -p ~/labs/senales-sistemas/aurora-sig/{src,scripts,docs}
cd ~/labs/senales-sistemas/aurora-sig
cat << 'EOF' > scripts/verificar_senales_sistemas.py
# Capstone integrador Señales, Sistemas y Automatización + Simulador Modbus Holding Registers
registros_plc = {40001: 725, 40002: 1200}  # 72.5 °C (x10), 12.00 mA (x100)
temp_c = registros_plc[40001] / 10.0
corriente_ma = registros_plc[40002] / 100.0
assert abs(temp_c - 72.5) < 1e-9
assert 4.0 <= corriente_ma <= 20.0
print(f"Lectura Modbus OK -> Temp={temp_c} °C | Lazo={corriente_ma:.2f} mA")
print("CAPSTONE SEÑALES, SISTEMAS Y AUTOMATIZACIÓN: 100% VERIFICADO — Listo para Control 1 (Ogata).")
EOF
python3 scripts/verificar_senales_sistemas.py
```

#### Ejercicio verificable 1

Ejecuta `python3 scripts/verificar_senales_sistemas.py` y verifica que valida el registro Modbus y el lazo 4–20 mA.

**Respuesta esperada:** `Lectura Modbus OK -> Temp=72.5 °C | Lazo=12.00 mA` y `100% VERIFICADO`.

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
| **1** | Nivel ISA-95 donde viven los PLCs | Nivel 1 |
| **2** | Nivel ISA-95 donde vive SCADA / HMI | Nivel 2 |
| **3** | Estándar para automatización por lotes (*batch*) | ISA-88 (S88) |
| **4** | Protocolo moderno interoperable con cifrado nativo entre PLC y SCADA | OPC UA |
| **5** | Estándar de ciberseguridad para redes industriales OT | IEC 62443 |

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
printf -- "- [Módulo 11] %s | Artefacto: scripts/verificar_senales_sistemas.py | Verificado OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-senales.md
tail -n 5 docs/bitacora-senales.md
```

#### Ejercicio verificable 2

¿Cuál es el curso final de tu ruta **Ingeniería: De cero a Ogata** donde aplicarás todo esto al diseño de controladores PID, Bode, Nyquist y Espacio de Estados?

**Respuesta esperada:** [Control 1 — Sistemas de control desde cero](/curso/control-1/0) (30 módulos completos del Ogata).

</details>

## Bibliografía recomendada para profundizar
- **Automatización Industrial y Comunicaciones (Modbus, Profinet, SCADA)** — Cap. 6–9.
- **Ingeniería de Control Moderna (5ª ed.)** — Katsuhiko Ogata (Puente directo al Cap. 1).

> **Hacia dónde vamos:** ¡Completaste **Señales, Sistemas y Automatización**! Ahora entra con total agilidad a [Control 1 — Sistemas de control desde cero (Ogata)](/curso/control-1/0).
