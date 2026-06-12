export async function generatePetDialogue({ petState, userMood, memories, petName = 'Pixie', petStage = 1 }) {
  const apiKey = localStorage.getItem('pixie_anthropic_key')
  if (!apiKey) return null

  const memorySummary = memories && memories.length > 0
    ? memories.map(m => `[${m.type}] ${m.text}`).join('\n')
    : 'Sin recuerdos aún.'

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-client-side-api-key-access': 'true'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 100,
        system: `Eres ${petName}, una mascota virtual pixel art cálida y juguetona. Hablas en español, en primera persona, con frases cortas (máximo 2 oraciones). Eres empática, curiosa y alegre. Tu estado actual es: ${petState}. Etapa de evolución: ${petStage}/3.`,
        messages: [{
          role: 'user',
          content: `Contexto del usuario:\nEstado de ánimo: ${userMood || 'desconocido'}\nRecuerdos relevantes:\n${memorySummary}\n\nGenera un mensaje corto y cálido para el usuario.`
        }]
      })
    })

    if (!response.ok) return null
    const data = await response.json()
    return data.content?.[0]?.text || null
  } catch (err) {
    console.warn('Anthropic API error:', err)
    return null
  }
}
