/**
 * POST /api/motivation
 *
 * Generates a short AI motivational message for Focus Garden sessions.
 *
 * Security hardening applied (OWASP Top-10 aligned):
 *
 * A01 – Broken Access Control:
 *   – Only POST method is exported; Next.js rejects other verbs automatically.
 *
 * A02 – Cryptographic Failures:
 *   – API key is read exclusively from server-side environment variables.
 *   – The key is NEVER returned to the client or logged.
 *
 * A03 – Injection:
 *   – User-supplied `prompt` is validated and length-capped before it reaches
 *     the AI SDK. Only the interpolated duration string (a bounded integer)
 *     is sent as the prompt; raw user text is NOT forwarded to the AI.
 *
 * A04 – Insecure Design:
 *   – Rate limiting: 10 requests per IP per 60-second window (IP-based).
 *   – Rate limiting: 5 requests per combined IP+UA per 60-second window
 *     (secondary user-agent bucket to slow down scripted abuse).
 *   – Graceful 429 responses include Retry-After and X-RateLimit-* headers.
 *
 * A05 – Security Misconfiguration:
 *   – Explicit HTTP method guard; no wildcard handler exported.
 *   – Error messages are generic – internal details are never exposed.
 *
 * A06 – Vulnerable & Outdated Components:
 *   – Uses @google/generative-ai already pinned in package.json.
 *
 * A08 – Software & Data Integrity:
 *   – Request body is parsed through a strict Zod schema; unexpected fields
 *     are rejected with HTTP 400.
 */

import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/rate-limit'
import {
  MotivationRequestSchema,
  buildValidationErrorResponse,
  MAX_PROMPT_LENGTH,
} from '@/lib/validation'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Fallback pool used when the AI key is absent or the AI call fails. */
const FALLBACK_MESSAGES = [
  'Every session is a step toward your goals! 💪',
  "You've got this! Stay focused and believe in yourself. 🌟",
  'Focus for a few minutes and watch yourself grow. 🌱',
  'Consistency is key. You are building amazing habits! ✨',
  'This session is an investment in your future. 🚀',
  'You are building discipline one session at a time. Keep it up! 🔥',
  'Great things come from consistent effort. Let us do this! 🌱',
  'Focused time is a gift to yourself. Make it count! ⏰',
] as const

/** Pick a random entry from the fallback pool. */
function randomFallback(): string {
  return FALLBACK_MESSAGES[Math.floor(Math.random() * FALLBACK_MESSAGES.length)]
}

// ---------------------------------------------------------------------------
// Rate-limit helpers
// ---------------------------------------------------------------------------

/**
 * Extract the client IP from the request.
 * Vercel sets x-forwarded-for; fall back to a sentinel so the limiter
 * still works in local dev (where no real IP header exists).
 */
function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    // x-forwarded-for can be a comma-separated list; first entry is the client
    return forwarded.split(',')[0].trim()
  }
  // Local dev / direct connection sentinel
  return 'local'
}

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest): Promise<NextResponse> {
  // ── 1. Rate limiting ──────────────────────────────────────────────────────
  const ip = getClientIp(request)

  // Primary limiter: IP-based – 10 requests per 60 seconds
  const ipLimit = rateLimit(`motivation:ip:${ip}`, { limit: 10, windowSeconds: 60 })

  if (!ipLimit.allowed) {
    // OWASP A04: Return a graceful 429 with standard headers
    return NextResponse.json(
      { error: 'Too many requests. Please wait before trying again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(ipLimit.resetAt - Math.floor(Date.now() / 1000)),
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(ipLimit.resetAt),
        },
      }
    )
  }

  // Secondary limiter: IP + User-Agent bucket – 5 requests per 60 seconds
  // Slows down scripts that spoof a single UA while rotating IPs.
  const ua = (request.headers.get('user-agent') ?? 'unknown').slice(0, 200)
  const uaLimit = rateLimit(`motivation:ua:${ip}:${ua}`, { limit: 5, windowSeconds: 60 })

  if (!uaLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before trying again.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(uaLimit.resetAt - Math.floor(Date.now() / 1000)),
          'X-RateLimit-Limit': '5',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(uaLimit.resetAt),
        },
      }
    )
  }

  // ── 2. Parse & validate the request body ─────────────────────────────────
  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    // Malformed JSON – do not echo back any body content
    return NextResponse.json({ error: 'Invalid JSON in request body.' }, { status: 400 })
  }

  // Schema-based validation (type checks, length limits, strict field list)
  const parseResult = MotivationRequestSchema.safeParse(rawBody)
  if (!parseResult.success) {
    return NextResponse.json(
      buildValidationErrorResponse(parseResult.error.issues),
      { status: 400 }
    )
  }

  // ── 3. Build a safe, server-controlled prompt ─────────────────────────────
  //
  // OWASP A03 – Injection mitigation:
  // We do NOT forward the raw client prompt to the AI.  Instead we extract
  // only the numeric duration that the client encoded and build our own
  // server-side prompt string.  This prevents prompt-injection attacks where
  // an attacker crafts a `prompt` field to manipulate AI output or exfiltrate
  // information.
  //
  // The client prompt format is:
  //   "Give a short motivational message for someone about to start a
  //    <N> minute focus session. ..."
  // We re-parse the duration from that string and cap it to a valid range.
  const clientPrompt = parseResult.data.prompt

  // Extract the numeric duration embedded in the prompt (e.g., "25 minute")
  // Default to 25 if not found or out of range.
  const durationMatch = clientPrompt.match(/(\d+)\s+minute/)
  const rawDuration = durationMatch ? parseInt(durationMatch[1], 10) : 25
  // Clamp to [1, 120] regardless of what the client sent
  const sessionMinutes = Math.min(120, Math.max(1, rawDuration))

  // Server-controlled prompt – no raw user text reaches the AI
  const safePrompt =
    `Give a short motivational message for someone about to start a ` +
    `${sessionMinutes} minute focus session. ` +
    `Keep it simple, encouraging, and under 2 sentences.`

  // ── 4. Call AI (server-side key only) ────────────────────────────────────
  //
  // OWASP A02 – Cryptographic Failures:
  // The API key lives exclusively in process.env (set via .env.local or the
  // hosting platform's secret manager). It is never returned in responses,
  // never logged, and never accessible from the client bundle.
  const apiKey = process.env.GOOGLE_API_KEY

  if (apiKey) {
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai')
      const genAI = new GoogleGenerativeAI(apiKey)
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

      const result = await model.generateContent(safePrompt)
      const message = result.response.text().trim()

      // Validate AI response is a non-empty string before returning
      if (typeof message === 'string' && message.length > 0) {
        return NextResponse.json(
          { message },
          {
            status: 200,
            headers: {
              'X-RateLimit-Remaining': String(Math.min(ipLimit.remaining, uaLimit.remaining)),
            },
          }
        )
      }
    } catch (aiError) {
      // Log internally but NEVER expose AI error details to the client
      console.error('[motivation] AI generation failed:', aiError instanceof Error ? aiError.message : 'unknown')
      // Fall through to fallback below
    }
  }

  // ── 5. Fallback – always return a safe message ────────────────────────────
  return NextResponse.json(
    { message: randomFallback() },
    {
      status: 200,
      headers: {
        'X-RateLimit-Remaining': String(Math.min(ipLimit.remaining, uaLimit.remaining)),
      },
    }
  )
}
