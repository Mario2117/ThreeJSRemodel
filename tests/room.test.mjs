import {test} from 'node:test'
import assert from 'node:assert/strict'
import {arch,initial,parse,room,wallE,catalog,fixed,defaults,scale} from '../src/domain/model.ts'
import {corners,gap,inside,inspect,overlap,swing,place,freeFront} from '../src/domain/geometry.ts'
import {furniture,shell} from '../src/scene/parts.ts'
const p=initial(), l=p.layouts.approved
const find=id=>l.items.find(i=>i.id===id)
const box=(x,z,w,d,angle=0)=>({x,z,w,d,angle})
test('L en cm, discrepancia explícita entre D y E, B sin quiebres',()=>{
  assert.equal(room.areaM2,19.2048)
  assert.deepEqual(room.polygonXZ.slice(3),[[148,734],[148,395],[140,395],[0,395]])
  assert.deepEqual(room.closure,{dx:8,dz:0,status:'unresolved'})
  assert.equal(scale,.01)
  assert.deepEqual(room.walls.map(a=>a.modelLength),[330,734,182,339,140,395])
  assert.equal(wallE.modelLength-wallE.reportedLength,0)
  assert.deepEqual(room.walls[1].from,[330,0])
  assert.deepEqual(room.walls[1].to,[330,734])
  assert.equal(room.ceilingHeight,255)
  assert.equal(arch.beam.bottomY,226)
  assert.equal(arch.beam.drop,29)
})
test('Cama y ropero fijos sin solaparse, 147 cm al pie',()=>{
  const bed=find('bed'),cab=find('wardrobe')
  assert.ok(fixed(bed)&&fixed(cab))
  assert.deepEqual(corners(bed),[[94,65],[236,65],[236,248],[94,248]])
  assert.equal(bed.h,70)
  assert.equal(freeFront(bed,l.items),147)
  assert.equal(overlap(corners(bed),corners(cab)),false)
  assert.ok(l.items.filter(i=>i.kind!=='amberLamp').every(inside))
})
test('Transformación de muebles contra B',()=>{
  const d=find('desk')
  assert.deepEqual([d.w,d.d,d.angle],[190,60,-90])
  assert.ok(inside(d))
  assert.equal(gap(d,find('bookcase')),5)
})
test('Detecta cruce de entrante incluso con cuatro esquinas interiores',()=>{
  assert.ok(!inside(box(148,395,100,4,-45)))
  assert.ok(!inside(box(100,445,30,30)))
  assert.ok(inside(box(239,564.5,182,339)))
})
test('SAT, bordes tangentes, separación y cruces rotados',()=>{
  const a=box(10,10,20,20),b=box(30,10,20,20)
  assert.ok(!overlap(corners(a),corners(b)))
  assert.ok(overlap(corners(a),corners({...b,angle:45})))
  assert.equal(gap(a,box(23,24,0.01,.01)),5)
})
test('Colisiones duras separadas de recomendaciones y giro',()=>{
  assert.ok(!inspect(l).some(i=>i.hard))
  assert.ok(inspect(l).some(i=>i.ids.includes('mirror')))
  const next=structuredClone(l)
  const c=next.items.find(i=>i.id==='credenza')
  c.angle=90;c.x=311;c.z=659
  assert.ok(inspect(next).some(a=>a.hard&&a.ids.includes('bookcase')&&a.ids.includes('credenza')))
  assert.ok(inspect(next).some(a=>a.hard&&a.text.includes('contorno')))
  assert.equal(swing(defaults)[0][1],390)
  assert.equal(swing({...defaults,reverse:true})[0][1],297)
})
test('Catálogo V4 y duplicados no cambian la plantilla',()=>{
  assert.deepEqual(catalog.slice(0,3).map(i=>[i.w,i.d,i.h]),[[120,42,48],[145,33,79],[140,40,75]])
  const lamp=find('floorLamp'),copy=place(lamp,l.items)
  assert.notEqual(copy.id,lamp.id)
  assert.ok(inside(copy)&&!overlap(corners(copy),corners(lamp)))
})
test('Escenarios sin referencias compartidas y persistencia completa',()=>{
  const data=initial()
  data.layouts.experimental.items[1].w=4
  data.layouts.experimental.lighting.L1.on=false
  data.layouts.current.settings.doorZ=0
  assert.equal(data.layouts.approved.items[1].w,142)
  assert.ok(data.layouts.approved.lighting.L1.on)
  assert.equal(data.layouts.approved.settings.doorZ,297)
  assert.deepEqual(parse(JSON.stringify(data)),data)
  assert.ok(data.layouts.current.items.some(i=>i.kind==='sofa'))
  assert.ok(!data.layouts.current.items.some(i=>i.kind==='galleryRail'))
})
test('Importación rechaza datos corruptos, versiones desconocidas, URLs no web y duplicados',()=>{
  for(const raw of ['{','null','{"version":2}',JSON.stringify({...p,active:'invalid'})])assert.throws(()=>parse(raw),/inválido/)
  for(const patch of [{id:'bed'},{w:-1},{color:'otro'},{url:'javascript:alert(0)'},{photo:'https://example.com/a.png'}]){
    const data=initial()
    Object.assign(data.layouts.current.items[0],patch)
    assert.throws(()=>parse(JSON.stringify(data)))
  }
})
test('Huecos en F, B y C, ocho bloques y nicho abierto',()=>{
  const encloses=(parts,p)=>parts.some(a=>a.material!=='Vidrio'&&a.at.every((v,k)=>Math.abs(v-p[k])<a.size[k]/2))
  assert.equal(encloses(shell(l,'F'),[-8,100,328]),false)
  assert.equal(encloses(shell(l,'B'),[334,210,150]),false)
  assert.equal(encloses(shell(l,'C'),[209,150,739]),false)
  assert.equal(shell(l,'B').filter(a=>a.material==='Vidrio').length,8)
  assert.ok(!encloses(furniture(find('wardrobe'),l,false),[0,130,27]))
})
test('Geometrías finitas para las piezas y muros de todos los escenarios',()=>{
  for(const layout of Object.values(p.layouts)){
    const parts=[...layout.items,...catalog].flatMap(i=>furniture(i,layout,layout===p.layouts.current))
    for(const w of ['A','B','C','D','E','F','beam','ceiling'])parts.push(...shell(layout,w))
    for(const a of parts)assert.ok(a.at.concat(a.rotation).every(Number.isFinite)&&a.size.every(v=>v>0))
  }
})

