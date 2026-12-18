# Fase 2 — Seguridad y privacidad
18 de diciembre de 2026 · feature/deimos-deploy

## Cambios y evidencia
- Voz: no se registran transcripciones ni respuestas en consola; se aborta la sesión y se elimina el texto transitorio al desactivar, abandonar la página u ocultar la pestaña. No se reanuda sola al volver. Se añade aviso ES/EN antes del uso del micrófono y descripción accesible. El proveedor de reconocimiento del navegador puede recibir audio.
- Noticias: se conserva la carga automática al entrar en Sobre nosotros, según la petición anterior del equipo, y se retiran los iframes al salir. Se deniegan micrófono, cámara y geolocalización a estos iframes. Falta resolver la elección de carga de terceros antes de primera conexión; se recomienda consentimiento previo y carga automática posterior. Los enlaces originales se conservan.
- Aviso ES/EN en Acerca de la misión: preferencias y campaña locales, eliminación mediante datos del sitio, conexiones externas, voz y Facebook. No es certificación legal.
- Cabeceras estáticas: CSP añade base-uri self, object-src none y form-action none, sin imponer todavía una lista restrictiva de scripts/orígenes del mapa. Configuración de token con Cache-Control no-store. Se conservan nosniff, protección de framing, permisos y noindex de vista previa. Python http.server no aplica _headers.
- Se inspeccionaron las seis fotos WebP de equipo: únicamente bloques VP8, sin EXIF/XMP en estos archivos. No demuestra autorización de imagen ni ausencia de datos identificables en el contenido.
- Una búsqueda heurística de patrones de credenciales en los archivos propios recuperados no mostró coincidencias. No se hizo un escaneo exhaustivo de todo el historial.
- Comunicación entre iframes propios: validación del origen y ventana emisora observada en los receptores de idioma, tema e integración.
- 8 suites Node y 5 pruebas Python correctas; build preview de 434 recursos sin raster original en el entorno de auditoría. No se probó el micrófono real ni las cabeceras de Cloudflare.
- Revisión preliminar de avisos de dependencias mediante fuentes públicas; no sustituye npm audit/Dependabot ni un inventario y escaneo completo de las bibliotecas empaquetadas.

## Criterios pendientes
1. Confirmar token dedicado exclusivamente assets:read, recurso Mars 3644333 y URLs autorizadas; revisar uso/cuotas. Eliminar tokens históricos personalizados que no estén en uso. No compartir el valor. Si el anterior es el predeterminado, no utilizarlo en producción; la documentación indica que no se puede eliminar/modificar.
2. Resolver carga de Facebook con elección inicial y autoload posterior o confirmar expresamente el comportamiento anterior. Evaluar obligaciones de privacidad aplicables antes de publicar.
3. Verificar autorización específica del equipo e imágenes, licencias y plan Cesium, controles de privacidad en navegador real.
4. Revisar dependencias con npm audit/Dependabot u otro escáner, incluidos paquetes empaquetados sin lock; probar CSP más restrictiva con orígenes reales en una vista controlada.
5. Comprobar headers de respuesta y HTTPS en el entorno de despliegue una vez autorizado.

Referencias oficiales:
- https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy
- https://developers.cloudflare.com/workers/static-assets/headers/
- https://cesium.com/learn/ion/cesium-ion-access-tokens/
- https://github.com/advisories

Dictamen: NO-GO para publicación pública; implementación parcial de los hallazgos de seguridad y privacidad. Sin cambios en main, Cloudflare ni DNS.

## Validación local posterior
Diego mostró la configuración del token (assets:read, Mars 3644333, URLs restringidas a Quorumhex, DEIMOS y 127.0.0.1). Confirmó que todo funciona en la versión local a031d09. Quedan las verificaciones de revocación de tokens históricos, elección de terceros, dependencias y entorno final descritas arriba.
