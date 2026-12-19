# DEIMOS PROJECT — ORBITRON V2

Proyecto colectivo para NASA Space Apps Challenge 2026. Este repositorio conserva las contribuciones originales del equipo y el sitio integrado en `Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado/`.

Quorumhex ofrece alojamiento para la demostración; no sustituye la autoría de ORBITRON V2. Ver los créditos en **About Mission** y [CREDITOS.md](CREDITOS.md).

## Preparación y revisión local

Requiere Python 3; las dependencias web ya están incluidas en el proyecto.

```sh
python3 scripts/build.py --preview
python3 -m http.server 8080 --bind 127.0.0.1 --directory preview-dist
```

Abrir http://127.0.0.1:8080/. El mapa 3D requiere conexión a Internet y un token de navegador de Cesium ion válido. Para probarlo, definir `DEIMOS_ION_TOKEN` en el entorno antes de compilar; no guardar el valor en Git. El token se incluye en el JavaScript servido al visitante y por eso debe ser de solo lectura y limitado a los recursos y dominios autorizados.

Revisar navegación entre Mission Control, Mars Explorer, EVA, Mission Archives y About Mission; voz (solo con permiso), capas externas, pantalla completa, consola y campaña local. La simulación es educativa, no validación científica ni certificación de seguridad.

## Cloudflare Workers (despliegue posterior a revisión)

- Repositorio: `roldanvalego602-stack/deimos-project`
- Rama preparada: `feature/deimos-deploy` (mantener main sin cambios hasta revisión).
- Aplicación independiente: `deimos-project`
- Directorio raíz: `/`
- Comando de compilación: `python3 scripts/release.py --production`
- Comando de implementación: `npx wrangler deploy`
- Salida estática: `dist/`, indicada en wrangler.jsonc.

Antes de conectar la rama a producción:

1. Confirmar atribución individual con ORBITRON V2 y derechos de recursos de terceros.
2. Revocar los tokens históricos personalizados publicados que ya no se usen; si el anterior es el predeterminado, no usarlo en producción (Cesium indica que no se puede eliminar ni modificar). Crear un token de Cesium dedicado de solo lectura (`assets:read`), con acceso al recurso Mars 3D (ID 3644333) y a cualquier otro recurso realmente necesario; limitar URL a https://deimos.quorumhex.com (y localhost durante pruebas, si hace falta). Revisar límites de uso de la cuenta. No proporcionar tokens administrativos.
3. En Cloudflare, agregar las variables **de compilación** `DEIMOS_ION_TOKEN` (nuevo valor) y `DEIMOS_RELEASE_APPROVED=1` y `DEIMOS_RIGHTS_APPROVED=1`, y `DEIMOS_RELEASE_COMMIT` (SHA completo del commit revisado) solamente tras la revisión y confirmación de derechos externos de la fase 6. No imprimir ni publicar el valor en el repositorio.
4. Tras una implementación exitosa, abrir Dominios y rutas del Worker independiente y agregar el dominio personalizado `deimos.quorumhex.com`. No modificar el Worker comercial de quorumhex.com.
5. Verificar HTTPS, navegación, datos y licencias desplegadas.

La compilación de producción se bloquea si falta aprobación del commit exacto, token o el raster original MOLA íntegro. El CLI de build.py es únicamente para preview; para producción se usa release.py. Los dominios de workers.dev y vistas previas están desactivados en la configuración de Wrangler; ninguna ruta está declarada aún. El modo local usa `preview-dist` y no es el directorio de producción.

## Alcance de compilación

Sólo se copian los HTML y directorios públicos de los tres módulos, los recursos de la interfaz y licencias de bibliotecas. No se despliegan el árbol OneDrive, datos de desarrollo, repositorio Git ni scripts internos. Se detectan objetos Git LFS no materializados y archivos que excedan el límite de tamaño.

