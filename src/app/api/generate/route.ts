import { NextResponse } from 'next/server';

const FORMATS = ['Instagram Caption', 'Email Subject Line', 'Studio Event Headline', 'SMS Text Blast'];

export async function POST(request: Request) {
  let body;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Enter a campaign topic and destination.' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || typeof body.prompt !== 'string' ||
      !body.prompt.trim() || body.prompt.length > 5000 || !FORMATS.includes(body.format)) {
    return NextResponse.json({ error: 'Enter a topic of 1–5,000 characters and choose a destination.' }, { status: 400 });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'Copy generation is not configured for this deployment.' }, { status: 503 });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  if (!/^[a-z0-9][a-z0-9._-]{1,100}$/i.test(model)) {
    return NextResponse.json({ error: 'The generation model configuration is invalid.' }, { status: 503 });
  }
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Act as a dedicated creative marketing manager copywriter for Fired Arts Studio. Tone is energetic, artistic, tactile, using metaphors of heat/kilns/clay/rebirth. Format: ${body.format}. Input Prompt: ${body.prompt.trim()}` }] }],
        generationConfig: { maxOutputTokens: 2048 },
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return NextResponse.json({ error: response.status === 429
        ? 'The generation service is busy. Please try again shortly.'
        : 'The generation provider rejected the request. Check its API key and model configuration.' },
      { status: response.status === 429 ? 429 : 502 });
    }
    const candidate = data.candidates?.[0];
    if (data.promptFeedback?.blockReason || candidate?.finishReason === 'SAFETY') {
      return NextResponse.json({ error: 'Generation was blocked. Revise the topic and try again.' }, { status: 422 });
    }
    const parts = candidate?.content?.parts;
    const text = Array.isArray(parts) ? parts
      .filter((part: { thought?: boolean; text?: unknown }) => !part.thought && typeof part.text === 'string')
      .map((part: { text: string }) => part.text).join('\n').trim() : '';
    if (!text) return NextResponse.json({ error: 'No copy was returned. Please try again.' }, { status: 502 });
    return NextResponse.json({ result: text });
  } catch (error) {
    const name = error instanceof Error ? error.name : '';
    return NextResponse.json({ error: ['TimeoutError', 'AbortError'].includes(name)
      ? 'Generation took too long. Please try again.'
      : 'Could not connect to the generation service. Please try again.' },
    { status: ['TimeoutError', 'AbortError'].includes(name) ? 504 : 502 });
  }
}
