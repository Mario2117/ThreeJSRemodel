import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,parse,room} from '../src/domain/model.ts'
import {corners,inside,inRoom,inspect,rackCheck} from '../src/domain/geometry.ts'
import {rackMetrics,precise,variants,spanB} from '../src/domain/rack.ts'
import {shell} from '../src/scene/parts.ts'

function setup(){
  const project=initial(),layout=project.layouts.approved,i=layout.items.find(j=>j.rack)
  return {project,layout,i,r:i.rack}
}
test('Cierre medido y segmentos reales en 3D',()=>{
  const {layout}=setup()
  for(const wall of room.walls){
    assert.equal(Math.hypot(...wall.to.map((v,k)=>v-wall.from[k])),wall.modelLength)
  }
  assert.equal(shell(layout,'D')[0].size[2],339)
  assert.equal(shell(layout,'E')[0].size[0],140)
  assert.ok(inRoom(144,395)&&!inRoom(144,396))
  assert.ok(!inside({x:144,z:396,w:1,d:1,angle:0}))
})
test('Medidas útiles, alturas, pares y distribución de 175',()=>{
  const {i,r}=setup(),m=rackMetrics(i)
  assert.deepEqual([i.w,i.d,i.h,r.wood,r.profile,r.rail,r.bottom,r.diameter],[175,45,120,2.5,2.5,110,15,3.2])
  assert.deepEqual([m.usable,r.rail-r.bottom,r.count,m.pitch],[167,95,25,6.68])
  const f=m.pieces.filter(p=>!p.card)
  assert.deepEqual(f.map(p=>[p.p.h,p.p.w]),[[63.5,43.18],[78.74,58.42],[63.5,43.18]])
  assert.deepEqual([f[0].left+87.5,f[1].left-f[0].right,f[2].left-f[1].right,87.5-f[2].right].map(precise),[7.55,7.56,7.56,7.55])
  assert.equal(f[1].x,0)
  assert.equal(m.pieces.filter(p=>p.card&&p.back>f[p.n].front&&p.x===f[p.n].x).length,3)
  assert.deepEqual(m.warnings,[])
  r.displays[1].tilt=0
  assert.equal(rackMetrics(i).top,198.74)
})
test('Variantes centradas, huellas efectivas, paso, acceso a T3 y escritorio',()=>{
  const {i,r,layout}=setup()
  for(const w of variants){
    i.w=w
    const check=rackCheck(i,layout),margin=(spanB-w)/2
    assert.deepEqual(check.margins,[margin,margin])
    const besideBed=w/2>=i.z-248
    assert.equal(check.bed,precise(Math.hypot(37,Math.max(0,i.z-w/2-248))))
    assert.deepEqual([check.free,check.desk,check.projected],[besideBed?37:125,margin,181])
    assert.equal(check.m.depth,54.5)
    assert.equal(check.m.sum,144.78)
    assert.ok(!check.m.warnings.length&&check.warnings.some(q=>q.includes('T3')))
    assert.ok(!inspect(layout).some(q=>q.hard))
  }
  r.collection=false
  assert.equal(rackMetrics(i).top,120)
  assert.equal(rackCheck(i,layout).free,46.5)
  i.angle=0
  assert.ok(!inside(i))
  i.angle=-90
  i.z+=12
  assert.ok(inspect(layout).some(q=>q.hard&&q.ids.includes('desk')))
})
test('Densidad, caída, trasera, desplazamiento y límites superiores',()=>{
  const {i,r,layout}=setup()
  r.count=0
  assert.equal(rackMetrics(i).depth,45)
  r.count=50
  r.rail=96
  r.offset=19
  assert.ok(!inside(i))
  r.displays[0].x=25
  r.displays[1].card.z=17
  const text=rackMetrics(i).warnings.join(' ')
  for(const word of ['Densidad','invade','trasera','superponen','delante'])assert.ok(text.includes(word))
  r.offset=27.5
  r.displays[0].x=0
  i.z-=79 // Colocar el marco alto frente a los bloques para comprobar el aviso.
  i.h=165
  assert.ok(inspect(layout).some(q=>q.text.includes('bloques')&&q.ids.includes(i.id)))
  layout.settings.beamZ=i.z
  assert.ok(inspect(layout).some(q=>q.hard&&q.text.includes('trabe')))
  r.frames=false
  assert.ok(!inspect(layout).some(q=>q.text.includes('trabe')))
  assert.ok(corners(i).flat().every(Number.isFinite))
})
test('Migración selectiva del stand V1 y persistencia de personalizaciones',()=>{
  const {project,i}=setup()
  const other=project.layouts.experimental.items.find(j=>j.rack)
  for(const item of [i,other]){
    delete item.rack
    Object.assign(item,{x:307.5,z:290,w:80,h:125,cost:4500})
  }
  other.w=123
  const data=parse(JSON.stringify(project))
  const a=data.layouts.approved.items.find(j=>j.rack),b=data.layouts.experimental.items.find(j=>j.rack)
  assert.deepEqual([a.w,a.z,a.cost,b.w,b.z],[175,333.75,4500,123,290])
  a.rack.displays[2].card.z=31
  a.rack.steel='#abc123'
  a.rack.count=0
  assert.deepEqual(parse(JSON.stringify(data)),data)
  for(const patch of [{count:51},{count:2.2},{offset:-3},{displays:[]},{grain:'otro'}]){
    const old=a.rack
    a.rack={...old,...patch}
    assert.throws(()=>parse(JSON.stringify(data)))
    a.rack=old
  }
  a.rack.displays[1].image='https://example.com/image'
  assert.throws(()=>parse(JSON.stringify(data)))
})
