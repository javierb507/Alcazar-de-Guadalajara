"""Recortes de Guadalajara. ETRS89 / UTM 30N, metros."""
from pathlib import Path
import subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

SOURCE = Path('originales/geo')
OUT = Path('public/geo')
CENTER = (485685, 4498615)
LAYERS = {
    'foto': ('pnoa-ma', 'OI.OrthoimageCoverage'),
    'plano': ('ign-base', 'IGNBaseTodo'),
}

def get_image(job):
    name, radius, pixels = job
    service, layer = LAYERS[name]
    x, y = (486000, 4498300) if radius == 900 else CENTER
    bbox = f'{x-radius},{y-radius},{x+radius},{y+radius}'
    url = (f'https://www.ign.es/wms-inspire/{service}?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap'
           f'&LAYERS={layer}&STYLES=&CRS=EPSG:25830&BBOX={bbox}&WIDTH={pixels}&HEIGHT={pixels}&FORMAT=image/jpeg')
    suffix = 'casco' if radius == 900 else radius
    path = OUT / f'{name}-{suffix}.jpg'
    if not path.exists():
        temp = path.with_suffix('.part')
        subprocess.run(['curl','-fsSL','--retry','2','--max-time','90',url,'-o',str(temp)],check=True)
        with Image.open(temp) as image:
            assert image.size == (pixels, pixels)
            image.verify()
        temp.replace(path)
    print(path, path.stat().st_size, flush=True)

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    jobs = [('foto',500,4000),('plano',500,2200),('foto',2550,3600),('plano',2550,3200)]
    jobs += [('foto',900,4096),('plano',900,3600)]
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(get_image,jobs))
