# Auditoría integral previa al lanzamiento — DEIMOS PROJECT

**Fecha:** 18 de diciembre de 2026 (Durango, México)  
**Base auditada:** `cc56c5372b1253bce79845e5edd8b5c372ad7f26` (`feature/deimos-deploy`)  
**Dictamen:** NO-GO para publicación pública todavía. Se puede continuar con la revisión local.  
**Alcance:** código de la aplicación, inventario Git, paquete estático, pruebas automatizadas, datos científicos, privacidad, seguridad, dependencias, accesibilidad y preparación del despliegue. No se ha modificado la aplicación, main, Cloudflare ni los DNS.

## Evidencia reproducida

- Árbol público: 472 archivos registrados (459 bajo el proyecto integrado).
- Paquete local reconstruido con los archivos publicables: 432 archivos, 22,072,947 bytes (~21.05 MiB; ocupación en disco 23 MB). Mayor archivo: Cesium.js, 5.80 MiB. Se recuperaron los recursos binarios necesarios y se verificaron sus tamaños; no se usó un token real.
- `python3 scripts/build.py --preview`: correcto.
- `python3 scripts/build.py` sin aprobación/token: bloqueado correctamente.
- Python: 3 pruebas del empaquetador pasaron.
- Node: 5 de 6 suites de nivel raíz pasaron (`i18n`, `map-labels`, `map-mobile-news`, `responsive`, `team`).
- `map-startup.cjs`: falla el escenario de conexión porque falta `matchMedia` en el mock. Al añadirlo SOLO en una copia temporal, los cinco escenarios pasan. Debe corregirse el mock y ampliar el caso de éxito; esto no demuestra un fallo de Cesium en Chrome real.
- `simulator/tests/smoke.mjs`: correcto; terreno determinista, A*, orientación, waypoints, sistemas de base y persistencia.
- `node --check`: éxito en los JS propios desplegados. Los cuatro HTML no presentan IDs duplicados ni referencias estáticas locales inexistentes.
- Las licencias distribuidas de CesiumJS, Phaser, Leaflet y Chart.js están presentes; CesiumJS 1.146.0 (archivo y lock coinciden), Phaser 3.80.1 y Chart.js 4.4.1. Falta contrastar avisos de seguridad al momento de publicación.
- Heurística de patrones JWT, clave privada y tokens comunes sobre HTML/JS/JSON/CSS/textos propios del paquete: sin coincidencias. No sustituye un escaneo completo del historial ni comprobación de los permisos de las credenciales.
- Se intentó Chromium/Playwright; el ejecutable de Chromium no existe detrás del lanzador instalado. Sin evidencia visual nueva ni mediciones de FPS, tiempo de carga, dispositivos reales, autenticación de servicios o pruebas end-to-end. Las pruebas de interfaz existentes son de lógica/simulación.

## Hallazgos y acciones

