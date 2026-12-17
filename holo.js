// Holo visita los dos gráficos y la computadora de la imagen de portada.
(() => {
  const dock = document.querySelector('#companion')
  const robot = dock.querySelector('.robot')
  const toggle = dock.querySelector('.motion')
  const modal = document.querySelector('dialog')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = false
  try { paused = localStorage.getItem('holonet-pause') === 'yes' } catch {}
  let timer, lastVisit
  const active = () => !paused && !reduced.matches && !document.hidden && !modal.open

  function home(delay = 10000 + Math.random()*8000) {
    clearTimeout(timer)
    dock.classList.remove('reading')
    robot.style.transform = ''
    if (active()) timer = setTimeout(visit, delay)
  }

  function visit() {
    if (!active() || robot.matches(':hover,:focus-visible')) return home()
    const origin = dock.getBoundingClientRect()
    const size = origin.width
    const image = document.querySelector('.art')
    if (!image?.naturalWidth) return home(4000)
    const r = image.getBoundingClientRect()
    const style = getComputedStyle(image)
    // Coordenadas de los dos gráficos y la notebook en la imagen original.
    const stops = [
      {id:'barras',x:.365,y:.195},
      {id:'circular',x:.565,y:.26},
      {id:'computadora',x:.50,y:.76}
    ]
    const scale = style.objectFit === 'cover'
      ? Math.max(r.width/image.naturalWidth,r.height/image.naturalHeight)
      : style.objectFit === 'contain'
        ? Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight)
        : null
    const width = scale === null ? r.width : image.naturalWidth*scale
    const height = scale === null ? r.height : image.naturalHeight*scale
    const [horizontal = '50%',vertical = '50%'] = style.objectPosition.split(' ')
    const offset = (position,space) => {
      if (position === 'left' || position === 'top') return 0
      if (position === 'right' || position === 'bottom') return space
      if (position === 'center') return space/2
      return position.endsWith('%') ? space*parseFloat(position)/100 : parseFloat(position)||0
    }
    const left = r.left+offset(horizontal,r.width-width)
    const top = r.top+offset(vertical,r.height-height)
    const points = stops.map(stop => ({
      id:stop.id,
      x:left+stop.x*width-size/2,
      y:top+stop.y*height-size/2
    })).filter(({x,y}) => x>=r.left && x+size<=r.right && y>=r.top && y+size<=r.bottom)
    const obstacles = [...document.querySelectorAll('a,button,input,h1,h2,p,.steps,.panel,.packing,.detail')].filter(el=>!dock.contains(el)).map(el=>el.getBoundingClientRect())
    const options = points.filter(({x,y}) =>
      x>6 && x+size<innerWidth-6 && y>8 && y+size<innerHeight-10 &&
      Math.hypot(x-origin.left,y-origin.top)>100 &&
      !obstacles.some(r=>r.right>x && r.left<x+size && r.bottom>y && r.top<y+size))
    if (!options.length) return home(4000)
    // Elegir otro de los tres destinos en cada visita.
    const different = options.filter(point => point.id !== lastVisit?.id)
    const destinations = different.length ? different : options
    const pick = destinations[Math.floor(Math.random()*destinations.length)]
    lastVisit = pick
    robot.style.transform = 'translate('+(pick.x-origin.left)+'px,'+(pick.y-origin.top)+'px)'
    timer = setTimeout(()=>{
      dock.classList.add('reading')
      timer = setTimeout(()=>home(),3000)
    },1450)
  }
  function update() {
    dock.classList.toggle('active',active())
    toggle.textContent = paused ? '▶' : '❚❚'
    toggle.title = paused ? 'Activar movimiento de Holo' : 'Pausar movimiento de Holo'
    toggle.setAttribute('aria-label',toggle.title)
    home(4500)
  }
  toggle.onclick = () => {
    paused = !paused
    try { localStorage.setItem('holonet-pause',paused?'yes':'no') } catch {}
    update()
  }
  new MutationObserver(update).observe(modal,{attributes:true,attributeFilter:['open']})
  reduced.addEventListener('change',update)
  document.addEventListener('visibilitychange',update)
  window.addEventListener('resize',update)
  window.addEventListener('scroll',()=>home(3200+Math.random()*2400),{passive:true})
  update()
})()
