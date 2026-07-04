import { Perlin } from './perlin.js'

const CHARS = {
  dense: '@%#*+=-:. ',
  noise: ' .:-=+*#%@',
  block: '█▓▒░ ',
  binary: '01',
}

class Star {
  constructor(w, h) {
    this.reset(w, h, true)
  }
  reset(w, h, init = false) {
    this.x = Math.random() * w
    this.y = Math.random() * h
    this.z = init ? Math.random() * 3 + 0.5 : 3
    this.speed = 0.005 + Math.random() * 0.015
    this.char = CHARS.dense[Math.floor(Math.random() * 4)]
    this.brightness = 0.3 + Math.random() * 0.7
  }
  update(w, h) {
    this.z -= this.speed
    if (this.z <= 0.1) this.reset(w, h)
    this.x += (Math.random() - 0.5) * 0.3
    this.y += (Math.random() - 0.5) * 0.3
  }
}

export class AsciiEngine {
  constructor(canvas, opts = {}) {
    this.cv = canvas
    this.ctx = canvas.getContext('2d')
    this.perlin = new Perlin(opts.seed ?? Date.now())
    this.noiseScale = opts.noiseScale ?? 0.02
    this.noiseSpeed = opts.noiseSpeed ?? 0.15
    this.charWidth = opts.charWidth ?? 7
    this.charHeight = opts.charHeight ?? 12
    this.mouseX = -999
    this.mouseY = -999
    this.mouseInfluence = opts.mouseInfluence ?? 30
    this.displacement = opts.displacement ?? 3
    this.time = 0
    this.frameId = null
    this.showStars = opts.showStars ?? true
    this.palette = opts.palette ?? 'cyber'

    this.palettes = {
      cyber: {
        bg: ['#05050f', '#070714', '#0a0a1a', '#0d0d24', '#101030', '#151540'],
        fg: ['#1a1a3a', '#2a2a5a', '#4455aa', '#6688cc', '#88aaff', '#bbddff'],
      },
      phosphor: {
        bg: ['#050a05', '#071007', '#0a150a', '#0d1a0d', '#102010', '#152515'],
        fg: ['#0a2a0a', '#0d3d0d', '#2a6a2a', '#44aa44', '#66dd66', '#88ff88'],
      },
      amber: {
        bg: ['#0a0805', '#100c07', '#1a100a', '#24180d', '#302010', '#3a2815'],
        fg: ['#4a3010', '#8a6020', '#cc8830', '#ddaa44', '#eebb55', '#ffcc66'],
      },
    }

    this.activePalette = this.palettes[this.palette] || this.palettes.cyber

    this.stars = []
    if (this.showStars) {
      for (let i = 0; i < 60; i++) {
        this.stars.push(new Star(this.cv.width, this.cv.height))
      }
    }
  }

  resize() {
    this.cv.width = window.innerWidth
    this.cv.height = window.innerHeight
  }

  onMouse(x, y) {
    this.mouseX = x
    this.mouseY = y
  }

  setPalette(name) {
    if (this.palettes[name]) {
      this.palette = name
      this.activePalette = this.palettes[name]
    }
  }

  start() {
    if (!this.frameId) {
      this.frameId = requestAnimationFrame((t) => this._loop(t))
    }
  }

  stop() {
    if (this.frameId) {
      cancelAnimationFrame(this.frameId)
      this.frameId = null
    }
  }

  _loop(ts) {
    this.time = ts * 0.001 * this.noiseSpeed
    this._render()
    this.frameId = requestAnimationFrame((t) => this._loop(t))
  }

  _render() {
    const w = this.cv.width
    const h = this.cv.height
    if (!w || !h) return

    const cw = this.charWidth
    const ch = this.charHeight
    const cols = Math.ceil(w / cw)
    const rows = Math.ceil(h / ch)
    const mx = this.mouseX / cw
    const my = this.mouseY / ch
    const pal = this.activePalette

    this.ctx.fillStyle = pal.bg[0]
    this.ctx.fillRect(0, 0, w, h)
    this.ctx.font = `11px 'JetBrains Mono', 'Fira Code', 'Courier New', monospace`
    this.ctx.textBaseline = 'top'

    const chars = CHARS.noise

    for (let py = 0; py < rows; py++) {
      for (let px = 0; px < cols; px++) {
        let nx = px * this.noiseScale
        let ny = py * this.noiseScale + this.time

        if (this.mouseX > -100 && this.mouseY > -100) {
          const dx = px - mx
          const dy = py - my
          const d = Math.hypot(dx, dy)
          if (d < this.mouseInfluence) {
            const strength = (1 - d / this.mouseInfluence) * this.displacement
            nx += dx * strength * this.noiseScale
            ny += dy * strength * this.noiseScale
          }
        }

        const v = this.perlin.fbm(nx, ny, 4)
        const t = (v + 1) / 2

        const idx = Math.floor(t * (chars.length - 1))
        const ch = chars[idx]
        const ci = Math.min(Math.floor(t * pal.fg.length), pal.fg.length - 1)
        const bi = Math.min(Math.floor(t * pal.bg.length), pal.bg.length - 1)

        const x = px * cw
        const y = py * ch

        this.ctx.fillStyle = pal.bg[bi]
        this.ctx.fillRect(x, y, cw, ch)
        this.ctx.fillStyle = pal.fg[ci]
        this.ctx.fillText(ch, x, y + 1)
      }
    }

    if (this.showStars) {
      for (const star of this.stars) {
        star.update(w, h)
        const sx = (star.x / star.z) * 1.5 + w / 2
        const sy = (star.y / star.z) * 1.5 + h / 2
        const size = Math.max(1, (1 / star.z) * 2)
        const alpha = Math.min(1, star.brightness * (1 / star.z))
        this.ctx.fillStyle = `rgba(136,170,255,${alpha})`
        this.ctx.font = `${size * 9}px 'JetBrains Mono', monospace`
        this.ctx.fillText(star.char, sx, sy)
      }
    }

    this.ctx.fillStyle = 'rgba(0,0,0,0.03)'
    for (let i = 0; i < h; i += 3) {
      this.ctx.fillRect(0, i, w, 1)
    }
  }

  renderFrame() {
    this._render()
  }
}

// ─── ASCII scene composer (for inline ASCII art) ──────────────
export function renderAsciiScene(container, frames, interval = 200) {
  let i = 0
  const el = container
  return setInterval(() => {
    el.textContent = frames[i % frames.length]
    i++
  }, interval)
}
