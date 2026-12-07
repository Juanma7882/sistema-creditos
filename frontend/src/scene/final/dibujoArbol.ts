/**
 * Árbol de Navidad dibujado con canvas 2D, inspirado en el pen "Christmas Tree 2026" de NANOUU
 * (codepen.io/antoniasymeonidou). Reescrito y simplificado para este proyecto.
 *
 * La idea: el árbol es un cono. Cada cosa (aguja, luz, adorno) vive en coordenadas del cono:
 *   h = altura (0 abajo, 1 arriba), a = ángulo alrededor del eje, r = distancia al eje (0 a 1).
 * En cada frame se gira el ángulo y se proyecta a la pantalla con una perspectiva simple.
 * Lo que queda "atrás" del eje se dibuja primero y más transparente: así se ve profundidad.
 *
 * El árbol "se arma" solo: tres cometas suben en espiral y cada cosa aparece cuando pasan cerca.
 */

const TAU = Math.PI * 2
const PISOS = 6 // escalones de ramas
const VUELTAS = 6 // vueltas de cada tira de luces
const TIRAS = 3
const ALTURA_TIRAS = 0.95
const DURACION_ARMADO = 10 // segundos

const azar = (min: number, max: number) => min + Math.random() * (max - min)
const elegir = <T>(lista: T[]): T => lista[Math.floor(Math.random() * lista.length)]
const limitar = (v: number) => Math.min(1, Math.max(0, v))
const suave = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2
// Pasa un poquito de 1 y vuelve: hace que las cosas "salten" al aparecer.
const rebote = (x: number) => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2

// Radio del árbol a cada altura: se achica hacia arriba y en cada piso se ensancha (forma de escalones).
function perfil(h: number) {
  const dentroDelPiso = (h * PISOS) % 1
  return (1 - h) * (0.76 + 0.24 * (1 - dentroDelPiso) ** 1.4)
}
const radioTira = (h: number) => (1 - h) * 0.95 + 0.015
const radioCinta = (h: number) => (1 - h) * 0.98 + 0.04

// En qué momento del armado (0 a 1) pasa una cometa cerca del punto (h, a).
function momentoDeAparicion(h: number, a: number) {
  const avance = h / ALTURA_TIRAS
  const anguloCometa = avance * VUELTAS * TAU
  let distancia = TAU
  for (let tira = 0; tira < TIRAS; tira++) {
    let d = (a - anguloCometa - (tira * TAU) / TIRAS) % TAU
    if (d < 0) d += TAU
    distancia = Math.min(distancia, d)
  }
  return avance + distancia / (VUELTAS * TAU)
}

// Colores: verdes del más oscuro (adentro) al más claro (afuera); luces cálidas como "r,g,b".
const VERDES = Array.from({ length: 10 }, (_, i) => `hsl(${148 - i * 2}, ${42 + i * 1.5}%, ${9 + i * 2.8}%)`)
const CREMA = '255,236,196'
const CALIDO = '255,196,112'
const AMBAR = '255,148,52'
const DORADO = '255,214,118'
const ROJO = '255,72,62'
const LILA = '216,180,254'
const COLORES_TIRA = [
  [CREMA, CALIDO],
  [DORADO, AMBAR],
  [ROJO, DORADO, LILA, AMBAR, CREMA],
]
const ADORNOS = [
  ['#ff8a8a', '#c4001f', '#3d000b'],
  ['#fff0b8', '#d9a520', '#4d3400'],
  ['#f5f3ff', '#c4b5fd', '#3b2a5c'],
]

