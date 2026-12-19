# Fase 7 — Preparación de infraestructura y operación
Fecha: 19 de diciembre de 2026. Estado: validación local confirmada por Diego; **no autorizado para publicar**. Cesium ion y la revisión externa de fase 6 siguen pendientes. No se ha cambiado Cloudflare, DNS, main ni ningún servicio de quorumhex.com.

## Candidato y comprobaciones
- `python3 scripts/release.py --preview`: ejecuta todas las suites, compila únicamente preview-dist y verifica el contenido. No despliega; permite ausencia de raster original en preview. `scripts/build.py --preview` sigue disponible para vista rápida.
- `release.json`: identificación del proyecto, modo, SHA-1 de Git (null en una copia sin .git) y disponibilidad de MOLA; no contiene token, datos personales ni aprobaciones. El servidor debe servirlo con no-store.
- Página 404 bilingüe accesible y respuesta real de error configurada con `assets.not_found_handling: "404-page"`; no se usa fallback SPA que confunda un recurso inexistente con una página válida.
- `scripts/release.py --production`: exige SHA completo de HEAD igual a DEIMOS_RELEASE_COMMIT, ambas aprobaciones y token. Rechaza cambios locales, archivos públicos ignorados/no rastreados, SHA de CI discordante, ausencia de LFS íntegro, recursos privados, LFS no materializado, tamaños superiores a 25 MiB, más de 20,000 archivos y estructura de bloques MOLA inconsistente. No ejecuta Wrangler. `scripts/build.py` ya no permite producción directa desde CLI.
- `scripts/check_live.py --commit SHA_COMPLETO`: comprobación HTTPS de solo lectura posterior a despliegue para el dominio previsto; no imprime el token ni ejecuta cambios. Comprueba identificador, modo/ MOLA, cabeceras, cuatro entradas HTML y cuatro rutas que deben devolver 404. No reemplaza pruebas de WebGL, Cesium, Facebook, voz o simulador en hardware real.
- Los indicadores son declaraciones del responsable, no verifican por sí solos licencias o permisos del token.

## Preparación en Cloudflare (solo después del cierre de fase 6)
Crear o usar Worker independiente **deimos-project**, no el Worker principal de Quorumhex. Mantener desactivadas URLs workers.dev, versiones y preview builds. No agregar todavía ruta, DNS ni dominio. No conectar la rama con despliegue automático hasta que se confirme el lanzamiento; si se conecta después, configurar rama de producción feature/deimos-deploy (transitoriamente, sin modificar main), desactivar previews y usar:
- Raíz: /
- Build: `python3 scripts/release.py --production`
- Deploy: `npx wrangler deploy`
- Variables de compilación (no runtime): DEIMOS_ION_TOKEN como secreto (token público limitado para navegador, sin registrarlo), DEIMOS_RELEASE_APPROVED=1, DEIMOS_RIGHTS_APPROVED=1 y DEIMOS_RELEASE_COMMIT=<SHA de 40 caracteres revisado>.
- Si Cloudflare no materializa Git LFS, **no relajar** el build: preparar localmente en clon limpio con git-lfs y desplegar manualmente solo tras la autorización. No se presupone disponibilidad de LFS en CI. Nunca usar dist previo si falló la nueva compilación.
- Tras comprobar el candidato aprobado, añadir únicamente el dominio personalizado deimos.quorumhex.com en el Worker independiente. Comprobar certificado TLS y ausencia de conflicto con una ruta/registro existente antes de confirmar. Mantener dominio raíz y sus aplicaciones intactos; no comprar un plan adicional sin necesidad comprobada.
- Después de desplegar: ejecutar check_live.py con el mismo SHA. Verificar acceso HTTPS en PC/móvil, tema e idioma, mapa/capas, MOLA dentro/fuera de cobertura, EVA, noticias y permisos de micrófono. Comprobar consumo de Cesium ion y créditos visibles.

## Recuperación y mantenimiento
Registrar SHA Git, ID de versión Cloudflare, fecha, responsable, resultado de comprobación y versión anterior conocida como buena (no incluir secretos). Si un despliegue posterior rompe una función crítica, en el Worker **deimos-project** → Deployments seleccionar la versión anterior autorizada y Rollback; volver a ejecutar check_live.py con su SHA. Si no hay versión buena (primer lanzamiento), retirar únicamente el dominio personalizado del Worker para detener acceso mientras se corrige. Un rollback no revoca tokens; si se sospecha abuso, revocar el token afectado en Cesium y reconstruir con otro restringido. No revertir ni reemplazar configuración de quorumhex.com. La caché de clientes puede conservar recursos previos; verificar recarga completa.

Vigilar disponibilidad, errores de carga WebGL/servicios, límites y cambios de términos de Cesium, enlaces de noticias, certificados y compatibilidad; revisar después de cambios y de forma periódica. No incorporar telemetría nueva ni almacenar datos personales para esta fase.

## Evidencia y limitaciones
- Diego confirmó que funcionan las pruebas locales de fase 7 y que release.json indica mola_available: true en su equipo. Es confirmación del usuario, no ejecución remota independiente ni validación del servidor público.
- 13 suites Node, 9 pruebas Python (incluyen aprobación vinculada a commit, fuentes no rastreadas, metadata/paquete y smoke HTTPS simulado), smoke EVA y preflight real de preview.
- Sin el raster MOLA íntegro en el espejo de revisión, no se certifica la distribución de producción completa. Validar de nuevo en el clon de Diego, con el raster y un token de revisión. No se ha ejecutado Wrangler ni solicitado el dominio; sin despliegue no se verifican cabeceras de Cloudflare, DNS, TLS, 404 remoto, cuotas ni respuesta real del mapa.
- Pendiente para GO: fase 6 cerrada, revisión humana de accesibilidad y atribuciones, candidato completo en el clon autorizado, prueba de navegadores y autorización explícita para publicar.

## Referencias
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/
- https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/
- https://developers.cloudflare.com/workers/static-assets/headers/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
