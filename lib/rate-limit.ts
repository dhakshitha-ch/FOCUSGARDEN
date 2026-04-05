/**
 * In-memory rate limiter using a sliding-window counter per identifier.
 *
 * OWASP A04 – Insecure Design: Enforce rate limits on all public endpoints
 * to prevent abuse, brute-forcing, and API-key exhaustion.
 *
 * Two independent limiters are composed per request:
 *  1. IP-based   – guards against anonymous abuse
 *  2. Header-key – future-proof slot for user-based limiting
 *
 * NOTE: This implementation is single-process (Node.js runtime).
 * For multi-instance / edge deployments swap the Map for a shared
 * store such as Redis (e.g. @vercel/kv or upstash/ratelimit).
 */

interface RateLimitEntry {
  count: number
  windowStart: number
}

// Global store – lives for the lifetime of the Node.js process
const store = new Map<string, RateLimitEntry>()

export interface RateLimitOptions {
  /** Maximum number of requests allowed within the window */
  limit: number
  /** Window duration in seconds */
  windowSeconds: number
}

export interface RateLimitResult {
  allowed: boolean
  /** Remaining requests in the current window */
  remaining: number
  /** Unix timestamp (seconds) when the window resets */
  resetAt: number
}

/**
 * Check and increment the counter for a given identifier.
 *
 * @param identifier - A stable string that identifies the requester
 *                     (e.g. IP address, user-id, or a composite key).
 * @param options    - Window size and limit configuration.
 */
export function rateLimit(
  identifier: string,
  options: RateLimitOptions = { limit: 10, windowSeconds: 60 }
): RateLimitResult {
  const now = Date.now()
  const windowMs = options.windowSeconds * 1000
  const entry = store.get(identifier)

  if (!entry || now - entry.windowStart >= windowMs) {
    // Start a fresh window
    store.set(identifier, { count: 1, windowStart: now })
    return {
      allowed: true,
      remaining: options.limit - 1,
      resetAt: Math.ceil((now + windowMs) / 1000),
    }
  }

  if (entry.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: Math.ceil((entry.windowStart + windowMs) / 1000),
    }
  }

  entry.count += 1
  store.set(identifier, entry)
  return {
    allowed: true,
    remaining: options.limit - entry.count,
    resetAt: Math.ceil((entry.windowStart + windowMs) / 1000),
  }
}

/**
 * Periodically purge stale entries so the Map does not grow unbounded.
 * Runs every 5 minutes and evicts windows that have already expired.
 */
function scheduleCleanup(windowSeconds: number) {
  setInterval(() => {
    const windowMs = windowSeconds * 1000
    const now = Date.now()
    for (const [key, entry] of store) {
      if (now - entry.windowStart >= windowMs * 2) {
        store.delete(key)
      }
    }
  }, 5 * 60 * 1000)
}

// Start cleanup cycle once on module load (no-op in edge runtime)
if (typeof setInterval !== 'undefined') {
  scheduleCleanup(60)
}
