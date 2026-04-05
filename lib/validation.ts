/**
 * Shared input validation schemas for the Focus Garden API.
 *
 * OWASP A03 – Injection / A04 – Insecure Design:
 *  - Validate every field's type and length before use.
 *  - Strip unexpected fields (allowlist approach).
 *  - Reject requests that fail schema checks with a 400 response.
 *
 * Zod is already a project dependency, so we use it for
 * schema-based validation with zero additional cost.
 */

import { z } from 'zod'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * Maximum length for a prompt string sent to the AI.
 * Keeps costs bounded and prevents prompt-injection payloads.
 */
export const MAX_PROMPT_LENGTH = 500

/**
 * Allowlist of focus session durations (in minutes).
 * Only these values are meaningful to the application.
 */
export const VALID_DURATIONS = [1, 5, 10, 15, 20, 25, 30, 45, 50, 60, 90, 120] as const

// ---------------------------------------------------------------------------
// Motivation endpoint schema
// ---------------------------------------------------------------------------

/**
 * POST /api/motivation request body.
 *
 * The client sends `{ prompt }`.  We validate:
 *  - `prompt` is a non-empty string
 *  - `prompt` is at most MAX_PROMPT_LENGTH characters
 *  - No extra fields are accepted (strict mode)
 */
export const MotivationRequestSchema = z
    .object({
        prompt: z
            .string({
                required_error: 'prompt is required',
                invalid_type_error: 'prompt must be a string',
            })
            .min(1, 'prompt must not be empty')
            .max(MAX_PROMPT_LENGTH, `prompt must be at most ${MAX_PROMPT_LENGTH} characters`)
            // Strip any leading/trailing whitespace before further processing
            .transform((v) => v.trim()),
    })
    // Reject requests that contain extra fields – prevents parameter pollution
    .strict()

export type MotivationRequest = z.infer<typeof MotivationRequestSchema>

// ---------------------------------------------------------------------------
// Shared error response helper
// ---------------------------------------------------------------------------

/**
 * Build a consistent validation-error JSON response body.
 * The structure matches what the client already expects (just `message`).
 */
export function buildValidationErrorResponse(issues: z.ZodIssue[]) {
    const details = issues.map((i) => ({ field: i.path.join('.'), message: i.message }))
    return {
        error: 'Validation error',
        details,
    }
}
