import {builder} from './geometry.js'

// NP, fig. 3. Origen en el centro del vaso. Z positiva hacia la puerta meridional.
// Los ejes se regularizan para la maqueta. No son coordenadas topográficas.
export const defaults={torre:19.5,galeria:4.85,cubierta:2.7,prolongar:true}
export function palace(mats,records,settings=defaults) {
 const {root,part,local,line,add,box,cyl,beam,face,arch,portal}=builder(mats,records)
 root.name='Alcázar de Guadalajara · hipótesis del siglo XIV'
 root.userData={periodo:'XIV',unidad:'metro',origen:'Centro de la alberca',ejes:'+X este, +Y arriba, +Z sur. Orientación aproximada',referencia:'Navarro Palazón, fig. 3',parametros:{...settings}}
 const {torre,galeria,cubierta}=settings
 const stone='stone',lime='lime',earth='earth'
 function parapet(l,h,z=0,step=2.12){
   box('ashlar',0,h-.3,z,l,.18,1.02)
   box('brick',0,h-.12,z,l,.12,1.06)
   box(earth,0,h,z,l,.65,.76)
   box('cap',0,h+.65,z,l,.11,.84)
   const n=Math.max(2,Math.round(l/step))
   for(let j=0;j<n;j++){
     const x=l*((j+.5)/n-.5)
     box(earth,x,h+.76,z,1.03,.82,.72)
     box('cap',x,h+1.58,z,1.12,.13,.8)
   }
 }
 function towerRing(w,d,h) {
   for(const s of [-1,1]){
    parapet(w,h,s*(d/2-.4))
    local(s*(w/2-.4),0,Math.PI/2,()=>parapet(d-1.6,h))
   }
 }
 function loopholes(l,h,z){
   const count=Math.floor(l/5)
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*l/count
    box('dark',x,h-2.1,z,.105,.76,.045)
    box('ashlar',x,h-2.18,z,.39,.09,.19)
   }
 }
 function roof(x,z,l,d,h,rise=cubierta){
   local(x,z,0,()=>{
    const a=l/2+.5,b=d/2+.52,c=Math.max(.15,a-b*.88)
    box('wood',0,h-.32,0,a*2,.33,b*2)
    box('brick',0,h-.57,0,a*2-.5,.25,b*2-.5)
    box('cap',0,h-.62,0,a*2-.65,.075,b*2-.65)
    const tip=h+rise
    for(const s of [-1,1]){
      local(0,0,s===1?0:Math.PI,()=>{
        face('tile',[[-a,h,b],[a,h,b],[c,tip,0],[-c,tip,0]],'roof')
        beam('ridge',[-a,h,b],[-c,tip,0],.21)
        beam('ridge',[a,h,b],[c,tip,0],.21)
        for(let i=-a+.35;i<a;i+=.72)box('wood',i,h-.53,b-.37,.15,.23,.68)
      })
      local(0,0,s*Math.PI/2,()=>face('tile',[[-b,h,a],[b,h,a],[0,tip,c]],'roof'))
    }
    beam('ridge',[-c-.13,tip,0],[c+.13,tip,0],.25)
   })
 }
 const curtains=[
   [[-31.35,31],[-6.2,31]],[[7.25,31],[34.45,31]],[[-31.35,-35],[-31.35,31]]
 ]
 part('M01-base','Cortinas sur y oeste · trazado','E2','C02 C07','Trazado gráfico de la figura 3. Se reserva una franja de un metro para señalar la planta. No fija la altura conservada.',()=>{
   for(const [a,b] of curtains)line(a,b,l=>box(stone,0,0,0,l,1,2.1))
 })
 part('M01-alzado','Cortinas · alzados y basamento','E5','C02 C07 C09','Espesores, alturas, aspilleras y almenado propuestos. No se aplica el espesor medido en el Alamín.',()=>{
   for(const [a,b] of curtains)line(a,b,l=>{
     box(stone,0,-1.7,0,l,1.7,2.1)
     box(stone,0,1,0,l,8.2,2.1)
     box('ashlar',0,-.8,0,l,1.28,2.31,.78)
     loopholes(l,9.2,1.05)
     parapet(l,9.2,.68)
   })
 })
 part('M02','Cubos meridionales','E2','C02 C01','El diámetro se estima gráficamente. Los cuerpos altos y su coronación son hipotéticos.',()=>{
  for(const [x,z,r] of [[-32.2,32,3.04],[35.2,32,3.42]])cyl(stone,x,0,z,r,1,40)
 })
 part('M02-alzado','Cubos · alzado y remate','E5','C02','El primer metro señala la planta. No se conoce el límite superior.',()=>{
  for(const [x,z,r,bottom] of [[-32.2,32,3.04,-1.6],[35.2,32,3.42,-7.2]]){
   cyl(stone,x,bottom,z,r,-bottom,40)
   cyl('ashlar',x,bottom,z,r+.42,1.6,40,r+.07)
   cyl(stone,x,1,z,r,11.4,40)
   for(const [h,rad,dy,k] of [[11.7,.1,.23,'brick'],[11.93,.21,.23,'ashlar'],[12.16,.24,.15,'brick'],[12.31,.1,.68,earth],[12.99,.16,.13,'cap']])cyl(k,x,h,z,r+rad,dy,40)
   cyl('ashlar',x,13.12,z,r-.54,.03,40)
   for(let i=0;i<10;i++)local(x,z,i*Math.PI/5,()=>{
     box(earth,0,13.11,r-.28,1.04,.98,.78)
     box('cap',0,14.09,r-.28,1.12,.12,.87)
     if(i%2===0)box('dark',0,9.25,r,.13,.93,.04)
   })
  }
 })
 part('M03','Bastión y entrada en acodo','E2','C03 C04 C05 C06','Frente de 13,50 m, saliente de 8,40 m, paso occidental de 2,48 m. Se ensayan perfiles de arco y planta alta.',()=>{
  local(.55,0,0,()=>{
   box(stone,0,-1,35.8,13.49,.95,9.2)
   box('ashlar',-6.57,-.56,34.9,3.54,.565,5.64)
   box('ashlar',-8.55,-.56,34.9,.45,.43,4.4)
   box(stone,0,0,39,13.5,13.4,2.8)
   box(stone,5,0,35,3.5,13.4,6.1)
   for(let s of [-1,1]){
    box(stone,s*4.12,0,31,5.25,13.4,2.32)
    for(let j=0;j<25;j++)box('ashlar',s*6.37,j*.53,40.06,j%2?.83:1.04,.51,.83)
   }
   portal(stone,0,31,0,3,4.6,2.32,13.4,'ashlar')
   local(-4.86,34.9,Math.PI/2,()=>{
     for(let s of [-1,1])box(stone,s*2.02,0,0,1.56,13.4,3.78)
     portal(stone,0,0,0,2.48,4.3,3.78,13.4,'ashlar')
     portal(stone,0,2.46,0,3.8,5.65,1.22,7.4,'ashlar')
     for(let s of [-1,1])box('ashlar',s*2.31,0,2.46,.82,7.4,1.22)
     box('cap',0,7.4,2.46,5.6,.24,1.46)
   })
   part('M03-remate','Bastión · planta alta','E5','C03 C04','Volumen alto, aspilleras y coronación sin cotas.',()=>{
     box('ashlar',0,12.9,35.1,13.5,.5,10.6)
     box(stone,0,6,35,13.5,7.3,6)
     loopholes(13.5,12,40.4)
     towerRingAt(35.1,13.5,10.6,13.4)
   })
  })
 })
 function towerRingAt(z,w,d,h){local(0,z,0,()=>towerRing(w,d,h))}
 const north=[[-14.6,12.7],[13.07,15.66]]
 part('M04-base','Lienzo norte · cuerpo','E1','N02 N01 A04','Sección publicada de 2,70 × 10 m. La longitud entre torres y el nivel de arranque se regularizan. La cronología se discute.',()=>{
   for(const [x,w] of north)box(earth,x,0,-38.1,w,10,2.7)
 })
 part('M04-remate','Lienzo norte · almenas y zócalo','E5','N02 A04','Se proponen el zócalo y la defensa sobre el alzado documentado.',()=>{
   for(const [x,w] of north){
     box(stone,x,-1,-38.1,w,2.4,2.93)
     local(x,-39,0,()=>parapet(w,10))
   }
 })
 local(23.55,-37.4,-.115,()=>{
  part('N01-base','Infantes · cuerpo inferior','E1','N05 N02','Navarro registra más de 14 m. El corte convencional a 14 m representa ese mínimo, sin fijar la cota de arranque, la planta exacta ni el nombre histórico.',()=>{
   box(earth,0,0,0,10.6,14,10.9)
  })
  part('N01-zocalo','Infantes · basamento','E5','N05','Encuentro con la ladera y revestimiento de piedra de ensayo.',()=>{
   box(stone,0,-11,0,10.85,12.6,11.12)
  })
  part('N01-remate','Infantes · coronación','E5','N05 W01','Se ensaya un cuerpo sobre los 14 m y un almenado. La silueta de 1565 no determina sus dimensiones.',()=>{
   box(earth,0,14,0,10.6,torre-14,10.9)
   towerRing(10.6,10.9,torre)
  })
  part('N01-vanos','Infantes · ventanas','E4','N05 W01','Se conocen restos de dos ventanas. Se propone su perfil y se repite en otra cara sin confirmación.',()=>{
   for(const a of [Math.PI, -Math.PI/2])local(0,0,a,()=>{
    for(const x of [-1.9,1.9]){
     box('dark',x,torre-4.1,5.47,1.26,1.65,.12)
     arch(earth,x,torre-4.1,5.54,1.26,1.07,1.98,.14,'brick',.58,.15)
     box('cap',x,torre-4.21,5.57,1.65,.12,.44)
     for(const i of [-1,1])box('brick',x+i*.7,torre-4.1,5.55,.16,1.09,.22)
    }
   })
  })
 })
 part('N02','Torre de la qubba','E2','N06 N07 N08 N14','Opción de Navarro. Sala de 8,70 × 8,80 m dentro de la torre de 13,80 m de ancho. Cubierta plana y almenas hipotéticas.',()=>{
  local(-1.5,-35.7,0,()=>{
   for(const s of [-1,1]){
     box(earth,s*5.625,0,0,2.55,14.7,13.5)
     box('brick',s*3.1125,0,5.1,2.475,8.5,1.4)
   }
   box(earth,0,0,-5.575,8.7,14.7,2.35)
   portal('brick',0,5.1,0,3.75,5.5,1.4,8.5,'ashlar')
   part('N02-remate','Qubba · cubierta','E5','N08 N14 W01','Solución plana y coronación conjeturales.',()=>{
     box(earth,0,8.5,5.56,8.7,6.2,2.38)
     box('ashlar',0,14.36,0,13.8,.34,13.5)
     towerRing(13.8,13.5,14.7)
   })
  })
 })
 part('N03','Puerta septentrional','E2','N04 W02 X03','Torre occidental según Navarro. Volumen, vano y segundo cuerpo aproximados, sin identificar con certeza la puerta de Bramante.',()=>{
  local(-26.5,-35,0,()=>{
   for(const s of [-1,1]){
    box('brick',s*3.75,0,-4,4.45,15,2.3)
    box(earth,s*5,0,.8,2,15,8.3)
   }
   portal('brick',0,-4,0,3.1,5.35,2.3,15,'ashlar')
   part('N03-remate','Puerta norte · segundo cuerpo','E3','W02 N04','Lectura de la silueta de 1565 trasladada al XIV. Altura y detalle hipotéticos.',()=>{
     box(earth,0,6,0,11.9,9,10.35)
     box('ashlar',0,8.6,0,12.23,.35,10.6)
     towerRing(12,10.35,15)
   })
  })
 })
 // Crujías: fachadas caladas y pórticos se trazan sobre ejes diferentes.
 function hall(l,d,h,openings,back=true,eastPass=false){
   let last=-l/2
   for(const [x,w,height] of openings){
     let a=x-w/2
     box(lime,(a+last)/2,0,d/2,a-last,h,1)
     portal(lime,x,d/2,0,w,height,1,h,'brick')
     last=x+w/2
   }
   box(lime,(l/2+last)/2,0,d/2,l/2-last,h,1)
   if(back)box(earth,0,0,-d/2,l,h,1)
   for(const s of [-1,1]){
     if(eastPass&&s===1){
        local(l/2-.6,0,Math.PI/2,()=>{
          for(const j of [-1,1])box(earth,j*(d+1.2)/4,0,0,(d-1.2)/2,h,1.2)
          portal(earth,0,0,0,1.2,2.95,1.2,h)
        })
     }else box(earth,s*(l/2-.5),0,0,1,h,d)
   }
   box('wood',0,h-.22,0,l,.22,d)
   for(let x=-l/2+.5;x<l/2;x+=.87)box('wood',x,h-.43,0,.21,.22,d)
 }
 part('S01','Gran salón norte','E2','N10 N11 N13','Sala principal de unos 39 × 8 m. Se simplifica el encuentro con la alhanía trapezoidal. La portada al patio es hipotética.',()=>{
   local(-1.35,-25.28,0,()=>{
    hall(41,9,8.45,[[0,3.3,5.25]],false,true)
    for(const s of [-1,1]){
      box(lime,s*10.55,0,3.78,16.9,.45,.58)
      box('cap',s*10.55,.45,3.78,17,.084,.64)
    }
    for(let s of [-1,1]){
     box(lime,s*11.05,0,-4.76,18.3,8.5,1.28)
     box('ashlar',s*11.05,0,-3.88,18.3,.52,.62)
    }
    box(lime,0,5.62,-4.75,4,2.86,1.28)
   })
   box(earth,21.72,0,-30.1,5.14,8.45,1.1)
   box(earth,21.97,0,-20.71,5.64,8.45,1.1)
   for(const x of [-14.45,13.25])box(earth,x,0,-34.42,13.2,7.2,5.22)
 })
 const eastA=[19.25,-20],eastB=[24.99,18.7]
 part('S02','Salón y alhanías orientales','E2','E01 E02 E04','El salón abre hacia el barranco. Los extremos de las alhanías y las particiones son aproximados.',()=>{
   line(eastA,eastB,()=>{
    local(0,0,0,()=>{
     hall(38,7.8,7.1,[[0,2.9,4.4]],false)
     for(const s of [-1,1])for(const i of [-1,1])box(lime,s*10.52,0,i*1.93,1.04,7.1,2.91)
    })
   })
 })
 part('S03','Dependencias de poniente y mediodía','E5','C07 P05 P06','Distribución incompleta en la publicación. Se suponen dos crujías, puertas y separaciones internas sin atribuirles uso.',()=>{
  local(-22.8,0,-Math.PI/2,()=>hall(39,8,6.7,[[-12,1.65,3.25],[0,2.4,4.15],[12,1.65,3.25]]))
  local(0,22.26,Math.PI,()=>hall(53,8.35,6.7,[[-12,2,3.6],[0,2.82,4.32],[12,2,3.6]],false))
  for(const s of [-1,1])box(earth,s*14,0,26.42,25.15,6.7,1)
  portal(earth,0,26.42,0,2.85,4.42,1,6.7)
 })
 part('R01','Cubiertas de las crujías','E5','N10 E01 P07','Tejas, pendientes, carpintería y disposición de las aguas son hipótesis visuales. Los caballetes son regulables.',()=>{
   roof(.62,-25.35,44.7,10,8.45,cubierta+.7)
   for(const x of [-14.4,13.3])roof(x,-34.2,12.8,5.1,7.25,cubierta*.54)
   line(eastA,eastB,l=>roof(0,0,l,8.5,7.1))
   local(-22.8,0,-Math.PI/2,()=>roof(0,0,39,9,6.7))
   roof(0,22.5,53,9,6.7)
 })
 const e0=[23.63,-32],e1=[33.1,31.25]
 part('E01','Muralla del Alamín','E2','C09 E02 N11','Se toma un espesor de 2,60 m del intervalo publicado. Ritmo de vanos, antepechos y alturas de paso aproximados.',()=>{
   line(e0,e1,l=>{
     const h=9.35
     let a=-l/2
     for(const [x,w] of [[-25,3.1],[-13.65,2.1],[-3.4,2.1],[0,2.1],[3.4,2.1],[13.65,2.1]]){
       const end=x-w/2
       box(stone,(a+end)/2,-7,0,end-a,h+7,2.6)
       box(stone,x,-7,0,w,7,2.6)
       portal(stone,x,0,0,w,4.52,2.6,h)
       a=x+w/2
     }
     box(stone,(a+l/2)/2,-7,0,l/2-a,h+7,2.6)
     part('E01-remate','Alamín · coronación','E5','C09 W03','Almenas y ritmo hipotéticos.',()=>parapet(l,h,-.87))
   })
 })
 function terraza(inicio,fin){
   line([26.35,-25],[34.8,31],l=>{
    const half=l*(fin-inicio)/18,center=l*((inicio+fin)/18-.5)
    box('floor',center,-.55,-1.95,half*2,.58,5.75)
    for(let i=inicio;i<fin;i++){
     const x=l*((i+.5)/9-.5)
     box(stone,x,-10,-4,l/9,4.6,1.3)
     for(let s of [-1,1])box(stone,x+s*(l/36+.34),-5.4,-4,l/18-.68,5.4,1.3)
     portal(stone,x,-4,-5.4,1.36,2.64,1.3,0,'brick')
     box('dark',x,-5.45,-3.3,1.64,2.96,.14)
     box(stone,x,-6,-2,l/9,1.44,4)
     arch('brick',x,-4.56,-2,5,1.22,4.32,3.9,false)
    }
    local(center,0,0,()=>parapet(half*2,0,-4.28))
    if(fin===9)local(l/2-.4,-2,Math.PI/2,()=>parapet(4,0))
    if(!settings.prolongar||inicio===0)local(center-half+.4,-2,Math.PI/2,()=>parapet(4,0))
   })
 
 }
 part('E02','Terraza del Alamín · sector sur','E2','E03 E05 E06 W03','Se representan cuatro tramos al sur. Su módulo, los vanos y la terraza sobre ellos son aproximaciones. El modelo simplifica las bóvedas a una sucesión de arcos.',()=>terraza(5,9))
 if(settings.prolongar)part('E03','Terraza del Alamín · prolongación norte','E4','E05 E06 W03','Cinco tramos hipotéticos prolongan la nave por analogía con el sector sur y el ritmo de huecos. Se pueden excluir en Ajustar modelo.',()=>terraza(0,5))
 const court=[[-13.7,-17.25],[13.35,-17.25],[17.84,14.4],[-14.3,14.4]]
 for(let j=0;j<4;j++){
   const n=[7,8,8,8][j],a=court[j],b=court[(j+1)%4]
   const label='Galería '+['norte','oriental','sur','occidental'][j]
   part('G0'+(j+1)+'-base',label+' · apoyos',j===3?'E2':'E4','P06 P07','Pilares octogonales documentados en un tramo occidental. Posiciones y número propuestos.',()=>{
     line(a,b,l=>{
       for(let i=0;i<n;i++){
         const x=-l/2+i*l/n
         cyl('ashlar',x,0,0,.54,.24,8)
         cyl('brick',x,.24,0,.45,.16,8)
       }
     })
   })
   part('G0'+(j+1)+'-alto',label+' · arquería','E4','P06 P07 P05 P08',
   'Se documentaron pilares octogonales al oeste. Se ensayan los cuatro frentes, arcos y molduras. Número de tramos y altura hipotéticos.',()=>{
     line(a,b,l=>{
      const bay=l/n,h=galeria,sy=h-2.27
      for(let i=0;i<n;i++){
        const x=-l/2+i*bay
        cyl(lime,x,.4,0,.39,sy-.71,8)
        cyl('brick',x,sy-.31,0,.43,.09,8)
        cyl('ashlar',x,sy-.22,0,.44,.17,8,.575)
        box('cap',x,sy-.05,0,1.04,.15,1.04)
        const w=bay-.75
        box(lime,x,sy,0,.75,h-sy,.7)
        arch(lime,x+bay/2,0,0,w,sy,h,.7,'brick',1.48,.21)
        if(i!==Math.floor(n/2)&&i!==Math.floor((n-1)/2)){
          box('brick',x+bay/2,0,0,w,.345,.4)
          box('cap',x+bay/2,.345,0,w,.08,.45)
        }
      }
      box('brick',0,h-.3,0,l,.1,.76)
      box('wood',0,h-.12,0,l,.18,1)
      for(let i=0;i<l;i+=.42)box('wood',i-l/2,h-.07,.42,.15,.23,.8)
      for(let i=0;i<l;i+=.57)beam('wood',[i-l/2,h-.08,0],[i-l/2,h+1.1,-4.56],.13,.14)
     })
   })
 }
 part('D01','Relieves y celosías del patio','E5','P05 P08 N10','Ensayo ornamental. Los fragmentos documentan yeserías. Los motivos, ubicación, ventanas altas, madera y acabado de los zócalos son libres.',()=>{
   // Frontis de la sala. Carpintería ensayada como relieve sin perforar el muro.
   for(const x of [-16,-12,-8,-4,0,4,8,12,16]){
     box('wood',x,6.65,-20.24,1.55,.84,.12)
     box('dark',x,6.7,-20.16,1.4,.74,.05)
     for(let i=0;i<11;i++)box('wood',x+(i-5)*.122,6.68,-20.12,.038,.76,.045)
     for(const y of [6.68,6.91,7.15,7.42])box('wood',x,y,-20.1,1.48,.04,.05)
     box('cap',x,6.54,-20.22,1.8,.12,.34)
   }
   for(let j=0;j<4;j++)line(court[j],court[(j+1)%4],l=>{
      const n=[7,8,8,8][j],bay=l/n,h=galeria
      for(let i=1;i<n;i++){
        const x=i*bay-l/2,y=h-1.15
        box('cap',x,h-1.57,.356,.86,.86,.053)
        for(let r=0;r<8;r++){
          const a=r*Math.PI/4,b=a+Math.PI/4
          const at=(d,t)=>[x+d*Math.cos(t),y+d*Math.sin(t),.41]
          beam(lime,at(.36,a),at(.16,b),.046)
          beam(lime,at(.16,a),at(.36,b),.046)
        }
      }
      for(const y of [h-.42,h-.21])box('cap',0,y,.395,l,.047,.07)
   })
 })
 part('R02','Aleros del patio','E5','P06 P07','Faldones de teja propuestos sobre las galerías. No se conserva la definición de esta cubierta.',()=>{
   const out=[[-18.85,-20.88],[19.85,-20.88],[24.46,18.55],[-18.85,18.55]]
   const inside=[[-12.95,-16.5],[12.72,-16.5],[17,13.65],[-13.53,13.65]]
   for(let j=0;j<4;j++){
    const pt=(i)=>[inside[i][0],galeria+.16,inside[i][1]]
    const back=(i)=>[out[i][0],galeria+1.52,out[i][1]]
    const k=(j+1)%4
    line(inside[j],inside[k],l=>{
      const [x,z]=inside[j],dx=(inside[k][0]-x)/l,dz=(inside[k][1]-z)/l
      function coord([X,Y,Z]){return [(X-x)*dx+(Z-z)*dz-l/2,Y,(Z-z)*dx-(X-x)*dz]}
      face('tile',[pt(j),pt(k),back(k),back(j)].map(coord),'roof')
      box('wood',0,galeria-.04,0,l,.19,.16)
      beam('ridge',coord(pt(j)),coord(back(j)),.16)
    })
   }
 })
 part('P01','Pavimento y andenes','E2','P04 P05 P06','La anchura de 1,90 m se extiende a los cuatro brazos. Loseta, nivel de tierra y despiece son aproximados.',()=>{
  box('floor',-22.81,-.4,-4.55,17.42,.4,71.9)
  box('floor',0,-.4,-26.22,28.22,.4,24.44)
  box('floor',-1.5,-.4,-39.55,10,.4,2.4)
  box('floor',0,-.4,23.05,28.22,.4,18.1)
  face('floor',[[14.1,0,32.1],[34,0,32.1],[23.8,0,-40],[14.1,0,-40]])
  box('floor',.53,-.42,35.8,13.52,.42,8.85)
  for(const s of [-1,1]){
   box('floor',0,-.45,s*11.25,1.9,.45,5.55)
   box('floor',s*10.34,-.44,0,7.7,.44,1.9)
  }
  for(const s of [-1,1]){
    box('cap',s*13.85,0,0,.42,.08,28)
    box('cap',0,0,s*13.9,27.56,.075,.36)
    for(const t of [-1,1]){
      box('grass',s*7.33,-.55,t*7.33,12.76,.36,12.76)
      box('cap',s*.98,-.25,t*11.25,.15,.29,5.55)
      box('cap',s*10.34,-.25,t*.98,7.7,.29,.15)
    }
  }
 })
 part('P02','Alberca central','E2','P01 P02 P03 A05','Dimensión exterior de 13 × 17 m. Luz estimada descontando muros de 1,90 m. El nivel del agua y las albardillas son propuestos.',()=>{
   for(const s of [-1,1]){
     box('ashlar',s*5.55,-.52,0,1.9,.64,17)
     box('ashlar',0,-.52,s*7.55,9.2,.64,1.9)
     box('cap',s*4.76,.12,0,.37,.11,13.94)
     box('cap',0,.12,s*6.79,9.2,.11,.38)
   }
   box('pool',0,-.48,0,9.2,.51,13.2)
 })
 return root
}
