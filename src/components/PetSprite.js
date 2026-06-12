export function drawPet(ctx, x, y, state, time, stage) {
  const themes = {
    1: { body: '#F0E6D3', eye: '#5C4033', ear: '#E8D0B0', cheek: '#F0B8A0', belly: '#FFF8F0' },
    2: { body: '#B8E8C8', eye: '#2D6A4F', ear: '#90D8A8', cheek: '#80E8A8', belly: '#E0FFF0' },
    3: { body: '#D8C8F0', eye: '#4A3580', ear: '#C0A8E8', cheek: '#C8A0F0', belly: '#F0ECFF' }
  }
  const theme = themes[Math.min(3, Math.max(1, stage))] || themes[1]

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.15)'
  ctx.beginPath()
  ctx.ellipse(x, y + 3, 20, 5, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()

  switch (state) {
    case 'idle':   drawIdlePet(ctx, x, y, theme, time); break
    case 'walk':   drawWalkPet(ctx, x, y, theme, time); break
    case 'sleep':  drawSleepPet(ctx, x, y, theme, time); break
    case 'happy':  drawHappyPet(ctx, x, y, theme, time); break
    case 'eat':    drawEatPet(ctx, x, y, theme, time); break
    default:       drawIdlePet(ctx, x, y, theme, time)
  }

  ctx.restore()
}

// ─── shared body builder ─────────────────────────────────────────────────────

function drawBodyAt(ctx, x, y, theme) {
  // Body
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 16, y - 28, 32, 28)

  // Belly
  ctx.fillStyle = theme.belly
  ctx.fillRect(x - 9, y - 24, 18, 14)

  // Head
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 12, y - 48, 24, 20)

  // Ears
  ctx.fillStyle = theme.ear
  ctx.fillRect(x - 15, y - 56, 8, 10)
  ctx.fillRect(x + 7,  y - 56, 8, 10)

  // Inner ear
  ctx.fillStyle = theme.cheek + 'AA'
  ctx.fillRect(x - 13, y - 54, 4, 6)
  ctx.fillRect(x + 9,  y - 54, 4, 6)

  // Eyes
  ctx.fillStyle = theme.eye
  ctx.fillRect(x - 8, y - 44, 5, 5)
  ctx.fillRect(x + 3, y - 44, 5, 5)

  // Eye shine
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillRect(x - 7, y - 44, 2, 2)
  ctx.fillRect(x + 4, y - 44, 2, 2)

  // Cheeks
  ctx.fillStyle = theme.cheek + '77'
  ctx.beginPath()
  ctx.ellipse(x - 10, y - 38, 5, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(x + 10, y - 38, 5, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()

  // Nose
  ctx.fillStyle = theme.eye
  ctx.fillRect(x - 1, y - 40, 2, 2)

  // Smile
  ctx.strokeStyle = theme.eye
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - 4, y - 36)
  ctx.quadraticCurveTo(x, y - 33, x + 4, y - 36)
  ctx.stroke()
}

// ─── state-specific drawers ───────────────────────────────────────────────────

function drawIdlePet(ctx, x, y, theme, time) {
  const breathY = Math.sin(time / 1600) * 1.5
  ctx.translate(0, breathY)
  drawBodyAt(ctx, x, y, theme)

  // Tail wag
  ctx.fillStyle = theme.body
  const wagAngle = Math.sin(time / 700) * 0.4
  ctx.save()
  ctx.translate(x + 16, y - 14)
  ctx.rotate(wagAngle)
  ctx.fillRect(0, -3, 10, 7)
  ctx.restore()

  // Feet
  ctx.fillStyle = shadeColor(theme.body, -15)
  ctx.fillRect(x - 14, y - 4, 10, 5)
  ctx.fillRect(x + 4,  y - 4, 10, 5)
}

function drawWalkPet(ctx, x, y, theme, time) {
  const walkBob = Math.sin(time / 350) * 2
  ctx.translate(0, walkBob)
  drawBodyAt(ctx, x, y, theme)

  // Alternating legs
  const leg1 = Math.sin(time / 300) * 7
  const leg2 = -leg1
  ctx.fillStyle = shadeColor(theme.body, -12)
  ctx.fillRect(x - 14, y - 4, 10, 6 + Math.max(0, leg1))
  ctx.fillRect(x + 4,  y - 4, 10, 6 + Math.max(0, leg2))

  // Tail wags faster when walking
  ctx.fillStyle = theme.body
  const wag = Math.sin(time / 280) * 8
  ctx.save()
  ctx.translate(x + 16, y - 14)
  ctx.rotate(wag * 0.06)
  ctx.fillRect(0, -3, 10, 7)
  ctx.restore()
}

