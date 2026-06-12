export function drawBackground(ctx, width, height, palette, phase, time) {
  // 1. Wall
  ctx.fillStyle = palette.wall
  ctx.fillRect(0, 0, width, height)

  // 2. Floor — bottom 30%
  const floorY = height * 0.70
  ctx.fillStyle = palette.floor
  ctx.fillRect(0, floorY, width, height - floorY)

  // Horizontal plank lines
  const plankDark = shadeColor(palette.floor, -25)
  ctx.strokeStyle = plankDark
  ctx.lineWidth = 1
  for (let i = 1; i <= 4; i++) {
    const y = floorY + (height - floorY) * (i / 5)
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }

  // Vertical plank dividers
  ctx.strokeStyle = shadeColor(palette.floor, -12)
  ctx.lineWidth = 1
  const plankW = width / 4
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath()
    ctx.moveTo(i * plankW, floorY)
    ctx.lineTo(i * plankW + 16, height)
    ctx.stroke()
  }

  // 3. Window (right side, 62% from left, top 6% to 44% height)
  const winX = width * 0.62
  const winY = height * 0.06
  const winW = width * 0.30
  const winH = height * 0.38

  // Sky gradient inside window
  const skyGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH)
  skyGrad.addColorStop(0, palette.sky)
  skyGrad.addColorStop(1, lightenColor(palette.sky, 18))
  ctx.fillStyle = skyGrad
  ctx.fillRect(winX, winY, winW, winH)

  // Stars (NIGHT only)
  if (phase === 'NIGHT') {
    const starPositions = [
      [0.10, 0.12], [0.28, 0.08], [0.50, 0.18], [0.72, 0.09], [0.88, 0.22],
      [0.18, 0.38], [0.62, 0.42], [0.40, 0.05]
    ]
    for (const [sx, sy] of starPositions) {
      const twinkle = 0.5 + 0.5 * Math.sin(time / 900 + sx * 13)
      ctx.globalAlpha = twinkle * 0.9
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(winX + sx * winW, winY + sy * winH, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // Sun / moon near horizon (DAWN / DUSK)
  if (phase === 'DAWN' || phase === 'DUSK') {
    const sunColor = phase === 'DAWN' ? '#FFB347' : '#FF8C69'
    const sunX = winX + winW * 0.72
    const sunY = winY + winH * 0.72
    // Glow
    const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 28)
    glow.addColorStop(0, sunColor + 'CC')
    glow.addColorStop(1, 'transparent')
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(sunX, sunY, 28, 0, Math.PI * 2)
    ctx.fill()
    // Disk
    ctx.fillStyle = sunColor
    ctx.beginPath()
    ctx.arc(sunX, sunY, 10, 0, Math.PI * 2)
    ctx.fill()
  }

  // Fluffy cloud (DAY)
  if (phase === 'DAY') {
    const cloudX = winX + winW * 0.25 + Math.sin(time / 9000) * 12
    const cloudY = winY + winH * 0.28
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    drawCloud(ctx, cloudX, cloudY, 16)
  }

  // Window frame
  ctx.strokeStyle = '#9A7755'
  ctx.lineWidth = 4
  ctx.strokeRect(winX, winY, winW, winH)

  // Crossbar vertical
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(winX + winW / 2, winY)
  ctx.lineTo(winX + winW / 2, winY + winH)
  ctx.stroke()
  // Crossbar horizontal
  ctx.beginPath()
  ctx.moveTo(winX, winY + winH / 2)
  ctx.lineTo(winX + winW, winY + winH / 2)
  ctx.stroke()

  // Window sill
  ctx.fillStyle = '#9A7755'
  ctx.fillRect(winX - 6, winY + winH, winW + 12, 8)

  // 4. Bookshelf (back wall, top left)
  const shelfX = width * 0.02
  const shelfY = height * 0.08
  const shelfW = width * 0.22
  const shelfH = height * 0.30

  // Shelf back panel
  ctx.fillStyle = '#7A5C14'
  ctx.fillRect(shelfX, shelfY, shelfW, shelfH)

  // Shelf boards
  ctx.fillStyle = '#8B6914'
  ctx.fillRect(shelfX, shelfY, shelfW, 5)
  ctx.fillRect(shelfX, shelfY + shelfH / 3 - 2, shelfW, 5)
  ctx.fillRect(shelfX, shelfY + (shelfH * 2) / 3 - 2, shelfW, 5)
  ctx.fillRect(shelfX, shelfY + shelfH - 3, shelfW, 5)

  // Side panels
  ctx.fillRect(shelfX, shelfY, 5, shelfH)
  ctx.fillRect(shelfX + shelfW - 5, shelfY, 5, shelfH)

  // Books — row 1
  const bookColors = ['#E88080', '#80A8E8', '#80E8A0', '#E8D080', '#C880E8', '#E8A060', '#60C8E8', '#E87060']
  let bx = shelfX + 8
  const rowHeight = shelfH / 3
  for (let row = 0; row < 2; row++) {
    bx = shelfX + 8
    for (let i = 0; i < 4; i++) {
      const bw = 10 + ((i + row) % 3) * 3
      const bh = 18 + ((i + row) % 2) * 6
      const by = shelfY + row * rowHeight + 5
      const colorIdx = (row * 4 + i) % bookColors.length
      ctx.fillStyle = bookColors[colorIdx]
      ctx.fillRect(bx, by, bw, bh)
      // Spine highlight
      ctx.fillStyle = 'rgba(255,255,255,0.25)'
      ctx.fillRect(bx, by, 2, bh)
      if (bx + bw + 3 > shelfX + shelfW - 8) break
      bx += bw + 3
    }
  }

  // 5. Desk (left side)
  const deskX = width * 0.02
  const deskY = height * 0.46
  const deskW = width * 0.30
  const deskThick = 10
  const deskLegH = height * 0.14

  ctx.fillStyle = '#7A5914'
  ctx.fillRect(deskX, deskY, deskW, deskThick)
  // Desk edge highlight
  ctx.fillStyle = '#A07828'
  ctx.fillRect(deskX, deskY, deskW, 3)

  // Legs
  ctx.fillStyle = '#6A4F0E'
  ctx.fillRect(deskX + 6, deskY + deskThick, 8, deskLegH)
  ctx.fillRect(deskX + deskW - 14, deskY + deskThick, 8, deskLegH)

  // Items on desk: small monitor shape
  const monX = deskX + deskW * 0.15
  const monY = deskY - 34
  ctx.fillStyle = '#2A2A3A'
  ctx.fillRect(monX, monY, 36, 26)
  ctx.fillStyle = '#1A3A5A'
  ctx.fillRect(monX + 2, monY + 2, 32, 20)
  // Monitor stand
  ctx.fillStyle = '#2A2A3A'
  ctx.fillRect(monX + 14, monY + 26, 8, 6)
  ctx.fillRect(monX + 8, monY + 32, 20, 3)

  // Lamp
  const lampX = deskX + deskW * 0.76
  const lampBaseY = deskY
  ctx.fillStyle = '#C8A870'
  ctx.fillRect(lampX - 2, lampBaseY - 32, 4, 32)
  // Lampshade
  ctx.fillStyle = '#EED090'
  ctx.beginPath()
  ctx.moveTo(lampX - 13, lampBaseY - 32)
  ctx.lineTo(lampX + 13, lampBaseY - 32)
  ctx.lineTo(lampX + 8, lampBaseY - 46)
  ctx.lineTo(lampX - 8, lampBaseY - 46)
  ctx.closePath()
  ctx.fill()
  // Light glow
  const lampGlow = ctx.createRadialGradient(lampX, lampBaseY - 20, 0, lampX, lampBaseY - 20, 48)
  lampGlow.addColorStop(0, 'rgba(255,230,140,0.30)')
  lampGlow.addColorStop(1, 'transparent')
  ctx.fillStyle = lampGlow
  ctx.beginPath()
  ctx.arc(lampX, lampBaseY - 20, 48, 0, Math.PI * 2)
  ctx.fill()

  // 6. Rug (center floor)
  const rugCX = width * 0.50
  const rugCY = floorY + (height - floorY) * 0.42
  const rugRX = width * 0.26
  const rugRY = (height - floorY) * 0.30

  ctx.fillStyle = palette.accent + '66'
  ctx.beginPath()
  ctx.ellipse(rugCX, rugCY, rugRX, rugRY, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = lightenColor(palette.accent, 24) + '99'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(rugCX, rugCY, rugRX - 8, rugRY - 5, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = lightenColor(palette.accent, 24) + '55'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.ellipse(rugCX, rugCY, rugRX - 18, rugRY - 10, 0, 0, Math.PI * 2)
  ctx.stroke()

  // 7. Vignette (subtle)
  const vignette = ctx.createRadialGradient(
    width / 2, height / 2, height * 0.18,
    width / 2, height / 2, height * 0.92
  )
  vignette.addColorStop(0, 'transparent')
  vignette.addColorStop(1, 'rgba(0,0,0,0.32)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
}

function shadeColor(hex, amount) {
  const clean = hex.replace('#', '')
  const num = parseInt(clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean, 16)
  const r = Math.max(0, Math.min(255, (num >> 16) + amount))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount))
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount))
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

function lightenColor(hex, amount) {
  return shadeColor(hex, amount)
}

function drawCloud(ctx, x, y, size) {
  ctx.beginPath()
  ctx.arc(x, y, size, 0, Math.PI * 2)
  ctx.arc(x + size * 1.2, y + size * 0.15, size * 0.8, 0, Math.PI * 2)
  ctx.arc(x + size * 2.2, y, size * 0.9, 0, Math.PI * 2)
  ctx.arc(x + size * 0.55, y - size * 0.5, size * 0.7, 0, Math.PI * 2)
  ctx.arc(x + size * 1.4, y - size * 0.4, size * 0.65, 0, Math.PI * 2)
  ctx.fill()
}
