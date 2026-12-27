// Si la conexión se interrumpe, la miniatura ya está en la página.
for (const img of document.querySelectorAll('.cover img[data-reserva]')) {
  const recover = () => {
    img.removeEventListener('error', recover);
    // Evita que WebKit pida el PNG original al retirar la fuente WebP.
    img.src = img.dataset.reserva;
    img.closest('picture').querySelector('source')?.remove();
    img.removeAttribute('data-reserva');
  };
  img.addEventListener('error', recover, {once:true});
  if (img.complete && !img.naturalWidth) recover();
}
const $ = selector => document.querySelector(selector);
const links = [...document.querySelectorAll('#menu a')];
function locationMarker() {
  const section = links.findLast(link => $(link.hash).getBoundingClientRect().top < innerHeight*.33);
  const end = scrollY+innerHeight >= document.documentElement.scrollHeight-4;
  const active = end ? links.at(-1) : section || links[0];
  if(active.hasAttribute('aria-current')) return;
  for (const link of links) link.removeAttribute('aria-current');
  active.setAttribute('aria-current','location');
}
window.addEventListener('scroll',locationMarker,{passive:true});
locationMarker();

const views = [...document.querySelectorAll('.switch button')];
views.forEach((b,index) => b.onclick = () => {
  views.forEach(btn=>btn.setAttribute('aria-pressed',b===btn));
  $('#catalogo').classList.toggle('rows',index===1);
});

const details = {
  fierro:{
    note:[
      'De lejos, la camioneta más icónica de la CDMX. De cerca, tu marcador. Cada aparato que recoges se queda a la vista, encima de los demás.',
      'En una esquina puedes ir por otros 120 kilos o tomar el carril que te permite amarrar la carga. Con la caja vacía es fácil elegir. Con un ropero haciendo equilibrios encima de dos lavadoras, ya te lo piensas.',
      'Al final de la ruta te enseñamos el segundo exacto en que se cayó parte de la pila. Si al leerlo piensas «ahí tenía que haber girado», ya tienes un plan para la siguiente vuelta.'
    ]
  },
  vigilia:{
    note:[
      'Para apagar una luz basta con tocar un interruptor. Para volver a encenderla en este juego, hay que estar dispuesto a descubrir qué ha cambiado.',
      'Al principio de cada vigilia puedes estudiar la sala. El reloj de verdad es la cera. Puedes tardar todo lo que quieras en prepararte, pero una vez que empieza el turno, mirar un poco más tiene un precio.',
      'Al entrar en la sala, la oscuridad dura un segundo. Al volver la luz, alguien parece estar demasiado cerca. La primera vez que desconfías de tu propio recuerdo, la sala ya hizo su trabajo.'
    ]
  },
  timbo:{
    note:[
      'Pongamos que en una mesa hay ocho personas y una sola sabe la fecha exacta de cada estreno. ¿Cómo hacemos para que las otras siete quieran jugar otra vez?',
      'En TIMBO! basta con acertar el orden. Para colocar una película entre otras dos puedes recordar dónde vivías entonces, qué música escuchabas o quién te llevó al cine. A veces funciona.',
      'En Mecha corta añadimos una última decisión. Una vez que aciertas, tienes que pasar la bomba. Ahí se termina la clase de historia y empieza la discusión familiar.'
    ]
  }
};
const dialog = $('dialog');
const panel = $('#detail');
function showNote(id) {
  const card = $('#'+id);
  const d = details[id];
  const journal = $('[data-note="'+id+'"]');
  const title = journal.querySelector('strong').textContent;
  const meta = 'Las Tantas · '+journal.querySelector('span').textContent;
  const url={timbo:'https://timboapp.pages.dev/',vigilia:'https://when-the-lights-die.pages.dev/'}[id];
  const play=document.createElement(url?'a':'span');
  if(url){
    play.href=url;
    play.className='cta';
    play.textContent='Jugar a '+card.querySelector('.cover img').alt+' ↗';
    play.target='_blank';
    play.rel='noopener';
  } else {
    play.className='soon';
    play.textContent='Próximamente';
  }
  panel.replaceChildren();
  for (const [tag,copy] of [['p',meta],['h2',title],...d.note.map(p=>['p',p])]) {
    const node = document.createElement(tag);
    node.textContent=copy;
    if(tag==='h2') node.id='dialog-name';
    if(copy===meta) node.className='label';
    panel.append(node);
  }
  const page = card.querySelector('.sheet').cloneNode(true);
  page.className='inline';
  page.textContent='Ver ficha del juego →';
  panel.append(play,page);
  dialog.showModal();
  dialog.scrollTop=0;
}
document.querySelectorAll('[data-note]').forEach(button => {
  button.onclick = () => showNote(button.dataset.note);
});
function openLinkedNote() {
  const match = /^#nota-(fierro|vigilia|timbo)$/.exec(location.hash);
  if (!match) return;
  $('#las-tantas').scrollIntoView({behavior:'instant'});
  showNote(match[1]);
}
window.addEventListener('hashchange',openLinkedNote);
openLinkedNote();
dialog.addEventListener('close',()=>{
  if (location.hash.startsWith('#nota-')) history.replaceState(null,'','#las-tantas');
});
$('.close').onclick = () => dialog.close();
dialog.onclick = e => {
  const r = dialog.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
};
