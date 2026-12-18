// NASA MGS / MOLA MEGDR: lossless tiles of one regional PDS raster.
const MOLA_SPEC = Object.freeze({
    version: 1, product: "megt00n090hb",
    source_sha256: "764946162d4c650abfb22aa284595a15374a7185f302a639c19e6602c67a1d6e",
    rows: 5632, columns: 11520, pixels_per_degree: 128,
    north: 0, south: -44, west: 90, east: 180,
    tile_size: 512, encoding: "int16be"
});

function molaCoordinates(point) {
    const surface = Cesium.Ellipsoid.MARS.cartographicToCartesian(
        new Cesium.Cartographic(point.longitude, point.latitude, 0)
    );
    return {
        latitude: Cesium.Math.toDegrees(Math.atan2(surface.z, Math.hypot(surface.x, surface.y))),
        longitude: Cesium.Math.toDegrees(point.longitude)
    };
}

function createMolaEngine({spec = MOLA_SPEC, fetcher = (...args) => fetch(...args),
    convert = molaCoordinates, cacheLimit = 12} = {}) {
    const base = "data/mola/";
    const cache = new Map();
    const pending = new Map();
    let manifestPromise;
    const normalize = longitude => ((longitude % 360) + 360) % 360;
    const contains = (latitude, longitude) => {
        longitude = normalize(longitude);
        return latitude <= spec.north && latitude > spec.south &&
            longitude >= spec.west && longitude < spec.east;
    };

    function load() {
        if (!manifestPromise) {
            manifestPromise = (async () => {
                const response = await fetcher(base + "manifest.json", {cache: "no-cache"});
                if (!response.ok) throw new Error("MOLA elevation data could not be downloaded.");
                const manifest = await response.json();
                if (!Object.entries(spec).every(([key, value]) => manifest[key] === value))
                    throw new Error("Invalid MOLA elevation manifest.");
                if (manifest.available !== true)
                    throw new Error("MOLA elevation data is unavailable in this build.");
            })().catch(error => { manifestPromise = null; throw error; });
        }
        return manifestPromise;
    }

    function locate(latitude, longitude) {
        if (!contains(latitude, longitude)) return null;
        const row = Math.floor((spec.north - latitude) * spec.pixels_per_degree);
        const col = Math.floor((normalize(longitude) - spec.west) * spec.pixels_per_degree);
        // Guard against rounding at the raster boundary.
        if (row >= spec.rows || col >= spec.columns) return null;
        const size = spec.tile_size;
        const r = Math.floor(row / size), c = Math.floor(col / size);
        const width = Math.min(size, spec.columns - c * size);
        const height = Math.min(size, spec.rows - r * size);
        return {key: "r" + r + "_c" + c, offset: ((row % size) * width + col % size) * 2,
            bytes: width * height * 2};
    }

    async function tile(location) {
        const {key, bytes} = location;
        if (cache.has(key)) {
            const data = cache.get(key);
            cache.delete(key); cache.set(key, data);
            return data;
        }
        if (!pending.has(key)) {
            const request = (async () => {
                const response = await fetcher(base + "tiles/" + key + ".bin");
                if (!response.ok) throw new Error("MOLA elevation data could not be downloaded.");
                const buffer = await response.arrayBuffer();
                if (buffer.byteLength !== bytes) throw new Error("Invalid MOLA elevation tile.");
                const data = new DataView(buffer);
                cache.set(key, data);
                while (cache.size > cacheLimit) cache.delete(cache.keys().next().value);
                return data;
            })().finally(() => pending.delete(key));
            pending.set(key, request);
        }
        return pending.get(key);
    }

    async function sampleRoute(points) {
        const locations = points.map(point => {
            const {latitude, longitude} = convert(point);
            return locate(latitude, longitude);
        });
        if (locations.some(location => !location))
            throw new Error("Outside MOLA coverage: 0–44°S, 90–180°E (planetocentric).");
        if (!points.length) return [];
        await load();
        const groups = new Map();
        locations.forEach((location, index) => {
            if (!groups.has(location.key)) groups.set(location.key, []);
            groups.get(location.key).push(index);
        });
        const result = new Array(points.length);
        // Read groups sequentially; no whole-raster allocation.
        for (const indices of groups.values()) {
            const data = await tile(locations[indices[0]]);
            for (const index of indices) {
                const point = points[index];
                result[index] = {longitude: point.longitude, latitude: point.latitude,
                    height: data.getInt16(locations[index].offset, false)};
            }
        }
        return result;
    }

    return {source: "NASA / MGS / MOLA / MEGDR", contains, load, sampleRoute,
        async getElevation(latitude, longitude) {
            const location = locate(latitude, longitude);
            if (!location) return null;
            await load();
            return (await tile(location)).getInt16(location.offset, false);
        }};
}

const MOLA = createMolaEngine();
if (typeof module !== "undefined" && module.exports) module.exports = {createMolaEngine, MOLA_SPEC};
