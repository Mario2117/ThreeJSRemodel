import {Component,lazy,Suspense,useEffect,useRef,useState} from 'react'
import type {ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowDownToLine,Box,Camera,Check,ChevronDown,Download,Focus,Footprints,Grid2X2,Layers,Lightbulb,Magnet,Minus,Moon,MousePointer2,Move,Plus,Redo2,RotateCw,Ruler,Scan,Sun,TriangleAlert,Undo2,Upload,X} from 'lucide-react'
import {fixed,mounted,parse,room,scenarios} from './domain/model'
import type {Item,Scenario} from './domain/model'
import {cm,distance,inspect,place} from './domain/geometry'
import type {Point} from './domain/geometry'
import Plan from './editor/Plan'
import {Inspector,Lighting,Measurements,Objects} from './editor/Panels'
import {useProject} from './editor/useProject'
import type {Mode,Tool,ViewProps} from './editor/view'
import {views} from './domain/rack'
import type {RackView} from './domain/rack'
import {RackSheet,rackPng,metricsList} from './editor/RackSheet'
import './style.css'
const RackStudio=lazy(()=>import('./scene/RackStudio'))
const Studio=lazy(()=>import('./scene/Studio'))
class Fallback extends Component<{children:ReactNode,plan:()=>void,label?:string},{failed:boolean}>{
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  render(){return this.state.failed?<button className="primary fallback" onClick={this.props.plan}>{this.props.label??'3D no disponible · Abrir planta'}</button>:this.props.children}
}
function save(url:string,name:string){
  const a=document.createElement('a');a.href=url;a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),500)
}
const tools=[['select','Seleccionar',MousePointer2],['move','Mover',Move],['rotate','Rotar',RotateCw],['measure','Medir',Ruler]] as const
const modes=[['iso','3D',Box],['plan','Planta',Grid2X2],['walk','Recorrido',Footprints]] as const
const panels={visibility:'Visibilidad',lighting:'Iluminación',measurements:'Medidas y avisos',item:'Propiedades',file:'Archivos'}
type Panel=keyof typeof panels
function App(){
  const store=useProject(),{project,active,layout,history,edit,undo,change}=store
  const entry=(location.hash==='#stand'||document.documentElement.hasAttribute('data-stand'))?layout.items.find(j=>j.rack&&!j.hidden):undefined
  const [id,setId]=useState<string|undefined>(entry?.id),[panel,open]=useState<Panel|undefined>(entry?'item':undefined),[mobile,show]=useState(false)
  const planEntry=location.hash==='#planta'||document.documentElement.hasAttribute('data-plan')
  const [unlocked,unlock]=useState(false),[snap,setSnap]=useState(true),[dimensions,dims]=useState(planEntry)
  const [hidden,hide]=useState(['ceiling']),[cut,auto]=useState(true)
  const [mode,setMode]=useState<Mode>(planEntry?'plan':'iso'),[tool,setTool]=useState<Tool>('select')
  const [zoom,setZoom]=useState(1),[reset,restart]=useState(0)
  const [points,setPoints]=useState<Point[]>([]),[draft,preview]=useState<Item>()
  const [rackView,setRackView]=useState<RackView|undefined>(entry?'iso':undefined),[rackDims,setRackDims]=useState(false)
  const [notice,tell]=useState('')
  const held=useRef(new Set<string>())
  const file=useRef<HTMLInputElement>(null)
  const live=draft?{...layout,items:layout.items.map(i=>i.id===draft.id?draft:i)}:layout
  const selected=live.items.find(i=>i.id===id),issues=inspect(live)
  const isolated=selected?.rack?rackView:undefined
  const sheet=isolated&&rackDims&&!selected?.rack?.collection&&['front','top','side'].includes(isolated)
  function isolate(next?:RackView,cotas=false){
    setRackView(next)
    setRackDims(cotas)
    setTool('select')
    setPoints([])
    open('item')
  }
  const s=layout.settings
  const conflicts=issues.filter(q=>q.hard).flatMap(q=>q.ids)
  useEffect(()=>{if(notice){const t=setTimeout(()=>tell(''),4000);return()=>clearTimeout(t)}},[notice])
  function select(next?:string){
    if(next!==id){unlock(false);setRackView(undefined)}
    setId(next);open(next?'item':undefined);show(false)
  }
  function toggle(p:Panel){open(panel===p?undefined:p);show(false)}
  function add(i:Item){
    if(layout.items.length>=100)return tell('Límite de 100 objetos por escenario.')
    const clone=place(i,layout.items)
    edit({items:[...layout.items,clone]});select(clone.id)
  }
  function focus(){setZoom(1);restart(r=>r+1)}
  function view(next:Mode){
    setRackView(undefined);held.current.clear();focus();setMode(next);setTool('select');setPoints([]);open(undefined);show(false)
    if(next==='walk')hide(h=>h.filter(a=>a!=='ceiling'))
    else if(mode==='walk')hide(h=>[...h.filter(a=>a!=='ceiling'),'ceiling'])
  }
  function action(next:Tool){
    setTool(next);setPoints([]);open(undefined);show(false)
  }
  useEffect(()=>{
    function keyboard(e:KeyboardEvent){
      if((e.target as Element)?.matches('input,textarea,select'))return
      if(e.key==='Escape'){if(isolated)isolate();else{select();action('select')}}
      if(e.key.toLowerCase()==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo(e.shiftKey)}
    }
    window.addEventListener('keydown',keyboard)
    return()=>window.removeEventListener('keydown',keyboard)
  })
  const start:ViewProps['start']=(i,p,projectPoint)=>{
    if(mounted(i)||fixed(i)&&!(unlocked&&i.id===id)){tell(mounted(i)?'Pieza montada · usa Propiedades':'Pieza fija · activa Ajustar medidas fijas');select(i.id);return}
    setId(i.id);open(undefined)
    let next:Item|undefined
    function move(e:PointerEvent){
      const [x,z]=projectPoint(e.clientX,e.clientY)
      const round=(v:number)=>snap?Math.round(v/5)*5:cm(v)
      const delta=(Math.atan2(x-i.x,z-i.z)-Math.atan2(p[0]-i.x,p[1]-i.z))*180/Math.PI
      const limit=(v:number)=>Math.max(-1000,Math.min(1500,round(v)))
      next=tool==='move'?{...i,x:limit(i.x+x-p[0]),z:limit(i.z+z-p[1])}:{...i,angle:round(i.angle+delta)%360}
      preview(next)
    }
    function end(e:PointerEvent){
      if(next&&e.type==='pointerup')change(i,next)
      preview(undefined)
      window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end)
    }
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end)
  }
  const v:ViewProps={held:held.current,layout:live,current:active==='current',selected,mode,tool,points,zoom,reset,hidden,cut,dimensions,conflicts,select,start,
    measure:p=>{setPoints(prev=>prev.length===1?[prev[0],p]:[p]);open(undefined)}}
  async function load(f:File){
    try{
      const imported=parse(await f.text())
      if(confirm('¿Reemplazar los tres escenarios con el archivo seleccionado?')){
        store.switchTo(imported.active,imported);select();view('iso');tell('Proyecto importado')
      }
    }catch(e){tell((e as Error).message)}
  }
  async function capture(){
    if(isolated&&selected)return save(await rackPng(selected,isolated,rackDims),'stand-'+isolated+'.png')
    const canvas=document.querySelector('canvas')
    if(canvas)return save(canvas.toDataURL(),'habitacion.png')
    const svg=document.querySelector('svg.plan')
    if(!svg)return
    const img=new Image()
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
    await img.decode()
    const c=document.createElement('canvas');c.width=1200;c.height=1900
    const ctx=c.getContext('2d')!;ctx.fillStyle='#faf9f6';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height)
    save(c.toDataURL(),'planta.png')
  }
  return <div className={'app '+(layout.night?'night ':'')+(mobile?'mobile ':'')}>
    <header>
      <div className="brand">
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 2 34 11v15L18 35 2 26V11Z" fill="#465d45"/><path d="m7 23 11 6 11-6V13L18 19 7 13zM18 19v10M7 13l11-6 11 6" stroke="white" strokeWidth="1.7" strokeLinejoin="round"/></svg>
        <span>My Room Studio</span>
      </div>
      <div className="scenario">
        <select aria-label="Escenario" value={active} onChange={e=>{store.switchTo(e.target.value as Scenario);select();setPoints([]);setTool('select')}}>
          {Object.entries(scenarios).map(([key,label])=><option key={key} value={key}>{label}</option>)}
        </select><ChevronDown/>
      </div>
      <div className={'saved '+(store.error?'danger':'')}><Check/>{store.error||'Guardado local'}</div>
      <div className="actions">
        <button title="Deshacer" disabled={!history.past.length} onClick={()=>undo()}><Undo2/></button>
        <button title="Rehacer" disabled={!history.future.length} onClick={()=>undo(true)}><Redo2/></button>
        <i/>
        <button className="primary" title="Exportar" onClick={()=>toggle('file')}><ArrowDownToLine/><span>Exportar</span></button>
      </div>
    </header>
    <div className="body">
      {!isolated&&<Objects store={store} selected={selected} select={select} add={add}/>}
      <main className={isolated?'rack-view':tool}>
        {isolated&&selected?.rack?<>
          <div className="float rack-nav">
            <button onClick={()=>isolate()}>← Cuarto</button>
            <select aria-label="Vista del stand" value={isolated} onChange={e=>setRackView(e.target.value as RackView)}>
              {Object.entries(views).map(([k,label])=><option key={k} value={k}>{label}</option>)}
            </select>
            <button className={rackDims?'active':''} onClick={()=>setRackDims(!rackDims)}>Cotas</button>
            <button className={selected.rack.collection?'active':''} onClick={()=>change(selected,{rack:{...selected.rack!,collection:!selected.rack!.collection}})}>Colección</button>
            <button onClick={()=>capture().catch(()=>tell('No se pudo generar el PNG'))}><Camera/>PNG</button>
            <button className={panel==='item'?'active':''} onClick={()=>toggle('item')}>Propiedades</button>
          </div>
          <div className="viewport rack-stage">
            {sheet?<RackSheet view={isolated} i={selected}/>:<>
              <div className="rack-canvas">
                <Fallback label="3D no disponible · Volver al cuarto" plan={()=>isolate()}><Suspense fallback={<p>Preparando stand…</p>}>
                  <RackStudio key={isolated} i={selected} l={layout} view={isolated}/>
                </Suspense></Fallback>
              </div>
              {rackDims&&<div className="rack-cotas">{metricsList(selected).map(([label,n])=><span key={label}>{label} <b>{n} cm</b></span>)}</div>}
            </>}
          </div>
        </>:<>

        <div className="viewport">
          {mode==='plan'?<Plan key={reset} {...v}/>:<Fallback plan={()=>view('plan')}><Suspense fallback={<p className="fallback">Preparando habitación…</p>}><Studio {...v}/></Suspense></Fallback>}
        </div>
        <div className="top">
          <button className="float mobileBtn" title="Objetos y catálogo" onClick={()=>{show(!mobile);open(undefined)}}><Layers/></button>
          <div className="float modes">{modes.map(([k,label,I])=><button key={k} title={label} className={mode===k?'active':''} onClick={()=>view(k)}><I/><span>{label}</span></button>)}</div>
          <div className="float day"><button className={!layout.night?'active':''} onClick={()=>edit({night:false})} title="Día"><Sun/></button><button className={layout.night?'active':''} onClick={()=>edit({night:true})} title="Noche"><Moon/></button></div>
        </div>
        <div className="float side">
          <button title="Visibilidad" className={panel==='visibility'?'active':''} onClick={()=>toggle('visibility')}><Layers/></button>
          <button title="Iluminación" className={panel==='lighting'?'active':''} onClick={()=>toggle('lighting')}><Lightbulb/></button>
          <button title="Mostrar cotas" className={dimensions?'active':''} onClick={()=>dims(!dimensions)}><Scan/></button>
        </div>
        <div className="float zoom">
          <button title="Acercar" onClick={()=>setZoom(Math.min(5,zoom*1.2))}><Plus/></button>
          <button title="Alejar" onClick={()=>setZoom(Math.max(.4,zoom/1.2))}><Minus/></button>
          <button title="Centrar vista" onClick={focus}><Focus/></button>
        </div>
        {mode==='walk'&&<div className="pad">
          {([['KeyW','↑'],['KeyA','←'],['KeyS','↓'],['KeyD','→']] as const).map(([key,label])=>
            <button key={key} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);held.current.add(key)}}
              onLostPointerCapture={()=>held.current.delete(key)}>{label}</button>)}
        </div>}
        {mode==='walk'?<div className="float tools help">WASD o flechas · arrastra para mirar</div>:
        <div className="float tools">
          {tools.map(([k,label,I])=><button key={k} className={tool===k?'active':''} title={label} onClick={()=>action(k)}><I/></button>)}
          <i/><button title="Ajustar a 5 cm o 5°" className={snap?'snap':''} onClick={()=>setSnap(!snap)}><Magnet/><span>{snap?(tool==='rotate'?'5°':'5 cm'):'Libre'}</span></button>
        </div>}
        </>}
        {(notice||tool!=='select')&&<div className="notice">{notice||(tool==='measure'?(points.length===2?cm(distance(points[0],points[1]))+' cm':points.length?'Marca el segundo punto':'Marca el primer punto'):tool==='move'?'Arrastra un objeto para moverlo':'Arrastra alrededor del centro del objeto')}</div>}
        {panel&&(panel!=='item'||selected)&&<aside className="panel" key={panel+(id??'')}>
          <div className="panelTitle"><h3>{panel==='item'?selected?.name:panels[panel]}</h3><button title="Cerrar" onClick={()=>open(undefined)}><X/></button></div>
          {panel==='item'&&selected&&<Inspector isolate={isolate} isolated={!!isolated} store={store} i={selected} issues={issues} unlocked={unlocked} unlock={()=>unlock(!unlocked)} add={add} remove={()=>{edit({items:layout.items.filter(i=>i!==selected)});select()}}/>}
          {panel==='lighting'&&<Lighting store={store}/>}
          {panel==='measurements'&&<Measurements store={store} issues={issues} select={select}/>}
          {panel==='visibility'&&<>
            <label className="check">Corte automático<input type="checkbox" checked={cut} onChange={()=>auto(!cut)}/></label>
            <p className="small">En 3D, recorta los muros que quedan frente a la cámara. Desactívalo para verlos completos.</p>
            {[...room.walls.map(w=>w.id),'ceiling'].map(w=><label key={w} className="check">{w==='ceiling'?'Techo y ventilador':'Pared '+w}<input type="checkbox" checked={!hidden.includes(w)} onChange={()=>hide(hidden.includes(w)?hidden.filter(j=>j!==w):[...hidden,w])}/></label>)}
            <label className="check">Cotas<input type="checkbox" checked={dimensions} onChange={()=>dims(!dimensions)}/></label>
            <h4>Puerta F · {s.openingAngle}°</h4>
            <input aria-label="Apertura" type="range" min="0" max="90" value={s.openingAngle} onChange={e=>edit({settings:{...s,openingAngle:+e.target.value}})}/>
            <label className="check">Invertir bisagra<input type="checkbox" checked={s.reverse} onChange={()=>edit({settings:{...s,reverse:!s.reverse}})}/></label>
          </>}
          {panel==='file'&&<>
            <button className="outline" onClick={()=>save(URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'})),'my-room-studio.json')}><Download/>Exportar proyecto JSON</button>
            <button className="outline" onClick={()=>file.current?.click()}><Upload/>Importar proyecto JSON</button>
            <button className="outline" onClick={()=>capture().catch(()=>tell('No se pudo generar el PNG'))}><Camera/>Guardar vista PNG</button>
            <p className="small">El proyecto contiene las medidas, los tres escenarios y las fotos que hayas agregado. Guárdalo en privado.</p>
          </>}
        </aside>}
        <input hidden type="file" ref={file} accept=".json" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/>
      </main>
    </div>
    <footer><span>≈ {room.areaM2} m² <b>·</b> Techo {room.ceilingHeight} cm</span>
      <button className="warning" onClick={()=>toggle('measurements')}><TriangleAlert/>Cierre D–E · {room.closure.dx} cm <span>por verificar</span></button>
      <button className={conflicts.length?'danger':''} onClick={()=>toggle('measurements')}>{issues.length} avisos <ChevronDown/></button>
    </footer>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
