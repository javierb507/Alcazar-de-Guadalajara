// Posiciones interpretativas en metros desde la esquina NO de la hoja del casco.
// EPSG:25830. La conversión a coordenadas locales de escena se hace en geo.js.
export const origin = [485100,4499200]
export const centuries = ['IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','Actualidad']
export const period = n => n===21?'Actualidad':'Siglo '+centuries[n-9]

const junta='https://cultura.castillalamancha.es/sites/default/files/2023-09/3.LAS%20MURALLAS%20DE%20GUADALAJARA.pdf'
const foso='https://ieecc.es/wp-content/uploads/2024/07/07-el-ter.pdf'
const mercado='https://toledoislamico.org/wp-content/uploads/2023/05/Pradillo-MartinezPuertaMercadoGuada-0555.pdf'
const catalog='https://drive.guadalajara.es/datos/Obras_urbanismo/2026_-_PERIM-Casco-Historico-y-barrios-colindantes/PERIM-CH_Doc_D6_ELEMENTOS_PROTEGIDOS_20260512_signed.pdf'
const navarro='https://digital.csic.es/bitstream/10261/13079/1/alcazar_guadalajara__navarro_palazon.pdf'
export const references={
  corner:['Pradillo y Martínez · pp. 443–444 y láms. 3–4','2010, con plano de 1846',mercado,21],
  masonry:['Pradillo y Martínez · pp. 443–444','Estudio arqueológico de 2010',mercado,15],
  feriaGate:['Ayuntamiento · Torreón de Álvar Fáñez, p. 4','Guía municipal sobre los planos de 1846','https://turismo.guadalajara.es/resources/doc/portal/2025/11/13/guia-del-monumento-del-torreon-de-alvar-fanez-de-guadalajara.pdf',4],
  alaminTower:['Ayuntamiento · Torreón del Alamín, p. 4','Guía municipal del monumento','https://turismo.guadalajara.es/resources/doc/portal/2025/11/13/guia-del-monmento-del-torreon-del-alamin-de-guadalajara.pdf',4],
  campus:['Universidad de Alcalá · Campus de Las Cristinas, pp. 2–3','Hallazgo comunicado en 2021','https://portalcomunicacion.uah.es/export/sites/portalcomunicacion/.galleries/Documentos-K2/211013_HallazgosCampusCristinas.pdf',2],
  marketTurn:['Pradillo y Martínez · pp. 438–439 y 444','2010',mercado,10],
  plan:['Ayuntamiento · PERIM, ficha 2, p. 3','2026',catalog,3],
  general:['Junta de Castilla-La Mancha · pp. 2–5','Sin fecha en la ficha',junta,2],
  gates:['Junta · Bejanque y Álvar Fáñez, pp. 6–7','Foto de 1884 y síntesis posterior',junta,6],
  trench:['Cuadrado y Crespo · pp. 71–75','2012',foso,5],
  topo:['Cuadrado y Crespo · p. 76, lám. 1','2012, sobre el plano de 1880',foso,10],
  gate:['Pradillo y Martínez · pp. 439–440 y 444','2010, con actas de 1845',mercado,11],
  reform:['Pradillo y Martínez · p. 452, lám. 6.1','Restitución de 2010',mercado,24],
  access:['Ayuntamiento · Torreón del Alamín, p. 2','Guía municipal, tradición del s. XVII','https://www.guadalajara.es/recursos/doc/portal/2017/09/22/torreon-del-alamin78690.pdf',2],
  north:['Navarro Palazón · PDF p. 2 y fig. 6','2007',navarro,2],
  court:['Navarro Palazón · PDF p. 21, notas 70–75','2007',navarro,21],
  view:['Navarro Palazón · fig. 7 y PDF pp. 9, 13–14','2007, sobre la vista de 1565',navarro,30],
  east:['Cuadrado y Crespo · pp. 348–349','2014','https://ieecc.es/wp-content/uploads/2024/07/24-las-me.pdf',2]
}

