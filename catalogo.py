"""Compila el catálogo documental desde los CSV sin descargar ni modificar fuentes."""
from pathlib import Path
from html import escape as h
import csv, hashlib, re
from collections import Counter

ROOT=Path(__file__).resolve().parent

def leer(nombre):
    with (ROOT/'datos'/f'{nombre}.csv').open(encoding='utf-8-sig',newline='') as f:
        filas=list(csv.DictReader(f))
    assert len({r['id'] for r in filas})==len(filas)
    assert all(r['id'] and None not in r and None not in r.values() for r in filas)
    return filas

fuentes={r['id']:r for r in leer('fuentes')}
ev=leer('evidencias')
graficos=leer('graficos')
for f in fuentes.values():
    if f['archivo']:
        ruta=ROOT/f['archivo']
        if ruta.is_file():
            assert hashlib.sha256(ruta.read_bytes()).hexdigest()==f['sha256'], ruta

def enlace(k,p='',nombre=''):
    f=fuentes[k]
    if p:
        assert 1<=int(p)<=int(f['paginas_pdf']), (k,p)
    url=f['url']
    return '<a href="'+h(url)+('#page='+p if p else '')+'">'+h(nombre or k)+'</a>'

def referencias(cadena):
    partes=[]
    for parte in cadena.split(' / '):
        clave,info=parte.split(' ',1)
        k,_,p=clave.partition(':')
        assert k not in ('SEC','MDT')
        partes.append(enlace(k,p)+' '+h(info))
    return ' · '.join(partes)

niveles={'E1':'Resto conservado con medida publicada','E2':'Registro arqueológico','E3':'Testimonio escrito o gráfico','E4':'Hipótesis por analogía','E5':'Conjetura sin verificación suficiente'}
cuenta=Counter(r['nivel'] for r in ev)
assert set(cuenta)<=set(niveles)
pdf=sum(bool(f['archivo']) for f in fuentes.values())
out=['''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AL-FARAY · Inventario documental del Alcázar Real de Guadalajara</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:980px;padding:4vw;color:#202e31;background:#fbfaf6;font:16px/1.48 system-ui,sans-serif}
a{color:#145c63;text-underline-offset:3px}nav,aside{display:flex;gap:1em;flex-wrap:wrap}
nav{padding:.75em 0;border-block:1px solid #9fa9a4;font-weight:600}
label,.label,small{font:600 .79em/1.4 system-ui;letter-spacing:.08em;text-transform:uppercase;color:#825434}
h1,h2,h3{font:normal 3em/1.08 Georgia,serif;color:#143e42;margin:.35em 0}
h2{font-size:2em;margin-top:1.2em}h3{font-size:1.45em}p{margin:.48em 0}
section{margin-top:2em}article{padding:1.1em 0;border-top:1px solid #c8c9bf;break-inside:avoid}
aside{gap:.5em;align-items:center;margin-bottom:.6em}
b{color:#153d40}i{font-style:normal;padding:.12em .48em;background:#1a6157;color:white;font-weight:bold;border-radius:3px}
.E2{background:#266279}.E3{background:#69567c}.E4{background:#855813}.E5{background:#934531}
.meta,footer{font-size:.87em;color:#47575a}.limit{color:#71421e}
.intro{font:1.23em/1.5 Georgia,serif;max-width:47em}
#leyenda{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.9em;margin:1.3em 0}
#leyenda div{border-top:2px solid #c8c9bf;padding:.7em 0}
#leyenda p{font-size:.91em}h2,h3{break-after:avoid}
@media print{
@page{size:A4;margin:16mm 17mm 17mm;@bottom-left{content:"AL-FARAY   /   GUADALAJARA   ·   21.12.2026";font:8pt Arial;color:#4b6061}
@bottom-right{content:counter(page);font:9pt Arial;color:#4b6061}}
body{background:white;padding:0;max-width:none;font:10.1pt/1.34 Arial,sans-serif;-webkit-print-color-adjust:exact}
h1{font-size:32pt}h2{margin-top:0}h3{font-size:14pt}#leyenda{grid-template-columns:repeat(3,1fr)}
section{break-before:page;margin:0}nav{display:none}article{padding:8pt 0}#fuentes article{padding:5pt 0} #fuentes h3{font-size:12pt}
a{text-decoration:none}aside{margin:.2em 0}p{margin:.35em 0}
}
</style><body><header><div class="label">AL-FARAY &nbsp; / &nbsp; Cuaderno documental 01 &nbsp; / &nbsp; 21 diciembre 2026</div>
<h1>Alcázar Real de Guadalajara</h1>
<p class="intro">Inventario de evidencias para el estudio del recinto y de Madīnat al-Faraŷ. Cada ficha distingue el dato publicado de las conclusiones que todavía necesitan contraste.</p></header>''']
out.append(f'<nav><a href="#inventario">{len(ev)} fichas</a><a href="#graficos">{len(graficos)} referencias gráficas</a><a href="#fuentes">{len(fuentes)} fuentes y pistas</a><a href="#pendientes">Pendientes</a><span>{pdf} PDF consultados</span></nav>')
out.append('<h2>Qué permite afirmar el registro</h2>')
out.append('''<p><b>Antecedente andalusí.</b> El relato sobre el gobernador y los materiales del solar sustentan preguntas distintas. El felús de AB98/S5 no fecha una fortificación. Cuadrado y Crespo admiten en 2018 que la asociación con estructuras permanece sin resolver. Véanse A01–A08.</p>
<p><b>Patio y frente norte.</b> La torre propuesta en 2001 compite con la lectura de una alberca en 2007. Fondo y recipientes son indicios específicos a favor de esta última. Faltan las secciones para contrastar relaciones de obra. En el norte, medir el tapial no resuelve su cronología. Véanse P01–P04 y N01–N05.</p>
<p><b>Planta de trabajo.</b> Las tres plantas de fase muestran la interpretación de Navarro. Las figuras 2–4 y 9–10 de NP incluyen escalas gráficas. El acta municipal ACT, p. 15, identifica la tercera fase de la fotogrametría de Latorre y Cámara con la referencia 8/2008/C. Falta el levantamiento original. Las láminas G01–G03 ayudan a detectar reformas. Ninguna sustituye a la planta arqueológica con límites de excavación.</p>
<h2>Cómo leer las fichas</h2><div id="leyenda">''')
for k,t in niveles.items():
    out.append(f'<div><i class="{k}">{k}</i> &nbsp; {cuenta[k]} fichas<p>{t}</p></div>')
