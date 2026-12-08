# Cómo se eligen los videos de YouTube de cada capítulo

1. **Candidatos.** Entre 8 y 10 videos, de varias búsquedas distintas en español (no solo la primera).
2. **Filtro.** En español, se puede insertar en otra página (`playableInEmbed`), duración adecuada al tema.
3. **Transcripción completa.** Se lee la transcripción del video para comprobar:
   - que explica desde cero y no se salta pasos;
   - que usa el mismo método y la misma notación que el libro del curso;
   - que no tiene errores en los ejercicios;
   - en qué minuto empieza y termina el tema (campo `inicio`).
4. **Calidad.** Proporción de «me gusta» sobre vistas, canal educativo, comentarios que señalen errores.
5. **Aprobación.** Se presentan los 3 finalistas con sus datos y el porqué; el estudiante aprueba.

En el bloque ```video, el campo `datos` guarda vistas, «me gusta», duración, la fecha en que se tomaron y
por qué se eligió. Lo que no se revisó se dice ahí mismo.