// Un punto de luz difuminado, dibujado una vez por color y reutilizado (mucho más rápido que un degradé por luz).
const destellos = new Map<string, HTMLCanvasElement>()
function destello(rgb: string) {
  let lienzo = destellos.get(rgb)
  if (!lienzo) {
    lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 64
    const ctx = lienzo.getContext('2d')!
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.12, `rgba(${rgb},1)`)
    g.addColorStop(0.3, `rgba(${rgb},.42)`)
    g.addColorStop(0.6, `rgba(${rgb},.1)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    destellos.set(rgb, lienzo)
  }
  return lienzo
}

interface EnElCono {
  h: number
  a: number
  r: number
  aparece: number // momento del armado (0 a 1) en que aparece
  nacio: number // segundo en que apareció (-1 = todavía no)
}
interface Aguja extends EnElCono { largo: number; verde: number }
interface Luz extends EnElCono { color: string; tam: number; fase: number; velocidad: number }
interface Adorno extends EnElCono { tam: number; colores: string[] }
interface Chispa { x: number; y: number; vx: number; vy: number; vida: number }
interface Copo { x: number; y: number; tam: number; velocidad: number; fase: number }

function crearPiezas() {
  const agujas: Aguja[] = []
  const luces: Luz[] = []
  const adornos: Adorno[] = []

  // La raíz cuadrada reparte más agujas abajo, donde el árbol es más ancho.
  for (let i = 0; i < 3000; i++) {
    const h = (1 - Math.sqrt(Math.random())) * 0.98
    const a = azar(0, TAU)
    const profundidad = Math.sqrt(Math.random())
    agujas.push({
      h, a,
      r: perfil(h) * (0.4 + 0.6 * profundidad),
      largo: azar(7, 15) * (1 - h * 0.4),
      verde: Math.min(VERDES.length - 1, Math.floor(profundidad * VERDES.length * 0.75 + Math.random() * 3)),
      aparece: momentoDeAparicion(h, a),
      nacio: -1,
    })
  }

  // Tiras de luces en espiral: cada luz aparece justo cuando pasa su cometa.
  COLORES_TIRA.forEach((colores, tira) => {
    for (let i = 0; i < 120; i++) {
      const avance = i / 120
      const h = avance * ALTURA_TIRAS
      luces.push({
        h, a: avance * VUELTAS * TAU + (tira * TAU) / TIRAS, r: radioTira(h),
        color: colores[i % colores.length], tam: azar(22, 30) * (1 - h * 0.35),
        fase: azar(0, TAU), velocidad: azar(1.2, 3.2), aparece: avance, nacio: -1,
      })
    }
  })

  // Lucecitas sueltas entre las ramas
  for (let i = 0; i < 280; i++) {
    const h = (1 - Math.sqrt(Math.random())) * 0.92
    const a = azar(0, TAU)
    luces.push({
      h, a, r: perfil(h) * azar(0.7, 1),
      color: elegir([CREMA, CALIDO, DORADO, AMBAR, LILA]), tam: azar(10, 16),
      fase: azar(0, TAU), velocidad: azar(0.8, 2.5), aparece: momentoDeAparicion(h, a), nacio: -1,
    })
  }

  for (let i = 0; i < 34; i++) {
    const h = (1 - Math.sqrt(Math.random())) * 0.82 + 0.04
    const a = azar(0, TAU)
    adornos.push({
      h, a, r: perfil(h) * 0.96, tam: azar(7, 11) * (1 - h * 0.3),
      colores: elegir(ADORNOS), aparece: momentoDeAparicion(h, a) + 0.01, nacio: -1,
    })
  }
  return { agujas, luces, adornos }
}

export function crearArbol(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!

  // Medidas en píxeles CSS; se recalculan al cambiar el tamaño.
  let ancho = 0, alto = 0, centroX = 0, base = 0, altura = 0, radio = 0, unidad = 1
  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    ancho = canvas.clientWidth
    alto = canvas.clientHeight
    canvas.width = ancho * dpr
    canvas.height = alto * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    centroX = ancho / 2
    altura = Math.min(alto * 0.6, ancho * 1.05)
    base = alto * 0.86
    radio = altura * 0.37
    unidad = altura / 600 // todos los tamaños están pensados para un árbol de 600 px
  }

  let piezas = crearPiezas()
  let chispas: Chispa[] = []
  const estrellas = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.65, tam: azar(0.4, 1.3), fase: azar(0, TAU) }))
  const nieve: Copo[] = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), tam: azar(0.6, 2.8), velocidad: azar(14, 42), fase: azar(0, TAU) }))

  let giro = 0
  let velocidadGiro = 0.9
  let inicio = 0
  let anterior = 0
  let monoNacio = -1 // el moño aparece al terminar el armado
  let cuadro = 0
  let arrastrando = false
  let empujon = 0

  function proyectar(h: number, a: number, r: number) {
    const angulo = a + giro
    const x = Math.cos(angulo) * r * radio
    const z = Math.sin(angulo) * r * radio // z > 0 = detrás del eje
    const escala = (radio * 4.5) / (radio * 4.5 + z) // lo lejano se ve más chico
    return { x: centroX + x * escala, y: base - h * altura + z * 0.13, z, escala, angulo }
  }

  function dibujarFondo(t: number, brillo: number) {
    ctx.fillStyle = '#fff3dc'
    for (const e of estrellas) {
      ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t + e.fase))
      ctx.beginPath()
      ctx.arc(e.x * ancho, e.y * alto, e.tam, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    const halo = ctx.createRadialGradient(centroX, base - altura * 0.42, 0, centroX, base - altura * 0.42, altura * 0.75)
    halo.addColorStop(0, `rgba(255,160,70,${0.2 * brillo})`)
    halo.addColorStop(1, 'rgba(255,160,70,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, ancho, alto)

    // Piso nevado: un círculo aplastado con degradé
    ctx.save()
    ctx.translate(centroX, base + altura * 0.05)
    ctx.scale(1, 0.2)
    const piso = ctx.createRadialGradient(0, 0, 0, 0, 0, radio * 2.6)
    piso.addColorStop(0, 'rgba(235,238,255,.22)')
    piso.addColorStop(1, 'rgba(200,205,240,0)')
    ctx.fillStyle = piso
    ctx.beginPath()
    ctx.arc(0, 0, radio * 2.6, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function dibujarTronco(t: number) {
    const k = rebote(limitar((t - inicio) / 0.7))
    if (k <= 0) return
    const w = radio * 0.2
    const g = ctx.createLinearGradient(centroX - w / 2, 0, centroX + w / 2, 0)
    g.addColorStop(0, '#2a150b')
    g.addColorStop(0.45, '#6b3d22')
    g.addColorStop(1, '#2a150b')
    ctx.fillStyle = g
    ctx.fillRect(centroX - w / 2, base - altura * 0.03, w, altura * 0.085 * k)
  }

  function dibujarAgujas(t: number, atras: boolean) {
    // Un Path2D por tono de verde: un solo stroke por color en vez de 3000 trazos sueltos.
    const caminos = VERDES.map(() => new Path2D())
    for (const ag of piezas.agujas) {
      if (ag.nacio < 0) continue
      const p = proyectar(ag.h, ag.a, ag.r)
      if (p.z > 0 !== atras) continue
      const largo = ag.largo * unidad * rebote(limitar((t - ag.nacio) / 0.45)) * p.escala
      caminos[ag.verde].moveTo(p.x, p.y)
      caminos[ag.verde].lineTo(p.x + Math.cos(p.angulo) * largo * 0.8, p.y + largo * 0.45)
    }
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(1.2, 2.1 * unidad)
    ctx.globalAlpha = atras ? 0.5 : 1
    caminos.forEach((camino, i) => {
      ctx.strokeStyle = VERDES[i]
      ctx.stroke(camino)
    })
    ctx.globalAlpha = 1
  }

  // Silueta oscura semitransparente entre lo de atrás y lo de adelante: el árbol se ve "lleno".
  function dibujarCuerpo(armado: number) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, base - Math.min(1, armado * ALTURA_TIRAS) * altura, ancho, alto)
    ctx.clip()
    ctx.beginPath()
    for (let h = 0; h <= 1; h += 0.01) ctx.lineTo(centroX - perfil(h) * radio * 0.9, base - h * altura)
    for (let h = 1; h >= 0; h -= 0.01) ctx.lineTo(centroX + perfil(h) * radio * 0.9, base - h * altura)
    ctx.closePath()
    ctx.fillStyle = 'rgba(8,34,20,.78)'
    ctx.fill()
    ctx.restore()
  }

  function dibujarLuces(t: number, atras: boolean) {
    ctx.globalCompositeOperation = 'lighter' // las luces se suman: donde se juntan, brillan más
    for (const luz of piezas.luces) {
      if (luz.nacio < 0) continue
      const p = proyectar(luz.h, luz.a, luz.r)
      if (p.z > 0 !== atras) continue
      const k = limitar((t - luz.nacio) / 0.5)
      const titila = 0.5 + 0.5 * Math.sin(t * luz.velocidad + luz.fase)
      const tam = luz.tam * unidad * p.escala * rebote(k) * (1 + (1 - k) * 1.2) * (0.85 + 0.3 * titila)
      ctx.globalAlpha = (atras ? 0.38 : 1) * (0.55 + 0.45 * titila)
      ctx.drawImage(destello(luz.color), p.x - tam / 2, p.y - tam / 2, tam, tam)
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  function dibujarAdornos(t: number) {
    for (const ad of piezas.adornos) {
      if (ad.nacio < 0) continue
      const p = proyectar(ad.h, ad.a, ad.r)
      if (p.z > 0) continue // los de atrás quedan tapados por el cuerpo
      const r = ad.tam * unidad * p.escala * rebote(limitar((t - ad.nacio) / 0.5))
      if (r <= 0.3) continue
      const y = p.y + r * 0.6
      ctx.fillStyle = '#c9a24a'
      ctx.fillRect(p.x - r * 0.25, y - r * 1.25, r * 0.5, r * 0.35) // ganchito
      const g = ctx.createRadialGradient(p.x - r * 0.35, y - r * 0.35, r * 0.05, p.x, y, r)
      g.addColorStop(0, ad.colores[0])
      g.addColorStop(0.45, ad.colores[1])
      g.addColorStop(1, ad.colores[2])
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(p.x, y, r, 0, TAU)
      ctx.fill()
    }
  }

  // Cinta roja: dos bandas que bajan en espiral desde la punta. Más clara del lado de la luz.
  function dibujarCinta(t: number, atras: boolean) {
    if (monoNacio < 0) return
    const avance = 1 - (1 - limitar((t - monoNacio - 0.35) / 2.8)) ** 3
    const segmentos = Math.round(150 * avance)
    for (const lado of [0, 1]) {
      let previo: { arriba: ReturnType<typeof proyectar>; abajo: ReturnType<typeof proyectar> } | null = null
      for (let i = 0; i <= segmentos; i++) {
        const u = i / 150
        const h = 0.975 - u * 0.9
        const a = lado * Math.PI - u * 1.6 * TAU
        const ondita = 0.012 * Math.sin(u * 26 + t * 1.5 + lado)
        const ancho = 0.034 * Math.min(1, u / 0.04) // nace finita en el nudo
        const actual = {
          arriba: proyectar(h, a, radioCinta(h) + ondita),
          abajo: proyectar(h - ancho, a, radioCinta(h - ancho) + ondita),
        }
        if (previo && previo.arriba.z + actual.arriba.z > 0 === atras) {
          const luz = Math.max(0, -Math.cos(actual.arriba.angulo) * 0.55 - Math.sin(actual.arriba.angulo) * 0.83)
          const tono = 0.22 + 0.78 * luz
          ctx.fillStyle = `rgb(${70 + 165 * tono | 0},${2 + 20 * tono | 0},${12 + 30 * tono | 0})`
          ctx.globalAlpha = atras ? 0.55 : 1
          ctx.beginPath()
          ctx.moveTo(previo.arriba.x, previo.arriba.y)
          ctx.lineTo(actual.arriba.x, actual.arriba.y)
          ctx.lineTo(actual.abajo.x, actual.abajo.y)
          ctx.lineTo(previo.abajo.x, previo.abajo.y)
          ctx.fill()
        }
        previo = actual
      }
    }
    ctx.globalAlpha = 1
  }

  function rasoRojo(x0: number, y0: number, x1: number, y1: number, oscuro: boolean) {
    const tonos = oscuro ? ['#2a0005', '#6e0613', '#a8132a', '#220004'] : ['#3d0008', '#9c0c21', '#f0566a', '#4a010c']
    const g = ctx.createLinearGradient(x0, y0, x1, y1)
    tonos.forEach((c, i) => g.addColorStop(i / (tonos.length - 1), c))
    return g
  }

  function lazo(angulo: number, largo: number, grosor: number, oscuro: boolean) {
    ctx.save()
    ctx.rotate(angulo)
    ctx.beginPath()
    ctx.moveTo(0, -grosor * 0.22)
    ctx.bezierCurveTo(-largo * 0.35, -grosor * 1.15, -largo * 0.95, -grosor * 1.2, -largo, -grosor * 0.1)
    ctx.bezierCurveTo(-largo * 1.02, grosor * 0.9, -largo * 0.42, grosor * 0.95, 0, grosor * 0.22)
    ctx.closePath()
    ctx.fillStyle = rasoRojo(0, -grosor, 0, grosor, oscuro)
    ctx.fill()
    ctx.restore()
  }

  function dibujarMono(t: number) {
    if (monoNacio < 0) return
    const k = 1 - (1 - limitar((t - monoNacio) / 0.9)) ** 3
    const escala = unidad * 0.82 * (0.6 + 0.4 * k)
    ctx.save()
    ctx.globalAlpha = k
    ctx.translate(centroX, base - altura * 0.985)
    ctx.rotate(Math.sin(t * 1.1) * 0.02) // se mece apenas
    ctx.scale(escala, escala)
    for (const lado of [1, -1]) {
      ctx.save()
      ctx.scale(lado, 1) // dibuja un lado y lo espeja para el otro
      lazo(0.62, 72, 25, true)
      lazo(0.14, 62, 23, false)
      ctx.restore()
    }
    ctx.fillStyle = rasoRojo(-15, 0, 15, 0, false)
    ctx.beginPath()
    ctx.ellipse(0, 0, 14, 16, 0, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function dibujarCometas(armado: number) {
    ctx.globalCompositeOperation = 'lighter'
    for (let tira = 0; tira < TIRAS; tira++) {
      for (let k = 0; k < 26; k++) {
        const avance = Math.min(1, armado) - k * 0.0032 // la cola queda un poco atrás de la cabeza
        if (avance < 0) break
        const h = avance * ALTURA_TIRAS
        const p = proyectar(h, avance * VUELTAS * TAU + (tira * TAU) / TIRAS, radioTira(h))
        const tam = (46 - k * 1.5) * unidad * p.escala
        ctx.globalAlpha = (1 - k / 26) * (p.z > 0 ? 0.45 : 1)
        ctx.drawImage(destello(k === 0 ? CREMA : DORADO), p.x - tam / 2, p.y - tam / 2, tam, tam)
        if (k === 0) lanzarChispas(p.x, p.y, 2, 60)
      }
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  function lanzarChispas(x: number, y: number, cantidad: number, fuerza: number) {
    for (let i = 0; i < cantidad; i++) {
      const angulo = azar(0, TAU)
      const v = azar(0.3, 1) * fuerza * unidad
      chispas.push({ x, y, vx: Math.cos(angulo) * v, vy: Math.sin(angulo) * v - 30 * unidad, vida: azar(0.5, 1.4) })
    }
  }

  function dibujarChispas(dt: number) {
    ctx.globalCompositeOperation = 'lighter'
    chispas = chispas.filter((c) => (c.vida -= dt) > 0)
    for (const c of chispas) {
      c.vy += 55 * unidad * dt // gravedad
      c.x += c.vx * dt
      c.y += c.vy * dt
      const tam = 10 * unidad * (0.3 + c.vida)
      ctx.globalAlpha = Math.min(1, c.vida)
      ctx.drawImage(destello(DORADO), c.x - tam / 2, c.y - tam / 2, tam, tam)
    }
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }

  function dibujarNieve(t: number, dt: number) {
    ctx.fillStyle = '#ffffff'
    for (const c of nieve) {
      c.y += (c.velocidad * dt) / alto
      c.x += Math.sin(t * 0.6 + c.fase) * 0.00025
      if (c.y > 1.02) {
        c.y = -0.02
        c.x = Math.random()
      }
      ctx.globalAlpha = 0.25 + c.tam * 0.18
      ctx.beginPath()
      ctx.arc(c.x * ancho, c.y * alto, c.tam, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  function dibujar() {
    const t = performance.now() / 1000
    const dt = Math.min(0.05, t - anterior)
    anterior = t

    const progresoArmado = limitar((t - inicio) / DURACION_ARMADO)
    const armado = progresoArmado >= 1 ? 2 : suave(progresoArmado) * 1.06

    // Gira rápido mientras se arma y después más lento; al soltar el arrastre, sigue por inercia.
    velocidadGiro += ((progresoArmado < 1 ? 0.9 : 0.3) - velocidadGiro) * dt * 0.8
    if (!arrastrando) {
      giro += velocidadGiro * dt + empujon
      empujon *= 0.93
    }

    for (const lista of [piezas.agujas, piezas.luces, piezas.adornos]) {
      for (const pieza of lista) if (pieza.nacio < 0 && armado >= pieza.aparece) pieza.nacio = t
    }
    if (progresoArmado >= 1 && monoNacio < 0) {
      monoNacio = t
      lanzarChispas(centroX, base - altura, 60, 190)
    }

    ctx.clearRect(0, 0, ancho, alto)
    dibujarFondo(t, Math.min(1, armado))
    dibujarTronco(t)
    dibujarCinta(t, true)
    dibujarAgujas(t, true)
    dibujarLuces(t, true)
    dibujarCuerpo(armado)
    dibujarAgujas(t, false)
    dibujarAdornos(t)
    dibujarLuces(t, false)
    dibujarCinta(t, false)
    if (progresoArmado < 1) dibujarCometas(armado)
    dibujarChispas(dt)
    dibujarMono(t)
    dibujarNieve(t, dt)

    cuadro = requestAnimationFrame(dibujar)
  }

  /** Arma el árbol desde cero (al entrar a la pantalla o al hacer clic). */
  function reconstruir() {
    piezas = crearPiezas()
    chispas = []
    monoNacio = -1
    inicio = performance.now() / 1000
  }

  // Arrastrar con el mouse o el dedo lo hace girar; un clic sin arrastre lo vuelve a armar.
  let ultimoX = 0
  let xInicial = 0
  function alApretar(e: PointerEvent) {
    arrastrando = true
    ultimoX = xInicial = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  function alMover(e: PointerEvent) {
    if (!arrastrando) return
    empujon = (e.clientX - ultimoX) * 0.008
    giro += empujon
    ultimoX = e.clientX
  }
  function alSoltar(e: PointerEvent) {
    arrastrando = false
    if (Math.abs(e.clientX - xInicial) < 5) reconstruir()
  }

  return {
    iniciar() {
      medir()
      reconstruir()
      anterior = performance.now() / 1000
      window.addEventListener('resize', medir)
      canvas.addEventListener('pointerdown', alApretar)
      canvas.addEventListener('pointermove', alMover)
      canvas.addEventListener('pointerup', alSoltar)
      cuadro = requestAnimationFrame(dibujar)
    },
    detener() {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('resize', medir)
      canvas.removeEventListener('pointerdown', alApretar)
      canvas.removeEventListener('pointermove', alMover)
      canvas.removeEventListener('pointerup', alSoltar)
    },
  }
}
