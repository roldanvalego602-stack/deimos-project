/* Rasterized, high-resolution cartographic typography (not Cesium SDF labels). */
(function (root) {
    'use strict';

    const FONT = '600 18px Arial, "DejaVu Sans", sans-serif';
    const DENSITY = 3;
    const HEIGHT = 32;
    const PAD_X = 9;
    const cache = new Map();

    function rasterize(doc, text) {
        const key = String(text);
        if (cache.has(key)) return cache.get(key);
        const canvas = doc.createElement('canvas');
        let ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D unavailable for map typography');
        ctx.font = FONT;
        const width = Math.ceil(ctx.measureText(key).width) + PAD_X * 2;
        canvas.width = width * DENSITY;
        canvas.height = HEIGHT * DENSITY;
        // Resizing a canvas resets its drawing state.
        ctx = canvas.getContext('2d');
        ctx.scale(DENSITY, DENSITY);
        ctx.font = FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';

        // Subtle solid backing, no outline, text shadow, glow or stroke.
        ctx.fillStyle = '#0a1420';
        if (typeof ctx.roundRect === 'function') {
            ctx.beginPath();
            ctx.roundRect(0, 0, width, HEIGHT, 4);
            ctx.fill();
        } else {
            ctx.fillRect(0, 0, width, HEIGHT);
        }
        const metrics = ctx.measureText('Hg');
        const ascent = metrics.actualBoundingBoxAscent || 14;
        const descent = metrics.actualBoundingBoxDescent || 4;
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(key, width / 2, (HEIGHT + ascent - descent) / 2);

        const image = { canvas, width, height: HEIGHT };
        if (cache.size >= 128) cache.delete(cache.keys().next().value);
        cache.set(key, image);
        return image;
    }

    function regionText(location) {
        const symbol = {jezero:'S',gale:'S',olympus:'V',tharsis:'V',valles:'T',arcadia:'R'}[location.id];
        return root.DEIMOSAccessibility?.get().symbols && symbol ? '[' + symbol + '] ' + location.name : location.name;
    }
    function labelScale() { return (root.DEIMOSAccessibility?.get().size || 100) / 100; }

    function createBillboard(C, text, kind = 'region', doc = root.document) {
        const route = kind === 'route';
        const waypoint = kind === 'waypoint';
        const image = rasterize(doc, text);
        const billboard = {
            image: image.canvas,
            scale: labelScale(),
            width: image.width,
            height: image.height,
            sizeInMeters: false,
            horizontalOrigin: C.HorizontalOrigin.CENTER,
            verticalOrigin: C.VerticalOrigin.BOTTOM,
            pixelOffset: new C.Cartesian2(0, route ? -52 : -13)
        };
        // Preserve the existing visibility/occlusion rules.
        if (waypoint || route) billboard.disableDepthTestDistance = Number.POSITIVE_INFINITY;
        return billboard;
    }

    if (typeof module === 'object' && module.exports) module.exports = { createBillboard, FONT, DENSITY };
    else {
        root.DEIMOS_MAP_LABELS = Object.freeze({ createBillboard, regionText });
        root.addEventListener('deimos:accessibility', () => {
            const viewer = root.viewer;
            if (!viewer || viewer.isDestroyed?.()) return;
            for (const entity of viewer.entities.values) {
                if (entity.billboard) {
                    entity.billboard.scale = labelScale();
                    const region = typeof marsLocations !== 'undefined' && marsLocations.find(item=>item.id===entity.id);
                    if (region) {
                        const image = rasterize(root.document,regionText(region));
                        entity.billboard.image=image.canvas;entity.billboard.width=image.width;entity.billboard.height=image.height;
                    }
                }
            }
            viewer.scene.requestRender();
        });
    }
})(typeof window === 'object' ? window : globalThis);

