'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'
import { Wand2, Upload, RefreshCw, Download, Sliders, ChevronRight, Sparkles } from 'lucide-react'
import { cn, fileToBase64 } from '@/lib/utils'

// ─── Style preset options ──────────────────────────────────────────────────
const PRESETS = [
  { label: 'Cyberpunk',   emoji: '🌆', prompt: 'cyberpunk neon city aesthetic, electric blues and purples, rain-slicked streets' },
  { label: 'Oil Painting',emoji: '🎨', prompt: 'impressionist oil painting with visible brushstrokes, rich warm palette, museum quality' },
  { label: 'Anime',       emoji: '✨', prompt: 'high-quality anime illustration style, vibrant colors, sharp clean lines, Studio Ghibli inspired' },
  { label: 'Dark Fantasy', emoji: '🧙', prompt: 'dark fantasy epic digital art, dramatic lighting, cinematic, ultra-detailed' },
  { label: 'Watercolor',  emoji: '💧', prompt: 'loose watercolor painting, soft bleeding edges, translucent washes, paper texture' },
  { label: 'Sci-Fi',      emoji: '🚀', prompt: 'futuristic sci-fi concept art, chrome and glass, holographic elements, epic scale' },
]

type TransformState = 'idle' | 'loading' | 'done' | 'error'

