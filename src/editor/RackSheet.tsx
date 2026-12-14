import type {Item} from '../domain/model'
import {precise,rackMetrics,views} from '../domain/rack'
import type {RackView} from '../domain/rack'

export function metricsList(i:Item){
  const r=i.rack!
  return [
    ['Largo',i.w],['Fondo',i.d],['Altura',i.h],['Madera',r.wood],['Perfil',r.profile+' × '+r.profile],
    ['Eje riel',r.rail],['Ø riel',r.diameter],['Riel útil',precise(rackMetrics(i).usable)],['Repisa baja',r.bottom],['Luz vertical',precise(r.rail-r.bottom)]
  ]
}
export const disclaimer='Para cotización · Validar refuerzos, uniones, cargas y sistema antivuelco antes de fabricar.'

// True orthographic elevations for the empty technical view. The SVG is also the PNG source.
export function RackSheet({i,view}:{i:Item,view:RackView}){
  const {w,d,h,color}=i,r=i.rack!,{profile:p,wood:b,steel,diameter,rail,bottom}=r
  const top=view==='top',side=view==='side',width=side?d:w,height=top?d:h
  const usable=rackMetrics(i).usable
  const s=Math.min(750/width,490/height),W=width*s,H=height*s
  const X=(1000-W)/2,Y=375-H/2
  function dim(x:number,y:number,length:number,text:string,vertical=false){
    return <g transform={'translate('+x+' '+y+') rotate('+(vertical?-90:0)+')'} stroke="#58766a" strokeWidth="1.5">
      <path d={'M0 0H'+length+' M0 -9v18 M'+length+' -9v18'}/>
      <text x={length/2} y={-9} fontSize="18" fill="#325748" stroke="none" textAnchor="middle" fontWeight="600">{text}</text>
    </g>
  }
  return <svg className="rack-sheet" xmlns="http://www.w3.org/2000/svg" width="1000" height="860" viewBox="0 0 1000 860" fontFamily="Arial, sans-serif" fill="#262e2c">
    <rect width="1000" height="860" fill="white"/>
    <text x="40" y="46" fontSize="25" fontWeight="bold">Estación de fútbol  /  {views[view]}</text>
    <text x="960" y="45" textAnchor="end" fontSize="17" fill="#526958">COTIZACIÓN   ·   CM</text>
    <path d="M40 63H960 M40 678H960 M40 805H960" stroke="#ccd5d0"/>
    <g transform={'translate('+X+' '+Y+') scale('+s+')'}>
      {top?<><rect width={w} height={d} rx=".4" fill={color}/>
        <path d={'M'+(w-usable)/2+' '+r.offset+'h'+usable} stroke="#fff" strokeWidth=".55" strokeDasharray="2 1"/>
      </>:<>
        {[0,width-p].map(x=><g key={x} fill={steel}>
          <rect x={x} y={b} width={p} height={Math.max(.1,h-b-1)}/>
          <rect x={x+p*.1} y={h-1} width={p*.8} height="1"/>
        </g>)}
        {[0,h-bottom].map(y=><g key={y}>
          <rect y={y} width={width} height={b} rx=".3" fill={color}/>
          <rect y={y+b} width={width} height={p} fill={steel}/>
        </g>)}
        <rect x={p} y={h-rail-(side?p:diameter)/2} width={Math.max(.1,width-2*p)} height={side?p:diameter} fill={side?steel:r.rod}/>
        {side?<circle cx={d-r.offset} cy={h-rail} r={diameter/2} fill="#909393" stroke="#232323" strokeWidth=".5"/>:
          [p,width-p-1.5].map(x=><rect key={x} x={x} y={h-rail-diameter/2-.45} width="1.5" height={diameter+.9} fill={steel}/>)}
      </>}
    </g>
    {top&&<>
      <text x="500" y={Y-17} textAnchor="middle" fontSize="17">Borde trasero</text>
      {dim(X+W+35,Y+r.offset*s,r.offset*s,String(r.offset),true)}
      <text x="500" y={Y+r.offset*s-12} textAnchor="middle" fill="white" fontSize="17">Eje del riel</text>
    </>}
    {side&&<>
      {dim(X+(d-r.offset)*s,Y-22,r.offset*s,String(r.offset))}
      <text x={X+W+14} y={Y-17} fontSize="16">al borde trasero</text>
    </>}
    {dim(X,Y+H+39,W,String(width))}
    {dim(X-32,Y+H,H,String(height),true)}
    {!top&&<>
      {dim(X+W+54,Y+H,rail*s,'Eje '+rail,true)}
      {dim(X+W*.33,Y+H-bottom*s,Math.max(0,rail-bottom)*s,String(precise(rail-bottom)),true)}
      {!side&&dim(X+(W-usable*s)/2,Y-22,usable*s,'Útil '+precise(usable))}
    </>}
    {metricsList(i).map(([title,n],k)=><g key={title} transform={'translate('+(40+188*(k%5))+' '+(702+57*Math.floor(k/5))+')'}>
      <text fontSize="16" fill="#63726d">{title}</text><text y="24" fontSize="20" fontWeight="bold">{n}</text>
    </g>)}
    <text x="40" y="838" fontSize="17">{disclaimer}</text>
  </svg>
}

export async function rackPng(i:Item,view:RackView,dimensions:boolean){
  const sheet=document.querySelector<SVGSVGElement>('.rack-sheet')
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')!
  if(sheet){
    const img=new Image()
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sheet))
    await img.decode()
    canvas.width=2400
    canvas.height=2064
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
  }else{
    const source=document.querySelector('canvas')
    if(!source)throw Error()
    canvas.width=2000
    const h=Math.round(canvas.width*source.height/source.width)
    canvas.height=h+(dimensions?310:0)
    ctx.fillStyle='white'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(source,0,0,canvas.width,h)
    if(dimensions){
      ctx.fillStyle='#31483e'
      ctx.font='bold 36px Arial'
      ctx.fillText('Estación de fútbol   /   '+views[view]+'   ·   cm',64,h+55)
      ctx.font='32px Arial'
      metricsList(i).forEach(([label,v],k)=>ctx.fillText(label+'   '+v,64+k%5*375,h+120+Math.floor(k/5)*60))
      ctx.font='29px Arial'
      ctx.fillText(disclaimer,64,h+258)
    }
  }
  return canvas.toDataURL()
}
