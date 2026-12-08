# Módulo 4: Archivos, JSON, Regex y scripting CLI

**Objetivo:** Context managers (`with open(...)`), lectura/escritura JSON, expresiones regulares (`re`) y `argparse`.

#### Problema de apertura
Debes extraer todas las IPs sospechosas de un log de texto y exportarlas en un reporte JSON estructurado.

### Tema 1: Archivos, JSON, Regex y scripting CLI · Aplicación · 2 h

El bloque `with open(..., encoding='utf-8') as f:` garantiza que el archivo se cierre automáticamente incluso si ocurre una excepción, previniendo fugas de descriptores.

#### Procedimiento y ejemplo resuelto paso a paso

```python
import json, re
texto = 'Error desde 192.168.1.50 y 10.0.0.8'
ips = re.findall(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', texto)
reporte = {'total': len(ips), 'ips': ips}
print(json.dumps(reporte, indent=2))
```

#### Práctica guiada (predice antes de desplegar)
¿Por qué usar `json.loads()` en lugar de `eval()` al leer texto externo?

<details>
<summary>Comprobar predicción</summary>

`eval()` ejecuta código arbitrario (RCE crítico); `json.loads()` solo parsea datos JSON.

</details>

#### Detecta el error
Un script abre archivos con `f = open('a.txt')` sin `close()` ni `with`. Explica qué ocurre en bucles largos.

