"""Generate compact meshes in local east, up, south coordinates. Units in binary files are decimetres."""
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import json
import numpy as np
from scipy.ndimage import map_coordinates
import rasterio
from mapbox_earcut import triangulate_float64
from shapely import Polygon
from cartografia import CENTER, OUT, SOURCE

X, Y = CENTER
DATUM = 674
STEP = 5
RADIUS = 2550
with rasterio.open(SOURCE / 'mdt.tif') as src:
    assert src.crs.to_epsg() == 25830 and src.res == (STEP, STEP)
    raw = src.read(1).astype(float)
    assert raw.min() > 0
    col, row = ~src.transform * (X, Y)

def heights(x, z):
    return map_coordinates(raw, [row - .5 + z/STEP, col - .5 + x/STEP], order=1) - DATUM

def pack(name, array):
    dm = np.round(array * 10)
    assert np.abs(dm).max() < 32768
    dm.astype('<i2').tofile(OUT / (name+'.bin'))

grid = np.arange(-RADIUS, RADIUS+1, STEP)
terrain = heights(*np.meshgrid(grid, grid))
pack('mdt', terrain)

# Surface ring coordinates refer to the unscaled 1000 px inspection grid of sitio.jpg.
def local(points):
    return np.array(points)*.16 - [85,65]

anchors = local([[551,691],[840,370]])
model = np.array([[-32.2,32],[35.2,32]])
delta = anchors[1] - anchors[0]
angle = np.arctan2(-delta[1],delta[0])
c,s = np.cos(angle),np.sin(angle)
rotation = np.array([[c,-s],[s,c]])
offset = anchors.mean(axis=0) - model.mean(axis=0) @ rotation
check = np.array([[7.3,40.4],[23.55,-37.4]]) @ rotation + offset
errors = np.linalg.norm(check-local([[761,543],[473,124]]),axis=1)
print('Anchor separation, angle, offset, check distances',np.linalg.norm(delta),np.degrees(angle),offset,errors)

# Digitised visible segments only, including modern coverings. No assigned wall heights.
traces = [
    [[308,431],[394,515],[523,654]],
    [[564,669],[654,582],[684,619],[764,542],[722,504],[820,401]],
    [[243,406],[474,181]],
    [[487,137],[707,298]],
    [[166,481],[264,418],[481,195],[532,232]],
    [[752,415],[662,515]],
    [[214,384],[153,447]],
]
for center,r in [([551,691],20),([840,370],23)]:
    theta = np.linspace(0,2*np.pi,41)
    traces.append(center+r*np.column_stack([np.cos(theta),np.sin(theta)]))

# Remove any extrusions over the enclosure itself, keeping the aerial image readable.
site = Polygon(local([[135,470],[471,65],[874,362],[770,540],[555,724],[306,460]]))
roof = []
walls = []
parts = 0
def add_part(rings, floors):
    global parts
    polygon = Polygon(rings[0], rings[1:])
    if polygon.area < 3 or not polygon.is_valid or polygon.intersects(site):
        return
    poly = polygon.simplify(.23)
    boundaries = [np.asarray(r.coords)[:-1] for r in (poly.exterior,*poly.interiors)]
    xy = np.concatenate(boundaries)
    ends = np.cumsum([len(r) for r in boundaries],dtype=np.uint32)
    indices = triangulate_float64(xy, ends)
    if not indices.size:
        return
    ground = heights(*xy.T)
    top = np.median(ground) + floors*3.1
    base = ground.min()-1.6
    vertices = np.column_stack([xy[:,0],np.full(len(xy),top),xy[:,1]])
    roof.append(vertices[indices])
    next_index = np.arange(len(xy))+1
    next_index[ends-1] = np.r_[0,ends[:-1]]
    following = vertices[next_index]
    below = vertices.copy()
    below[:,1] = base
    walls.append(np.stack([vertices,below,following,following,below,below[next_index]],axis=1).reshape(-1,3))
    parts += 1

with ZipFile(SOURCE/'cat.zip') as archive:
    with archive.open(next(s for s in archive.namelist() if s.endswith('.buildingpart.gml'))) as stream:
        for _,member in ET.iterparse(stream):
            if not member.tag.endswith('}featureMember'):
                continue
            floors = int(member.findtext('.//{*}numberOfFloorsAboveGround') or '0')
            if floors > 0:
                for patch in member.iterfind('.//{*}PolygonPatch'):
                    rings = []
                    for line in patch.iterfind('.//{*}posList'):
                        coords = np.fromstring(line.text,sep=' ').reshape(-1,2)
                        rings.append((coords-[X,Y])*[1,-1])
                    if rings and np.linalg.norm(rings[0][0])<1550:
                        add_part(rings, floors)
            member.clear()
print(parts,'building parts')
pack('ciudad',np.concatenate(roof+walls))
info = dict(center=CENTER,datum=DATUM,radius=RADIUS,step=STEP,parts=parts,
            roofVertices=sum(map(len,roof)),angle=angle,offset=offset.tolist(),
            traces=[local(t).round(2).tolist() for t in traces])
(OUT/'zona.json').write_text(json.dumps(info,indent=2))
