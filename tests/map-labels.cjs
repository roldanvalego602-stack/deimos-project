const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado/mars-explorer');
const {create} = require(path.join(root, 'js/map-labels.js'));
class Color { constructor(r,g,b,a){Object.assign(this,{r,g,b,a});} }
Color.WHITE = new Color(1,1,1,1);
class Cartesian2 { constructor(x,y){Object.assign(this,{x,y});} }
const C = {Color,Cartesian2,LabelStyle:{FILL:0},HorizontalOrigin:{CENTER:0},VerticalOrigin:{BOTTOM:1}};
for(const kind of ['region','waypoint','route']){
    const label = create(C,'Test',kind);
    assert.equal(label.text,'Test');
    assert.equal(label.showBackground,true);
    assert.equal(label.style,C.LabelStyle.FILL);
    assert.equal(label.fillColor,C.Color.WHITE);
    assert.ok(label.backgroundColor.a >= 0.9);
    assert.ok(label.backgroundPadding.x >= 7 && label.backgroundPadding.y >= 5);
    assert.equal(label.verticalOrigin,C.VerticalOrigin.BOTTOM);
    assert.match(label.font,/17px/);
    assert.equal(label.disableDepthTestDistance,kind === 'region' ? undefined : Infinity);
    assert.equal(label.pixelOffset.y,kind === 'route' ? -44 : -15);
}
for (const f of ['map.js','mission.js','comparison.js']) {
    assert.match(fs.readFileSync(path.join(root,'js',f),'utf8'),/DEIMOS_MAP_LABELS\.create/);
}
assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/js\/map-labels\.js/);
console.log('PASS · etiquetas de regiones, waypoints y rutas');
