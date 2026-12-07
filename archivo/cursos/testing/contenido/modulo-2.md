# Módulo 2: Pirámide de pruebas: Unitarias, Integración y E2E

**Objetivo:** Velocidad, costo de mantenimiento y qué probar en cada nivel sin duplicar esfuerzos.

#### Problema de apertura
¿Dónde pruebas las 20 reglas fiscales de un carrito: en 20 tests E2E con navegador o en 20 tests unitarios?

### Tema 1: Pirámide de pruebas: Unitarias, Integración y E2E · Aplicación · 1,5 h

La base son pruebas unitarias rápidas en memoria (reglas de negocio puras); la capa media valida integración real con BD/HTTP (p. ej. Testcontainers); la punta E2E valida flujos críticos de punta a punta.

#### Procedimiento y ejemplo resuelto paso a paso

En **20 tests unitarios** (corren en milisegundos) y solo 1–2 flujos E2E para verificar que UI + API + BD conectan bien.

#### Práctica guiada (predice antes de desplegar)
¿Qué problema causa el anti-patrón «cono de helado» (casi todo E2E)?

<details>
<summary>Comprobar predicción</summary>

Suites lentas, frágiles ante cambios de CSS/DOM y difíciles de diagnosticar.

</details>

#### Detecta el error
Un equipo levanta Docker y navegador real solo para probar una función matemática pura.