out.append('''</div><p>El nivel califica el dato principal. La incertidumbre es baja si el alcance observado es claro, media si falta contexto o cotejo y alta si depende de una atribución o extrapolación discutible. Son juicios editoriales, sin probabilidades asociadas.</p>
<p>Las medidas se transcriben de publicaciones. E1 describe el momento del registro citado. No se realizó una nueva medición. La fecha de cada ficha indica el periodo en estudio y puede estar en discusión.</p>
<p class="meta">Los códigos remiten a la bibliografía final. Los localizadores indican páginas impresas, figuras o epígrafes. La edición HTML enlaza las copias disponibles y permite buscar con el navegador. Los campos que carecen de información se omiten.</p><section id="inventario"><h2>01 &nbsp; Inventario de evidencias</h2>''')
for r in ev:
    k=r['nivel']
    assert r['incertidumbre'] in ('baja','media','alta')
    out.append(f'''<article id="{r['id']}"><aside><i class="{k}">{k}</i><small>{r['id']} &nbsp; / &nbsp; {h(r['sector'])} &nbsp; / &nbsp; {h(r['periodo'])}</small><span class="meta">· Incertidumbre {r['incertidumbre']}</span></aside>
    <h3>{h(r['elemento'])}</h3><p>{h(r['evidencia'])}</p>''')
    for campo in ('dimensiones_publicadas','materiales_y_tecnica'):
        if r[campo]:out.append('<p><b>'+h(r[campo])+'</b></p>')
    out.append('<p class="limit">'+h(r['alternativas_y_limites'])+'</p><footer>'+referencias(r['referencias'])+'</footer></article>')
out.append('</section><section id="graficos"><h2>02 &nbsp; Índice gráfico</h2>')
for g in graficos:
    ref=enlace(g['fuente'],g['pagina_pdf'])
    out.append(f'''<article><small>GR · {g['id']} &nbsp; / &nbsp; {g['clase']}</small><h3>{h(g['pieza'])}</h3><p>{ref} &nbsp; {h(g['alcance'])}</p></article>''')
out.append('</section><section id="fuentes"><h2>03 &nbsp; Bibliografía y accesos</h2>')
for k,f in fuentes.items():
    out.append(f'''<article id="{k}"><small>{k} &nbsp; / &nbsp; {h(f['acceso'])}</small>
    <h3>{h(f['titulo'])}</h3><b>{h(f['autoria'])} ({h(f['fecha'])})</b><p>{h(f['publicacion'])}</p>
    <p>{h(f['alcance'])}</p><a href="{h(f['url'])}">Consultar en origen</a></article>''')
out.append('</section><section id="pendientes"><h2>04 &nbsp; Documentos pendientes de cotejo</h2>')
for r in leer('pendientes'):
    out.append(f"""<article><h3>{r['id']} &nbsp; {h(r['documento'])}</h3>
    <p>{h(r['pista'])}</p><p class="limit">{h(r['objetivo'])}</p></article>""")
out.append('</section></body></html>')
(ROOT/'Inventario.html').write_text('\n'.join(out),encoding='utf-8')
print(len(ev),cuenta,len(graficos),len(fuentes),pdf)
