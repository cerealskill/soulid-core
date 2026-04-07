import type { SoulId, SoulIdParts } from './types.js'

const SOUL_ID_PATTERN = /^[a-z0-9_-]+:[a-z0-9_-]+:[a-z0-9_-]+:[a-z0-9_-]+$/

/**
 * Check if a string is a valid soul_id.
 * Format: namespace:archetype:version:instance
 *
 * @example
 * isSoulId('soulid:rasputina:v1:001') // true
 * isSoulId('invalid')                 // false
 */
export function isSoulId(value: unknown): value is SoulId {
  return typeof value === 'string' && SOUL_ID_PATTERN.test(value)
}

/**
 * Parse a soul_id into its components.
 * Throws if the soul_id is invalid.
 *
 * @example
 * parseSoulId('soulid:rasputina:v1:001')
 * // { namespace: 'soulid', archetype: 'rasputina', version: 'v1', instance: '001' }
 */
export function parseSoulId(soul_id: string): SoulIdParts {
  if (!isSoulId(soul_id)) {
    throw new Error(
      `Invalid soul_id: "${soul_id}". Expected format: namespace:archetype:version:instance`
    )
  }
  const [namespace, archetype, version, instance] = soul_id.split(':')
  return { namespace, archetype, version, instance }
}

/**
 * Create a soul_id from its components.
 * All parts must match [a-z0-9_-]+
 *
 * @example
 * createSoulId('soulid', 'custodian', 'v1', '001') // 'soulid:custodian:v1:001'
 */
export function createSoulId(
  namespace: string,
  archetype: string,
  version: string,
  instance: string
): SoulId {
  const id = `${namespace}:${archetype}:${version}:${instance}`
  if (!isSoulId(id)) {
    throw new Error(
      `Cannot create soul_id from parts: "${id}". Each part must match [a-z0-9_-]+`
    )
  }
  return id
}

/**
 * Generate a new instance identifier (6-char hex, e.g. "a3f9c1")
 */
export function generateInstance(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(3)
    crypto.getRandomValues(bytes)
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('')
  }
  // Fallback for older Node.js
  return Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')
}
