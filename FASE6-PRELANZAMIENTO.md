# Fase 6 — Autoría, licencias y procedencia
Fecha: 18 de diciembre de 2026; actualización: 19 de diciembre de 2026. Alcance: demostración educativa web de DEIMOS, no la venta de un producto ni la modificación de la entrega original al hackathon.

## Autorizaciones registradas
Diego, líder del proyecto, confirmó expresamente que los seis integrantes aprobaron la publicación de sus nombres y contribuciones en deimos.quorumhex.com, que existe autorización de los autores de las seis fotos (incluida la versión editada) y que la demostración será gratuita, independiente y sin publicidad ni promoción comercial. Se registra su declaración, sin adjuntar permisos personales al repositorio ni afirmar que se han verificado documentos individuales. Conservar las autorizaciones en privado. No se agregan fotos adicionales de terceros.

## Inventario y condiciones
| Material | Procedencia y tratamiento | Estado |
|---|---|---|
| Código e identidad | Autoría colectiva ORBITRON V2; logos de Adriana | Autorización de publicación confirmada por dirección. No equivale a una cesión ni a una licencia abierta general. |
| Galería | 6 archivos aprobados; celebración con fondo editado por IA; trofeo sin esa edición | Autorización confirmada por dirección; conservar créditos de autor si se solicitaron y autorizaciones de personas identificables. |
| Imagen de Marte de inicio | Ilustración generada | Identificada como ilustración; no se atribuye a NASA. |
| Música | Agradecimiento textual a Pink Floyd, «Time» | No incluir audio, letra, portada ni reproducción. |
| Noticias | Cuatro enlaces/embeds originales de Facebook | Mantener publicación original y atribución; no descargar ni redistribuir contenido de terceros. Si una publicación deja de ser pública, conservar solo enlace o retirar. |
| CesiumJS 1.146.0 | Apache-2.0 y avisos de dependencias incluidos en distribución | Conservar LICENSE.md y ThirdParty*.json. |
| Phaser 3.80.1, Leaflet 1.9.4, Chart.js 4.4.1 | MIT, BSD-2-Clause y MIT; versiones según archivos y documentación del simulador | Conservar licencias locales; verificar avisos de subdependencias en las actualizaciones. |
| Cesium Mars | Cesium ion asset 3644333, servicio remoto (no se descarga ni se empaqueta un espejo de los tiles) | Condicionado al plan y a las condiciones de contenido. Consulta enviada por Diego a Cesium el 19 de diciembre de 2026; pendiente de respuesta sobre demo interactiva pública, plan y atribución. Revisar cuotas. El token limitado no es una licencia. |
| MOLA | NASA PDS / MOLA Science Team, megt00n090hb v1.1, D. E. Smith y M. N. Hughes (2026); etiqueta XML y hash conservados, celdas copiadas sin pérdida | Archivo público identificado. Mantener etiqueta, atribución y restricciones específicas que indique el archivo. |
| Mars Trek | Mars_MGS_MOLA_ClrShade_merge_global_463m, Mars_Viking_MDIM21_ClrMosaic_global_232m | Streaming WMTS público documentado; coincidencia exacta de identificadores y archivos fuente USGS. Fichas USGS de ambos productos: dominio público, sin restricciones de uso declaradas. Conservar créditos NASA/USGS y respetar condiciones de operación del servicio, sin espejos ni descargas masivas. |
| Mosaico CTX independiente (beta01) | Retirado por decisión de Diego el 19 de diciembre de 2026: sin botón, proveedor de teselas, comando de voz ni referencia pública activa | No requiere confirmación de derechos para esa capa retirada. No altera la composición ni los créditos de Cesium Mars. |
| RAD | NASA CDAWeb MSL_RAD_OBS-L2; CSV conserva cabeceras y reglas de uso, PI D. Hassler, SwRI Boulder; observaciones históricas calibradas | Crédito explícito en mapa y fuentes; registro oficial del catálogo de datos de EE. UU. identifica el conjunto como público y remite a condiciones de obras gubernamentales; CDAWeb indica CC0 salvo excepción. Cabecera local pide citar y consultar al equipo para detalles de procesamiento/uso; no indica prohibición específica. Mantener cabecera y atribución. No es un pronóstico. |
| Datos EVA | DEM de prueba generado, recursos y parámetros modelados; referencia bibliográfica Hassler et al. (2014) | No presentar datos simulados como mediciones ni atribuirlos como un conjunto de datos de NASA. |
| Archivo de misiones | Narrativa y dibujos SVG del proyecto; hechos de divulgación | Mantener redacción propia, no copiar bloques o imágenes de terceros. |

