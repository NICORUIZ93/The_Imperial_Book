# Agregar «Comprueba que funciona» a cada tema

Nicolás dijo: «la explicación me parece fenomenal, pero a la hora de verificar lo que se explicó, qué espera el estudiante, qué tiene que ver o confirmar para saber que todo va bien, no existe». Y: no meter textos que no aportan, como «**Fuente:** documentación oficial… Probado el 8 de diciembre…» (esas líneas ya se quitaron; no vuelvas a ponerlas ni frases parecidas: «probado», «salida real», «copiado de una ejecución real»).

## Qué agregar

Al final de cada tema (después de `#### Ejemplos` y de todo su contenido, justo antes del siguiente `### Tema`), una sección nueva:

```
#### Comprueba que funciona

1. <Lo que hace el estudiante en SU computador, concreto: qué archivo guarda, qué comando ejecuta, qué botón toca o qué URL abre.> Debes ver: <lo observable exacto: el texto en la página, la línea de la terminal, el código HTTP, el número de pruebas en verde…>.
2. …
3. …

**Si no ves eso:** <la causa más probable> → <qué hacer>. <una segunda causa → arreglo, si hace falta>.
```

Reglas:
- Entre 2 y 4 pasos. Cada paso termina en «Debes ver:» con algo que el estudiante puede comparar al carácter (cítalo entre comillas o en `código`).
- **Solo lo que ya está comprobado en el capítulo**: lo que debe ver sale de los bloques ```resultado / ```salida del mismo tema (o del ejemplo que el estudiante repite). No inventes salidas nuevas. Si necesitas una salida que no está en el tema, no la pongas.
- Que el estudiante pueda comprobar el concepto explicado, no solo que «compila»: p. ej. en signals, «toca Agregar dos veces → debe decir “Productos en el carrito: 2”»; en un error, «provoca el error, debes ver `TS2322…`; aplica el arreglo, debe desaparecer y la página volver a mostrar …».
- En «Dónde estamos»: comprobar que el proyecto del capítulo anterior arranca y se ve como debe antes de seguir.
- En «El error más común»: provocarlo, reconocer el mensaje, arreglarlo y ver que vuelve a funcionar.
- «Si no ves eso»: errores reales y frecuentes de ese paso (archivo sin guardar, servidor sin reiniciar, carpeta equivocada, nombre mal escrito, Docker apagado…) y su arreglo en una frase. Nada genérico tipo «revisa tu código».
- Párrafos ≤90 palabras, español, tono directo (tú). Sin «Fuente», sin fechas de prueba.
- No cambies nada más del tema.

## Validación

Pasa cada md por `quality-rules` como dice `/tmp/stage/INSTRUCCIONES.md` (debe dar `[]`). Trabaja sobre copias en `/tmp/stage/out-comprueba/<curso>/modulo-N.md` (copia desde `/home/claude/wt/web/public/content/<curso>/`), NO toques el repositorio. Reporte final breve: capítulos entregados y cualquier tema donde no había con qué comprobar (dilo, no inventes).
