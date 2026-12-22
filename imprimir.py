from catalogo import ROOT, ev, graficos, fuentes, leer
import os
os.chdir(ROOT)
import fitz
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel=os.getenv('CHROME_CHANNEL', 'chrome'),headless=True)
 page=b.new_page()
 page.goto((ROOT/'Inventario.html').as_uri())
 assert page.locator('article').count()==len(ev)+len(graficos)+len(fuentes)+len(leer("pendientes"))
 for f in fuentes.values():
  if f['archivo'] and (ROOT/f['archivo']).is_file():
   assert len(fitz.open(ROOT/f['archivo']))==int(f['paginas_pdf'])
 page.pdf(path='Inventario.pdf',prefer_css_page_size=True,print_background=True,outline=True)
 b.close()
doc=fitz.open('Inventario.pdf')
print(len(doc),sum(len(p.get_links()) for p in doc))
for i,p in enumerate(doc):
 t=p.get_text()
 print(i+1,len(t),t[:35].replace('\n',' '))
 assert all(not l.get('uri','').startswith('file:') for l in p.get_links())