test('F y B tienen 330 cm libres desde el frente del clóset, sin mover cama ni ropero',()=>{
  const front=Math.max(...corners(find('wardrobe')).map(p=>p[1]))
  assert.equal(front,65)
  assert.equal(room.walls[5].modelLength-front,330)
  assert.equal(room.walls[1].modelLength-room.walls[3].modelLength-front,330)
  assert.equal(defaults.beamZ-front,330)
  assert.equal(shell(l,'beam')[0].at[2],395)
  assert.deepEqual(arch.outlets.slice(0,3).map(t=>room.walls[1].modelLength-t.z),[137,145,367])
  assert.equal(find('credenza').z+find('credenza').d/2,734)
  assert.equal(find('mirror').z+find('mirror').d/2,395)
})
test('La migración actualiza anclajes originales una sola vez y conserva posiciones personalizadas',()=>{
  const old=initial()
  delete old.geometryVersion
  for(const layout of Object.values(old.layouts)){
    layout.settings.doorZ=232
    layout.settings.beamZ=330
    for(const i of layout.items){
      if(i.id==='desk')i.z=445
      if(i.id==='mirror')i.z=326.5
      if(i.id==='footballRack')i.z=254.75
    }
  }
  old.layouts.experimental.items.find(i=>i.id==='desk').z=450
  old.layouts.experimental.settings.doorZ=231
  const next=parse(JSON.stringify(old))
  assert.deepEqual(next.layouts.approved,l)
  assert.deepEqual(next.layouts.current,p.layouts.current)
  assert.equal(next.layouts.experimental.items.find(i=>i.id==='desk').z,450)
  assert.equal(next.layouts.experimental.settings.doorZ,231)
  next.layouts.approved.items.find(i=>i.id==='mirror').z=326.5
  assert.deepEqual(parse(JSON.stringify(next)),next)
})
