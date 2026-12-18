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
- Comando de compilación: `python3 scripts/build.py`
- Comando de implementación: `npx wrangler deploy`
- Salida estática: `dist/`, indicada en wrangler.jsonc.

Antes de conectar la rama a producción:

1. Confirmar atribución individual con ORBITRON V2 y derechos de recursos de terceros.
2. Revocar o rotar el token anterior, que aparece en el historial público. Crear un token de Cesium dedicado de solo lectura (`assets:read`), con acceso al recurso Mars 3D (ID 3644333) y a cualquier otro recurso realmente necesario; limitar URL a https://deimos.quorumhex.com (y localhost durante pruebas, si hace falta). Revisar límites de uso de la cuenta. No proporcionar tokens administrativos.
3. En Cloudflare, agregar las variables **de compilación** `DEIMOS_ION_TOKEN` (nuevo valor) y `DEIMOS_RELEASE_APPROVED=1` solamente tras la revisión. No imprimir ni publicar el valor en el repositorio.
4. Tras una implementación exitosa, abrir Dominios y rutas del Worker independiente y agregar el dominio personalizado `deimos.quorumhex.com`. No modificar el Worker comercial de quorumhex.com.
5. Verificar HTTPS, navegación, datos y licencias desplegadas.

La compilación de producción se bloquea si falta aprobación o token. Los dominios de workers.dev y vistas previas están desactivados en la configuración de Wrangler; ninguna ruta está declarada aún. El modo local usa `preview-dist` y no es el directorio de producción.

## Alcance de compilación

Sólo se copian los HTML y directorios públicos de los tres módulos, los recursos de la interfaz y licencias de bibliotecas. No se despliegan el árbol OneDrive, datos de desarrollo, repositorio Git ni scripts internos. Se detectan objetos Git LFS no materializados y archivos que excedan el límite de tamaño.

Referencias: [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [Cesium ion access tokens](https://cesium.com/learn/ion/cesium-ion-access-tokens/).

## Idioma de la interfaz

El selector **Automático / Español / English** de Mission Control usa los idiomas preferidos por el navegador y guarda la elección en `localStorage`. El idioma se comunica a los módulos incrustados y ajusta inicialmente el reconocimiento de voz. Se traducen la interfaz principal, los controles del mapa y los textos de los paneles locales; los contenidos narrativos originales del archivo y algunos mensajes de EVA, textos de gráficas y proveedores externos todavía requieren una revisión de traducción completa. No se utiliza ningún traductor en línea.

`node tests/i18n.cjs` comprueba la resolución de idioma, traducciones y carga de los scripts. Para el navegador real, revisar las dos opciones y el modo automático, en escritorio y móvil.

El archivo RAD CSV se incluye ahora en el paquete. El dataset MOLA `.img` de 129,761,280 bytes no forma parte del paquete estático; requiere una estrategia de alojamiento aparte antes de verificar el análisis MOLA.

## Sobre nosotros — ORBITRON V2

La vista `#our-team` reúne los créditos, contribuciones del equipo, fotografías del proceso y agradecimientos. Se incorporaron los seis perfiles y sus aportaciones; quedan pendientes la revisión final del equipo, las fotografías originales autorizadas y los agradecimientos externos. Añadir únicamente material original autorizado en `assets/team/` del sitio integrado, registrar perfiles, fotos y reconocimientos en `js/team-data.js`, traducir los textos nuevos en `js/i18n-dictionary.js` y actualizar `CREDITOS.md`. No subir imágenes de personas sin su permiso ni credenciales visibles en capturas. Ejecutar `node tests/team.cjs` y comprobar la galería en ambos idiomas.

## Interfaz adaptable y tema Ares

El selector de tema conserva **Mission Control**, **Claro** y **Ares** (expedición marciana). La preferencia se conserva localmente y se comunica a los módulos. En pantallas compactas, el Explorador de Marte reduce la resolución de renderizado, presenta paneles compactos y ofrece botones de zoom y cierre del trazado. El mapa sigue requiriendo WebGL 2, conexión y un token limitado válido.

EVA detecta pantallas compactas o punteros táctiles y habilita cruceta, acciones principales, menú avanzado, zoom y paneles de estado/ajustes. El teclado original sigue funcionando. El botón Controles táctiles permite probar la entrada virtual en escritorio. La captura de punteros se libera al soltar, cancelar, cambiar de pestaña o salir del módulo.

La sección **Noticias y cobertura** enlaza cuatro publicaciones de Facebook compartidas por el equipo. Los enlaces abren la publicación original; no se descargan fotografías ni se carga un widget externo que requiera acceder a Facebook antes de pulsar.

Pruebas: `node tests/responsive.cjs`. Revisar también con un dispositivo táctil real en orientación vertical y horizontal: seleccionar regiones, capas, trazar/terminar expedición, conducir un rover, recolectar y crear bases; comprobar navegación, idioma y los tres temas.
