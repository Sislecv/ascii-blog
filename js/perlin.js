const fade = t => t * t * t * (t * (t * 6 - 15) + 10)

export class Perlin {
  constructor(seed = 42) {
    const p = [...Array(256)].map((_, i) => i)
    const r = this._mul32(seed)
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1))
      ;[p[i], p[j]] = [p[j], p[i]]
    }
    this.perm = [...p, ...p]
  }

  _mul32(a) {
    return () => {
      a |= 0
      a = a + 0x6d2b79f5 | 0
      let t = Math.imul(a ^ a >>> 15, 1 | a)
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
      return ((t ^ t >>> 14) >>> 0) / 4294967296
    }
  }

  _grad(h, x, y) {
    const h2 = h & 3
    return (h2 & 1 ? x : -x) + (h2 & 2 ? y : -y)
  }

  noise(x, y) {
    const X = Math.floor(x) & 255
    const Y = Math.floor(y) & 255
    const xf = x - Math.floor(x)
    const yf = y - Math.floor(y)
    const u = fade(xf)
    const v = fade(yf)
    const p = this.perm
    const aa = p[p[X] + Y]
    const ab = p[p[X] + Y + 1]
    const ba = p[p[X + 1] + Y]
    const bb = p[p[X + 1] + Y + 1]
    const lerp = (a, b, t) => a + t * (b - a)
    return lerp(
      lerp(this._grad(aa, xf, yf), this._grad(ba, xf - 1, yf), u),
      lerp(this._grad(ab, xf, yf - 1), this._grad(bb, xf - 1, yf - 1), u),
      v
    )
  }

  fbm(x, y, octaves = 5, lacunarity = 2, gain = 0.5) {
    let v = 0
    let a = 1
    let f = 1
    let m = 0
    for (let i = 0; i < octaves; i++) {
      v += a * this.noise(x * f, y * f)
      m += a
      a *= gain
      f *= lacunarity
    }
    return v / m
  }
}
