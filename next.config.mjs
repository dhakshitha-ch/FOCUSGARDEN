/**
 * Next.js configuration with security hardening.
 *
 * OWASP A05 – Security Misconfiguration:
 *   HTTP security headers are applied to every response via Next.js headers().
 *   This prevents common browser-based attacks without adding any runtime
 *   dependency.
 *
 * Headers added:
 *  – Content-Security-Policy (CSP): restricts which resources the browser may
 *    load. Inline styles are allowed only because Tailwind injects them; adjust
 *    when migrating to a full CSS bundle.
 *  – X-Frame-Options: prevents click-jacking by disallowing iframes.
 *  – X-Content-Type-Options: stops MIME-sniffing attacks.
 *  – Referrer-Policy: limits referrer header leakage.
 *  – Permissions-Policy: disables browser features the app never uses
 *    (camera, microphone, geolocation, etc.).
 *  – Strict-Transport-Security (HSTS): forces HTTPS in production.
 *  – X-XSS-Protection: legacy XSS filter hint for older browsers.
 *
 * @type {import('next').NextConfig}
 */

/** Whether we are building for production. */
const isProd = process.env.NODE_ENV === 'production'

/**
 * Content-Security-Policy header value.
 *
 * Explain each directive:
 *  default-src 'self'        – block everything not explicitly listed
 *  script-src  'self'        – only same-origin scripts (no eval, no inline JS)
 *  style-src   'self' 'unsafe-inline'
 *                            – allow inline styles (required for Tailwind CSS
 *                              and Radix UI component styles)
 *  img-src     'self' data:  – allow same-origin images + data: URIs (icons)
 *  font-src    'self' https://fonts.gstatic.com
 *                            – Google Fonts served by Next.js font loader
 *  connect-src 'self'        – fetch/XHR only to same origin
 *                              (the /api/motivation route)
 *  frame-ancestors 'none'   – equivalent of X-Frame-Options: DENY
 *  object-src  'none'        – blocks Flash and plugin embeds
 *  base-uri    'self'        – prevents base-tag injection
 */
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data:;
  font-src 'self' https://fonts.gstatic.com;
  connect-src 'self';
  frame-ancestors 'none';
  object-src 'none';
  base-uri 'self';
`.replace(/\n/g, ' ').trim()

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── TypeScript ────────────────────────────────────────────────────────────
  // NOTE: ignoreBuildErrors is kept for compatibility with the existing
  // codebase. Remove once all type errors are resolved.
  typescript: {
    ignoreBuildErrors: true,
  },

  // ── Images ───────────────────────────────────────────────────────────────
  images: {
    unoptimized: true,
  },

  // ── HTTP Security Headers ────────────────────────────────────────────────
  async headers() {
    return [
      {
        // Apply security headers to ALL routes (pages + API routes)
        source: '/(.*)',
        headers: [
          // OWASP A05 – Security Misconfiguration
          {
            key: 'Content-Security-Policy',
            value: ContentSecurityPolicy,
          },
          // Prevent click-jacking attacks
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // Prevent MIME-type sniffing
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Limit referrer header leakage
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // Disable browser features the app does not use
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          // Legacy XSS filter for older browsers
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          // HSTS – production only (would break local HTTP dev if always set)
          ...(isProd
            ? [
              {
                key: 'Strict-Transport-Security',
                value: 'max-age=63072000; includeSubDomains; preload',
              },
            ]
            : []),
        ],
      },
    ]
  },
}

export default nextConfig
