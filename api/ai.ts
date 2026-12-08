type Req = {
  method?: string
  body?: any
}

type Res = {
  status(code: number): Res
  json(data: unknown): void
  setHeader(name: string, value: string): void
}

const MODEL = 'gemini-2.5-flash'

async function callGemini(prompt: string, systemInstruction: string, jsonSchema = true) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return { status: 503 as const, error: 'AI_NOT_CONFIGURED' }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        ...(jsonSchema ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    return { status: res.status, error: `Gemini error (${res.status}): ${text.slice(0, 200)}` }
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
  return { status: 200 as const, raw }
}

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const mode = body.mode

  if (mode === 'tutor') {
    const { message, context, targetBand, mistakesSummary } = body as {
      message?: string
      context?: { title: string; body: string } | null
      targetBand?: number
      mistakesSummary?: string
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Missing message' })
    }

    const system = `You are Bandwise AI, an expert, encouraging IELTS Academic tutor for Arabic-speaking learners.
Always respond with valid JSON matching this exact shape:
{"en": "clear, accurate English explanation", "ar": "clear, natural Arabic translation/explanation"}
Rules:
- Be accurate to official IELTS Academic standards (9-band scale, 4 criteria for Writing/Speaking).
- Never claim to give official IELTS scores; say "estimated" when giving band estimates.
- Keep answers focused, practical, and easy to study from.`

    const prompt = [
      `Student target band: ${targetBand ?? 6.5}`,
      mistakesSummary ? `Recent mistake areas: ${mistakesSummary}` : '',
      context ? `Attached lesson/question context (${context.title}):\n${context.body}` : '',
      `Student question:\n${message}`,
    ]
      .filter(Boolean)
      .join('\n\n')

    const out = await callGemini(prompt, system, true)
    if (out.status !== 200) return res.status(out.status).json({ error: out.error })

    try {
      const parsed = JSON.parse(out.raw) as { en?: string; ar?: string }
      return res.status(200).json({
        en: parsed.en || out.raw,
        ar: parsed.ar || '',
        model: MODEL,
      })
    } catch {
      return res.status(200).json({ en: out.raw, ar: '', model: MODEL })
    }
  }

  if (mode === 'writing') {
    const { essay, taskKind, taskPrompt } = body as {
      essay?: string
      taskKind?: 1 | 2
      taskPrompt?: string
    }

    if (!essay || essay.trim().length < 20) {
      return res.status(400).json({ error: 'Essay is too short' })
    }

    const system = `You are an IELTS Academic Writing examiner providing an estimated band evaluation (not an official score).
Return ONLY valid JSON with this exact schema:
{
  "band": number (0.5 increments from 3.5 to 9.0),
  "criteria": [
    {"key": "task", "label": "${taskKind === 1 ? 'Task Achievement' : 'Task Response'}", "band": number, "feedbackEn": "concise specific feedback", "feedbackAr": "ملاحظة واضحة بالعربية"},
    {"key": "coherence", "label": "Coherence & Cohesion", "band": number, "feedbackEn": "...", "feedbackAr": "..."},
    {"key": "lexical", "label": "Lexical Resource", "band": number, "feedbackEn": "...", "feedbackAr": "..."},
    {"key": "grammar", "label": "Grammatical Range & Accuracy", "band": number, "feedbackEn": "...", "feedbackAr": "..."}
  ],
  "strengths": ["string", "string"],
  "improvements": ["actionable fix 1", "actionable fix 2", "actionable fix 3"],
  "correctedEssay": "improved Band 7.5+ version preserving the student's core ideas",
  "summaryAr": "ملخص واضح بالعربية لأهم نقاط القوة وما يجب تحسينه لرفع الدرجة"
}`

    const prompt = [
      `IELTS Academic Writing Task ${taskKind || 2}`,
      taskPrompt ? `Prompt:\n${taskPrompt}` : '',
      `Student Essay:\n${essay}`,
    ]
      .filter(Boolean)
      .join('\n\n')

    const out = await callGemini(prompt, system, true)
    if (out.status !== 200) return res.status(out.status).json({ error: out.error })

    try {
      const parsed = JSON.parse(out.raw)
      return res.status(200).json({ ...parsed, model: MODEL })
    } catch {
      return res.status(502).json({ error: 'Invalid JSON from AI model' })
    }
  }

  if (mode === 'define') {
    const { word, context } = body as { word?: string; context?: string }
    const w = (word || '').trim()
    if (!w) return res.status(400).json({ error: 'Missing word' })

    const system = `You are an English-Arabic academic dictionary for IELTS learners.
Return ONLY valid JSON: {"ar": "concise accurate Arabic meaning (1-4 words or short phrase)", "pos": "part of speech", "def": "short English definition"}`

    const prompt = [
      `Word: ${w}`,
      context ? `Context sentence: ${context}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    const out = await callGemini(prompt, system, true)
    if (out.status !== 200) return res.status(out.status).json({ error: out.error })

    try {
      const parsed = JSON.parse(out.raw) as { ar?: string; pos?: string; def?: string }
      return res.status(200).json({
        ar: parsed.ar || '',
        pos: parsed.pos || '',
        def: parsed.def || '',
        model: MODEL,
      })
    } catch {
      return res.status(502).json({ error: 'Invalid JSON from AI model' })
    }
  }

  if (mode === 'speaking') {
    const { turns } = body as { turns?: { part: number; q: string; a: string; seconds: number }[] }
    const validTurns = (turns || []).filter((t) => t.a && t.a.trim().length > 0)
    if (!validTurns.length) {
      return res.status(400).json({ error: 'No spoken transcript to evaluate' })
    }

    const system = `You are an IELTS Academic Speaking examiner providing an estimated evaluation of the student's transcript (not an official score; note that pronunciation is not scored from text).
Return ONLY valid JSON with this exact schema:
{
  "band": number (0.5 increments from 3.5 to 9.0),
  "criteria": [
    {"key": "fluency", "label": "Fluency & Coherence", "band": number, "feedbackEn": "concise feedback", "feedbackAr": "ملاحظة بالعربية"},
    {"key": "lexical", "label": "Lexical Resource", "band": number, "feedbackEn": "...", "feedbackAr": "..."},
    {"key": "grammar", "label": "Grammatical Range & Accuracy", "band": number, "feedbackEn": "...", "feedbackAr": "..."}
  ],
  "strengths": ["string", "string"],
  "improvements": ["actionable fix 1", "actionable fix 2", "actionable fix 3"],
  "sampleUpgrade": "a Band 7.5+ natural spoken version of the student's longest answer",
  "summaryAr": "ملخص واضح بالعربية لأهم نقاط القوة وما يجب تحسينه في المحادثة"
}`

    const prompt = validTurns
      .map((t, i) => `Turn ${i + 1} (Part ${t.part}, ${t.seconds}s)\nQuestion: ${t.q}\nAnswer: ${t.a}`)
      .join('\n\n')

    const out = await callGemini(prompt, system, true)
    if (out.status !== 200) return res.status(out.status).json({ error: out.error })

    try {
      const parsed = JSON.parse(out.raw)
      return res.status(200).json({ ...parsed, model: MODEL })
    } catch {
      return res.status(502).json({ error: 'Invalid JSON from AI model' })
    }
  }

  return res.status(400).json({ error: 'Invalid mode' })
}
