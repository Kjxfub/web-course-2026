import { useEffect, useRef } from 'react'

/** Интерактивный дождь: курсор задаёт ветер, клик — брызги-кольца. */
export default function Rain() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d')
    let w, h, wind = 0, raf, rings = []
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight }
    size()
    const drops = Array.from({ length: 160 }, () => ({ x: Math.random() * w, y: Math.random() * h, l: 10 + Math.random() * 18, v: 8 + Math.random() * 10 }))
    const move = (e) => { wind = (e.clientX / w - 0.5) * 8 }
    const click = (e) => rings.push({ x: e.clientX, y: e.clientY, r: 0 })
    const tick = () => {
      g.clearRect(0, 0, w, h); g.lineWidth = 1.2
      for (const d of drops) {
        g.strokeStyle = 'rgba(190,210,240,.35)'
        g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x + wind * 1.5, d.y + d.l); g.stroke()
        d.y += d.v; d.x += wind
        if (d.y > h) { rings.push({ x: d.x, y: h - 4 - Math.random() * 40, r: 0, s: 1 }); d.y = -20; d.x = Math.random() * w }
        if (d.x > w) d.x = 0; if (d.x < 0) d.x = w
      }
      rings = rings.filter((r) => r.r < 40)
      for (const r of rings) { r.r += r.s ? 0.8 : 1.6; g.strokeStyle = `rgba(190,210,240,${0.5 - r.r / 90})`; g.beginPath(); g.ellipse(r.x, r.y, r.r, r.r * 0.4, 0, 0, 7); g.stroke() }
      if (rings.length > 120) rings.splice(0, 40)
      raf = requestAnimationFrame(tick)
    }
    tick()
    addEventListener('pointermove', move); addEventListener('pointerdown', click); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', click); removeEventListener('resize', size) }
  }, [])
  return <canvas ref={ref} className="rain" />
}
