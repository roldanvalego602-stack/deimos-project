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

## Ampliación — preferencias de accesibilidad
- Panel bilingüe en la barra de estado y menú lateral: tamaño de texto 100/115/130/150%, fuente convencional, espaciado, subrayado de enlaces, alto contraste, foco reforzado y reducción de movimiento (respeta el sistema).
- Diálogo nativo con cierre por Escape y retorno del foco, vista previa, restablecimiento y guardado local. Sin cookies nuevas ni envío a terceros.
- Preferencias compartidas con los módulos de mismo origen y pestañas del sitio; no se transmiten a Facebook. En vistas abiertas por separado, se aplican las preferencias almacenadas.
- Texto CSS escalable, paneles acotados y escalado de etiquetas cartográficas. El contraste modifica la interfaz, no las texturas, capas científicas ni las gráficas.
- Reducción de movimiento suspende desplazamientos automáticos y animaciones decorativas del archivo, permite abrir directamente una ficha y evita vuelos automáticos de cámara del mapa. La simulación activa conserva sus movimientos esenciales.
- Ejecutar `node tests/accessibility-preferences.cjs`. Pruebas simuladas: normalización, persistencia, sincronización de mismo origen, rechazo de origen ajeno, restablecimiento, foco y preferencia del sistema. El entorno no dispone de Chromium ejecutable para prueba visual automatizada; revisar en dispositivos reales, con tamaños máximos y en los tres temas.
- Pendiente: contraste medido, reflujo completo al 200%, lector de pantalla, alternativas no visuales para tareas espaciales, textos rasterizados del juego y gráficas, contenido de terceros. No es una certificación WCAG.

## Ampliación final de funciones — confort visual y alternativas
- Confort visual: paletas neutra y ámbar suaves (solo interfaz), opción de quitar efectos decorativos, prioridad del alto contraste y configuración persistente.
- Daltonismo: categorías de región identificadas por letras S/V/T/R además del nombre/color; telemetría EVA con texto de estado y patrones en las barras de alerta. No se aplican filtros cromáticos a capas MOLA, CTX, radiación, imágenes o gráficas; deben preservarse sus leyendas.
- Lectura en voz alta de Acerca de la misión, Sobre nosotros y ficha activa del Archivo. Velocidad configurable, cancelación y parada al dejar la vista. Usa voz del navegador, cuya disponibilidad/procesamiento dependen del navegador; no se lee texto de terceros, formularios o datos privados.
- Índice de regiones con nombre, categoría, descripción y coordenadas, accesible incluso si falla WebGL/Cesium ion. La localización 3D es opcional y requiere mapa conectado.
- Waypoints manuales mediante latitud/longitud, validación de rangos, distancia mínima, geodesia soportada y máximo de 20. Se guardan como coordenadas de referencia (altura de modelo nula en exportación), no como observaciones de elevación. El análisis MOLA sigue su cobertura y validación originales.
- Accesibilidad motriz: controles táctiles también en escritorio por preferencia, movimiento por pulsación de 450 ms opcional, cancelado al cambiar de dirección, perder foco, cancelar el puntero o salir de vista. No cambia las reglas físicas del juego.
- Pruebas: 12 suites Node, 5 pruebas Python, smoke EVA y compilación de preview. Test adicional verifica ocho pares de paleta: 8.20:1–21.00:1, preferencias, división de lectura, validación estructural del mapa, símbolos y liberación de movimiento. Son contrastes de los colores definidos, no una medición integral de cada combinación renderizada.
- Referencia WCAG 2.2, 1.4.3: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum ; 1.4.1: https://www.w3.org/WAI/fundamentals/accessibility-principles/ .
- Pendiente de validación manual: navegador/lector de pantalla real, contraste de todos los estados y tres temas, tamaño 200% y reflujo, prueba con voz real, navegación espacial no visual integral y mapa con token. Las gráficas, imágenes externas y canvas del juego no quedan completamente accesibles. No afirmar conformidad WCAG AA ni modificación médica del cansancio ocular. Revisar las funciones nuevas con móvil y escritorio antes de pasar al lanzamiento.
