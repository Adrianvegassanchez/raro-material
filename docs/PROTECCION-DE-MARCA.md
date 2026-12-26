# Raro Material · Protección de marca
Revisión local del 27 de diciembre de 2026. Borrador para validación jurídica. Estas medidas facilitan atribución y conservación. No garantizan exclusividad ni impiden la copia.

## Auditoría inicial
Se revisó la revisión pública c10d632, coincidente con origin/main. Sus 53 archivos incluían portada y diario modal, tres fichas, guía, estilos y scripts sin dependencias de ejecución externas, tres carteles, doce capturas, composiciones y variantes PNG/SVG, tres fuentes locales con avisos OFL, PDF y ZIP. Estos dos últimos eran accesibles por URL aunque faltaban botones. Para reproducir la relación exacta de partida se puede usar lo siguiente.

```sh
git ls-tree -r --name-only c10d632
git show c10d632:raro-material-prensa.zip > /tmp/kit-c10d632.zip
unzip -Z1 /tmp/kit-c10d632.zip
```

No se halló licencia general ni historial de LICENSE en esa revisión. Los permisos OFL y los términos de la plataforma prevalecen en su ámbito. No aplicar la reserva del código a fuentes, permisos anteriores ni derechos ajenos. El repositorio público contiene código y vectores trazados editables, sin las matrices de producción. Se conservan SVG para impresión y accesibilidad porque ya eran públicos y permiten reproducir la firma sin instalar fuentes. Las exportaciones anteriores seguirán disponibles en el historial.

El nombre del estudio identifica al editor. La atribución de cada pieza no acredita la cadena de titularidad. Validar por separado dibujos y referencia del grabado, composiciones, rótulos derivados de fuentes, carteles, derechos de los juegos y sus capturas, textos, código y posibles aportaciones de terceros o IA. No se localizaron contratos ni documentos de registro en el árbol público. Los demás juegos y páginas externas quedan fuera de esta auditoría.

## Privacidad y alojamiento
El código revisado no incluye formularios, cookies propias, almacenamiento web, analítica, vídeos incrustados, fuentes remotas ni llamadas de seguimiento. TIMBO! es un enlace. En la portada HTTPS pública se observaron nosniff, política de referencia e informes Cloudflare NEL y Report-To, sin Set-Cookie en la respuesta examinada. HTTP llegó a HTTPS. El proveedor recibe IP y cabeceras. No se ha inspeccionado el panel ni los registros internos. El código actual no justifica añadir un banner. Repetir la auditoría al activar servicios, incluida la inyección de analítica en el alojamiento. Si corresponde consentimiento, impedir la carga opcional hasta elegir y ofrecer aceptación, rechazo y cambio con igual facilidad.

Los archivos de salida se revisaron buscando rutas personales, mapas, claves y credenciales habituales sin coincidencias relevantes. Esta comprobación no descarta secretos en el historial. No se detectaron JPEG ni WebP. Si se incorporan, eliminar EXIF privado, GPS y rutas, conservar perfiles de color y añadir los créditos validados antes de autorizarlos. PNG y SVG se normalizan y el PDF de Chromium se actualiza sin modificar el contenido gráfico. No reutilizar el procesador de PDF con documentos firmados ni con otra estructura.

## Mantenimiento y revisión
1. Editar las cinco políticas, la fecha, la sección de prensa y el pie compartido en scripts/legal.py. Los bloques rm se regeneran. Añadir páginas HTML en la raíz con cierre de head y footer, canónica y etiquetas sociales. Incluir cada archivo nuevo en scripts/publicar.txt. El mapa excluye la página de error. Confirmar perfiles antes de incluir sameAs.
2. Conservar los maestros aparte. Para actualizar la marca, revisar los cambios del exportador del estudio en una copia intermedia para evitar sobrescribir las páginas revisadas. Actualizar kit, PDF y ZIP fuente a la vez. Comprobar los miembros del ZIP antes y después, especialmente los PNG exclusivos del paquete. Sincronizar versión, créditos, textos del repositorio y fecha. Ejecutar python3 scripts/prensa.py. El programa normaliza las exportaciones en el propio árbol. Revisar git diff antes de confirmar.
3. Ejecutar python3 scripts/build.py desde la raíz. dist es una carpeta temporal que se vacía en cada ejecución. Iniciar python3 scripts/preview.py y abrir http://127.0.0.1:4173/. Con Playwright, Chromium y axe-core disponibles para Node, ejecutar node scripts/test.cjs en otra terminal. No se necesitan estas herramientas en producción.
4. Tras la revisión, configurar Pages con python3 scripts/build.py y salida dist. Nunca publicar la raíz completa. Verificar la rama de producción y las reglas de despliegue automático antes de subir cambios. El dominio anterior, otras copias del kit y los ajustes de GitHub Pages requieren revisión separada.
5. Validar en una vista previa de Pages la redirección HTTPS, los tipos MIME, los errores 404, el bloqueo de marcos, la CSP, HSTS, la política de permisos y la ausencia de inyecciones. Los estilos integrados permiten la animación del SVG. Los scripts ejecutables se sirven localmente. El servidor de prueba simula las cabeceras globales, no la infraestructura de Cloudflare.

## Resultado local
La lista permite 63 archivos incluidos _headers y las condiciones de prensa. Quedan fuera scripts, documentación interna, Git, archivos de inventario, mapas, copias y fuentes de producción. Se verificaron 11 páginas en Chromium, sin desbordamiento horizontal a 320, 390, 768 y 1440 px. axe-core 4.14.1 no detectó infracciones en las reglas WCAG 2 A/AA y 2.1 A/AA ejecutadas en escritorio. Se comprobó el foco por Tab en el pie, las tres notas y sus cierres, 54 enlaces únicos incluidos tres destinos externos con respuesta 200, las dos descargas, el ZIP y rutas privadas de muestra. No se observaron cookies ni almacenamiento web local. Falta revisión humana con lector de pantalla y dispositivos físicos. No se certifica conformidad.

## Decisiones pendientes antes de publicar
- Completar la configuración privada fuera del repositorio. Validar la identificación exigible del responsable, domicilio, identificadores, jurisdicción, obligaciones de información y canal directo confidencial. Solo trasladar campos aprobados. Issues es público y requiere cuenta para escribir. No solicitar pruebas sensibles allí. Confirmar si está habilitado el reporte privado de vulnerabilidades.
- Revisar bases jurídicas, finalidades, conservación, destinatarios, transferencias, derechos y autoridad competente según el ámbito territorial, incluyendo alojamiento, informes y consultas en GitHub. Revisar que el contacto sea suficiente para ejercer derechos.
- Verificar contratos, derechos anteriores, condiciones de herramientas de IA, atribuciones y licencias por activo. Revisar disponibilidad del nombre, símbolo, eslogan y diario sin presuponer registro. Confirmar el alcance editorial, directorios y autorizaciones comerciales.
- Conservar inventarios JSON y CSV fuera de Git. Registrar fechas documentadas con su evidencia y distinguirlas de las fechas del sistema. SHA-256 permite verificar integridad. Valorar sellado de tiempo cualificado y copias cifradas independientes.
- Repetir las comprobaciones tras cualquier cambio de proveedor, fuentes, contenidos o permisos.

Referencias para revisión, sin asumir jurisdicción — [Propiedad intelectual en España](https://www.boe.es/buscar/act.php?id=BOE-A-1996-8930), [RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj/spa), [términos de GitHub](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) y [cabeceras de Pages](https://developers.cloudflare.com/pages/configuration/headers/).
