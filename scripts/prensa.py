"""Normaliza exportaciones del estudio. Ejecutar desde la raíz tras revisar los originales."""
from pathlib import Path
import re, struct, zlib, zipfile

def png(data):
    out=data[:8]
    i=8
    credits=bytearray()
    for field in (b'Author\0Raro Material', b'Copyright\0Raro Material - https://raromaterial.pages.dev/propiedad-intelectual'):
        credits+=struct.pack('>I',len(field))+b'tEXt'+field+struct.pack('>I',zlib.crc32(b'tEXt'+field))
    while i<len(data):
        end=i+12+int.from_bytes(data[i:i+4],'big')
        if data[i+4:i+8] not in (b'tEXt',b'iTXt',b'zTXt',b'eXIf',b'tIME'):
            if data[i+4:i+8]==b'IEND':
                out+=credits
            out+=data[i:end]
        i=end
    assert out[12:16]==b'IHDR' and out[-8:-4]==b'IEND'
    return out

def pdf(data):
    # PDF de Chromium con tabla clásica y diccionario de información inicial
    before,table=data.rsplit(b'\nxref\n',1)
    info=re.search(rb'\n1 0 obj\s*<<.*?>>\s*endobj',before,re.S)
    assert info and info.start()<30 and b'/Info 1 0 R' in table and b'/Prev ' not in table
    updated=before[:info.start()]+b'\n1 0 obj\n<</Title (Raro Material - Identidad) /Author (Raro Material) /Subject (Copyright Raro Material - https://raromaterial.pages.dev/propiedad-intelectual)>>\nendobj'+before[info.end():]
    delta=len(updated)-len(before)
    def offset(m):
        n=int(m[1])
        return b'%010d 00000 n'%(n+delta if n>info.end() else n)
    table=re.sub(rb'(\d{10}) 00000 n',offset,table)
    table=re.sub(rb'startxref\s+\d+',b'startxref\n%d'%(len(updated)+1),table)
    for i,m in enumerate(re.findall(rb'(\d{10}) 00000 n',table),1):
        assert updated[int(m):].startswith(b'%d 0 obj'%i)
    return updated+b'\nxref\n'+table

def export(name,data):
    if name.endswith('.png'): return png(data)
    if name.endswith('.pdf'): return pdf(data)
    if name.endswith('.svg'):
        tag=b'<metadata>Author: Raro Material - Copyright Raro Material - https://raromaterial.pages.dev/propiedad-intelectual</metadata>'
        return re.sub(rb'<svg[^>]*>',lambda m:m[0]+tag,re.sub(rb'<metadata.*?</metadata>',b'',data,flags=re.S),count=1)
    return data

for folder in ('arte','kit','output/pdf'):
    for path in Path(folder).rglob('*'):
        if path.is_file(): path.write_bytes(export(path.name,path.read_bytes()))
package=Path('raro-material-prensa.zip')
files={}
with zipfile.ZipFile(package) as old:
    for source in old.namelist():
        path=Path(source)
        if path.suffix not in ('.png','.svg','.txt','.pdf'): continue
        if path.suffix=='.txt' and path.name!='prensa.txt': continue
        folder='simbolos'
        if path.stem.startswith(('firma','sello','negativo','logotipo','las-tantas')): folder='logos'
        if path.stem in ('avatar','banner','compartir','diario','identidad','saludo'): folder='imagenes'
        if path.suffix in ('.pdf','.txt'): folder='manual'
        local=Path('output/pdf' if path.suffix=='.pdf' else 'kit')/path.name
        files[folder+'/'+path.name]=local.read_bytes() if local.exists() else export(path.name,old.read(source))
for name in ['COPYRIGHT','TRADEMARKS','PRESS-LICENSE']:
    files[name+'.txt']=Path(name+'.md').read_bytes()
files['README.txt']='''Raro Material · Kit 1.0 · 27 de diciembre de 2026
Consulta PRESS-LICENSE.txt antes de publicar y manual/ para consultar medidas y textos.
Imagen cortesía de Raro Material. https://raromaterial.pages.dev/
'''.encode()
with zipfile.ZipFile(package.with_suffix('.tmp'),'w') as new:
    for name,data in sorted(files.items()):
        assert not re.search(rb'/Users/|file://|GPSLatitude|GPSLongitude',data)
        new.writestr(zipfile.ZipInfo('raro-material-prensa/'+name),data,zipfile.ZIP_DEFLATED)
package.with_suffix('.tmp').replace(package)
