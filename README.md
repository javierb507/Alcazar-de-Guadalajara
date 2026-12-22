# AL-FARAY · Alcázar Real de Guadalajara

Visor de arqueología virtual del Alcázar Real. Compara los restos visibles en la ortofoto de Guadalajara con una hipótesis del palacio del siglo XIV, explora el patio y consulta las evidencias de cada conjunto.

[**Abrir el visor 3D**](https://javierb507.github.io/Alc-zar-de-Guadalajara/) · [**Comparar los restos y la reconstrucción en el mapa**](https://javierb507.github.io/Alc-zar-de-Guadalajara/#mapa)

![Comparación de la ortofoto y la reconstrucción](entregas/Comparacion-Guadalajara.jpg)

## Iniciar el visor en local

Con Node.js 22.12 o posterior y Git, ejecuta en una terminal

```sh
git clone https://github.com/javierb507/Alc-zar-de-Guadalajara.git
cd Alc-zar-de-Guadalajara
npm ci
npm run dev -- --port 5184 --strictPort
```

Abre [la maqueta](http://127.0.0.1:5184/) o [el mapa](http://127.0.0.1:5184/#mapa) en un navegador con WebGL 2. Los datos del visor, las texturas y los modelos se incluyen en el repositorio. La consulta de las publicaciones externas requiere conexión.

## Mapa de Guadalajara

[Abre el mapa 3D](https://javierb507.github.io/Alc-zar-de-Guadalajara/#mapa) y arrastra el tirador para comparar la fotografía aérea con la hipótesis del palacio. En **Capas** puedes mostrar el callejero, el trazado de los restos, los edificios y las curvas cada 5 m. La vista cenital orienta el mapa al norte. El pie muestra las coordenadas del centro. Para iniciar el servidor en el Mac, abre [Abrir.command](Abrir.command) y pulsa **Mapa 3D**.

El recorte de 5,1 km de lado se centra en ETRS89 / UTM 30N (485685 E, 4498615 N). Utiliza el [MDT de 5 m del IGN](https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities), [ortofoto PNOA](https://pnoa.ign.es/web/portal/pnoa-imagen/ortofotos-pnoa-maxima-actualidad) y el [callejero IGN](https://www.ign.es/wms-inspire/ign-base?SERVICE=WMS&REQUEST=GetCapabilities). El vuelo del Alcázar corresponde a julio de 2024 y tiene 25 cm por píxel. La malla de visualización se espacia a 15 m en la periferia y las curvas interpolan cotas suavizadas. Se han representado 14.896 partes de edificios en un radio de 1,55 km con [datos INSPIRE del Catastro](https://www.catastro.hacienda.gob.es/webinspire/) de agosto de 2026. La altura estimada usa 3,1 m por planta.

La capa de restos traza sobre la ortofoto algunos tramos visibles y cubiertas modernas. El ajuste rígido del palacio gira 48° hacia el oeste según los dos cubos meridionales. La separación entre centros difiere 1,7 m. El bastión y la torre del barranco presentan desfases gráficos aproximados de 0,8 y 2,5 m. La nivelación visual bajo el edificio sitúa el patio a unos 674 m. El encaje y la identificación de tramos quedan pendientes de levantamiento. El visor usa el relieve actual para contextualizar el siglo XIV.

## Reconstrucción virtual del palacio del siglo XIV

Abre [el visor web](https://javierb507.github.io/Alc-zar-de-Guadalajara/) o inicia [Abrir.command](Abrir.command) en macOS. El modelo explora la planta de Navarro Palazón con incertidumbres explícitas. Incluye una variante de la terraza oriental. El resto de fases queda pendiente.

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