function drawSleepPet(ctx, x, y, theme, time) {
  // Flattened, curled body
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 22, y - 14, 44, 14)

  // Curled head resting on body
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 14, y - 26, 20, 14)

  // Small ears (flattened)
  ctx.fillStyle = theme.ear
  ctx.fillRect(x - 16, y - 30, 6, 6)
  ctx.fillRect(x + 5,  y - 30, 6, 6)

  // Closed eyes
  ctx.strokeStyle = theme.eye
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - 10, y - 21)
  ctx.lineTo(x - 6,  y - 21)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x + 1, y - 21)
  ctx.lineTo(x + 5, y - 21)
  ctx.stroke()

  // ZZZ floating up
  const zConfigs = [
    { phase: 0,    size: 7,  offX: 8  },
    { phase: 0.33, size: 9,  offX: 14 },
    { phase: 0.66, size: 11, offX: 20 }
  ]
  ctx.fillStyle = theme.eye
  ctx.font = `7px 'Press Start 2P', monospace`
  for (const { phase, size, offX } of zConfigs) {
    const progress = ((time / 2200 + phase) % 1)
    const zY = y - 30 - progress * 35
    const alpha = progress < 0.65 ? 0.85 : (1 - progress) / 0.35 * 0.85
    ctx.globalAlpha = alpha
    ctx.font = `${size}px serif`
    ctx.fillText('z', x + offX, zY)
  }
  ctx.globalAlpha = 1
}

function drawHappyPet(ctx, x, y, theme, time) {
  const bounceOff = Math.sin(time / 210) * 7
  drawBodyAt(ctx, x, y + bounceOff, theme)

  const by = y + bounceOff

  // Override with ^^ happy eyes
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 10, by - 47, 20, 8)
  ctx.strokeStyle = theme.eye
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  // Left ^
  ctx.beginPath()
  ctx.moveTo(x - 9, by - 41)
  ctx.lineTo(x - 6, by - 46)
  ctx.lineTo(x - 3, by - 41)
  ctx.stroke()
  // Right ^
  ctx.beginPath()
  ctx.moveTo(x + 3, by - 41)
  ctx.lineTo(x + 6, by - 46)
  ctx.lineTo(x + 9, by - 41)
  ctx.stroke()

  // Floating heart
  const heartY = by - 64 + Math.sin(time / 320) * 5
  ctx.fillStyle = '#FF6B8A'
  drawPixelHeart(ctx, x - 5, heartY, 5)

  // Tiny sparkles orbiting
  const sparkCount = 5
  for (let i = 0; i < sparkCount; i++) {
    const angle = (i / sparkCount) * Math.PI * 2 + time / 600
    const sx = x + Math.cos(angle) * 32
    const sy = by - 20 + Math.sin(angle) * 18
    ctx.fillStyle = i % 2 === 0 ? '#FFD700' : '#FF9ECD'
    ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3)
  }

  // Tail excited wag
  ctx.fillStyle = theme.body
  const wag = Math.sin(time / 180) * 12
  ctx.save()
  ctx.translate(x + 16, by - 14)
  ctx.rotate(wag * 0.07)
  ctx.fillRect(0, -3, 10, 7)
  ctx.restore()
}

function drawEatPet(ctx, x, y, theme, time) {
  const bobOff = Math.sin(time / 320) * 3
  drawBodyAt(ctx, x, y + bobOff, theme)

  const by = y + bobOff

  // Bowl
  ctx.fillStyle = '#909090'
  ctx.beginPath()
  ctx.arc(x + 26, by - 4, 13, 0, Math.PI)
  ctx.fill()
  ctx.fillStyle = '#707070'
  ctx.fillRect(x + 13, by - 7, 26, 5)

  // Food in bowl
  ctx.fillStyle = '#E88050'
  ctx.beginPath()
  ctx.arc(x + 26, by - 7, 9, 0, Math.PI)
  ctx.fill()

  // Steam wisps
  for (let i = 0; i < 3; i++) {
    const prog = ((time / 1800 + i * 0.33) % 1)
    const alpha = prog < 0.6 ? prog / 0.6 : (1 - prog) / 0.4
    ctx.strokeStyle = `rgba(220,220,220,${alpha * 0.6})`
    ctx.lineWidth = 1.5
    ctx.lineCap = 'round'
    ctx.beginPath()
    const sx = x + 19 + i * 7
    ctx.moveTo(sx, by - 10 - prog * 22)
    ctx.bezierCurveTo(
      sx - 4, by - 15 - prog * 22,
      sx + 4, by - 20 - prog * 22,
      sx,     by - 26 - prog * 22
    )
    ctx.stroke()
  }

  // Nom indicator — open mouth
  ctx.fillStyle = theme.body
  ctx.fillRect(x - 5, by - 37, 10, 5)
  ctx.fillStyle = '#CC4444'
  const mouthOpen = Math.abs(Math.sin(time / 280)) * 4
  ctx.fillRect(x - 3, by - 38, 6, mouthOpen + 1)
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function drawPixelHeart(ctx, x, y, s) {
  // Pixel-art heart using fillRect
  ctx.fillRect(x + s, y,     s * 2, s)
  ctx.fillRect(x + s * 3, y, s * 2, s)
  ctx.fillRect(x,     y + s, s * 6, s)
  ctx.fillRect(x,     y + s * 2, s * 6, s)
  ctx.fillRect(x + s, y + s * 3, s * 4, s)
  ctx.fillRect(x + s * 2, y + s * 4, s * 2, s)
}

function shadeColor(hex, amount) {
  const clean = hex.replace('#', '')
  const num = parseInt(clean, 16)
  const r = Math.max(0, Math.min(255, (num >> 16) + amount))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount))
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount))
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}
