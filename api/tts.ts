type Req = {
  method?: string
  body?: any
}

type Res = {
  status(code: number): Res
  json(data: unknown): void
  send(data: unknown): void
  setHeader(name: string, value: string): void
}

const TTS_MODEL = 'gemini-2.5-flash-preview-tts'

const ACCENT_LABEL: Record<string, string> = {
  'en-GB': 'British English',
  'en-US': 'American English',
  'en-AU': 'Australian English',
  'en-NZ': 'New Zealand English',
}

function pickGeminiVoice(accent?: string, gender?: 'f' | 'm') {
  if (gender === 'm') {
    if (accent === 'en-GB') return 'Fenrir'
    if (accent === 'en-AU' || accent === 'en-NZ') return 'Orus'
    return 'Puck'
  }
  if (accent === 'en-GB') return 'Aoede'
  if (accent === 'en-AU' || accent === 'en-NZ') return 'Leda'
  return 'Kore'
}

function pcmToWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8
  const blockAlign = (channels * bitsPerSample) / 8
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write('WAVE', 8)
  header.write('fmt ', 12)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20) // PCM
  header.writeUInt16LE(channels, 22)
  header.writeUInt32LE(sampleRate, 24)
  header.writeUInt32LE(byteRate, 28)
  header.writeUInt16LE(blockAlign, 32)
  header.writeUInt16LE(bitsPerSample, 34)
  header.write('data', 36)
  header.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([header, pcm])
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return res.status(503).json({ error: 'TTS_NOT_CONFIGURED' })
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const { text, accent, gender } = body as { text?: string; accent?: string; gender?: 'f' | 'm' }
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Missing text' })
  }

  const voiceName = pickGeminiVoice(accent, gender)
  const accentName = ACCENT_LABEL[accent || 'en-GB'] || 'British English'
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`

  try {
    const gRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Read aloud naturally in a clear ${accentName} accent:\n${text}` }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      }),
    })

    if (!gRes.ok) {
      const errText = await gRes.text().catch(() => '')
      return res.status(gRes.status).json({ error: `TTS error (${gRes.status}): ${errText.slice(0, 200)}` })
    }

    const data = (await gRes.json()) as {
      candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[]
    }
    const inline = data.candidates?.[0]?.content?.parts?.[0]?.inlineData
    if (!inline?.data) {
      return res.status(502).json({ error: 'No audio returned from TTS' })
    }

    const pcm = Buffer.from(inline.data, 'base64')
    const rateMatch = inline.mimeType?.match(/rate=(\d+)/)
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000
    const wav = pcmToWav(pcm, sampleRate)

    res.setHeader('Content-Type', 'audio/wav')
    res.setHeader('Cache-Control', 'public, max-age=86400')
    return res.status(200).send(wav)
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : 'TTS failed' })
  }
}
