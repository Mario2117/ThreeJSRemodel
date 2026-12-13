import type {Item,Layout} from '../domain/model.ts'
import type {Point} from '../domain/geometry.ts'
export type Mode='iso'|'plan'|'walk'
export type Tool='select'|'move'|'rotate'|'measure'
export type ViewProps={
  held:Set<string>,layout:Layout,current:boolean,mode:Mode,tool:Tool,selected?:Item,hidden:string[],cut:boolean,dimensions:boolean,
  zoom:number,reset:number,points:Point[],conflicts:string[],
  select:(id?:string)=>void,measure:(p:Point)=>void,
  start:(i:Item,p:Point,project:(x:number,y:number)=>Point)=>void
}
