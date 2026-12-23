# Palacio real de Guadalajara · siglo XIV

Primera restitución de trabajo de AL-FARAY. La geometría explora la segunda fase de Julio Navarro Palazón. El detalle de la imagen supera el de las evidencias disponibles. Todas las cotas sin referencia publicada, los acabados y la ambientación tienen carácter hipotético.

![Vista del patio hacia la qubba](Patio-Cycles.jpg)

## Consultar o editar

- El [visor local](http://127.0.0.1:5184/) funciona con WebGL 2. Para volver a iniciar el servidor en el Mac, abre [Abrir.command](../Abrir.command). Arrastra para girar, usa el botón derecho para desplazar y la rueda para acercar. Pulsa sobre una pieza para abrir sus fichas.
- **Explorar** sitúa la cámara junto a la alberca. Arrastra para mirar, usa WASD o las flechas para avanzar y Q/E para cambiar de altura. La cámara puede atravesar muros. En una pantalla táctil hay botones de desplazamiento.
- **Planta** ofrece una vista cenital en perspectiva. En **Ajustar modelo** baja el corte hasta 1,20 m para ver las estancias. **Medir** devuelve la distancia recta y el desnivel entre dos puntos del modelo. Los decimales expresan precisión informática. La posición histórica tiene incertidumbre.
- En **Alamín**, activa o desactiva la prolongación norte. Ajusta la altura de la torre de los Infantes, la galería y las cumbreras para observar su efecto. **Restablecer** recupera los valores iniciales. **Exportar GLB** conserva la variante y las dimensiones elegidas, con las mallas completas y sus materiales.
- [Escena de Blender](Al-Faray-XIV.blend) con las texturas integradas, jardín interpretativo, agua, sol y cámaras. Preparada y reabierta con Blender 4.5.3 mediante bpy. La cámara activa encuadra el patio. El [GLB](Al-Faray-XIV.glb) contiene la arquitectura, los parterres y la superficie del vaso. La vegetación exterior, el paisaje y el reflejo en tiempo real pertenecen al visor.
- [Sección imprimible](Seccion-XIV.pdf) y [vector editable](Seccion-XIV.svg) a escala 1∶250 en papel de 420 × 480 mm al 100 %. El plano corta la geometría por un plano horizontal a 1,20 m y añade el jardín esquemático. La escala gráfica sirve para verificar la impresión.
- [Registro por pieza](Registro-XIV.json) con 36 grupos, geometría envolvente y fichas de partida. Para localizar los códigos bibliográficos consulta [fuentes.csv](../datos/fuentes.csv) y el [inventario](../Inventario.pdf).

## Registro de decisiones

La [fig. 3 de Navarro Palazón](https://digital.csic.es/bitstream/10261/13079/1/alcazar_guadalajara__navarro_palazon.pdf#page=26) guía el trazado manual y las figs. 9 y 10 de la página PDF 31 orientan los frentes. Se han regularizado ejes, encuentros y alineaciones a partir de la escala gráfica y de cotas parciales del texto. No existe aquí un ajuste por puntos de control. El centro de la alberca fija el origen local. X apunta aproximadamente al este, Y hacia arriba y Z al sur. Al importar en Blender, Z pasa a ser la vertical. Una unidad equivale a un metro.

| Sector y fichas | Decisión de esta versión | Incertidumbre pendiente |
|---|---|---|
| Bastión · C03–C06 | Frente de 13,50 m, salida de unos 8,40 m, paso de 2,48 m y antecuerpo con arco de 3,80 m | Alturas y perfiles completos. Las hojas de las puertas se omiten. |
| Alberca · A05, P01–P04 | Se ensaya el vaso de 13 × 17 m con muros de 1,90 m y se prolongan los andenes de 1,90 m | Torre alternativa, fondo, agua, revestimientos y dos brazos extrapolados. |
| Galerías · P05–P08 | Pilares octogonales al oeste y pórticos extrapolados en los demás frentes | Número de arcos, pretiles, cubiertas, decoración y jardín. D01 separa el ensayo de yeserías y celosías. |
| Norte · N04–N08, N14, W02 | Acceso al oeste y qubba en torre con sala de 8,70 × 8,80 m | F25 sitúa el acceso al este. Pavón propone otra situación para la sala. El uso ceremonial y el alzado continúan abiertos. |
| Salón · N10–N13 | Sala principal de unos 39 × 8 m, banco y paso hacia la alhanía | Se simplifican la geometría trapezoidal, el remate de las habitaciones y las reformas. |
| Barranco · E01–E06, W03 | Cuatro tramos al sur. La variante ampliada añade cinco al norte | Módulo y aperturas aproximados. Los arcos esquematizan las bóvedas. La variante corta permite aislar lo registrado, sin probar un estado histórico de cuatro tramos. |
| Coronaciones y entorno | Torre de los Infantes a 19,50 m antes del almenado, galería a 4,85 m, elevación base de cumbrera de 2,70 m | Valores de exploración gráfica. El relieve, el arbolado y los caminos se han generado para ambientar la ladera. |

Los códigos XIV- identifican conjuntos del modelo. Sus fichas enlazadas mantienen las claves independientes del inventario. E1–E5 califica el dato principal de cada conjunto. La ficha indica qué magnitudes se documentan. Los remates hipotéticos del lienzo norte y la torre de los Infantes tienen identificadores propios y conservan la clave del conjunto. Los límites de los controles son intervalos de exploración visual. Las cajas envolventes incluyen la cimentación representada y las salientes.

## Límites y reproducción

Faltan el levantamiento contrastado de Latorre y Cámara, las unidades de excavación georreferenciadas y un terreno medido. La vista Mapa 3D incorpora un encaje UTM aproximado y permite comparar la maqueta con la ortofoto de los restos. Tampoco reconstruye el tejido urbano, el Henares o el barranco de San Antonio. El visor incluye una [primera planta castellana](Al-Faray-XIII.glb) y [un sector de restos](Al-Faray-Restos.glb). La escena de Blender conserva la agrupación anterior del XIV. Para estudiar las evidencias por parte, usa los GLB. Consulta el [método y las limitaciones](../README.md#comparar-las-fases-del-alcázar).

Desde la raíz, ejecuta `npm ci` si faltan las dependencias y `npm run dev -- --port 5184 --strictPort` para el visor. `npm run build` crea la distribución local. `node scripts/planta.mjs` genera el SVG y el registro con los parámetros iniciales. El PDF se obtiene de ese SVG con PyMuPDF. `node scripts/verificar.mjs` valida el GLB con el validador de Khronos y comprueba los enlaces de evidencia. Para rehacer la escena con Python 3.11 y bpy 4.5.3, ejecuta `python scripts/blender.py` y después `python scripts/vistas.py`. Estos scripts regeneran los archivos de entrega del mismo nombre.

[Créditos de las texturas CC0](../public/creditos.txt). Las copias bibliográficas son de consulta local. Mantén fuera de cualquier publicación los PDF de terceros sin autorización de distribución.

## Otras vistas

[Aérea](Aérea.jpg) · [Puerta](Acceso.jpg) · [Galería](Galería.jpg) · [Crucero](Crucero.jpg) · [Patio interactivo](Patio.jpg) · [Planta](Planta.jpg) · [Terraza ampliada](Alamín.jpg) · [Cuatro tramos](variante.jpg)
