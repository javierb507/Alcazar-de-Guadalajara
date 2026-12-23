import {builder} from './geometry.js'
import {center,toLocal} from './registration.js'

// Píxeles de la cuadrícula de 1000 px. La huella nunca se mueve con el ajuste del XIV.
const grid=([u,v])=>[.16*u-85,.16*v-65]
const point=p=>toLocal(grid(p))
const north=[[396,191],[449,139]]
export const survey={
  crs:'ETRS89 / UTM 30N · EPSG:25830',center,
  planta:'Ortofoto IGN PNOA MA · julio de 2024 · 25 cm/px. Lectura manual sobre cuadrícula remuestreada a 16 cm/px.',
  alzado:'Navarro Palazón 2007, pp. 591–592. Fecha exacta de medición y tolerancia instrumental sin publicar. Estado actual por comprobar.',
  precision:'El tamaño de píxel no mide la exactitud. Desfase de referencia en la torre frente al XIV ≈ 2,53 m. Sin control vertical.',
  referencia:'Arranque esquemático a 670 m según entorno MDT05. Las medidas son relativas. No se asigna cota de coronación actual.',
  ejeUTM:north.map(grid).map(([x,z])=>[center[0]+x,center[1]-z]),
  espesor:2.7,altura:10,minimoTorre:14
}
export function remains(mats,records,local=false){
 const {root,part,line,box}=builder(mats,records,'Restos')
 root.name='Restos · sector norte y Alamín'
 root.userData={periodo:'Restos',...survey,origen:local?'Centro de la alberca. Arranque local Y=0':'Centro UTM. Y=0 a 674 m'}
 const coord=local?point:grid
 const base=local?0:-4
 part('Norte-lienzo','Lienzo · sección conservada','E1','N02 N01','Tramo oriental regularizado. Solo el espesor y la altura relativa proceden de la medición publicada. Extremos y arranque aproximados.',()=>{
   line(...north.map(coord),l=>box('fabric',0,base,0,l,survey.altura,survey.espesor))
 })
 part('Norte-torre','Torre · altura mínima','E1','N05','Cuerpo macizo de más de 14 m según Navarro. Se detiene en ese mínimo. Huella simplificada, sin completar vanos ni remate.',()=>{
   line(coord([445,134]),coord([482,94]),l=>box('fabric',0,base,0,l,survey.minimoTorre,9.3))
 })
 // Símbolos de planta. En el mapa se adaptan al MDT, sin dar altura a los tramos.
 function trace(key,points,dashed){
   for(let i=1;i<points.length;i++){
     line(coord(points[i-1]),coord(points[i]),l=>{
       if(!dashed)box(key,0,.06,0,l,.1,.48)
       else for(let j=0;j<l-.9;j+=1.8)box(key,j+.45-l/2,.06,0,.9,.1,.55)
     })
   }
 }
 part('Alamin-cubierta','Cubierta moderna · contorno','E3','R06 R03 E05','Protección visible en la ortofoto. Símbolo en planta sin cota. No se atribuye fecha de obra ni se confunde con las bóvedas o las rampas del parque.',()=>{
   trace('modern',[[530,221],[558,179],[815,366],[787,412],[530,221]],false)
 })
 part('Norte-pendiente','Huecos sin cota','E5','N01 N02 E05 R06','Trazos discontinuos en los sectores sin alzado verificado. La ausencia de volumen no implica pérdida de fábrica.',()=>{
   trace('missing',[[243,406],[396,191]],true)
   trace('missing',[[487,137],[558,179]],true)
 })
 if(local)part('Sur-pendiente','Frentes sur y oeste · sin cota','E5','C02 C03 R05','Trazas manuales de la ortofoto. Los testigos marcan la planta visible, sin restituir altura ni datar la fábrica.',()=>{
   trace('missing',[[308,431],[394,515],[523,654]],true)
   trace('missing',[[564,669],[654,582],[684,619],[764,542],[722,504],[820,401]],true)
   trace('missing',[[752,415],[662,515]],true)
 })
 for(const g of root.children){
   Object.assign(g.userData,{registro:survey,incertidumbre_volumetrica:survey.precision})
 }
 return root
}
