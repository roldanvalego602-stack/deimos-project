
console.log("DEIMOS: JavaScript iniciado");

// Do not create a Cesium widget until rendering and configuration are available.
const MAP_FAILURES = {
    webgl: ["3D graphics unavailable", "This browser could not create a WebGL 2 context. Enable graphics acceleration in browser settings, restart it, and verify WebGL 2 support."],
    renderer: ["3D renderer could not start", "WebGL 2 responded, but Cesium could not initialize or render. Check browser graphics settings and try reloading the map."],
    token: ["Map access not configured", "The map needs a dedicated Cesium ion browser token. The other DEIMOS modules remain available."],
    connection: ["Mars data could not load", "Check internet access, Cesium ion token permissions and the availability of the Mars dataset."],
    library: ["Map library unavailable", "CesiumJS could not load. Reload the application or check the deployed files."]
};

function hasWebGL2() {
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2");
        if (!gl) return false;
        // Release the temporary context so it does not compete with the real viewer.
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return true;
    } catch (_) {
        return false;
    }
}

function showMapFailure(code, error) {
    if (window.DEIMOS_MAP_STATUS?.errorCode) return;
    window.DEIMOS_MAP_STATUS = { ready: false, error: code, errorCode: code };
    const [title, message] = MAP_FAILURES[code] || MAP_FAILURES.connection;
    document.body.classList.add("map-unavailable");
    document.getElementById("map-failure-title").textContent = title;
    document.getElementById("map-failure-message").textContent = message;
    const panel = document.getElementById("map-failure");
    panel.hidden = false;
    document.getElementById("map-webgl-help").hidden = !["webgl", "renderer"].includes(code);
    if (error) console.error("DEIMOS MAP:", code, error);
    try { window.DEIMOS_VOICE_STOP?.(); } catch (_) {}
    const viewer = window.viewer;
    window.viewer = undefined;
    if (viewer) {
        // A renderError event may be emitted during a frame; dispose after it ends.
        setTimeout(() => {
            try { if (!viewer.isDestroyed()) viewer.destroy(); } catch (_) {}
        }, 0);
    }
}

document.getElementById("map-retry").addEventListener("click", () => window.location.reload());



// Keep the loaded scene and route state, but stop rendering when it is not visible.
let mapViewActive = true;
function syncMapVisibility() {
    const viewer = window.viewer;
    const visible = mapViewActive && !document.hidden;
    if (!visible) {
        window.DEIMOS_VOICE_STOP?.();
        window.DEIMOS_CLEAR_MAP_KEYS?.();
        window.DEIMOS_PAUSE_LANDING?.();
    }
    if (!viewer || viewer.isDestroyed() || window.DEIMOS_MAP_STATUS?.errorCode) return;
    viewer.useDefaultRenderLoop = visible;
    if (visible) {
        viewer.resize();
        viewer.scene.requestRender();
    }
}
window.DEIMOS_MAP_SET_VISIBLE = visible => {
    mapViewActive = visible === true;
    syncMapVisibility();
};
document.addEventListener("visibilitychange", syncMapVisibility);

async function initMars() {
    if (typeof Cesium === "undefined") { showMapFailure("library"); return; }
    if (!hasWebGL2()) { showMapFailure("webgl"); return; }
    if (!String(window.DEIMOS_ION_TOKEN || "").trim()) { showMapFailure("token"); return; }

    let phase = "renderer";
    try {
        Cesium.Ion.defaultAccessToken = window.DEIMOS_ION_TOKEN;
        Cesium.Ellipsoid.default = Cesium.Ellipsoid.MARS;

        console.log("Inicializando Cesium...");

        const viewer = new Cesium.Viewer("cesiumContainer", {

            globe: false,
            sceneModePicker: false,
            baseLayerPicker: false,
            infoBox: false,
            selectionIndicator: false,
            geocoder: false,
            animation: false,
            timeline: false,
            showRenderLoopErrors: false,
            navigationInstructionsInitiallyVisible: false

        });

        window.viewer = viewer;
        syncMapVisibility();
        const compact = matchMedia('(max-width: 760px), (pointer: coarse)');
        function setQuality(){ viewer.resolutionScale = compact.matches ? 0.85 : 1; if(window.deimosTileset) window.deimosTileset.maximumScreenSpaceError=compact.matches?24:16; }
        setQuality();
        compact.addEventListener?.('change',setQuality);
        for (const [id,direction] of [['map-zoom-in',1],['map-zoom-out',-1]]) document.getElementById(id)?.addEventListener('click',()=>{ const amount=Math.max(100,Math.abs(viewer.camera.positionCartographic.height)*.18); if(direction>0)viewer.camera.zoomIn(amount); else viewer.camera.zoomOut(amount); });
        viewer.scene.renderError.addEventListener((_scene, error) => showMapFailure("renderer", error));
        viewer.canvas.addEventListener("webglcontextlost", () => showMapFailure("renderer"), { once: true });
        phase = "connection";

        console.log("Cesium inicializado correctamente");


        // LOAD MARS 3D TILESET

        const tileset = await Cesium.Cesium3DTileset
            .fromIonAssetId(3644333);

        if (window.DEIMOS_MAP_STATUS?.errorCode) {
            tileset.destroy();
            return;
        }
        viewer.scene.primitives.add(tileset);
        window.deimosTileset = tileset;
        setQuality();

        await viewer.zoomTo(tileset);
        if (window.DEIMOS_MAP_STATUS?.errorCode) return;


        // CORE SYSTEMS

        enableKeyboardControls(viewer);
        addMarsMarkers(viewer);
        enableMarkerSelection(viewer);


        // SCIENTIFIC AND MISSION MODULES

       
const modules = [

    {
        name: "Scientific Layers",
        init: () =>
            enableScientificLayers(viewer, tileset)
    },

    {
        name: "Expedition Planner",
        init: () =>
            enableMissionPlanner(viewer, tileset)
    },

    {
        name: "Risk Assessment",
        init: () =>
            enableRiskAssessment()
    },

    {
        name: "Route Comparison",
        init: () =>
            enableRouteComparison(viewer)
    },

    {
        name: "Radiation Data Engine",
        init: () =>
            enableRadiationEngine()
    },

    {
        name: "Landing Assessment",
        init: () =>
            enableLandingAssessment()
    },

    {
        name: "Advanced Mission Operations",
        init: () =>
            enableMissionOperations()
    },

    {
        name: "Mission Intelligence Dashboard",
        init: () =>
            enableMissionDashboard()
    },

    {
        name: "Voice Control",
        init: () =>
            enableVoiceControls(viewer, tileset)
    }

];



        // INITIALIZE MODULES

        let failedModules = 0;

        modules.forEach(module => {

            try {

                module.init();

                console.log(
                    `DEIMOS: ${module.name} initialized.`
                );

            } catch (error) {

                failedModules++;

                console.error(
                    `DEIMOS MODULE ERROR [${module.name}]:`,
                    error
                );
            }
        });



        window.DEIMOS_MAP_STATUS = { ready: true, failedModules };
        syncMapVisibility();
        // INITIALIZATION REPORT

        if (failedModules === 0) {

            console.log(
                "DEIMOS: All systems operational."
            );

        } else {

            console.warn(
                `DEIMOS: ${failedModules} module(s) failed.`
            );
        }

    } catch (error) {

        showMapFailure(phase, error);

    }
}




