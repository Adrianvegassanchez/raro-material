;(() => {
  const dialog = q('.dialog')
  belt.innerHTML = (
    '<div>' +
    ['Cine', 'Música', 'Historia', 'Mix!']
      .map(
        (topic, i) =>
          '<img src="arte/timbo/' + ['rayo', 'flor', 'reina', 'rombo'][i] + '.svg" alt="">' + topic,
      )
      .join('') +
    '</div>'
  ).repeat(7)
  const duet = q('.duet')
  q('.stage').addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || lessMotion.matches) return
    duet.style.setProperty('--x', (event.clientX / innerWidth - 0.5) * 12 + 'px')
    duet.style.setProperty('--y', (event.clientY / innerHeight - 0.5) * 10 + 'px')
  })
  q('.stage').addEventListener('pointerleave', () => duet.removeAttribute('style'))
  // Tres muestras del catálogo de TIMBO! El año se enseña solo al contestar.
  const cards = [
    {
      type: 'Cine',
      name: 'Toy Story',
      question: 'Pixar estrena<br>Toy Story',
      year: 1995,
      anchors: [
        [1994, 'El rey león'],
        [1997, 'Titanic'],
      ],
    },
    {
      type: 'Historia',
      name: 'iPhone',
      question: 'Se presenta<br>el primer iPhone',
      year: 2007,
      anchors: [
        [2001, 'Primer iPod'],
        [2005, 'Primer vídeo en YouTube'],
      ],
    },
    {
      type: 'Música',
      name: 'Thriller',
      question: 'Michael Jackson<br>publica Thriller',
      year: 1982,
      anchors: [
        [1991, 'Nevermind'],
        [1995, 'Toy Story'],
      ],
    },
  ]
  const active = q('#active'),
    next = q('#next'),
    slots = Array.from(document.querySelectorAll('.slot')),
    anchors = Array.from(document.querySelectorAll('.anchor'))
  const positions = ['Antes', 'Entre', 'Después']
  let round = 0,
    solved = false,
    drag = null
  const animate = (el, frames, options) => {
    if (!lessMotion.matches) el.animate(frames, options)
  }
  function deal() {
    const card = cards[round]
    solved = false
    q('#category').textContent = card.type
    q('#serial').textContent = '0' + (round + 1) + ' / 03'
    q('#cardTitle').innerHTML = card.question
    q('.think').src = 'arte/timbo/pensando.webp'
    q('#cue').textContent = 'Elige un hueco'
    q('#announcement').textContent = active.innerText
    active.classList.remove('placed')
    q('.keys').hidden = false
    next.hidden = true
    anchors.forEach((el, i) => {
      el.querySelector('b').textContent = card.anchors[i][0]
      el.querySelector('span').textContent = card.anchors[i][1]
    })
    slots.forEach((btn, i) => {
      btn.disabled = false
      btn.className = 'slot'
      btn.innerHTML = icon('plus') + '<span>' + positions[i] + '</span>'
      const y = card.anchors
      btn.setAttribute(
        'aria-label',
        ['Antes de ' + y[0][0], 'Entre ' + y[0][0] + ' y ' + y[1][0], 'Después de ' + y[1][0]][i],
      )
    })
    animate(
      active,
      [
        { transform: 'translate(18%,-18%) rotate(18deg)', opacity: 0.25 },
        { transform: 'rotate(-8deg)', opacity: 1 },
      ],
      { duration: 420, easing: 'cubic-bezier(.15,.83,.3,1.15)' },
    )
  }
  function answer(index) {
    if (solved || drag) return
    const card = cards[round],
      place = card.anchors.filter((a) => a[0] < card.year).length
    const win = index === place
    solved = true
    active.classList.add('placed')
    slots.forEach((slot, i) => {
      slot.disabled = true
      slot.removeAttribute('aria-label')
      if (i === place) {
        slot.classList.add('correct')
        slot.innerHTML = '<b>' + card.year + '</b><span class="result-name">✓ ' + card.name + '</span>'
        animate(
          slot,
          [{ transform: 'scale(.7) rotate(-5deg)' }, { transform: 'scale(1.05)' }, { transform: 'none' }],
          { duration: 380 },
        )
      } else if (i === index) {
        slot.classList.add('incorrect')
        slot.innerHTML = '<span>× Aquí no</span>'
      }
    })
    q('.think').src = 'arte/timbo/' + (win ? 'acierto' : 'fallo') + '.webp'
    animate(q('.think'), [{ transform: 'rotate(4deg) scale(.8)' }, { transform: 'rotate(18deg)' }], {
      duration: 330,
    })
    q('#cue').textContent =
      (win ? '¡Acierto! ' : 'Era ') + positions[place].toLowerCase() + ' · ' + card.year
    q('#announcement').textContent =
      (win ? 'Has acertado. ' : 'Casi. ') + card.name + ', ' + card.year + '. ' + positions[place] + '.'
    q('.keys').hidden = true
    next.innerHTML =
      round === cards.length - 1 ? 'Repetir ' + icon('restart') : 'Otra carta ' + icon('arrow')
    next.hidden = false
    next.focus({ preventScroll: true })
  }
  next.onclick = () => {
    round = (round + 1) % cards.length
    deal()
    slots[0].focus({ preventScroll: true })
  }
  slots.forEach((slot, i) => (slot.onclick = () => answer(i)))
  document.addEventListener('keydown', (e) => {
    if (dialog.open || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (e.key === 'Escape' && drag) endDrag()
    if (drag || !/^[123]$/.test(e.key)) return
    const lane = q('.lane').getBoundingClientRect()
    const center = lane.top + lane.height / 2
    if (center < innerHeight && center > 0) answer(Number(e.key) - 1)
  })
  function slotAt(x, y) {
    return slots.findIndex((slot) => {
      const r = slot.getBoundingClientRect()
      return x >= r.left && x <= r.right && y >= r.top - 5 && y <= r.bottom + 5
    })
  }
  function endDrag() {
    if (drag) cancelAnimationFrame(drag.frame)
    active.classList.remove('dragging')
    slots.forEach((slot) => slot.classList.remove('highlight'))
    if (drag && active.hasPointerCapture(drag.id)) active.releasePointerCapture(drag.id)
    drag = null
  }
  active.onpointerdown = (e) => {
    if (solved || drag || e.button !== 0) return
    active.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, scroll: scrollY }
  }
  function moveCard() {
    const x = drag.clientX - drag.x,
      y = drag.clientY - drag.y + scrollY - drag.scroll
    active.style.setProperty('--dragX', x + 'px')
    active.style.setProperty('--dragY', y + 'px')
    const i = slotAt(drag.clientX, drag.clientY)
    slots.forEach((s, j) => s.classList.toggle('highlight', i === j))
    // Deja alcanzar los huecos al arrastrar desde una pantalla baja.
    const hidden = q('.lane').getBoundingClientRect().bottom + 18 - innerHeight
    if (drag.clientY > innerHeight - 65 && hidden > 1) {
      window.scrollBy({ top: Math.min(hidden, 12), behavior: 'instant' })
      drag.frame = requestAnimationFrame(moveCard)
    }
  }
  active.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    if (!active.classList.contains('dragging')) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return
      active.getAnimations().forEach((animation) => animation.cancel())
      active.classList.add('dragging')
    }
    drag.clientX = e.clientX
    drag.clientY = e.clientY
    cancelAnimationFrame(drag.frame)
    moveCard()
  }
  active.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const i = slotAt(e.clientX, e.clientY)
    endDrag()
    if (i >= 0) answer(i)
  }
  active.onpointercancel = endDrag
  active.onlostpointercapture = () => {
    if (drag) endDrag()
  }
  deal()
})()
