# Módulo 2: Diseño HMI de alto rendimiento (Norma ISA-101)

**Objetivo:** Fondo gris neutro, uso reservado de colores brillantes solo para anomalías y jerarquía Nivel 1–4.

### Tema 1: Diseño HMI de alto rendimiento (Norma ISA-101) · Aplicación · 2,0 h

#### Problema de apertura
En una sala de control tradicional, las pantallas muestran tuberías con degradados 3D, motores verde brillante cuando están encendidos, flamas animadas y 15 indicadores digitales parpadeando en rojo y amarillo. Tras 4 horas de turno, el operador no nota que la presión de un reactor subió gradualmente hasta el límite crítico. ¿Por qué esa interfaz falla ergonómicamente y cómo la corrige la norma **ANSI/ISA-101**?

#### Marco teórico y modelo mental

##### 1. Principios de HMI de Alto Rendimiento (ISA-101)
El objetivo de una HMI no es ser un dibujo realista del proceso, sino **acelerar la conciencia situacional (*situational awareness*)** del operador para detectar desviaciones antes de que disparen una alarma:
- **Fondo gris neutro** (`#D0D0D0`–`#E0E0E0` o gris medio oscuro uniforme): Reduce la fatiga ocular y maximiza el contraste cuando aparece una anomalía real.
- **Uso reservado del color:**
  - Estados normales (motor en marcha, válvula abierta, nivel en rango): **tonos neutros/grises o blanco/gris oscuro** sin saturación. ¡No usar verde brillante para "todo está bien" en toda la pantalla!
  - **Colores brillantes (rojo, ámbar/amarillo, magenta):** Reservados **exclusivamente para condiciones anormales o alarmas** según su prioridad.
- **Información contextual en lugar de números aislados:** Un número suelto (`75.2 °C`) no dice si es normal o peligroso. Se sustituye por **indicadores analógicos móviles (*moving analog indicators*)** con banda normal sombreada y marcas de límite alto/bajo.

##### 2. Jerarquía de Pantallas Nivel 1 a Nivel 4
ISA-101 estructura la navegación en cuatro niveles progresivos (*progressive disclosure*):

```mermaid
flowchart TB
    L1["Nivel 1: Visión General de Planta / Área (KPIs, tendencias clave, estado global)"]
    L2["Nivel 2: Control de Unidad / Subproceso (Lazos principales, operación normal)"]
    L3["Nivel 3: Detalle de Equipo / Diagnóstico (Interlocks, faceplate, I/O)"]
    L4["Nivel 4: Soporte / Mantenimiento (Sintonía PID, calibración, diagnósticos avanzados)"]
    L1 --> L2
    L2 --> L3
    L3 --> L4
```

- **Nivel 1 (Overview):** Para un solo vistazo del operador/supervisor. Pocos detalles de tubería, énfasis en KPIs, tendencias de las últimas horas y resumen de alarmas.
- **Nivel 2 (Unit Control):** Pantalla principal de operación diaria (reactores, bombas, lazos de control y secuencias).
- **Nivel 3 (Detail):** *Faceplates* emergentes, condiciones de permiso (*permissives*) e *interlocks* de un equipo específico.
- **Nivel 4 (Diagnostic/Support):** Pantallas de ingeniería/mantenimiento (sintonía PID, configuración de alarmas, estado de módulos de red).

#### Ejemplo resuelto paso a paso
Rediseña la visualización de una bomba centrífuga y la temperatura de su tanque (`TT-101`, rango \(0\text{–}150\,^\circ\text{C}\), banda normal \(60\text{–}85\,^\circ\text{C}\), alarma alta \(95\,^\circ\text{C}\)):
1. **Fondo:** Gris neutro (`#D8D8D8`), tuberías en gris oscuro (`#606060`) sin sombras 3D.
2. **Bomba en marcha normal:** Cuerpo en gris claro/blanco con etiqueta `"RUN"`, sin color verde chillón. Si falla por sobrecarga, aparece un indicador rojo brillante con forma geométrica distintiva (código redundante color + forma para daltónicos).
3. **Temperatura `TT-101`:** Barra vertical con zona sombreada de \(60\text{–}85\,^\circ\text{C}\) (normal) y marcas en \(95\,^\circ\text{C}\) (alarma). El operador ve en \(0{,}5\,\text{s}\) que \(83\,^\circ\text{C}\) se acerca al borde superior de la zona normal.

#### Práctica guiada (predice antes de desplegar)
¿Por qué ISA-101 exige **redundancia visual (color + texto/forma)** para las alarmas en lugar de depender únicamente del color rojo o amarillo?

<details>
<summary>Comprobar predicción</summary>