// Intervalos de visualización inclusivos. El texto explica las transiciones
// dentro de un siglo. El año de la publicación se conserva aparte.
export const walls=[
  {
    id:'S01',name:'Puerta del Mercado',label:'Mercado',type:'Puerta',points:[[951,1368]],
    range:[13,19],phase:'Hacia 1300 · reforma hacia 1550 · derribo en 1845',
    status:'Desaparecida en superficie',level:'E2',uncertainty:'media',refs:['gate','reform','topo'],
    states:{13:'Puerta medieval en recodo',16:'Reforma del acceso',17:'Puerta reformada',19:'Derribo en 1845'},
    note:'Al final de la calle Mayor, hacia Santo Domingo. La puerta medieval en recodo dio paso a un acceso directo junto al torreón. El punto sitúa el conjunto, sin separar ambos umbrales.'
  },{
    id:'S02',name:'Muralla de Calnuevas',type:'Lienzo',points:[[951,1368],[1005,1359],[1058,1350],[1116,1306],[1179,1259],[1240,1212],[1265,1186]],
    range:[13,16],phase:'Mediados del XIII–XIV a finales del XVI o inicios del XVII',
    status:'Desmontada por tramos',level:'E2',uncertainty:'media',refs:['trench','topo','general'],
    states:{13:'Frente medieval',16:'Desmontaje gradual'},
    note:'La antigua ronda seguía Calnuevas. Las casas construidas más al sur ocuparon los rellenos del foso. El eje une referencias arqueológicas y calles actuales, con posición aproximada entre excavaciones.'
  },{
    id:'S03',name:'Foso de Santo Domingo',type:'Foso',points:[[704,1278],[762,1294],[829,1340],[891,1390],[954,1392],[1000,1385]],
    range:[13,16],phase:'Medieval, apertura incierta · colmatación en el XVI',
    status:'Colmatado',level:'E2',uncertainty:'media',refs:['trench','topo'],
    states:{13:'Foso defensivo',16:'Colmatación'},
    note:'Bajo Santo Domingo aparecieron indicios del foso y del paso hacia la puerta. El extremo occidental sigue la vaguada propuesta sobre la topografía de 1880. La anchura del trazo es simbólica.'
  },{
    id:'S04',name:'Foso de La Mina',type:'Foso',points:[[1000,1385],[1069,1372],[1137,1322],[1208,1272],[1284,1202]],
    range:[13,16],phase:'Medieval, apertura incierta · rellenos en el XVI',
    status:'Colmatado',level:'E2',uncertainty:'media',refs:['trench','topo'],
    states:{13:'Foso defensivo',16:'Colmatación'},
    note:'Desde Santo Domingo, sigue La Mina hacia Bejanque. En 1592 ya se mencionaban construcciones en la cava. Es el foso urbano T02, independiente de la posible cava palatina X04.'
  },{
    id:'S05',name:'Nuevo frente de la Carrera',type:'Lienzo',points:[[996,1421],[1090,1389],[1210,1325],[1322,1260],[1400,1212]],
    range:[16,19],phase:'Finales del XVI o inicios del XVII · final impreciso',
    status:'Sin continuidad visible acreditada',level:'E5',uncertainty:'alta',refs:['general','trench','plan'],
    note:'La documentación sitúa un nuevo cinturón entre los conventos de Santo Domingo y San Francisco. Se indica el corredor de la Carrera como hipótesis de trabajo. Los extremos y la fecha de abandono siguen abiertos.'
  },{
    id:'E01',name:'Puerta de Bejanque',label:'Bejanque',type:'Puerta',points:[[1265,1186]],
    range:[13,21],phase:'Finales del XIII–XIV hasta hoy · conjunto fotografiado en 1884',
    status:'Se conserva el arco, se perdió la torre pentagonal',level:'E3',uncertainty:'baja',refs:['gates','trench','plan'],
    states:{13:'Torre y puerta',19:'Transformación del conjunto',20:'Arco conservado'},
    note:'El marcador señala el arco en la plaza. La fotografía de 1884 permite comparar el volumen que protegía la entrada con lo que queda hoy.'
  },{
    id:'E02',name:'Bejanque y las Bernardas',type:'Lienzo',points:[[1265,1186],[1304,1149],[1356,1105],[1390,1064]],
    range:[13,19],phase:'XIII–XIV · reutilizado en el nuevo recinto · final incierto',
    status:'Continuidad perdida',level:'E5',uncertainty:'alta',refs:['general','trench','plan'],
    states:{13:'Prolongación de la cerca medieval',17:'Compartido con el nuevo recinto'},
    note:'Ambas cercas continuaban hacia el barranco del Alamín. El arranque junto a Bejanque y la dirección general orientan el dibujo. Falta precisar la esquina del torreón de San Bernardo.'
  },{
    id:'E03',name:'Posible prolongación del foso',type:'Foso',points:[[1284,1202],[1344,1189],[1380,1149],[1438,1091]],
    range:[13,16],phase:'Medieval · sin fechas seguras de apertura o relleno',
    status:'Sin confirmación en los sondeos de la puerta',level:'E5',uncertainty:'alta',refs:['trench','general'],
    note:'Se propone que la vaguada llegaba al barranco. Los sondeos de Bejanque tuvieron profundidad limitada. Se deja abierta la desembocadura.'
  },{
    id:'E04',name:'Torreón del Alamín',label:'Alamín',type:'Torre',points:[[1232,915]],
    range:[13,21],phase:'Entorno de finales del XIII hasta hoy',
    status:'Torre conservada junto al puente',level:'E3',uncertainty:'baja',refs:['access','alaminTower','plan'],

    note:'Protegía el Postigo, junto al puente de las Infantas. La fecha tradicional de 1296 procede de crónicas posteriores sobre el puente. La torre y el paso tienen historias distintas.'
  },{
    id:'E05',name:'Barranco del Alamín',type:'Lienzo',points:[[650,650],[690,692],[737,758],[858,808],[925,824],[1004,820],[1050,848],[1120,853],[1163,865],[1232,915]],
    range:[12,19],phase:'Cerca castellana · XII–XIX, adscripción amplia',
    status:'Restos dispersos junto al barranco',level:'E5',uncertainty:'alta',refs:['plan','general'],
    note:'El relieve orienta la posible línea hacia el Alcázar. Se deja un hueco ante la fortaleza. El trazado de todo el lienzo y su cronología necesitan comprobación por sectores.'
  },{
    id:'E06',name:'Alamín y las Bernardas',type:'Lienzo',points:[[1247,936],[1284,962],[1320,983],[1369,1018]],
    range:[13,19],phase:'Cerca medieval · continuidad parcial posterior',
    status:'Sector con restos visibles',level:'E5',uncertainty:'alta',refs:['plan','general'],
    note:'Recorrido orientativo por el borde del barranco hacia las Bernardas. La ficha municipal identifica restos en la calle, sin precisar el límite de cada uno.'
  },{
    id:'E07',name:'Restos de Doctor Creus',label:'Doctor Creus',type:'Sector',points:[[1304,1014]],
    range:[21,21],phase:'Estado actual documentado en 2026',
    status:'Restos visibles en este sector',level:'E3',uncertainty:'alta',refs:['plan'],
    note:'El punto señala el sector de la calle según el callejero de CartoCiudad. La ficha municipal menciona los restos sin dar el número de portal. Falta medir los extremos del lienzo conservado.'
  },{
    id:'O01',name:'Torreón de Álvar Fáñez',label:'Álvar Fáñez',type:'Torre',points:[[518,915]],
    range:[13,21],phase:'Finales del XIII o comienzos del XIV hasta hoy',
    status:'Torre conservada y transformada',level:'E3',uncertainty:'media',refs:['feriaGate','gates','plan','access'],
    states:{13:'Torre defensiva',20:'Torre transformada'},
    note:'El punto sitúa el torreón actual. Se discute si contenía la puerta del Cristo de la Feria o si la protegía desde un lado. Su disposición original es incierta.'
  },{
    id:'O02',name:'Frente del Infantado',type:'Lienzo',points:[[489,674],[503,757],[518,844],[528,898]],
    range:[12,19],phase:'Cerca castellana · XII–XIX, adscripción amplia',
    status:'Se conservan restos en el entorno de la torre',level:'E5',uncertainty:'alta',refs:['plan','general'],
    note:'El borde de la terraza occidental sugiere la dirección de la cerca. Falta resolver su enlace con la Alcallería y su paso exacto por los jardines.'
  },{
    id:'O03',name:'Ronda de San Antonio',type:'Lienzo',points:[[538,940],[555,1016],[566,1052],[602,1120],[642,1186],[679,1205],[765,1238],[843,1302],[898,1363],[951,1368]],
    range:[13,19],phase:'XIII–XIV · desmantelamiento progresivo, final incierto',
    status:'Sin lienzo continuo visible',level:'E5',uncertainty:'alta',refs:['plan','general','topo'],
    note:'Se propone el borde occidental hasta el quiebro hacia Santo Domingo. El esquema de la Junta señala San Antonio aparte de Álvar Fáñez. La identificación y posición de ese acceso se mantienen abiertas.'
  },{
    id:'N01',name:'Puerta de la Alcallería',label:'Alcallería',type:'Puerta',points:[[511,596]],
    range:[12,19],phase:'XII–XIX como marco general · fechas abiertas',
    status:'Paso desaparecido',level:'E5',uncertainty:'alta',refs:['campus','access','general','court'],
    note:'El punto indica el sector de la calle Madrid junto al Alcázar. Las fuentes usan también Madrid y Bramante. La puerta urbana y el acceso a la fortaleza podrían ser distintos.'
  },{
    id:'N02',name:'Alcázar Real',label:'Alcázar',type:'Fortaleza',points:[[585,585]],
    range:[12,21],phase:'Sector del Alcázar · XII–actualidad, con fases sucesivas',
    status:'Ruinas conservadas',level:'E3',uncertainty:'baja',refs:['view','plan'],
    states:{12:'Recinto medieval',16:'Vista de 1565',17:'Edificio transformado',20:'Ruinas del Alcázar'},
    note:'Wyngaerde dibujó en 1565 cuerpos del frente norte y parte del acceso. La vista ayuda a interpretar el perfil anterior a la reforma meridional. No fija la planta de ese nuevo cinturón ni las alturas.'
  },{
    id:'N03',name:'Posible unión con el Alcázar',type:'Enlace',points:[[519,600],[543,624],[571,651],[605,626]],
    range:[15,16],phase:'Siglo XV propuesto · pervivencia incierta',
    status:'Cierre parcial, conexión sin verificar',level:'E5',uncertainty:'alta',refs:['court','view'],
    note:'El recinto exterior X01 se apoya en vestigios al oeste y al sur. El enlace con la cerca es una interpretación. La orden de 1459 por sí sola tampoco acredita la ejecución de una cava.'
  },{
    id:'A07',name:'Hipótesis de la medina norte',label:'Medina norte',type:'Sector',points:[[395,414]],
    range:[9,11],phase:'IX–XI · propuesta de Navarro',alternative:'north',
    status:'Perímetro desconocido',level:'E5',uncertainty:'alta',refs:['north'],
    note:'La propuesta sitúa la medina entre la fortificación y el Henares. El símbolo identifica un área de estudio. Se desconocen los límites de la cerca andalusí.'
  },{
    id:'A08',name:'Hipótesis de la medina sureste',label:'Medina sureste',type:'Sector',points:[[774,805]],
    range:[10,11],phase:'X–XI · propuesta de Cuadrado y Crespo',alternative:'east',
    status:'Perímetro desconocido',level:'E5',uncertainty:'alta',refs:['east'],
    note:'Se proponen áreas residenciales y productivas al sureste. La relación con la Alcallería sigue en debate. El símbolo orienta sobre el sector, sin definir qué abarcaba la cerca.'
  }
]

export function stageAt(item,century){
  if(century<item.range[0] || century>item.range[1])return null
  return Object.entries(item.states||{}).filter(([n])=>+n<=century).at(-1)?.[1] || item.phase
}

export function visibleWalls({first,second,alternative,guesses}){
  return walls.flatMap(item=>{
    if(item.alternative && alternative!=='both' && item.alternative!==alternative)return []
    if(!guesses && item.level==='E5')return []
    const a=stageAt(item,first),b=second && stageAt(item,second)
    if(!a && !b)return []
    const change=!second?null:!a?'added':!b?'lost':a===b?'same':'changed'
    const kind=item.level==='E5'?'guess':item.type==='Foso'?'ditch':item.range[1]===21?'remains':'trace'
    return [{...item,change,kind}]
  })
}
