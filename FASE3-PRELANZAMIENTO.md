# Fase 3 — Rendimiento y optimización
18 de diciembre de 2026 · feature/deimos-deploy

## Cambios
- Cesium conserva el visor, cámara, capas, rutas y entidades al cambiar de módulo, pero suspende el ciclo de renderizado cuando el mapa o la pestaña están ocultos. Al regresar, reactiva el ciclo, redimensiona y solicita render. Se limpian teclas retenidas, se detiene la voz y se pausa el cronómetro de aterrizaje; el usuario puede reanudar este último manualmente.
- Sin degradar la resolución existente: se conservan escalas 1 y 0.85 para escritorio y móvil respectivamente y los valores de error de pantalla. No se activa todavía un modo de render bajo demanda dentro del mapa activo para evitar regresiones en cambios de capas, animaciones y etiquetas.
- La integración sincroniza las vistas al terminar de cargar el iframe y al cambiar de pestaña. Evita consultar estado del mapa cuando está oculto y reescribir un estado que no ha cambiado.
- EVA suspende el bucle al salir de la vista o pestaña, respeta el arranque de Phaser, limpia entradas retenidas y reanuda al volver a la vista. Mantiene intactas las reglas de simulación y la campaña.
- El HUD EVA procesa actualizaciones rutinarias a 10 Hz (en lugar de cada fotograma); cambios de estado, pausa, interacción, aviso y alerta se reflejan inmediatamente. No se limita la frecuencia de entrada ni la física.
- Excluida la copia ESM `mars-explorer/vendor/cesium/index.js`, 4,809,237 bytes (~4.59 MiB), del paquete estático. La aplicación carga Cesium.js autónomo; no se detectaron referencias al archivo ESM en módulos propios ni trabajadores distribuidos. Se conservan el bundle necesario, trabajadores y licencias. Esto reduce la distribución, no necesariamente la transferencia inicial al usuario.

## Evidencia
- 9 suites Node, 5 pruebas Python y smoke del simulador aprobados. Incluye pruebas simuladas de la suspensión/reactivación del mapa y límite del HUD, y exclusión selectiva del archivo ESM.
- Preview sin raster original: 433 archivos (antes 434); con el raster autenticado, se esperan otros 253 bloques.
- No hay mediciones de CPU, GPU, FPS, tiempo de carga ni memoria del dispositivo de Diego. El ahorro efectivo debe medirse en navegador real.

## Aceptación local
1. Abrir mapa, trazar ruta, seleccionar capa y regresar al Centro de control. Volver: deben conservarse la cámara y la ruta.
2. Cambiar de pestaña, volver, verificar que el mapa se reactiva sin errores; comprobar voz, rotación/zoom, capas y etiquetas.
3. En EVA, caminar, abandonar la vista, esperar 15 segundos y regresar. La campaña no debe avanzar durante la suspensión. Probar también cambio de pestaña, teclado y controles táctiles; ninguna tecla debe quedar retenida. Verificar HUD y alertas.
4. En Chrome/Brave, usar el administrador de tareas (Shift+Esc) y revisar CPU/memoria con el mapa visible, en reposo y luego con Centro de control activo. Registrar cifras y duración. El visor se conserva en memoria intencionalmente.
5. Probar Android real vertical/horizontal y red lenta. Medir después LCP y transferencia inicial, FPS y consumo. No declarar objetivos de rendimiento alcanzados sin esa evidencia.

Referencias:
- https://cesium.com/learn/ion-sdk/ref-doc/Viewer.html
- https://photonstorm.github.io/phaser3-docs/Phaser.Core.TimeStep.html

Dictamen: NO-GO; mejoras implementadas, pendientes de aceptación real. No se modificaron main, Cloudflare ni DNS.

## Actualización
Diego confirmó que todo funcionó en su prueba local. Se acepta la validación funcional y se continúa; las métricas cuantitativas de rendimiento continúan pendientes.