| ID | Prioridad | Hallazgo y evidencia | Criterio de cierre |
|---|---|---|---|
| SEC-01 | P0 / bloqueo | El README registra un token histórico publicado. El `ion-config.js` actual contiene un valor vacío; el build introduce el token de entorno. La aprobación y el token no vacío no prueban restricciones. El repositorio es público. | Confirmar revocación del anterior; token exclusivo `assets:read` limitado al asset necesario y URL autorizada; revisar uso/cuotas. No incluir token en Git ni en informes. |
| SCI-01 | P0 / bloqueo | `mars-explorer/js/terrain.js` solicita `data/mola/megt00n090hb.img`. El archivo es un puntero LFS de 134 bytes y el raster esperado es 129,761,280 bytes (~124 MiB), superior al límite estático de 25 MiB; el build NO publica ese recurso. El análisis de pendientes/elevación y operaciones que dependen de MOLA fallarán. | Alojar/subdividir datos con cobertura, formato y atribución documentados, o declarar explícitamente análisis MOLA no disponible, deshabilitar ese cálculo y evitar resultados de falsa precisión. Validar cobertura real (lat. 0 a -44, lon. 90 a 180) y resultados de prueba. No confundir con capa visual MOLA. |
| PRIV-01 | P0 / bloqueo | No existe aviso de privacidad dedicado. Noticias inicia cuatro iframes de Meta al entrar en Sobre nosotros; el reconocimiento de voz puede usar servicios remotos del navegador. `voice.js` registra transcripción y respuestas en consola. Se guardan idioma, tema y campaña localmente. | Aviso ES/EN accesible, explicar conexiones externas, permiso de micrófono, almacenamiento y preferencias para contenido de terceros. No transmitir antes de la elección pertinente; tras habilitar Facebook, autoload de previews. Eliminar logs de transcripción. Mantener enlaces externos como fallback. Revisar obligaciones aplicables; no se afirma cumplimiento legal. |
| RIGHTS-01 | P0 / bloqueo | Los créditos y licencias de bibliotecas existen; no se pudo comprobar el plan Cesium ion ni sus términos aplicables al hosting y promoción por Quorumhex, ni la aprobación final de fotografías y créditos. | Confirmar condiciones del plan, visibilidad de atribuciones, autorización del equipo y permisos específicos de fotos; mantener agradecimiento musical como texto, sin reutilizar grabación/letra/portada. |
| QA-01 | P0 / bloqueo | Falta prueba en navegador real del mapa 3D con token, capas, ruta, EVA móvil y voz, y verificación de previews Facebook. | Matriz con escritorio Chrome/Brave y Firefox o alternativa, Android real, móvil vertical/horizontal; registrar errores, capturas, tiempos y resultado de cada caso. Voz opcional con fallback si no soportada. |
| QA-02 | P1 / antes de liberar | `tests/map-startup.cjs` falla por mock obsoleto; no existen ejecuciones de Actions en el commit revisado. | Corregir mock, añadir caso de arranque satisfactorio y configurar pipeline reproducible: tests Node/Python/smoke y empaquetado preview, bloqueando release si falla. |
| SEC-02 | P1 / antes de liberar | `_headers` configura nosniff, referrer, frame-ancestors self y permisos limitados, pero CSP solo protege el framing. Hay uso de innerHTML en módulos; no se demostró una explotación. | Revisar orígenes reales y políticas CSP en pruebas, endurecer sin bloquear Cesium, voz, galería ni Facebook; revisar flujos de datos hacia innerHTML y avisos de dependencias. Verificar headers del Worker publicado; http.server no aplica _headers. |
| A11Y-01 | P1 / antes de liberar | En `mars-explorer/index.html`, objetivo, velocidad y minutos científicos tienen labels separados no asociados mediante for/id. Controles táctiles grandes y skip link son avances, sin auditoría de contraste o teclado real. | Asociar labels, probar foco/escape/teclado/lectores y contrastes en los tres temas; tamaños táctiles y orientación. No afirmar conformidad WCAG aún. |
| I18N-01 | P1 / antes de liberar | README admite contenido narrativo y mensajes dinámicos incompletos; textos científicos y estado deben revisarse en ambos idiomas. | Comprobar cambios de idioma en cada vista y errores/estados dinámicos; traducir elementos propios, no inventar traducciones de fuentes. |
| SEO-01 | P1 / antes de liberar | Hay title, description e icono; faltan metadatos Open Graph/lenguaje social, canonical final y recursos de indexación. | Configurar OG con imagen original autorizada, canonical del subdominio, robots y sitemap si procede; mantener noindex durante previsualización pública. Revisar vista al compartir en WhatsApp. |
| PERF-01 | P2 / mejora | 22 MB de paquete no equivalen al peso inicial; Cesium.js 5.8 MiB sin compresión, index.js 4.59 MiB sin uso directo comprobado. | Medir tamaños transferidos, LCP, memoria, FPS, navegación y consumo con teléfono real; eliminar paquetes redundantes tras verificar referencias. Estudiar suspender render del mapa cuando esté oculto. |
| DOC-01 | P2 / mejora | README aún dice que Facebook no se carga antes de pulsar, distinto de la implementación actual; descripción de galería/autorizaciones y nombres de vistas requieren sincronización. | Actualizar README, instrucciones de prueba y checklist de lanzamiento. |
| DEPLOY-01 | P0 / bloqueo | Wrangler apunta a dist/ y desactiva workers.dev/preview_urls; no se declaró ruta personalizada. No se ha inspeccionado la cuenta Cloudflare en vivo. | Worker independiente, verificación de build y HTTPS, configurar variables de compilación y dominio solo con aprobación explícita de lanzamiento. No modificar quorumhex.com. |

P0 significa criterio de salida bloqueante; P1 debe completarse o justificarse antes del lanzamiento; P2 puede programarse si se documenta el riesgo.

## Secuencia recomendada

1. Cerrar datos científicos, privacidad y seguridad de token (SCI-01, PRIV-01, SEC-01).
2. Resolver y verificar derechos y plan Cesium por separado (RIGHTS-01), sin inferir autorización comercial.
3. Reparar pruebas y completar traducción, accesibilidad, SEO y documentación; ejecutar matriz real (QA-01/02).
4. Revisión conjunta y autorización explícita; solo entonces preparar versión estable, configuración de Cloudflare y dominio (DEPLOY-01).

## Pruebas manuales mínimas

| Entorno | Comprobaciones |
|---|---|
| Android vertical y horizontal (320–430 CSS px aprox.) | Menús de mapa cerrados al entrar, abrir/cerrar uno a la vez, zoom, waypoint y terminar trazado; EVA movimiento/interacción/pausa, rotación, inventario; galería y noticias. |
| Escritorio 1366×768 y 1920×1080 | Map tiles, capas NASA, créditos Cesium, rutas y análisis; simulador teclado; archivo de misiones; selector de tema/idioma; navegación y errores. |
| Sin WebGL / sin token / sin internet | Mensaje diferenciado, resto de módulos disponibles, sin bloqueo de la navegación. |
| Servicios externos | Facebook permitido/bloqueado, voz con permiso/denegación, fallo 3D y datos NASA; avisos comprensibles, sin fugas de credenciales. |
| Accesibilidad | Teclado, foco visible, formularios etiquetados, zoom 200%, contraste, alternativa a controles dependientes de gesto. |
| Worker final antes de promoción | HTTPS, headers reales, caché, favicon/OG, dominio, build reproducible y límites de uso. |

## Referencias técnicas oficiales consultadas

- Cloudflare Workers — límites estáticos: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers — headers: https://developers.cloudflare.com/workers/static-assets/headers/
- Cesium ion — tokens: https://cesium.com/learn/ion/cesium-ion-access-tokens/
- Cesium ion — términos de servicio: https://cesium.com/legal/terms-of-service/
- Cesium ion — uso y atribución: https://cesium.com/learn/ion/content-usage-and-attribution-guide/
- MDN — SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- W3C — WCAG 2.2: https://www.w3.org/TR/WCAG22/

**Decisión:** el dictamen solo se levantará con evidencia de cierre de los bloqueos. Este informe documenta una primera auditoría técnica profunda; no certifica seguridad, cumplimiento normativo ni accesibilidad o rendimiento en equipos reales.