export default function HomePage() {
  const [originalFile, setOriginalFile]     = useState<File | null>(null)
  const [originalUrl,  setOriginalUrl]      = useState<string>('')
  const [resultUrl,    setResultUrl]        = useState<string>('')
  const [prompt,       setPrompt]           = useState<string>('')
  const [strength,     setStrength]         = useState<number>(0.75)
  const [status,       setStatus]           = useState<TransformState>('idle')
  const [errorMsg,     setErrorMsg]         = useState<string>('')
  const [activePreset, setActivePreset]     = useState<string | null>(null)

  // ── Dropzone ──────────────────────────────────────────────────────────────
  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0]
    if (!file) return
    setOriginalFile(file)
    setOriginalUrl(URL.createObjectURL(file))
    setResultUrl('')
    setStatus('idle')
    setErrorMsg('')
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxSize: 10 * 1024 * 1024, // 10 MB
    multiple: false,
  })

  // ── Apply preset ──────────────────────────────────────────────────────────
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setActivePreset(preset.label)
    setPrompt(preset.prompt)
  }

  // ── Transform ─────────────────────────────────────────────────────────────
  const transform = async () => {
    if (!originalFile || !prompt.trim()) return
    setStatus('loading')
    setErrorMsg('')
    setResultUrl('')

    try {
      const base64 = await fileToBase64(originalFile)

      const res = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, prompt: prompt.trim(), strength }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Transform failed')
      }

      const data = await res.json()
      setResultUrl(data.outputUrl)
      setStatus('done')
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Unknown error')
      setStatus('error')
    }
  }

  // ── Download result ───────────────────────────────────────────────────────
  const downloadResult = async () => {
    if (!resultUrl) return
    const a = document.createElement('a')
    a.href = resultUrl
    a.download = 'imaginex-result.png'
    a.click()
  }

  const canTransform = !!originalFile && prompt.trim().length > 0 && status !== 'loading'

  return (
    <main className="min-h-screen bg-slate-950 bg-mesh">
      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Sparkles size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">ImagiNex</span>
          <span className="text-xs text-slate-500 ml-2 hidden sm:block">AI Image Transformer</span>
        </div>
        <a
          href="https://replicate.com/account/api-tokens"
          target="_blank"
          rel="noreferrer"
          className="text-xs text-slate-500 hover:text-violet-400 transition-colors"
        >
          Get API Key →
        </a>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Turn{' '}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              imagination
            </span>{' '}
            into reality
          </h1>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Upload an image, describe your vision, and let Flux AI reimagine it exactly as you picture it.
          </p>
        </div>

        {/* ── Main 2-col layout ─────────────────────────────────────────── */}
        <div className="grid lg:grid-cols-2 gap-6">

          {/* LEFT — Upload + Controls */}
          <div className="space-y-4">

            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={cn(
                'relative glass rounded-2xl overflow-hidden cursor-pointer transition-all duration-200',
                'flex items-center justify-center min-h-[300px]',
                isDragActive
                  ? 'border-violet-500/60 bg-violet-500/10 scale-[1.01]'
                  : 'hover:border-white/20 hover:bg-white/[0.04]',
                originalUrl ? 'border-0' : ''
              )}
            >
              <input {...getInputProps()} />
              {originalUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalUrl}
                    alt="Original"
                    className="w-full h-full object-contain max-h-[400px] rounded-2xl"
                  />
                  <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100 rounded-2xl">
                    <span className="text-sm font-medium bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                      Click or drop to replace
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center gap-3 p-10 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Upload size={28} className="text-slate-400" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-300">Drop your image here</p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG, WebP · up to 10 MB</p>
                  </div>
                  {isDragActive && (
                    <p className="text-violet-400 text-sm font-medium animate-pulse">Release to upload!</p>
                  )}
                </div>
              )}
            </div>

            {/* Style Presets */}
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Quick presets</p>
              <div className="grid grid-cols-3 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(p)}
                    className={cn(
                      'glass rounded-xl px-3 py-2 text-xs font-medium transition-all duration-150',
                      'hover:bg-violet-500/20 hover:border-violet-500/40 active:scale-95',
                      activePreset === p.label
                        ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                        : 'text-slate-400'
                    )}
                  >
                    {p.emoji} {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt */}
            <div>
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2 block">
                Describe your vision
              </label>
              <textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value)
                  setActivePreset(null)
                }}
                placeholder="e.g. Transform this into a neon-lit cyberpunk cityscape at night, reflective wet streets..."
                rows={4}
                className="w-full glass rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 resize-none focus:outline-none focus:border-violet-500/50 focus:bg-violet-500/5 transition-colors"
              />
            </div>

            {/* Strength Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders size={12} /> Transformation strength
                </label>
                <span className="text-xs font-mono text-violet-400">{Math.round(strength * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.0}
                step={0.05}
                value={strength}
                onChange={(e) => setStrength(parseFloat(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                <span>Subtle edit</span>
                <span>Full reimagine</span>
              </div>
            </div>

            {/* Transform Button */}
            <button
              onClick={transform}
              disabled={!canTransform}
              className={cn(
                'w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2',
                canTransform
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-violet-900/30 hover:shadow-violet-900/50 active:scale-[0.98]'
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              )}
            >
              {status === 'loading' ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Transforming... (20–40s)
                </>
              ) : (
                <>
                  <Wand2 size={16} />
                  Transform with AI
                  <ChevronRight size={14} className="ml-auto opacity-60" />
                </>
              )}
            </button>

            {status === 'error' && (
              <p className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                ⚠️ {errorMsg}
              </p>
            )}
          </div>

          {/* RIGHT — Result panel */}
          <div className="space-y-4">
            <div className="glass rounded-2xl overflow-hidden min-h-[300px] flex items-center justify-center relative">
              {status === 'loading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8">
                  <div className="relative w-20 h-20">
                    <div className="absolute inset-0 rounded-full border-2 border-violet-500/30 animate-ping" />
                    <div className="absolute inset-2 rounded-full border-2 border-violet-500/50 animate-pulse-slow" />
                    <div className="absolute inset-4 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                      <Sparkles size={18} className="text-white" />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-slate-300">Flux AI is working its magic…</p>
                    <p className="text-xs text-slate-500 mt-1">Cold start takes ~20 seconds on first run</p>
                  </div>
                  {/* Shimmer placeholder */}
                  <div className="w-full space-y-3 mt-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-3 rounded-full shimmer bg-white/5" style={{ width: `${70 + i * 10}%` }} />
                    ))}
                  </div>
                </div>
              )}

              {status === 'done' && resultUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resultUrl}
                    alt="Transformed result"
                    className="w-full h-full object-contain max-h-[400px] rounded-2xl"
                  />
                </>
              )}

              {(status === 'idle' || status === 'error') && !resultUrl && (
                <div className="flex flex-col items-center gap-3 text-center p-10">
                  <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center">
                    <Wand2 size={28} className="text-slate-700" />
                  </div>
                  <p className="text-slate-600 text-sm">
                    Your transformed image will appear here
                  </p>
                </div>
              )}
            </div>

            {/* Action buttons — only when result is available */}
            {status === 'done' && resultUrl && (
              <div className="flex gap-3">
                <button
                  onClick={downloadResult}
                  className="flex-1 glass py-2.5 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                >
                  <Download size={15} /> Download
                </button>
                <button
                  onClick={() => {
                    // Feed result back as new input for chained transforms
                    fetch(resultUrl)
                      .then(r => r.blob())
                      .then(blob => {
                        const file = new File([blob], 'result.png', { type: 'image/png' })
                        setOriginalFile(file)
                        setOriginalUrl(URL.createObjectURL(blob))
                        setResultUrl('')
                        setStatus('idle')
                      })
                  }}
                  className="flex-1 glass py-2.5 rounded-xl text-sm font-medium text-violet-400 hover:bg-violet-500/10 border-violet-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw size={15} /> Use as input
                </button>
              </div>
            )}

            {/* Comparison hint */}
            {status === 'done' && resultUrl && originalUrl && (
              <p className="text-center text-[11px] text-slate-600">
                Tip: Click &ldquo;Use as input&rdquo; to chain multiple transformations
              </p>
            )}

            {/* Info panel */}
            <div className="glass rounded-xl p-4 space-y-2">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">How it works</p>
              <div className="space-y-1.5 text-xs text-slate-500">
                <div className="flex gap-2">
                  <span className="text-violet-500 font-bold">1.</span>
                  Upload any image — photo, artwork, screenshot
                </div>
                <div className="flex gap-2">
                  <span className="text-violet-500 font-bold">2.</span>
                  Describe what you want. The more vivid the better.
                </div>
                <div className="flex gap-2">
                  <span className="text-violet-500 font-bold">3.</span>
                  Adjust strength: low = subtle edit, high = full reimagine
                </div>
                <div className="flex gap-2">
                  <span className="text-violet-500 font-bold">4.</span>
                  Flux Dev AI generates your new image in ~20-40s
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