1. Aproximadamente el \(8\,\%\) de los hombres presenta algún grado de daltonismo (deficiencia rojo-verde).
2. En salas muy iluminadas o pantallas envejecidas, el contraste de color puede degradarse. Combinar **color + símbolo geométrico (triángulo/cuadrado/rombo) + número/letra de prioridad** garantiza identificación inequívoca.

</details>

#### Detecta el error
En una pantalla Nivel 1 (*Plant Overview*), un diseñador coloca 45 bombas con su corriente en amperios, temperatura de cojinetes y animaciones de hélice girando a velocidad variable. ¿Qué principios de ISA-101 viola?

<details>
<summary>Ver diagnóstico del error</summary>

Viola dos principios clave:
1. **Nivel jerárquico incorrecto:** El detalle de corrientes y cojinetes pertenece al **Nivel 2 o Nivel 3**, no al Nivel 1.
2. **Ruido visual y animación distractora:** Las hélices girando capturan la atención periférica del ojo humano (diseñada evolutivamente para detectar movimiento), impidiendo que el operador note cambios reales o alarmas. El parpadeo y movimiento deben reservarse solo para alarmas no reconocidas.

</details>

---

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Asocia cada pantalla a su nivel ISA-101 (Nivel 1, 2, 3 o 4):
a) Pantalla con curvas de sintonía \(K_p, T_i, T_d\) de un lazo PID y estado de tarjetas de red Profinet.
b) Vista global de toda la planta mostrando el OEE de 4 líneas y el conteo de alarmas activas.
c) Ventana emergente (*faceplate*) de la válvula `XV-204` mostrando sus 4 *interlocks* de seguridad.
d) Esquema operativo de la línea de pasteurización con controles de marcha/paro y consignas de flujo.

<details>
<summary>Ver solución paso a paso</summary>

- **a)** Nivel 4 (Soporte / Mantenimiento).
- **b)** Nivel 1 (Visión general de planta).
- **c)** Nivel 3 (Detalle de equipo).
- **d)** Nivel 2 (Control de unidad).

</details>

#### Ejercicio 2 (Nivel 2 · Aplicación)
Una pantalla HMI actual usa fondo negro (`#000000`), tuberías verde neón (`#00FF00`) para flujo activo y texto blanco puro (`#FFFFFF`). Propón una paleta de reemplazo compatible con ISA-101 para: (1) fondo, (2) equipo en marcha normal, (3) equipo detenido normal, y (4) alarma Prioridad 1 (Crítica).

<details>
<summary>Ver solución paso a paso</summary>

1. **Fondo:** Gris neutro suave (`#D3D3D3` o `#DCDCDC`) para evitar deslumbramiento y fatiga por alto contraste extremo.
2. **Equipo en marcha normal:** Blanco/gris claro (`#F5F5F5`) con borde gris oscuro (`#555555`).
3. **Equipo detenido normal:** Gris medio (`#9E9E9E`) claramente distinguible del estado en marcha sin usar rojo.
4. **Alarma Prioridad 1:** Rojo saturado (`#D32F2F`) acompañado de un símbolo distintivo (ej. triángulo `▲` + `"P1"`).

</details>

#### Ejercicio 3 (Nivel 3 · Diseño)
Diseña la distribución de una pantalla **Nivel 2** para un tanque mezclador con 2 bombas de alimentación, 1 agitador, control de nivel (`LT-101`) y temperatura (`TT-101`). Indica qué elementos van fijos en la cabecera global, qué va en el área de proceso y cómo se accede al Nivel 3 sin saturar la pantalla.

<details>
<summary>Ver solución paso a paso</summary>

- **Cabecera fija superior (siempre visible):** Banner de las últimas 3 alarmas de mayor prioridad sin reconocer, botón de silencio/reconocimiento, usuario conectado y navegación rápida a Nivel 1.
- **Área central de proceso (2D plano):** Esquema limpio del tanque con indicadores analógicos móviles para `LT-101` y `TT-101` (con banda normal sombreada) y mini-tendencia de los últimos 30 minutos junto al lazo principal.
- **Acceso a Nivel 3:** Al hacer clic sobre cualquier bomba o agitador se abre un *faceplate* lateral (sin tapar el tanque) con modos Auto/Manual, *interlocks* y horas de operación.

</details>

---

### Resumen de fórmulas y criterios
- **Jerarquía ISA-101:** Nivel 1 (*Overview*) → Nivel 2 (*Unit Control*) → Nivel 3 (*Equipment Detail*) → Nivel 4 (*Support/Maintenance*).
- **Regla cromática:** Fondo gris neutro; **color brillante = anomalía**; redundancia **color + forma/texto**.

### Bibliografía
- ANSI/ISA-101.01-2015: *Human Machine Interfaces for Process Automation Systems*.
- Hollifield, B., Oliver, D., Nimmo, I., & Habibi, E. (2008). *The High Performance HMI Handbook*. PAS.
