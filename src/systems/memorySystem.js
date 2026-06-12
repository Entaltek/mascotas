import { get, set, entries } from 'idb-keyval'

// Memory schema: { id, timestamp, type, text, mood, tags, embedding }
// Types: 'mood_checkin', 'focus_complete', 'exercise', 'interaction', 'milestone'

let pipeline = null

async function getEmbeddingPipeline() {
  if (pipeline) return pipeline
  try {
    const { pipeline: createPipeline } = await import('@xenova/transformers')
    pipeline = await createPipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2')
    return pipeline
  } catch (err) {
    console.warn('Transformers.js failed to load; memories will be stored without embeddings:', err)
    return null
  }
}

async function generateEmbedding(text) {
  const pipe = await getEmbeddingPipeline()
  if (!pipe) return null
  try {
    const output = await pipe(text, { pooling: 'mean', normalize: true })
    return Array.from(output.data)
  } catch (err) {
    console.warn('Embedding generation failed:', err)
    return null
  }
}

export function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0
  let dot = 0, normA = 0, normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

export async function saveMemory({ text, type, mood = null, tags = [] }) {
  const id = `memory_${Date.now()}_${Math.random().toString(36).slice(2)}`
  const embedding = await generateEmbedding(text)
  const memory = {
    id,
    timestamp: Date.now(),
    type,
    text,
    mood,
    tags,
    embedding
  }
  await set(id, memory)
  return memory
}

export async function searchMemories(queryText, k = 5) {
  const queryEmbedding = await generateEmbedding(queryText)
  const allEntries = await entries()
  const memories = allEntries
    .filter(([key]) => String(key).startsWith('memory_'))
    .map(([, value]) => value)

  if (!queryEmbedding) {
    // Fallback: return most recent memories
    return memories
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, k)
  }

  return memories
    .map(m => ({ ...m, score: cosineSimilarity(queryEmbedding, m.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}

export async function getAllMemories() {
  const allEntries = await entries()
  return allEntries
    .filter(([key]) => String(key).startsWith('memory_'))
    .map(([, value]) => value)
    .sort((a, b) => b.timestamp - a.timestamp)
}

export async function getRecentMemories(days = 7) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
  const all = await getAllMemories()
  return all.filter(m => m.timestamp >= cutoff)
}
