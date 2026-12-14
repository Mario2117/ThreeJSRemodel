import * as T from 'three'
export const temp=(k:number)=>new T.Color('#ff923c').lerp(new T.Color('#ffedce'),Math.min(1,(k-2000)/2200)).lerp(new T.Color('#e3f2ff'),Math.max(0,(k-4200)/2300))