function enableKeyboardControls(viewer) {

    const keys = new Set();
    window.DEIMOS_CLEAR_MAP_KEYS = () => keys.clear();

    const controls = [
        "w", "a", "s", "d", "q", "e",
        "arrowup", "arrowdown",
        "arrowleft", "arrowright"
    ];

    document.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();

        if (event.target.closest?.("input, textarea, select, button, a, [contenteditable], [role=tab]")) {
            return;
        }

        if (controls.includes(key)) {
            event.preventDefault();
            keys.add(key);
        }
    });

    document.addEventListener("keyup", (event) => {
        keys.delete(event.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
        keys.clear();
    });

    viewer.clock.onTick.addEventListener(() => {

        const camera = viewer.camera;
        const speed = 0.015 ;

        const zoomSpeed = Math.max(
            10,
            camera.positionCartographic.height * 0.015
        );

        if (keys.has("w") || keys.has("arrowup")) {
            camera.rotateUp(speed);
        }

        if (keys.has("s") || keys.has("arrowdown")) {
            camera.rotateDown(speed);
        }

        if (keys.has("a") || keys.has("arrowleft")) {
            camera.rotateLeft(speed);
        }

        if (keys.has("d") || keys.has("arrowright")) {
            camera.rotateRight(speed);
        }

        if (keys.has("q")) {
            camera.zoomOut(zoomSpeed);
        }

        if (keys.has("e")) {
            camera.zoomIn(zoomSpeed);
        }
    });
}

function addMarsMarkers(viewer) {

    const ellipsoid = Cesium.Ellipsoid.MARS;

    marsLocations.forEach(location => {

        const color = Cesium.Color.fromCssColorString(
            location.color
        );

        viewer.entities.add({

            id: location.id,

            name: location.name,

            position: Cesium.Cartesian3.fromDegrees(
                location.lon,
                location.lat,
                40000,
                ellipsoid
            ),

            point: {
                pixelSize: 12,
                color: color,
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 2
            },

            billboard: window.DEIMOS_MAP_LABELS.createBillboard(Cesium, window.DEIMOS_MAP_LABELS.regionText(location), "region"),

            description: `
                <h2>${location.name}</h2>
                <p>${location.description}</p>
                <hr>
                <p>Category: ${location.category}</p>
                <p>Latitude: ${location.lat}°</p>
                <p>Longitude: ${location.lon}°</p>
            `
        });

    });

    console.log("DEIMOS: Mars markers loaded.");
}

function enableMarkerSelection(viewer) {

    viewer.selectedEntityChanged.addEventListener(entity => {

        if (!entity) return;

        const location = marsLocations.find(
            item => item.id === entity.id
        );

        if (!location) return;
        if(!window.DEIMOS_MOBILE_MAP?.suppressRegion)showRegionPanel(location);
        viewer.camera.flyTo({

            destination: Cesium.Cartesian3.fromDegrees(
                location.lon,
                location.lat,
                450000,
                Cesium.Ellipsoid.MARS
            ),

            orientation: {
                heading: 0,
                pitch: Cesium.Math.toRadians(-90),
                roll: 0
            },

            duration: window.DEIMOSAccessibility?.isReducedMotion() ? 0 : 2.5
        });

        console.log("Selected region:", location.name);
    });
}

function showRegionPanel(location) {
    window.DEIMOS_MOBILE_MAP?.showPanel("region");

    document.getElementById("region-panel")
        .classList.remove("hidden");

    document.getElementById("region-name")
        .textContent = location.name;

    document.getElementById("region-category")
        .textContent = location.category;

    document.getElementById("region-description")
        .textContent = location.description;

    document.getElementById("region-lat")
        .textContent = `${location.lat}°`;

    document.getElementById("region-lon")
        .textContent = `${location.lon}°`;
}

const closePanel = document.getElementById("close-panel");

if (closePanel) {
    closePanel.addEventListener("click", () => {

        document.getElementById("region-panel")
            .classList.add("hidden");

        if (window.viewer) {
            window.viewer.selectedEntity = undefined;
        }
    });
}
initMars();

