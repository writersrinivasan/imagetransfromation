# ImagiNex — Setup Guide

## Tech Stack
| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Image Gen | Replicate API — Flux Dev (img2img) |
| Deployment | Vercel |

## Model: Flux Dev via Replicate
**Why Flux Dev?** State-of-the-art open-weight model from Black Forest Labs. Outperforms SDXL on prompt adherence and image quality. `prompt_strength` (0.1–1.0) controls how aggressively the source image is transformed.

## Quick Start

```bash
# 1. Install dependencies
cd imaginex
npm install

# 2. Add your Replicate token
cp .env.example .env.local
# Edit .env.local → paste your token from https://replicate.com/account/api-tokens

# 3. Run the dev server
npm run dev
# Open http://localhost:3000
```

## Get a Replicate API Key (free)
1. Sign up at https://replicate.com
2. Go to Account → API Tokens
3. Create a new token
4. Paste into `.env.local` as `REPLICATE_API_TOKEN`

**Cost**: ~$0.003 per image generation on Flux Dev

## Deploy to Vercel (free tier)
```bash
npm install -g vercel
vercel
# When prompted, add REPLICATE_API_TOKEN as an environment variable
```

Note: Vercel Hobby has a 10-second function timeout. For longer cold starts,
upgrade to Pro (60s limit) or set `maxDuration = 60` in the route file.

## Tuning Guidance
- **strength 0.3–0.5** → subtle style overlay, original composition preserved
- **strength 0.6–0.8** → balanced creative transformation (default: 0.75)
- **strength 0.9–1.0** → full reimagine, source image is just a reference

## Extending the App
- **Inpainting**: Use `stability-ai/stable-diffusion-inpainting` on Replicate for mask-based edits
- **Upscaling**: Chain with `nightmareai/real-esrgan` to 4× upscale results
- **Auth + history**: Add Clerk for auth, store generations in a Postgres DB (Neon is free)
- **Rate limiting**: Add `@upstash/ratelimit` to protect the API route in production
