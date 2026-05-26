import { NextRequest, NextResponse } from 'next/server'
import Replicate from 'replicate'

// ── Max body size for Next.js App Router ─────────────────────────────────
export const maxDuration = 60 // seconds (Vercel Pro allows 60, Hobby 10)

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
})

// ── Flux Dev img2img model on Replicate ──────────────────────────────────
// Model: black-forest-labs/flux-dev
// This version supports an `image` input for img2img via the controlnet variant.
// We use the most recent pinned version for stability.
const FLUX_MODEL = 'black-forest-labs/flux-dev'

// ── Type for Replicate output ────────────────────────────────────────────
type ReplicateOutput = string | string[] | { url: string } | { url: string }[]

function extractUrl(output: unknown): string {
  const out = output as ReplicateOutput
  if (typeof out === 'string') return out
  if (Array.isArray(out)) {
    const first = out[0]
    if (typeof first === 'string') return first
    if (first && typeof first === 'object' && 'url' in first) return first.url
  }
  if (out && typeof out === 'object' && 'url' in out) return (out as { url: string }).url
  throw new Error('Unexpected output format from Replicate')
}

export async function POST(req: NextRequest) {
  // ── Auth guard ─────────────────────────────────────────────────────────
  if (!process.env.REPLICATE_API_TOKEN) {
    return NextResponse.json(
      { error: 'REPLICATE_API_TOKEN not configured. Add it to your .env.local file.' },
      { status: 500 }
    )
  }

  let body: { image: string; prompt: string; strength: number }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { image, prompt, strength } = body

  if (!image || !prompt) {
    return NextResponse.json({ error: 'image and prompt are required' }, { status: 400 })
  }

  const clampedStrength = Math.max(0.1, Math.min(1.0, strength ?? 0.75))

  try {
    // ── Replicate: run Flux Dev with img2img ─────────────────────────────
    // Flux Dev accepts a base64 data URL directly as the `image` input.
    // `prompt_strength` (0–1) controls how much the output deviates from the source.
    const output = await replicate.run(FLUX_MODEL, {
      input: {
        image,                          // base64 data URL from client
        prompt,
        prompt_strength: clampedStrength,
        num_inference_steps: 28,        // quality/speed balance
        guidance: 3.5,                  // Flux guidance scale (3–7 is sweet spot)
        output_format: 'webp',
        output_quality: 90,
        disable_safety_checker: false,
      },
    })

    const outputUrl = extractUrl(output)

    return NextResponse.json({ outputUrl })
  } catch (err: unknown) {
    console.error('[transform] Replicate error:', err)
    const message = err instanceof Error ? err.message : 'Replicate API call failed'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
