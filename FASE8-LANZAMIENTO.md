# Fase 8 — Candidato de lanzamiento y decisión GO / NO-GO
Fecha: 19 de diciembre de 2026. Estado: **NO-GO público, candidato local revisable**.
Dominio previsto: https://deimos.quorumhex.com. Worker independiente: deimos-project. No se ha desplegado ni configurado DNS.

## Aceptaciones y evidencia
- Diego confirma funcionamiento local de fase 7 y `mola_available: true` en release.json de su equipo. No se presume que se hayan probado todas las funciones asistivas ni que exista un despliegue público.
- Se documentaron los dos productos de Mars Trek que permanecen activos: los identificadores coinciden con los nombres de los archivos fuente USGS, cuyas fichas declaran dominio público sin restricciones de uso. Los créditos y enlaces públicos incluyen ahora USGS Astrogeology y NASA Ames para Viking. No se almacena un espejo de sus teselas.
- RAD: el catálogo oficial identifica MSL/RAD Level 2 Observation como público; SPDF/CDAWeb declara CC0 salvo indicaciones particulares. El archivo local conserva créditos y reglas de uso; el sitio enlaza su ficha oficial. No se afirma que los datos sean un pronóstico.
- CTX beta01 independiente sigue retirado; no se modifican las atribuciones de Cesium Mars.
- Diego informa que aún no hay respuesta de Cesium y que no recuerda qué licencia se seleccionó en la entrega original. Las autorizaciones de publicación del equipo y galería ya se documentaron por separado.
- Los términos oficiales de Space Apps 2026, actualizados el 7 de agosto, prevén disponibilidad libre o licencia OSI de contenido original creado para el evento y distribución NASA bajo Apache 2.0 si no se especifica otra. Revisar ficha, referencias y licencia de la entrega real. No aplicar automáticamente esa licencia a fotos posteriores, código añadido después del evento ni materiales de terceros, ni modificar la entrega original. No se localizó la ficha exacta de ORBITRON V2 en la búsqueda pública realizada.

## Lista de cierre
| Comprobación | Estado | Evidencia requerida |
|---|---|---|
| Integridad de datos MOLA | Confirmada por Diego en preview | Conservar SHA y release.json del candidato exacto final |
| Atribución y procedencia de MOLA visual, Viking, RAD | Favorable documentalmente | Mantener enlaces y créditos; revisar condiciones particulares si se encuentran |
| Cesium Mars, uso público del plan y cuotas | Pendiente | Respuesta de Cesium; comprobar token dedicado, alcance del asset y condiciones |
| Entrega original Space Apps | Pendiente | Enlace a la ficha Project del equipo, licencia elegida y referencias; si no se eligió, documentar alcance del régimen previsto por términos 2026 |
| Pruebas locales generales | Aceptadas por Diego para fase 7 | Revisión visual final de créditos modificados |
| Accesibilidad y dispositivos | Validación funcional, no certificación | Teclado, foco, textos 150–200%, contraste, lector de pantalla, dispositivos táctiles; registrar limitaciones |
| Aprobación del commit final | Pendiente | Decisión explícita de Diego una vez resueltas condiciones anteriores |
| Infraestructura pública | Pendiente | Comprobar Worker, certificado, DNS, versión, smoke HTTPS y prueba manual |

## Secuencia de lanzamiento, únicamente tras decisión GO
1. Cerrar los pendientes de derechos; guardar constancia privada. Asegurar Git LFS materializado, árbol de trabajo limpio y token Cesium de navegador limitado a los recursos y al dominio.
2. Revisar el commit final, ejecutar `python3 scripts/release.py --preview` con token de revisión; confirmar versión y MOLA disponible, créditos, mapa, simulador, noticias y accesibilidad.
3. Obtener SHA completo (`git rev-parse HEAD`) y registrar aprobación explícita de ese commit. Configurar variables de compilación únicamente entonces (ver FASE7-PRELANZAMIENTO.md). No activar aprobaciones para ocultar bloqueos.
4. Compilar mediante `python3 scripts/release.py --production` y verificar el paquete. Si falla, detener; no desplegar dist previo.
5. Desplegar solo el Worker independiente deimos-project; añadir exclusivamente el dominio deimos.quorumhex.com después de verificar que no existe conflicto. No modificar el dominio principal. No activar previews públicas ni rutas adicionales.
6. Después de propagación, ejecutar `python3 scripts/check_live.py --commit SHA_COMPLETO` y realizar validación funcional real en navegador. Registrar ID de versión, resultado, fecha y responsable. No dar por concluido lanzamiento si HTTPS o módulos críticos fallan.
7. Si falla el primer lanzamiento, retirar solo ese dominio personalizado; si ya hay versión buena, restaurarla desde Cloudflare. Ver FASE7-PRELANZAMIENTO.md.

## Fuentes de comprobación documental
- https://trek.nasa.gov/tiles/apidoc/trekAPI.html?body=mars
- https://treks.jpl.nasa.gov/
- https://astrogeology.usgs.gov/search/map/mars_mgs_mola_global_color_shaded_relief_463m
- https://astrogeology.usgs.gov/search/map/mars_viking_colorized_global_mosaic_232m
- https://catalog.data.gov/dataset/mars-science-laboratory-msl-radiation-assessment-detector-rad-level-2-observation-dosimetr
- https://cdaweb.gsfc.nasa.gov/cdaweb/cdaweb_anonymousftp.htm
- https://www.spaceappschallenge.org/legal/

## Pruebas de esta revisión
13 suites Node, 9 pruebas Python, smoke EVA, compilación y verificación local de 438 archivos sin raster MOLA íntegro en el espejo de revisión. El raster sí está disponible según Diego en su clon previo. No se verificó el servicio remoto, ni se activó ninguna aprobación de publicación. El sitio no cuenta con certificación de accesibilidad o cumplimiento legal.
