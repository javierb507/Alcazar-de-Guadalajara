// La cuadrícula remuestreada de inspección es la de scripts/relieve.py.
export const center=[485685,4498615]
const observations=[
  ['A','Cubo SO','C02',[-32.2,32],[551,691]],
  ['B','Cubo SE','C02',[35.2,32],[840,370]],
  ['C','Bastión','C03–C04',[7.3,40.4],[761,543]],
  ['D','Torre de los Infantes','N05',[23.55,-37.4],[473,124]]
].map(([id,name,ref,local,pixel],i)=>({
  id,name,ref,local,pixel,role:i<2?'Ajuste':'Comprobación',
  source:'PNOA MA · IGN · ortofoto 25 cm/px · lectura manual',date:'2024-07',
  observed:[pixel[0]*.16-85,pixel[1]*.16-65]
}))
const utm=([x,z])=>[center[0]+x,center[1]-z]
function fit(rescale){
  const [a,b]=observations
  const dx=b.observed[0]-a.observed[0],dz=b.observed[1]-a.observed[1]
  const angle=Math.atan2(-dz,dx),c=Math.cos(angle),s=Math.sin(angle)
  const scale=rescale?Math.hypot(dx,dz)/(b.local[0]-a.local[0]):1
  const rotate=([x,z])=>[scale*(c*x+s*z),scale*(-s*x+c*z)]
  const offset=a.observed.map((v,i)=>(v+b.observed[i]-rotate(a.local)[i]-rotate(b.local)[i])/2)
  const points=observations.map(p=>{
    const model=rotate(p.local).map((v,i)=>v+offset[i])
    const delta=[p.observed[0]-model[0],model[1]-p.observed[1]]
    return {...p,model,modelUTM:utm(model),observedUTM:utm(p.observed),delta,distance:Math.hypot(...delta)}
  })
  return {name:rescale?'Propuesto':'Inicial',crs:'ETRS89 / UTM 30N · EPSG:25830',center,
    method:'Navarro fig. 3 · XIV. Metros. Giro Y en radianes y traslación al punto medio de A y B. Solo escala horizontal. Delta E,N = ortofoto − modelo.',
    formula:'E=E0+offsetX+scale*(cos(angle)*x+sin(angle)*z), N=N0-offsetZ-scale*(-sin(angle)*x+cos(angle)*z)',
    angle,scale,offset,points}
}
export const fits=[fit(false),fit(true)]
export function toLocal([x,z]){
  const {angle,offset}=fits[0],dx=x-offset[0],dz=z-offset[1]
  return [dx*Math.cos(angle)-dz*Math.sin(angle),dx*Math.sin(angle)+dz*Math.cos(angle)]
}
