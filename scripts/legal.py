from pathlib import Path
import re,json,html
base='https://raromaterial.pages.dev/'
issues='https://github.com/Adrianvegassanchez/raro-material/issues'
date='<time datetime="2026-12-27">27 de diciembre de 2026</time>'
contact='<a href="/aviso-legal#contacto">Contactar con el estudio</a>'
press='<a href="/identidad#prensa">Material de prensa</a>'
brand='<a href="/uso-de-marca">Uso de marca</a>'
ip='<a href="/propiedad-intelectual">Propiedad intelectual</a>'
privacy='<a href="/privacidad">Privacidad</a>'
cookies='<a href="/cookies">Cookies</a>'
docs={
'aviso-legal':('Aviso legal',[
('estudio','Quién está detrás','Raro Material es un estudio creativo independiente. Publicamos videojuegos, experimentos audiovisuales, diseño y objetos. En <a href="/#las-tantas">Las Tantas</a> contamos cómo los hacemos.'),
('acceso','Visitar el estudio','El acceso es gratuito. Utiliza el sitio de forma lícita, sin interferir en su funcionamiento ni hacerte pasar por el estudio. Los sitios enlazados, como TIMBO! y GitHub, gestionan sus propios contenidos y condiciones.'),
('derechos','Obras y signos distintivos',f'Consulta los derechos de autor e industriales en {ip} y {brand}. Se aplica la legislación que corresponda en cada caso, con respeto a las normas imperativas.'),
('contacto','Contacto y permisos',f'Para solicitar autorización o consultar una licencia, indica la pieza, el medio y el uso previsto. Para comunicar infracciones, suplantaciones, usos indebidos o solicitar una retirada, identifica el contenido y la medida que solicitas.</p><p><a href="{issues}">Abrir una consulta en GitHub ↗</a>. Es un foro público y publicar requiere cuenta. Si necesitas confidencialidad, pide primero un canal privado. No incluyas datos personales, documentos ni pruebas sensibles.')]),
'propiedad-intelectual':('Propiedad intelectual',[
('obras','Qué protegemos','Las creaciones originales de Raro Material están protegidas por la legislación aplicable en materia de propiedad intelectual e industrial en la medida en que cumplan sus requisitos.</p><p>Esto incluye código fuente propio, diseño web, textos, publicaciones de Las Tantas y documentación creativa. También la identidad visual, logotipos, isotipos, ilustraciones, fotografías, carteles, animaciones, música, efectos sonoros, videojuegos, prototipos, personajes, recursos gráficos y material audiovisual.'),
('permisos','Qué puedes hacer',f'Salvo autorización expresa, licencia específica o supuesto permitido por ley, quedan reservados los derechos de reproducción, distribución, comunicación pública y transformación. El acceso público por sí solo no concede derechos de explotación comercial. Conservamos los permisos previos y los usos previstos por GitHub en su plataforma. Para cobertura editorial consulta {press} y {brand}.'),
('terceros','Otras manos',f'Cada titular conserva sus derechos. Las fuentes <a href="/fuentes/OFL-archivo.txt">Archivo</a>, <a href="/fuentes/OFL-alfa.txt">Alfa Slab One</a> e <a href="/fuentes/OFL-plex.txt">IBM Plex Mono</a> conservan sus licencias. En las piezas creadas con herramientas de inteligencia artificial, la protección depende de la aportación humana, la ley y las condiciones aplicables. No presumimos exclusividad sobre resultados automáticos. {contact}.')]),
'uso-de-marca':('Uso de marca',[
('editorial','Para contar lo que hacemos',f'Puedes identificar a Raro Material y sus juegos en noticias, reseñas, críticas, artículos informativos, publicaciones sobre nuestros juegos y directorios de desarrolladores. Difunde los recursos oficiales según las condiciones de {press}.'),
('permiso','Antes de imprimir camisetas',f'Solicita autorización previa para fabricar merchandising, hacer campañas publicitarias ajenas, aplicar la identidad a productos comerciales o como identidad corporativa de terceros, adaptar el símbolo con fines comerciales, realizar asociaciones promocionales, revender o redistribuir comercialmente los recursos. No sugieras colaboraciones, patrocinios ni representación oficial sin acuerdo. Se respetan las excepciones legales y los usos legítimos. {contact}.'),
('manual','Mal de ojo, de cerca','Conserva el sello en proporción 7∶6 con un margen libre del alto de la R y un ancho mínimo de 200 px. Sobre amarillo usa el sello negro con el ojo blanco. Sobre negro elige el negativo. Para la firma horizontal usa el grabado desde 480 px y la reducida entre 128 y 479 px. Usa la mano con destellos desde 80 px y el icono sin trama entre 16 y 79 px.</p><div class="brand-examples">'+''.join(f'<figure><div><img src="/kit/{file}.svg" alt=""></div><figcaption>{label}</figcaption></figure>' for file,label in [('sello','Sí · Sello con margen libre'),('negativo-reducido','Sí · Firma sobre negro'),('sello','Evita estirar el sello'),('mano','Evita tachar el ojo'),('sello','Evita colores ajenos a la paleta'),('sello','Evita simular alianzas')])+'</div><p>Consulta las variantes en la <a href="/identidad">guía de identidad</a>.')]),
'privacidad':('Privacidad',[
('visita','Cuando nos visitas',f'Raro Material publica esta web estática en Cloudflare Pages. Para entregar y proteger las páginas, el servicio recibe la dirección IP, la ruta solicitada y cabeceras del navegador. La respuesta puede configurar informes técnicos de errores de red. Consulta la <a href="https://www.cloudflare.com/privacypolicy/">política de Cloudflare</a>.'),
('datos','Lo que sucede aquí',f'El portal no incluye formularios, analítica propia, píxeles de publicidad ni vídeos incrustados. Servimos las fuentes desde el propio sitio. Consulta {cookies}. Al seguir enlaces externos se aplican las políticas del destino.'),
('consultas','Tus consultas',f'Si escribes en GitHub, tu perfil y tu mensaje quedan visibles públicamente. Usamos lo que compartes para atender la solicitud. Para consultas de acceso, rectificación, supresión u otros derechos pide un canal privado sin aportar información personal en público. {contact}.')]),
'cookies':('Cookies',[
('navegacion','Un paseo por el portal','El código del portal no instala cookies, no guarda preferencias en almacenamiento local o de sesión ni incluye rastreadores publicitarios. Las opciones de vista se mantienen en memoria mientras la página está abierta.'),
('servicios','Al salir del estudio',f'El navegador puede almacenar archivos en caché y gestionar informes técnicos de red. GitHub y el juego TIMBO! se abren en sitios independientes y pueden utilizar sus propias tecnologías. Puedes revisar y borrar los datos de cada sitio desde los ajustes del navegador. Consulta {privacy}.')])}
for slug,(title,sections) in docs.items():
    index=''.join(f'<a href="#{key}">{i:02} / {heading}</a>' for i,(key,heading,_) in enumerate(sections,1))
    body=''.join(f'<section id="{key}"><h2>{heading}</h2><p>{copy}</p></section>' for key,heading,copy in sections)
    desc=html.escape(re.sub('<[^>]+>','',sections[0][2]).split('. ')[0].rstrip('.')+'.')
    Path(slug+'.html').write_text(f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Raro Material</title>
<meta name="description" content="{desc}">
<link rel="icon" href="/kit/favicon.svg"><link rel="stylesheet" href="/estilo.css">
<link rel="canonical" href="{base}{slug}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Raro Material">
<meta property="og:title" content="{title} · Raro Material"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{base}{slug}"><meta property="og:image" content="{base}kit/compartir.png">
<meta name="twitter:card" content="summary_large_image">
</head><body>
<header class="paperhead"><div class="wrap"><a href="/">← Raro Material</a><h1>{title}</h1><p>Actualizado el {date}</p><img src="/kit/sello.svg" alt=""></div></header>
<main class="wrap paper"><nav aria-label="En esta página">{index}</nav><article>{body}</article></main>
<footer class="wrap"><a href="/">← Volver al estudio</a></footer>
</body></html>
''')
block=f'''<section id="prensa" class="pressbox wrap">
<h2>Uso de materiales de prensa</h2>
<p>Raro Material · Kit 1.0 · Actualizado el {date}</p>
<p>Estos recursos están disponibles para la difusión informativa, editorial y periodística de Raro Material y sus proyectos. Otros usos pueden requerir autorización previa.</p>
<p>Consulta nuestra política de {brand} antes de utilizarlos. Puedes reproducirlos y distribuirlos en cobertura editorial, también en medios comerciales, manteniendo las proporciones. <a href="/PRESS-LICENSE.md">Condiciones completas</a> · {contact}.</p>
<p>Crédito recomendado — Imagen cortesía de Raro Material. <a href="/">https://raromaterial.pages.dev/</a></p>
</section>'''
foot=f'''<div class="rights"><div class="wrap">
<p>© <span data-year>2026</span> Raro Material. Todos los derechos reservados.</p>
<p>El nombre Raro Material, su identidad visual y sus contenidos pertenecen a sus respectivos titulares. Consulta las condiciones de uso y reproducción.</p>
<nav aria-label="Información legal"><a href="/aviso-legal">Aviso legal</a>{ip}{brand}{press}{privacy}{cookies}<a href="/aviso-legal#contacto">Contacto</a></nav>
</div></div>'''
urls=[]
for path in sorted(Path('.').glob('*.html')):
    s=path.read_text()
    s=re.sub('<!-- rm -->.*?<!-- /rm -->','',s,flags=re.S)
    def mark(x): return '<!-- rm -->'+x+'<!-- /rm -->'
    if path.stem=='identidad': s=s.replace('</main>',mark(block)+'</main>')
    icons = ('<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">'
             '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">'
             '<link rel="icon" type="image/svg+xml" sizes="any" href="/kit/favicon.svg">'
             '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">')
    s=re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>', '', s)
    s=s.replace('</head>',icons+'</head>')
    url=re.search('rel="canonical" href="([^"]+)',s)[1]
    if path.stem!='404': urls.append(url)
    org={'@type':'Organization','@id':base+'#studio','name':'Raro Material','url':base,'logo':base+'kit/avatar.png'}
    graph=[org,{'@type':'WebPage','url':url,'publisher':{'@id':org['@id']}}]
    if path.stem in ['timbo','fierro-viejo','when-the-lights-die']:
        graph.append({'@type':'VideoGame','name':re.search('<title>(.*?) ·',s)[1],'url':url,'author':{'@id':org['@id']}})
    for key,name in re.findall('data-note="([^"]+)".*?<strong>(.*?)</strong>',s):
        graph.append({'@type':'BlogPosting','headline':html.unescape(name),'author':{'@id':org['@id']},'url':base+'#nota-'+key})
    meta=''.join(f'<meta name="{k}" content="Raro Material">' for k in ['author','publisher','copyright'])
    meta+='<link rel="stylesheet" href="/legal.css"><script defer src="/legal.js"></script><script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False).replace('<',r'\u003c')+'</script>'
    path.write_text(s.replace('</head>',mark(meta)+'</head>').replace('</footer>','</footer>'+mark(foot)))
Path('sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{url}</loc></url>\n' for url in urls)+'</urlset>\n')
