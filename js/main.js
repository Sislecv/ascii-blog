import { AsciiEngine } from './engine.js'
import { POSTS } from './posts.js'

/* ─── Boot sequence animation ───────────────────────────── */
const BOOT_LINES = [
  { text: '[OK] mounting proc filesystem', type: 'ok' },
  { text: '[OK] loading device drivers', type: 'ok' },
  { text: '[OK] initializing Perlin noise engine', type: 'ok' },
  { text: '[..] calibrating CRT phosphor matrix...', type: 'info', delay: 600 },
  { text: '[OK] CRT matrix calibrated (60Hz)', type: 'ok' },
  { text: '[..] scanning blog directory...', type: 'info', delay: 500 },
  { text: '     found 12 posts, 3 drafts, 0 errors', type: 'ok' },
  { text: '[OK] ASCII art filesystem mounted', type: 'ok' },
  { text: '[OK] system ready', type: 'ok' },
]

function animateBootSequence() {
  const container = document.getElementById('boot')
  const endEl = document.getElementById('boot-end')
  if (!container) return

  const promptLine = container.lastElementChild
  if (promptLine) promptLine.style.display = 'none'

  let idx = 0
  const existingLines = container.querySelectorAll('.boot-line')
  existingLines.forEach((el) => el.remove())

  function addNext() {
    if (idx >= BOOT_LINES.length) {
      if (promptLine) promptLine.style.display = ''
      return
    }
    const line = BOOT_LINES[idx]
    const div = document.createElement('div')
    div.className = 'boot-line'
    const typeMap = { ok: 'ok', info: 'info', warn: 'warn' }
    div.innerHTML = `<span class="${typeMap[line.type] || 'ok'}">${line.text}</span>`
    if (endEl) {
      container.insertBefore(div, endEl)
    } else {
      container.appendChild(div)
    }
    idx++
    const delay = line.delay || 120 + Math.random() * 80
    setTimeout(addNext, delay)
  }

  addNext()
}

/* ─── ASCII Hero Scene ──────────────────────────────────── */
const ASCII_FRAMES = [
  `
    ╔═╤═════════════════════╤═╗
    ║ │                     │ ║
    ║ │   ▄▄▄  ▄▄▄  ▄▄▄   │ ║
    ║ │   ███  ███  ███   │ ║
    ║ │   ▀▀▀  ▀▀▀  ▀▀▀   │ ║
    ║ │   ▄▄▄▄▄▄▄▄▄▄▄▄▄   │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ╚═╧═════════════════════╧═╝
  `,
  `
    ╔═╤═════════════════════╤═╗
    ║ │  ┌────────────────┐ │ ║
    ║ │  │  ▄▄▄  ▄▄▄  ▄▄  │ │ ║
    ║ │  │  ███  ███  ██   │ │ ║
    ║ │  │  ▀▀▀  ███  ▀    │ │ ║
    ║ │  │       ▀▀▀       │ │ ║
    ║ │  └────────────────┘ │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ╚═╧═════════════════════╧═╝
  `,
  `
    ╔═╤═════════════════════╤═╗
    ║ │                     │ ║
    ║ │   ███ ███ ███ ███  │ ║
    ║ │   █ █ █ █ █ █ █ █  │ ║
    ║ │   █ █ █ █ █ █ █ █  │ ║
    ║ │   ███ ███ ███ ███  │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ╚═╧═════════════════════╧═╝
  `,
  `
    ╔═╤═════════════════════╤═╗
    ║ │ ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄  │ ║
    ║ │ █  ███  ███  ███ █ │ ║
    ║ │ █  █ █  █ █  █ █ █ │ ║
    ║ │ █  ███  ███  █ █ █ │ ║
    ║ │ █              █ █ │ ║
    ║ │ ███████████████████ │ ║
    ║ │   ║ ║ ║ ║ ║ ║ ║   │ ║
    ╚═╧═════════════════════╧═╝
  `,
]

function animateAsciiHero() {
  const el = document.getElementById('ascii-hero')
  if (!el) return
  let i = 0
  el.textContent = ASCII_FRAMES[0]
  setInterval(() => {
    i = (i + 1) % ASCII_FRAMES.length
    el.textContent = ASCII_FRAMES[i]
  }, 1800)
}

/* ─── Render posts ──────────────────────────────────────── */
function renderPosts() {
  const grid = document.getElementById('post-grid')
  if (!grid) return

  grid.innerHTML = POSTS.map(
    (p) => `
    <a href="#" class="post-link">
      <article class="post-card">
        <div class="card-header">
          <span class="corner">&#x250C;</span>
          <span class="id">#${String(p.id).padStart(2, '0')}</span>
          <span style="flex:1"></span>
          <span class="corner">&#x2510;</span>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-dot"></span>
            <span class="card-cat">${p.cat}</span>
          </div>
          <h3 class="card-title">${p.title}</h3>
          <p class="card-desc">${p.desc}</p>
          <div class="card-tags">
            ${p.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
        <div class="card-footer">
          <span>${p.date}</span>
          <span class="read-more">read &#x2192;</span>
        </div>
      </article>
    </a>
  `
  ).join('')
}

/* ─── Uptime tracker ────────────────────────────────────── */
let startTime = Date.now()

function updateUptime() {
  const el = document.getElementById('uptime')
  if (!el) return
  const diff = Math.floor((Date.now() - startTime) / 1000)
  const d = Math.floor(diff / 86400)
  const h = Math.floor((diff % 86400) / 3600)
  const m = Math.floor((diff % 3600) / 60)
  el.textContent = `${d}d ${h}h ${m}m`
}

/* ─── Palette switcher ──────────────────────────────────── */
function initPaletteSwitcher(engine) {
  const buttons = document.querySelectorAll('.palette-btn')
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')
      const palette = btn.dataset.palette
      if (palette && engine) {
        engine.setPalette(palette)
      }
    })
  })
}

/* ─── Init ──────────────────────────────────────────────── */
function init() {
  const canvas = document.getElementById('bg-canvas')
  if (!canvas) return

  const engine = new AsciiEngine(canvas, {
    noiseScale: 0.018,
    noiseSpeed: 0.12,
    charWidth: 7,
    charHeight: 12,
    mouseInfluence: 35,
    displacement: 4,
    showStars: true,
    palette: 'cyber',
  })
  engine.resize()
  engine.start()

  document.addEventListener('mousemove', (e) => engine.onMouse(e.clientX, e.clientY))
  window.addEventListener('resize', () => engine.resize())

  renderPosts()
  animateBootSequence()
  animateAsciiHero()
  initPaletteSwitcher(engine)

  updateUptime()
  setInterval(updateUptime, 60000)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
