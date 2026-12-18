const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../Downloads/DEIMOS-integrado-con-simulador/Deimos-integrado/mars-explorer');
const {createBillboard, FONT, DENSITY} = require(path.join(root, 'js/map-labels.js'));
class Cartesian2 { constructor(x,y){Object.assign(this,{x,y});} }
const C = {Cartesian2,HorizontalOrigin:{CENTER:0},VerticalOrigin:{BOTTOM:1}};
let allocated=0, draws=[];
const document = {createElement(tag) {
    assert.equal(tag,'canvas');
    allocated++;
    const ctx = {
        measureText(t){return {width:t.length*10,actualBoundingBoxAscent:14,actualBoundingBoxDescent:4};},
        scale(x,y){assert.equal(x,DENSITY);assert.equal(y,DENSITY);},
        beginPath(){},roundRect(){},fill(){},fillRect(){},
        fillText(text,x,y){draws.push({text,x,y,font:this.font,fillStyle:this.fillStyle});}
    };
    return {width:0,height:0,getContext(type){assert.equal(type,'2d');return ctx;}};
}};
assert.ok(DENSITY>=3);
for(const kind of ['region','waypoint','route']){
    const b = createBillboard(C,'HABITAT',kind,document);
    assert.equal(b.image.width,b.width*DENSITY);
    assert.equal(b.image.height,b.height*DENSITY);
    assert.equal(b.sizeInMeters,false);
    assert.equal(b.verticalOrigin,C.VerticalOrigin.BOTTOM);
    assert.equal(b.disableDepthTestDistance,kind==='region'?undefined:Infinity);
    assert.equal(b.pixelOffset.y,kind==='route'?-52:-13);
}
assert.equal(allocated,1, 'repeated labels reuse their bitmap');
assert.equal(draws[0].text,'HABITAT');
assert.equal(draws[0].font,FONT);
assert.match(FONT,/18px/);
assert.equal(draws[0].fillStyle,'#f8fafc');
const next = createBillboard(C,'Jezero Crater','region',document);
assert.ok(next.width>88);
assert.equal(allocated,2);
for (const f of ['map.js','mission.js','comparison.js']) {
    const contents=fs.readFileSync(path.join(root,'js',f),'utf8');
    assert.match(contents,/billboard:\s*window\.DEIMOS_MAP_LABELS\.createBillboard/);
    assert.doesNotMatch(contents,/label:\s*window\.DEIMOS_MAP_LABELS\.create/);
}
assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/js\/map-labels\.js\?v=typography2/);
console.log('PASS · texturas 3x, caché, coordenadas, oclusión y conexión de las tres etiquetas');