Referencias: [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Cesium ion access tokens](https://cesium.com/learn/ion/cesium-ion-access-tokens/).

## Idioma de la interfaz

El selector **Automático / Español / English** de Mission Control usa los idiomas preferidos por el navegador y guarda la elección en `localStorage`. El idioma se comunica a los módulos incrustados y ajusta inicialmente el reconocimiento de voz. Se traducen la interfaz principal, los controles del mapa y los textos de los paneles locales; los 45 textos narrativos del archivo y numerosas etiquetas de sus fichas se traducen al inglés. Algunos mensajes de EVA, textos de gráficas y proveedores externos aún requieren revisión. No se utiliza ningún traductor en línea.

`node tests/i18n.cjs` comprueba la resolución de idioma, traducciones y carga de los scripts. Para el navegador real, revisar las dos opciones y el modo automático, en escritorio y móvil.

El archivo RAD CSV se incluye en el paquete.

## Elevación MOLA — Fase 1

El raster original MOLA MEGDR `megt00n090hb.img` (129,761,280 bytes, Git LFS) cubre únicamente latitudes planetocéntricas de 0 a 44° S y longitudes de 90 a 180° E; no equivale a la capa visual global de topografía.

```sh
git lfs pull --include="Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado/mars-explorer/data/mola/megt00n090hb.img"
sha256sum Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado/mars-explorer/data/mola/megt00n090hb.img
read -rsp "Token Cesium de navegador: " DEIMOS_ION_TOKEN; echo
export DEIMOS_ION_TOKEN
python3 scripts/build.py --preview
unset DEIMOS_ION_TOKEN
python3 -m http.server 8080 --bind 127.0.0.1 --directory preview-dist
```

SHA-256 esperado: `764946162d4c650abfb22aa284595a15374a7185f302a639c19e6602c67a1d6e`.

La compilación verifica tamaño y SHA-256 y genera 253 bloques sin pérdida (máximo 512 KiB por bloque, mismos enteros con signo de 16 bits big-endian). El navegador solicita solo los bloques necesarios y mantiene hasta 12 en caché. Se publica el manifiesto y el XML original PDS. Si falta el raster, la vista previa funciona sin análisis de elevación; producción falla de forma explícita. Un raster corrupto bloquea ambos modos. No se inventan valores fuera de cobertura.

La resolución es 128 píxeles por grado, aproximadamente 463 m por celda en latitud; existen áreas interpoladas. El análisis es regional y educativo, no determina seguridad de aterrizaje. Para producción, comprobar que el entorno de compilación cuenta con el objeto Git LFS materializado; un puntero de Git no es el raster.

Pruebas: `node tests/mola.cjs`, `node tests/map-startup.cjs`, `python3 -m unittest discover -s tests -v`. Validar posteriormente en navegador real: una ruta cerca de 10° S, 120° E y otra fuera de cobertura; verificar perfil, elevaciones y mensajes.

## Sobre nosotros — ORBITRON V2

La vista `#our-team` reúne los créditos, contribuciones del equipo, fotografías del proceso y agradecimientos. Se incorporaron los seis perfiles y sus aportaciones; la autorización del equipo y de las seis fotografías fue confirmada por Diego el 18 de diciembre de 2026. Añadir únicamente material original autorizado en `assets/team/` del sitio integrado, registrar perfiles, fotos y reconocimientos en `js/team-data.js`, traducir los textos nuevos en `js/i18n-dictionary.js` y actualizar `CREDITOS.md`. No subir imágenes de personas sin su permiso ni credenciales visibles en capturas. Ejecutar `node tests/team.cjs` y comprobar la galería en ambos idiomas.

## Interfaz adaptable y tema Ares

El selector de tema conserva **Mission Control**, **Claro** y **Ares** (expedición marciana). La preferencia se conserva localmente y se comunica a los módulos. En pantallas compactas, el Explorador de Marte reduce la resolución de renderizado, presenta paneles compactos y ofrece botones de zoom y cierre del trazado. El mapa sigue requiriendo WebGL 2, conexión y un token limitado válido.

EVA detecta pantallas compactas o punteros táctiles y habilita cruceta, acciones principales, menú avanzado, zoom y paneles de estado/ajustes. El teclado original sigue funcionando. El botón Controles táctiles permite probar la entrada virtual en escritorio. La captura de punteros se libera al soltar, cancelar, cambiar de pestaña o salir del módulo.

La sección **Noticias y cobertura** enlaza cuatro publicaciones de Facebook compartidas por el equipo. Los enlaces abren la publicación original; las cuatro vistas previas oficiales se cargan al entrar a Sobre nosotros y se retiran al salir. Meta puede procesar la visita. Véase el aviso de privacidad y FASE2-PRELANZAMIENTO.md.

Pruebas: `node tests/responsive.cjs`. Revisar también con un dispositivo táctil real en orientación vertical y horizontal: seleccionar regiones, capas, trazar/terminar expedición, conducir un rover, recolectar y crear bases; comprobar navegación, idioma y los tres temas.


## Rendimiento — Fase 3

El mapa conserva la escena al navegar, pero suspende su bucle de renderizado cuando no es visible. EVA suspende su bucle y limpia entradas retenidas; su HUD limita actualizaciones rutinarias a 10 Hz. El archivo ESM redundante de Cesium no se distribuye. Consulta [FASE3-PRELANZAMIENTO.md](FASE3-PRELANZAMIENTO.md) y ejecuta `node tests/performance.cjs`, `node tests/map-startup.cjs` y las pruebas de compilación antes de publicar.

## Accesibilidad — Fase 5

Ejecutar `node tests/accessibility.cjs`. Consultar [FASE5-PRELANZAMIENTO.md](FASE5-PRELANZAMIENTO.md) para la evidencia y las pruebas manuales pendientes. La adaptación no constituye certificación WCAG.

El panel **Accesibilidad** está en la barra de estado y en el menú lateral. Los ajustes son independientes del tema y se guardan en el navegador con la clave `deimos-accessibility-v1`. Se aplican a los módulos propios sin modificar datos científicos. Prueba: `node tests/accessibility-preferences.cjs`. Las vistas de terceros y el texto rasterizado del simulador no son modificables por CSS.

### Ampliación de accesibilidad — confort visual y alternativas

En Accesibilidad: tonos neutro y ámbar, menos efectos decorativos, patrones/símbolos, velocidad de lectura, controles EVA simplificados y movimiento por pulsaciones cortas. La lectura utiliza el servicio de voz del navegador y requiere acción explícita. El explorador incluye un índice textual de regiones que funciona sin WebGL y el planificador admite coordenadas manuales sobre el elipsoide de referencia sin asignar elevaciones medidas. Ver `tests/accessibility-extended.cjs` y FASE5-PRELANZAMIENTO.md.

## Autoría, licencias y procedencia — Fase 6

Consultar [CREDITOS.md](CREDITOS.md) y [FASE6-PRELANZAMIENTO.md](FASE6-PRELANZAMIENTO.md). Producción exige además `DEIMOS_RIGHTS_APPROVED=1`, solo cuando se haya verificado el alcance del servicio Cesium ion para la demo pública, los derechos de las capas exactas y los demás requisitos del inventario. La compilación de vista previa no requiere este indicador. Los créditos y las licencias están disponibles en Acerca de la misión.

## Infraestructura y operación — Fase 7

Ver [FASE7-PRELANZAMIENTO.md](FASE7-PRELANZAMIENTO.md). Ejecutar `python3 scripts/release.py --preview` para pruebas, compilación y verificación local automática; no despliega. La publicación requiere cerrar fase 6, un árbol Git limpio, `DEIMOS_RELEASE_COMMIT` igual al SHA aprobado, token de navegador y ambas aprobaciones. No conectar a producción todavía. Tras la publicación autorizada, `python3 scripts/check_live.py --commit SHA_COMPLETO` comprueba el dominio y la versión sin imprimir credenciales. Mantener constancia del ID de versión de Cloudflare para rollback.

## Cierre y lanzamiento — Fase 8

Ver [FASE8-LANZAMIENTO.md](FASE8-LANZAMIENTO.md) para estado y lista GO/NO-GO. La validación local de fase 7 y disponibilidad MOLA se confirmaron por Diego. Las fuentes exactas de MOLA visual, Viking y RAD se documentaron. El lanzamiento sigue bloqueado por confirmación de Cesium y revisión de licencia/referencias de la entrega original de Space Apps; no activar las aprobaciones ni el dominio hasta que se resuelvan y se revise el commit final.
