# Fase 5 — Accesibilidad e internacionalización

## Cambios
- Etiquetas explícitamente asociadas a controles del planificador, comparación, riesgo, radiación y operaciones.
- Pestañas del planificador y archivo con semántica ARIA y navegación mediante flechas izquierda/derecha e Inicio/Fin; Escape y cierre de la ficha del archivo devuelven el foco al elemento de origen.
- El teclado del mapa ya no intercepta teclas destinadas a controles interactivos. Se añadió un indicador de foco en los tres temas del mapa.
- Estados del planificador y mensajes de fallo identificados semánticamente, gráficas con nombre accesible; HUD de EVA evita anunciar constantemente inventario, flota y bases.
- Traducidos 45 textos narrativos del archivo (nueve misiones), junto con abundantes datos y etiquetas de fichas y algunos mensajes dinámicos de EVA y del mapa. Se conservan los datos científicos originales y textos escritos por el usuario.
- Caché versionada en los recursos modificados.

## Evidencia
10 suites Node, 5 pruebas Python y smoke del simulador aprobados. Vista previa de 433 archivos construida sin raster MOLA original en este entorno. La prueba nueva comprueba estructura y traducciones; no sustituye una auditoría real de tecnología asistiva.

## Aceptación local
1. Alternar Automático / Español / English y revisar historia y datos de las nueve misiones.
2. Navegar con Tab y Shift+Tab; en pestañas de historia/datos y planificador usar flechas izquierda/derecha, Inicio/Fin y Enter. Cerrar la ficha con Escape y verificar retorno del foco.
3. Revisar foco visible en tres temas, zoom del navegador al 200%, y que flechas/WASD no muevan cámara mientras se modifican formularios.
4. Probar EVA, alertas y acciones; verificar que la traducción no modifique nombres de misión introducidos manualmente.
5. Validar con lector de pantalla y comprobar contrastes reales. Aún no se certifica WCAG, navegación no visual integral del mapa/canvas, equivalentes de todas las acciones táctiles/espaciales, ni traducción exhaustiva de todos los mensajes de EVA, gráficas y contenido externo.

Dictamen: mejoras implementadas, pendientes de aceptación manual. No se modifican main, Cloudflare ni DNS.
