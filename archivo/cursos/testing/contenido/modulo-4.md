# Módulo 4: Pruebas de Integración, Contratos y Bases de Datos

**Objetivo:** Pruebas contra BD real efímera, aislamiento entre tests y validación de contratos API.

#### Problema de apertura
Dos tests fallan solo cuando corren juntos porque comparten la misma fila en base de datos.

### Tema 1: Pruebas de Integración, Contratos y Bases de Datos · Integración · 2 h

Mockear SQL en memoria oculta errores reales de dialecto, restricciones e índices. En integración usas la base real (SQLite/Testcontainers) limpiando o revirtiendo transacciones por test.

#### Procedimiento y ejemplo resuelto paso a paso

**Causa:** Falta aislamiento de estado. **Solución:** Cada test crea datos únicos o corre dentro de una transacción con rollback.

#### Práctica guiada (predice antes de desplegar)
¿Qué verifica una prueba de contrato entre microservicios?

<details>
<summary>Comprobar predicción</summary>

Que productor y consumidor respetan el mismo esquema JSON, tipos y códigos HTTP sin levantar todo el clúster.

</details>

#### Detecta el error
Un test de integración depende del orden en que se ejecutan los archivos.

