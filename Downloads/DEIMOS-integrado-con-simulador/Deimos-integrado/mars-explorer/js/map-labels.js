/* Shared high-contrast label styles for Mars Explorer. */
(function (root) {
    'use strict';

    function create(C, text, kind = 'region') {
        const route = kind === 'route';
        const waypoint = kind === 'waypoint';
        const label = {
            text: String(text),
            font: '600 17px Arial, sans-serif',
            fillColor: C.Color.WHITE,
            style: C.LabelStyle.FILL,
            showBackground: true,
            backgroundColor: new C.Color(0.025, 0.055, 0.085, 0.96),
            backgroundPadding: new C.Cartesian2(8, 5),
            horizontalOrigin: C.HorizontalOrigin.CENTER,
            verticalOrigin: C.VerticalOrigin.BOTTOM,
            pixelOffset: new C.Cartesian2(0, route ? -44 : -15)
        };

        // Keep original depth behavior: regions respect the planet's occlusion;
        // mission markers and comparison labels remain visible over the terrain.
        if (waypoint || route) label.disableDepthTestDistance = Number.POSITIVE_INFINITY;
        return label;
    }

    if (typeof module === 'object' && module.exports) module.exports = { create };
    else root.DEIMOS_MAP_LABELS = Object.freeze({ create });
})(typeof window === 'object' ? window : globalThis);
