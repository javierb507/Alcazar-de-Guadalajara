# AL-FARAY · Alcázar Real de Guadalajara

Visor de arqueología virtual del Alcázar Real. Compara los restos visibles en la ortofoto de Guadalajara con una hipótesis del palacio del siglo XIV, explora el patio y consulta las evidencias de cada conjunto.

[**Empezar el tour guiado**](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/puerta) · [**Abrir el visor 3D**](https://javierb507.github.io/Alcazar-de-Guadalajara/) · [**Comparar los restos y la reconstrucción en el mapa**](https://javierb507.github.io/Alcazar-de-Guadalajara/#mapa) · [**Recinto en 3D**](https://javierb507.github.io/Alcazar-de-Guadalajara/#murallas-3d) · [**Explorar las murallas**](https://javierb507.github.io/Alcazar-de-Guadalajara/#murallas)

![Comparación de la ortofoto y la reconstrucción](entregas/Comparacion-Guadalajara.jpg)

## Una sola página para explorar y compartir

Usa la barra superior para cambiar entre **Palacio**, **Mapa 3D**, **Murallas** y **Recinto 3D**. El **Índice** abre directamente las fases, las comparaciones, las herramientas, las fuentes y cualquier parada del tour. En móvil se identifica por el icono de cuatro cuadrados.

**Tour guiado** recorre la hipótesis del siglo XIV desde una altura de 1,65 m. Elige un número, pulsa Anterior o Siguiente o usa las flechas del teclado. El avance automático es opcional y cambia de parada cada 18 segundos. Cada parada tiene su encuadre, un plano con la posición y dirección de la mirada, una explicación y enlaces a las fichas de evidencia. Los saltos entre espacios evitan atribuir un itinerario histórico a pasos inciertos. Pulsa **Explorar libremente** para moverte desde donde estás.

[1. Puerta](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/puerta) · [2. Patio](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/patio) · [3. Alberca](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/alberca) · [4. Galería occidental](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/galeria) · [5. Salón norte](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/salon) · [6. Qubba](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/qubba) · [7. Alamín](https://javierb507.github.io/Alcazar-de-Guadalajara/#tour/alamin)

**Compartir** permite copiar el enlace o enviarlo desde el menú del dispositivo si el navegador lo admite. El enlace del tour abre la parada en su encuadre inicial. Fuera del tour guarda la cámara, la fase y los ajustes de visualización, incluida la opacidad o los siglos comparados. Las mediciones temporales no se guardan. La tarjeta de vista previa es común a toda la página.

## Iniciar el visor en local

Con Node.js 22.12 o posterior y Git, ejecuta en una terminal

```sh
git clone https://github.com/javierb507/Alcazar-de-Guadalajara.git
cd Alcazar-de-Guadalajara
npm ci
npm run dev -- --port 5184 --strictPort
```

Abre [la maqueta](http://127.0.0.1:5184/) o [el mapa](http://127.0.0.1:5184/#mapa) en un navegador con WebGL 2. Los datos del visor, las texturas y los modelos se incluyen en el repositorio. La consulta de las publicaciones externas requiere conexión.

## Comparar las fases del Alcázar

En [Finales del XIII](https://javierb507.github.io/Alcazar-de-Guadalajara/#xiii), abre **Ajustar modelo → Comparar plantas a 1,20 m** y cambia de fase en el selector superior izquierdo. La cámara y el corte se mantienen. [Descargar GLB del XIII](entregas/Al-Faray-XIII.glb) · [GLB del XIV](entregas/Al-Faray-XIV.glb) · [GLB de los restos](entregas/Al-Faray-Restos.glb).

| Lectura | Primera planta castellana · figura 2 | Ampliación del XIV · figura 3 |
| --- | --- | --- |
| Norte | Cierre más próximo al crucero. Entrada NO y cubos en discusión. | Frente desplazado hacia el norte, torre de acceso, qubba y torre del barranco. |
| Circulación | Corredor en L y bastión meridional. La comunicación con la puerta NO es hipotética. | Se conserva el acceso en acodo. Se propone la distribución del salón septentrional y sus alhanías. |
| Patio | Cuatro brazos restituidos a partir de dos documentados. Dependencias esquemáticas. | Se mantiene el centro del vaso como referencia. Las galerías extrapolan los apoyos de poniente. |

La [planta de Navarro Palazón](https://digital.csic.es/handle/10261/13079) se ha leído por separado en ambas figuras. Se usan el centro del vaso y los cubos meridionales para comparar las plantas. Las alturas de la primera solo facilitan la lectura del dibujo. C01 admite también principios del XIV. Los dibujos auxiliares del lado oriental quedan fuera de la planta del XIII.

En **Evidencias** pulsa una pieza o elígela en el desplegable. Por ejemplo, la altura mínima de la torre de los Infantes procede de N05. El cuerpo inferior es E1 y el remate E5. Cada GLB contiene el identificador de fase, el conjunto original y las referencias de cada parte.

### El dibujo de 1565

[Ver la panorámica de Wyngaerde](https://javierb507.github.io/Alcazar-de-Guadalajara/#1565). Pulsa los números o abre la ficha del encuadre. El botón de flecha circular recupera la cámara. La lectura sigue la figura 7 de Navarro. Se usa la hipótesis del XIV para estudiar los solapes del norte. No incluye las defensas propuestas para el XV ni constituye una restitución completa de 1565. [Reproducción de dominio público y procedencia](https://commons.wikimedia.org/wiki/File:Anthonis_van_den_Wijngaerde_(1565)_Guadalajara.png) · [Créditos](public/creditos.txt).

## Mapa de Guadalajara

**Superponer** mezcla dos vistas completas desde la misma cámara. El 0 % muestra los restos, el 50 % combina las vistas a partes iguales y el 100 % muestra el palacio. El control admite teclado y pantalla táctil. **Comparar** recupera la divisoria.

**Capas → Puntos de control** muestra el ajuste inicial y una semejanza alternativa de escala horizontal 1,025349. Se ajustan los dos cubos del sur. Los desfases del bastión y la torre pasan de 0,78 y 2,53 m a 0,66 y 2,25 m. Se conserva el ajuste rígido inicial para mantener las medidas del modelo. El JSON contiene ambas transformaciones, observaciones, escala y residuos en metros. Las flechas se amplían cinco veces para hacer visible su dirección.

### Sector de restos

[Inspeccionar desde el patio y el Alamín](https://javierb507.github.io/Alcazar-de-Guadalajara/#sector). Para compararlo con la reconstrucción, pulsa **Superponer**. También se activa desde **Capas**.

- La huella procede de la ortofoto PNOA de julio de 2024 en ETRS89 / UTM 30N. El tamaño original de píxel es de 25 cm. El remuestreo a 16 cm facilita la lectura manual y conserva la incertidumbre de la fuente. Las coordenadas del segmento y el método están en [remains.js](src/remains.js).
- Las secciones turquesas representan el lienzo de 2,70 m de espesor y 10 m de altura y el mínimo de 14 m de la torre según Navarro, pp. 591–592 (N02, N05). Se han regularizado los extremos. En el mapa se supone un arranque a 670 m a partir del entorno del MDT05. En la maqueta de restos ese arranque es el cero local.
- El azul señala el contorno de una cubierta moderna y el naranja discontinuo marca zonas sin cota. Las líneas son símbolos. La figura 11 de [Trallero y Trallero](https://doi.org/10.4995/Fortmed2025.2025.20411) corresponde a un estado anterior a las rampas. Se excluyen del volumen las intervenciones sin cota verificada.
- **Límite del levantamiento**. El año 2007 es el de la publicación. Falta la fecha exacta de observación y la precisión instrumental de los alzados. No se ha podido validar la nube local del [PNOA LiDAR](https://centrodedescargas.cnig.es/CentroDescargas/lidar-tercera-cobertura), ni obtener los originales fotogramétricos y planos finales identificados en [pendientes 01 y 08](datos/pendientes.csv). Las alturas actuales siguen pendientes de comprobación.


[Abre el mapa 3D](https://javierb507.github.io/Alcazar-de-Guadalajara/#mapa) y arrastra el tirador para comparar la fotografía aérea con la hipótesis del palacio. En **Capas** puedes mostrar el callejero, el trazado de los restos, los edificios y las curvas cada 5 m. La vista cenital orienta el mapa al norte. El pie muestra las coordenadas del centro. Para iniciar el servidor en el Mac, abre [Abrir.command](Abrir.command) y pulsa **Mapa 3D**.

El recorte de 5,1 km de lado se centra en ETRS89 / UTM 30N (485685 E, 4498615 N). Utiliza el [MDT de 5 m del IGN](https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities), [ortofoto PNOA](https://pnoa.ign.es/web/portal/pnoa-imagen/ortofotos-pnoa-maxima-actualidad) y el [callejero IGN](https://www.ign.es/wms-inspire/ign-base?SERVICE=WMS&REQUEST=GetCapabilities). El vuelo del Alcázar corresponde a julio de 2024 y tiene 25 cm por píxel. La malla de visualización se espacia a 15 m en la periferia y las curvas interpolan cotas suavizadas. Se han representado 14.896 partes de edificios en un radio de 1,55 km con [datos INSPIRE del Catastro](https://www.catastro.hacienda.gob.es/webinspire/) de agosto de 2026. La altura estimada usa 3,1 m por planta.

La capa de restos traza sobre la ortofoto algunos tramos visibles y cubiertas modernas. El ajuste rígido del palacio gira 48° hacia el oeste según los dos cubos meridionales. La separación entre centros difiere 1,7 m. El bastión y la torre del barranco presentan desfases gráficos aproximados de 0,8 y 2,5 m. La nivelación visual bajo el edificio sitúa el patio a unos 674 m. El encaje y la identificación de tramos quedan pendientes de levantamiento. El visor usa el relieve actual para contextualizar el siglo XIV.

## Murallas de la ciudad

[**Ver las murallas sobre la Guadalajara actual**](https://javierb507.github.io/Alcazar-de-Guadalajara/#murallas). Abre **Frente sur**, conserva el siglo XIV y pulsa **+ Comparar**. Elige el XVII para ver el desplazamiento del frente hacia la Carrera o **Actualidad** para identificar los restos. El cambio de fecha mantiene la cámara. Puedes alternar **Calles** y **Ortofoto**, ajustar la opacidad y pulsar **3D** para inclinar la vista. En **Capas** puedes ocultar los edificios.

![Las murallas sobre el callejero de Guadalajara](entregas/Murallas-Guadalajara.jpg)

La vista inicial representa el siglo XIV sobre el terreno actual. Los puntos verdes identifican lugares con restos visibles hoy. El trazo continuo identifica la muralla documentada, el punteado indica el foso y las rayas señalan hipótesis. Pulsa una línea o un marcador para leer su ficha, o escógelo en la lista y pulsa **Centrar en el mapa**. En comparación, el color indica en qué fases aparece el elemento y si hay un cambio registrado. Una ausencia puede deberse a falta de documentación. Cada siglo admite elementos que solo existieron durante parte de ese periodo.

### Recinto y puertas del siglo XIV en 3D

[**Recorrer las murallas en 3D**](https://javierb507.github.io/Alcazar-de-Guadalajara/#murallas-3d). Pulsa una de las cinco etiquetas del mapa para acercarte a la puerta. **Recinto** devuelve la vista general. El selector añade el Alcázar, los barrancos, el cubo de Santo Domingo y el frente sur. **Fuentes** explica cada propuesta. Alterna **Muralla** y **Ciudad actual** para comparar desde la misma posición. En **Capas** puedes mostrar edificios actuales, callejero y curvas de nivel.

![La cerca urbana del siglo XIV sobre Guadalajara](entregas/Recinto-3D.jpg)

El [modelo paramétrico](src/rampart.js) reutiliza seis ejes de la cartografía por siglos. Suman unos 2,35 km dibujados en planta, incluidos los encuentros propuestos con las puertas. Esta longitud describe la maqueta. La longitud histórica completa sigue abierta. Los tramos discontinuos del plano general indican trazas conjeturales. Desactiva **Trazas dudosas y Alcallería** para ocultarlas junto con el acceso norte y el emplazamiento propuesto del cubo. Permanecen Calnuevas, cuatro conjuntos de acceso y el palacio.

| Acceso | Forma ensayada y límites |
| --- | --- |
| Mercado | Torre en proa con entrada lateral y giro hacia la villa. Se distingue de la reforma del XVI estudiada por [Pradillo y Martínez, pp. 438–444](https://toledoislamico.org/wp-content/uploads/2023/05/Pradillo-MartinezPuertaMercadoGuada-0555.pdf#page=10). El cubo próximo se sitúa de forma orientativa en el quiebro occidental según las [láminas 3 y 4](https://toledoislamico.org/wp-content/uploads/2023/05/Pradillo-MartinezPuertaMercadoGuada-0555.pdf#page=21). |
| Bejanque | Arco, cuerpo cuadrangular y torre en proa. La [ficha de la Junta, p. 6](https://cultura.castillalamancha.es/sites/default/files/2023-09/3.LAS%20MURALLAS%20DE%20GUADALAJARA.pdf#page=6) recoge la fotografía de 1884, posterior a la fase dibujada. |
| Postigo del Alamín | Portillo lateral protegido por una torre cuadrada junto al puente. Se toma como referencia la [guía municipal, pp. 2 y 4](https://turismo.guadalajara.es/resources/doc/portal/2025/11/13/guia-del-monmento-del-torreon-del-alamin-de-guadalajara.pdf#page=4). La altura exterior depende del terreno. |
| Alcallería | Un arco y un flanco meridional de posición incierta. La [Universidad de Alcalá, pp. 2–3](https://portalcomunicacion.uah.es/export/sites/portalcomunicacion/.galleries/Documentos-K2/211013_HallazgosCampusCristinas.pdf#page=2) documenta el encuentro con el torreón sur en la calle Madrid y menciona una apertura en 1550. La forma del XIV es conjetural. |
| Álvar Fáñez | Se ensaya un paso en recodo interior según la [guía municipal, p. 4](https://turismo.guadalajara.es/resources/doc/portal/2025/11/13/guia-del-monumento-del-torreon-de-alvar-fanez-de-guadalajara.pdf#page=4). Sigue abierta la alternativa de un acceso adyacente. La apertura posterior de 1617 se excluye de esta fase. |

**Todo el alzado es una hipótesis E5.** Se ha generalizado el ancho aproximado de 2,5 m descrito en el estudio de Santo Domingo (p. 443). Las alturas de las torres, los remates, los materiales y los giros son decisiones de modelado. El control de 6 a 11 m del adarve parte de 8 m para explorar la escala visual. El terreno es actual. La ortofoto PNOA de detalle abarca 1.024 m de lado y está centrada en 486055 E, 4498200 N (ETRS89 / UTM 30N).

El modelo deja abiertas las uniones junto a las Bernardas y al Alcázar. Se excluyen el cierre exterior del XV y la cerca moderna de la Carrera. Ejecuta `node scripts/verificar-frente.mjs` para comprobar los cinco pasos, los giros, la selección de trazas y tres alturas.

### Cobertura y lagunas

| Sector | Lectura del mapa | Qué falta precisar |
| --- | --- | --- |
| Santo Domingo y Calnuevas | S01–S04 separan puerta, lienzo y foso de La Mina. El acceso cambia en el XVI y se derriba en 1845. | La apertura del foso y la posición entre excavaciones. |
| Carrera y San Francisco | S05 sitúa el corredor de la segunda cerca a finales del XVI o comienzos del XVII. | Trazado, enlaces y fecha de desmantelamiento. |
| Bejanque, Bernardas y Alamín | E01–E07 distinguen el arco, el torreón del Postigo y el sector de Doctor Creus. | Llegada del foso al barranco y extensión de los restos por parcela. |
| San Antonio e Infantado | O01–O03 proponen la ronda occidental y sitúan el torreón de Álvar Fáñez actual. | Disposición original del acceso y posible puerta independiente de San Antonio. |
| Alcallería y Alcázar | N01–N03 sitúan el acceso urbano y una posible conexión con el cierre exterior del palacio. La vista de 1565 orienta sobre el frente norte. | Identificación de Bramante y continuidad del cierre. Se omite la cava palatina X04. |
| Medina andalusí | A07 y A08 permiten aislar las propuestas norte y sureste de los siglos IX–XI. | Los puntos indican sectores de investigación. El perímetro permanece abierto. |

El dibujo es una interpretación manual sobre el callejero IGN y la ortofoto PNOA. Se contrastaron los sectores con la [ficha municipal 2 del PERIM](https://drive.guadalajara.es/datos/Obras_urbanismo/2026_-_PERIM-Casco-Historico-y-barrios-colindantes/PERIM-CH_Doc_D6_ELEMENTOS_PROTEGIDOS_20260512_signed.pdf#page=3) y la [síntesis de la Junta, pp. 2–7](https://cultura.castillalamancha.es/sites/default/files/2023-09/3.LAS%20MURALLAS%20DE%20GUADALAJARA.pdf#page=2). Para el sur se usaron [Cuadrado y Crespo, pp. 71–76, lámina 1](https://ieecc.es/wp-content/uploads/2024/07/07-el-ter.pdf#page=10) y [Pradillo y Martínez, pp. 439–440 y lámina 6](https://toledoislamico.org/wp-content/uploads/2023/05/Pradillo-MartinezPuertaMercadoGuada-0555.pdf#page=11). El plano de 1880 se consultó a través de la restitución publicada en 2012. Los portales de referencia se contrastaron con [CartoCiudad](https://www.cartociudad.es/). Las fichas separan la fecha de la fuente y el periodo interpretado.

Las [20 fichas](src/walls.js) expresan los vértices en metros al este y al sur de la esquina noroeste de la hoja de 1.800 m del casco. En ETRS89 / UTM 30N, E = 485100 + x y N = 4499200 − y. El visor interpola cada 5 m sobre el MDT actual y dibuja por encima de las cubiertas para mantener visible la traza. La posición histórica es aproximada y el grosor en pantalla es simbólico. Las alturas históricas quedan pendientes de medición. La vista 3D del recinto permite ensayar alturas hipotéticas por separado. Ejecuta `node scripts/verificar-murallas.mjs` para comprobar los datos y las comparaciones.

## Reconstrucción virtual del palacio del siglo XIV

Abre [el visor web](https://javierb507.github.io/Alcazar-de-Guadalajara/) o inicia [Abrir.command](Abrir.command) en macOS. El modelo explora la planta de Navarro Palazón con incertidumbres explícitas. Incluye una variante de la terraza oriental. La fase andalusí y la del XV siguen en estudio.

[Guía, decisiones y limitaciones](entregas/README.md) · [Blender](entregas/Al-Faray-XIV.blend) · [GLB](entregas/Al-Faray-XIV.glb) · [Sección](entregas/Seccion-XIV.pdf) · [Registro](entregas/Registro-XIV.json)

![Patio del palacio, propuesta del siglo XIV](entregas/Patio-Cycles.jpg)

## Inventario documental

El inventario del 21 de diciembre de 2026 registra 73 afirmaciones, contextos y contrastes. Varias fichas pueden tratar el mismo resto. El inventario antecede a la maqueta y conserva su clasificación documental original.

- [Inventario para lectura e impresión](Inventario.pdf) · 26 páginas, con enlaces a las publicaciones en origen.
- [Edición de consulta local](Inventario.html) · los códigos enlazan con las publicaciones de origen. El salto de página depende del lector PDF.
- [Evidencias](datos/evidencias.csv) · datos editables. La clave de cada ficha se mantiene aunque cambie su clasificación.
- [Bibliografía y procedencia](datos/fuentes.csv) · 28 referencias, incluidos 21 PDF consultados, fuentes web y pistas sin texto íntegro. El campo acceso indica qué se pudo consultar.
- [Índice gráfico](datos/graficos.csv) · 34 entradas, algunas agrupan series. Usar el prefijo GR para distinguirlas de los identificadores de evidencia.
- [Documentación pendiente](datos/pendientes.csv) · nueve líneas de búsqueda con referencias concretas.

## Documentos recuperados en la segunda búsqueda

- [Navarro Palazón, publicación del CSIC](https://digital.csic.es/bitstream/10261/13079/1/alcazar_guadalajara__navarro_palazon.pdf) · páginas PDF 25–27 para las tres plantas y 31 para los alzados. Las escalas gráficas permiten contrastes preliminares. La identificación de la puerta septentrional al oeste en el texto coincide con la figura 10. El dato mantiene abierta la discrepancia con F25.
- [Acta municipal de 2010](https://www.guadalajara.es/recursos/doc/portal/2017/09/14/2010-07-12.pdf) · página 15 para identificar la tercera fase de la fotogrametría.
- [Pavón Maldonado](https://www.basiliopavonmaldonado.es/Documentos/MUDEJARCASTILLA.pdf) · páginas 52–53, lectura alternativa y reproducción de 1922. Ver N14 y R07.
- [Ficha municipal 023](https://drive.guadalajara.es/datos/Obras_urbanismo/2026_-_PERIM-Casco-Historico-y-barrios-colindantes/PERIM-CH_Doc_D3_EDIFICIOS_PROT_INTEGRAL_20260527_signed.pdf) · páginas 77–80. [Fotografía aérea](https://drive.guadalajara.es/datos/Obras_urbanismo/2026_-_PERIM-Casco-Historico-y-barrios-colindantes/PERIM-CH_Planos-informacion_03_Foto-aerea_signed.pdf) y [cartografía del casco histórico](https://drive.guadalajara.es/datos/Obras_urbanismo/2026_-_PERIM-Casco-Historico-y-barrios-colindantes/PERIM-CH_Planos-informacion_04_Estado-actual-del-CH_signed.pdf) en ETRS89 UTM 30. Su escala urbana impide usarlas como levantamiento de detalle.
- [Búsqueda de originales y acceso municipal](consultas/README.md) · referencias documentales y anexos localizados.

## Punto de partida para el contraste

| Pregunta | Fichas | Qué falta comprobar |
|---|---|---|
| ¿Qué puede fecharse en época emiral? | A01–A04 | Relación entre AB98/S5 y estructuras. La fecha de acuñación es insuficiente. |
| ¿Qué sector sería la medina? | A06–A11, T01 | Comparar el norte de Navarro y el sureste de Cuadrado y Crespo por horizonte. La Alcallería pudo cambiar de función. |
| ¿Torre o alberca? | A05, P01–P04, H01 | Fondo, fábrica, revestimiento, acometidas y posición de los recipientes en sección. La lectura hidráulica explica más rasgos del registro publicado. |
| ¿Qué se excavó realmente del patio? | P05–P08 | Delimitar el tramo occidental, localizar las losetas y separar la extrapolación norte. |
| ¿Dónde estaba la puerta septentrional? | C08, N04–N05, X03, W01–W02 | Distinguir acceso hipotético anterior, puerta monumental y puerta de la villa. Resolver la orientación mediante plano y jambas. |
| ¿Qué ha cambiado en la ladera? | E01–E06, R01–R06 | Separar fases de fábrica, cuartel, parque y rampas. Registrar la fecha real de cada vuelo. |

**La referencia métrica sigue abierta.** Las plantas en JCCM, pp. 2–3, sirven para identificar espacios y contrastar interpretaciones. La fig. 6 de F25 difunde el mismo trabajo. Lo prioritario es localizar el levantamiento de Latorre y Cámara y superponerle, una vez comprobadas las bases, los límites de sondeo y las unidades documentadas por cada equipo. Antes de usar una cota hay que distinguir medida observada, aproximación publicada y restitución. Las coordenadas y los intervalos del visor pertenecen al modelo local y se mantienen separados de las mediciones del inventario.

## Criterios de edición y reproducción

La escala E1–E5 se aplica al enunciado central, no al edificio completo. E1 exige un resto conservado y medido por la fuente en el momento del estudio. E2 identifica documentación arqueológica. E3 se reserva a testimonios textuales o visuales. E4 señala comparaciones y E5 interpretaciones especulativas. Una incertidumbre alta no invalida una observación. Identifica el riesgo de interpretar en exceso el contexto, su cronología o su forma. Todas las fichas permanecen en revisión documental, sin validación de campo. Un campo vacío indica información no consignada.

Los CSV usan UTF-8 con BOM, coma y comillas dobles. En referencias, cada código remite a fuentes.csv. Los dígitos tras el código y dos puntos indican la página del PDF local, empezando en 1. El texto siguiente localiza la página impresa, figura, nota o pasaje. La barra separa testimonios. El texto de CC18 se consultó en transcripción web. El PDF de NP en DIGITAL.CSIC incorpora las láminas y se enlaza por página. Sus cotas son medidas publicadas, pendientes de cotejo en campo. SEC se localizó como ficha y no se empleó para justificar evidencias.

Para validar hashes, claves, niveles y páginas y regenerar el HTML, ejecutar `python3 catalogo.py` con Python 3. Para regenerar también el PDF, ejecutar `python3 imprimir.py` en un entorno con Playwright, PyMuPDF y Google Chrome. No se necesitan programas especiales para leer los resultados.

La carpeta local `originales/` queda fuera del repositorio. El catálogo comprueba los hashes de los documentos presentes. Los CSV conservan la procedencia y los hashes consultados.

Los recortes de ortofoto, callejero y terreno proceden del IGN, con datos de edificios de la Dirección General del Catastro, autora y titular de la información catastral. El visor usa derivados locales preparados con [cartografia.py](scripts/cartografia.py) y [relieve.py](scripts/relieve.py). La regeneración de los binarios requiere los ficheros de origen `originales/geo/mdt.tif` y `originales/geo/cat.zip`. [Créditos de las texturas](public/creditos.txt).