## Referencias consultadas
- NASA Media Usage Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/ — uso informativo/educativo sujeto a condiciones, sin aval implícito; las marcas y los materiales de terceros no se entienden como libres automáticamente.
- NASA Space Apps Challenge: https://www.spaceappschallenge.org/legal/ — establece condiciones para materiales externos de la solución presentada y documentación de licencias. Revisar términos aceptados y licencia de la entrega 2026 original; esta fase no los modifica retrospectivamente. No adoptar unilateralmente una licencia de código para todo el equipo.
- Cesium ion: https://cesium.com/legal/terms-of-service/ (2.2, 2.2.3 y términos de terceros), https://cesium.com/platform/cesium-ion/pricing/ — plan personal no comercial, sujeto a restricciones; no asumir permiso por ser gratuito ni por haber funcionado.
- NASA PDS MOLA: https://pds-geosciences.wustl.edu/missions/mgs/megdr.html
- Mars Trek: https://trek.nasa.gov/tiles/apidoc/trekAPI.html?body=mars — identificación exacta de ambas capas. USGS: https://astrogeology.usgs.gov/search/map/mars_mgs_mola_global_color_shaded_relief_463m y https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m — fuentes exactas y condiciones.
- RAD: https://catalog.data.gov/dataset/mars-science-laboratory-msl-radiation-assessment-detector-rad-level-2-observation-dosimetr y https://cdaweb.gsfc.nasa.gov/cdaweb/cdaweb_anonymousftp.htm — catálogo del conjunto y condiciones del archivo.
- Murray Lab: https://murray-lab.caltech.edu/CTX/index.html — antecedente de la decisión de retirar la capa independiente beta01; no se sirve ese mosaico por separado.
- NASA RAD: https://cdaweb.gsfc.nasa.gov/ ; instrumento https://doi.org/10.1007/s11214-012-9913-1 ; las cabeceras del CSV contienen el crédito requerido y reglas de uso.
- Simulador: simulator/docs/fuentes.md y simulator/docs/supuestos.md.

## Cambios y aceptación
- Actualización del 19 de diciembre: eliminada la capa CTX independiente y sus controles, traducciones y carga remota. Se mantienen superficie natural, MOLA, Viking y RAD. Se conservan todos los avisos del proveedor del globo. La solicitud de confirmación a Cesium fue enviada por Diego; no se ha recibido una respuesta en esta revisión.
- Evidencia en entorno de revisión: 13 suites Node (incluida rights.cjs), 5 pruebas Python, smoke EVA y preview de 436 archivos. El raster MOLA original no está presente en este entorno; la prueba de división y hash usa fixture y la vista previa indica que no hay elevación MOLA. No se verificaron sesiones externas con credenciales reales ni el renderizado de créditos en dispositivos.
Créditos públicos bilingües, enlaces de archivo y licencias, distinción entre datos observados/simulados, reconocimiento específico a RAD, créditos de capas y aviso de independencia. El build exige también DEIMOS_RIGHTS_APPROVED=1 en producción. No se incluye esa variable en preview ni se configuran Cloudflare/DNS aquí. Esta validación es declarativa, no una verificación automatizada de derechos.

**Antes de producción:** confirmar el alcance del plan de Cesium para visitantes externos y asset; conservar evidencia de las fichas exactas Mars Trek/USGS y RAD ya localizadas, revisar documentación y licencia del proyecto original de Space Apps, y comprobar atribuciones renderizadas en móvil/escritorio (sin superposiciones). Conservar constancia privada. Solo entonces activar la nueva variable, junto con la aprobación general y token restringido. Si las condiciones no se pueden confirmar, sustituir o desactivar el material afectado; no activar el indicador por conveniencia.

Dictamen: autorización del equipo y fotos confirmada por dirección; implementación de atribuciones completada, **publicación definitiva todavía condicionada** a derechos externos y validación manual. No es asesoría legal ni certificación de cumplimiento.

Actualización de fase 8: comprobación documental favorable de los productos exactos MOLA visual y Viking, y del conjunto RAD. No equivale a licencia de Cesium Mars ni a garantía de disponibilidad de Mars Trek. Cesium sigue sin responder según Diego.
