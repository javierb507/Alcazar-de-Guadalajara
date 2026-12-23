import {builder} from './geometry.js'

// Navarro, fig. 2, leída independientemente de la fig. 3. Eje del crucero en (0,0).
// Se regulariza por los centros de los cubos del sur. Cotas de dibujo, no alzados.
export function firstPalace(mats,records){
 const {root,part,line,box,cyl}=builder(mats,records,'XIII')
 root.name='Alcázar · primera fase castellana'
 root.userData={periodo:'XIII',unidad:'metro',origen:'Centro de la alberca',referencia:'Navarro Palazón 2007, fig. 2',
   fecha:'Finales del XIII o principios del XIV. C01',convencion:'Planta extruida. Alturas gráficas sin valor documental.'}
 function wall(a,b,width=1,key='stone',h=1.6){
   line(a,b,l=>box(key,0,0,0,l,h,width))
 }
 part('C01-recinto','Perímetro occidental y sur','E2','C01 C02 C07','Trazado gráfico de los frentes reutilizados. La primera fase podría alcanzar principios del XIV. Los alzados se recortan a una altura simbólica.',()=>{
   wall([-31.35,-25],[-31.35,31],2.1)
   wall([-31.35,31],[-2,31],2.1)
   wall([3.5,31],[34.45,31],2.1)
 })
 part('C01-cubos','Cubos del sur','E2','C01 C02','Dos cubos conservados parcialmente. Radios aproximados en planta.',()=>{
   cyl('stone',-32.2,0,32,3.04,1.9,36)
   cyl('stone',35.2,0,32,3.42,1.9,36)
 })
 part('C01-norte','Cierre norte anterior','E5','C01 C08 N02','La línea tenue de la figura 2 se sitúa al sur del tapial de la ampliación. Forma y arranques de los torreones inciertos.',()=>{
   wall([-28,-27.5],[25.5,-27.5],2,'brick')
   for(const [x,z] of [[-2,-29],[27.5,-29],[-33,1]])cyl('brick',x,0,z,3,1.85,28)
 })
 part('C08-acceso','Posible entrada NO','E5','C08 C07','El recorrido en L sugiere un segundo acceso. Traza tentativa, sin trasladar la torre occidental del XIV.',()=>{
   wall([-35,-35],[-20,-35],1.7,'brick')
   wall([-20,-35],[-20,-27.5],1.7,'brick')
   wall([-35,-35],[-35,-32],1.7,'brick')
   wall([-35,-29],[-35,-26],1.7,'brick')
   wall([-35,-26],[-31,-26],1.7,'brick')
 })
 part('C03-acceso','Bastión en acodo','E2','C03 C04 C05 C06','Se dejan libres el vano oeste y la salida hacia el corredor. Se desconocen el arco completo y los detalles de la buhedera.',()=>{
   wall([-6.2,39],[7.3,39],2.8)
   wall([5.6,31],[5.6,39],3.4)
   wall([-4.9,31],[-4.9,33.66],2.6)
   wall([-4.9,36.14],[-4.9,39],2.6)
   wall([-8.5,33.3],[-6,33.3],1.3,'ashlar')
 })
 part('C09-frente','Frente oriental','E2','C09 E01 E05','Espesor de ensayo de 2,60 m. La relación con la terraza y las bóvedas requiere comprobación. Se excluyen las plantas auxiliares dibujadas a la derecha.',()=>{
   wall([25,-25],[33.1,31.25],2.6)
 })
 part('C07-paso','Corredor en L','E2','C07 C08','Circulación occidental y meridional. La comunicación con la puerta NO y el descenso a las bóvedas son hipótesis.',()=>{
   box('floor',-28.7,-.2,1.3,3.1,.22,53)
   box('floor',-1,-.2,28.5,58,.22,2.7)
   wall([-27,-15],[-27,26.8],1)
   wall([-27,26.8],[10,26.8],1)
 })
 part('S01-salas','Dependencias del patio','E5','C07 P05 P06 E01','Se restituyen cuatro crujías a partir de la figura 2. Divisiones, umbrales y uso de las habitaciones quedan abiertos.',()=>{
   for(const side of [-1,1]){
     wall([-26,side*18],[-3,side*18],.95,'lime')
     wall([2,side*18],[17,side*18],.95,'lime')
     wall([-18,side*8],[-18,side*18],1.1,'lime')
     wall([17+side,side*4],[17+side*2,side*18],1.1,'lime')
     wall([-18,side*11],[-27,side*11],.8,'lime')
     wall([18,side*11],[30+side,side*11],.8,'lime')
   }
   wall([-18,-5],[-18,5],1.1,'lime')
   wall([17,-2],[17,2],1.1,'lime')
 })
 part('P01-vaso','Estructura central','E2','P01 P02 P03','Vaso de 13 × 17 m. La interpretación hidráulica y el uso de los recipientes siguen en discusión.',()=>{
   for(const s of [-1,1]){
     box('ashlar',s*5.55,0,0,1.9,.55,17)
     box('ashlar',0,0,s*7.55,9.2,.55,1.9)
   }
   box('pool',0,-.2,0,9.2,.24,13.2)
 })
 part('P04-crucero','Patio y andenes','E4','P04 P05 P06 P07','Se extiende el dato de dos brazos excavados a cuatro. Los jardines y la continuidad del pórtico son propuestas.',()=>{
   for(const s of [-1,1]){
     box('floor',0,-.2,s*11.25,1.9,.3,5.5)
     box('floor',s*10.25,-.2,0,7.5,.3,1.9)
     box('floor',0,-.2,s*15.7,34,.27,3.4)
     box('floor',s*15.7,-.2,0,3.4,.27,28)
     for(const t of [-1,1]){
       box('grass',s*7.48,-.22,t*11.25,12.95,.23,5.5)
       box('grass',s*10.25,-.22,t*4.75,7.5,.23,7.5)
     }
   }
 })
 return root
}
