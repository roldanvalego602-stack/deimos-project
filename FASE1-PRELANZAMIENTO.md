# Fase 1 — integridad técnica y científica
18 de diciembre de 2026 — rama feature/deimos-deploy

## Cambios
- Empaquetado MOLA regional sin pérdida en 253 teselas de hasta 512 KiB. Validación del raster original por longitud y SHA-256 del objeto Git LFS; etiqueta PDS y manifiesto públicos.
- Análisis de rutas, sitios de aterrizaje y operaciones consumen elevaciones por tesela. Caché de 12 teselas y lectura secuencial por grupo; coordenadas planetocéntricas y rechazo de rutas fuera de cobertura. Se mantiene la distinción entre los datos MOLA regionales y la visualización global.
- Mensajes de disponibilidad y cobertura en español/inglés; borrado del perfil anterior al repetir un análisis.
- Pruebas de arranque de Cesium corregidas: siete escenarios simulados, incluido éxito y fallo parcial.
- Instrucciones de token de navegador dedicado, recursos y URL restringidos en README. El token no se añade al repositorio.

## Evidencia ejecutada
- 7 suites Node de nivel raíz correctas, incluido el motor MOLA.
- 5 pruebas Python correctas, incluidas las verificaciones de integridad, división sin pérdida con un raster sintético pequeño y bloqueo por objeto ausente.
- Smoke test del simulador correcto.
- Compilación de vista previa: 434 recursos; MOLA marcado no disponible porque no se dispone del objeto LFS original en el entorno de auditoría.

## Pendientes de aceptación (NO-GO)
- Materializar el objeto original Git LFS, comprobar su SHA-256 y reconstruir la vista previa. Las pruebas sintéticas no validan mediciones reales de Marte.
- Revisar una ruta dentro y otra fuera de la región en el navegador real, y los informes de aterrizaje/operaciones con el conjunto auténtico.
- Verificar rotación y configuración del token de lectura para Cesium, sin publicarlo ni copiarlo al repositorio, y comprobar el mapa real en móvil y escritorio.
- Garantizar que el entorno de compilación de Cloudflare materialice el objeto LFS. Producción queda bloqueada si no lo hace.
- No se autorizó ni ejecutó un despliegue de producción en esta fase. Continuar con las demás fases de la auditoría antes de publicar.

Véase README.md para instrucciones locales y AUDITORIA-PRELANZAMIENTO.md para el diagnóstico inicial.

## Aceptación local comunicada por Diego
- Git LFS instalado. El SHA-256 del raster recuperado coincide exactamente con el objeto esperado.
- Diego confirmó que todo funciona tras las instrucciones de compilación y revisión.
- Se registra aceptación funcional comunicada, no una medición independiente de cada valor de elevación ni de la configuración de producción.
