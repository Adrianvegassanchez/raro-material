;(() => {
  const trial = q('.trial')
  const positions = ['Izquierda', 'Centro', 'Derecha']
  const arches = Array.from(trial.querySelectorAll('.arch'))
  const action = q('#action')
  const compare = q('#compare')
  const rule = q('#rule')
  const study = rule.textContent
  const phase = q('#phase')
  const announcement = document.createElement('span')
  announcement.className = 'sr'
  announcement.setAttribute('role', 'status')
  rule.after(announcement)
  const dialog = q('.viewer')
  const banner = belt.firstElementChild
  for (let i = 0; i < 5; i++) belt.append(banner.cloneNode(true))

  // Coordenadas de las seis siluetas de la lámina del kit, de izquierda a derecha.
  const figures = [
    { name: 'Cabeza inclinada', x: 20, w: 198 },
    { name: 'Pelo recogido', x: 260, w: 218 },
    { name: 'Abrigo ancho', x: 494, w: 268 },
    { name: 'Abrigo en diagonal', x: 807, w: 205 },
    { name: 'Sombrero', x: 1046, w: 230 },
    { name: 'Chaqueta corta', x: 1302, w: 222 },
  ]
  // Cada distancia es el número de pasos hasta la mesa antes del apagón.
  const rounds = [
    { profiles: [4, 0, 1], steps: [4, 5, 4], moved: 1 },
    { profiles: [2, 5, 3], steps: [4, 3, 5], moved: 0 },
    { profiles: [1, 4, 0], steps: [3, 5, 4], moved: 2 },
  ]
  let turn = 0
  let before = true
  const current = () => rounds[turn]
  function displayPositions(initial) {
    before = initial
    const { profiles, steps, moved } = current()
    const distances = steps.map((s, i) => s - (!initial && moved === i ? 1 : 0))
    arches.forEach((arch, i) => {
      const person = figures[profiles[i]]
      const silhouette = arch.querySelector('.figure')
      silhouette.style.setProperty('--width', (person.w / 1024) * 100 + '%')
      silhouette.style.setProperty('--sheet', (1536 / person.w) * 100 + '%')
      silhouette.style.setProperty('--offset', (person.x / (1536 - person.w)) * 100 + '%')
      const distance = distances[i]
      silhouette.style.setProperty('--distance', distance)
      arch.querySelector('.distance').textContent =
        '. ' + person.name + ', a ' + distance + ' pasos de la mesa.'
    })
    announcement.textContent = arches
      .map((arch, i) => positions[i] + arch.querySelector('.distance').textContent)
      .join(' ')
    phase.textContent = initial ? 'Antes del apagón' : 'Al volver la luz'
  }
  function prepare() {
    trial.dataset.phase = 'study'
    q('#round').textContent = '0' + (turn + 1) + ' / 03'
    rule.textContent = study
    compare.hidden = true
    action.disabled = false
    action.innerHTML = 'Apagar la luz ' + icon('down')
    arches.forEach((arch) => {
      arch.disabled = true
      arch.classList.remove('moved', 'miss')
    })
    displayPositions(true)
  }
  function blackout() {
    trial.dataset.phase = 'dark'
    rule.textContent = 'Se ha apagado la luz. Alguien acaba de dar un paso.'
    action.disabled = true
    phase.textContent = 'A oscuras'
    setTimeout(() => {
      displayPositions(false)
      trial.dataset.phase = 'choose'
      rule.textContent = '¿Quién está más cerca de la mesa que antes? Toca una figura o pulsa 1, 2 o 3.'
      action.innerHTML = 'Volver a mirar ' + icon('restart')
      action.disabled = false
      arches.forEach((arch) => (arch.disabled = false))
      if (
        !dialog.open &&
        trial.getBoundingClientRect().bottom > 0 &&
        trial.getBoundingClientRect().top < innerHeight
      ) {
        arches[0].focus({ preventScroll: true })
      }
    }, 1000)
  }
  function choose(i) {
    if (trial.dataset.phase !== 'choose') return
    const { moved, profiles } = current()
    trial.dataset.phase = 'result'
    arches.forEach((a) => (a.disabled = true))
    arches[moved].classList.add('moved')
    const correct = i === moved
    if (!correct) arches[i].classList.add('miss')
    const clue = figures[profiles[moved]].name.toLowerCase()
    const side = ['de la izquierda', 'del centro', 'de la derecha'][moved]
    rule.textContent =
      (correct ? 'Lo viste. ' : 'Se te escapó. ') +
      'La figura ' +
      side +
      ' (' +
      clue +
      ') dio un paso. Compara dónde estaban sus pies.'
    action.innerHTML =
      turn === rounds.length - 1 ? 'Repetir ' + icon('restart') : 'Otra fila ' + icon('arrow')
    action.disabled = false
    compare.textContent = 'Ver antes'
    compare.hidden = false
    action.focus({ preventScroll: true })
  }
  action.addEventListener('click', () => {
    if (trial.dataset.phase === 'study') blackout()
    else if (trial.dataset.phase === 'choose') prepare()
    else if (trial.dataset.phase === 'result') {
      turn = (turn + 1) % rounds.length
      prepare()
    }
  })
  compare.addEventListener('click', () => {
    displayPositions(!before)
    compare.textContent = before ? 'Ver después' : 'Ver antes'
  })
  arches.forEach((arch, i) => arch.addEventListener('click', () => choose(i)))
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || dialog.open || event.repeat) return
    const { top, bottom } = trial.getBoundingClientRect()
    if (/^[123]$/.test(event.key) && top < innerHeight && bottom > 0) choose(Number(event.key) - 1)
  })
  prepare()
})()
