import type { SoulDocument } from './types.js'
import { isSoulId } from './soul-id.js'

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

const REQUIRED_FIELDS: string[] = [
  'soul_id', 'name', 'archetype', 'purpose', 'values', 'capabilities', 'memory', 'lineage'
]

/**
 * Validate a Soul Document against the SOUL ID spec.
 * Does not require external schema libraries — validates inline.
 *
 * @example
 * const result = validate(doc)
 * if (!result.valid) console.error(result.errors)
 */
export function validate(doc: unknown): ValidationResult {
  const errors: ValidationError[] = []

  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) {
    return { valid: false, errors: [{ field: 'root', message: 'Soul Document must be a plain object' }] }
  }

  const d = doc as Record<string, unknown>

  // Required fields presence
  for (const field of REQUIRED_FIELDS) {
    if (d[field] === undefined || d[field] === null) {
      errors.push({ field, message: `Required field "${field}" is missing` })
    }
  }

  // soul_id format
  if (d.soul_id !== undefined && !isSoulId(d.soul_id)) {
    errors.push({
      field: 'soul_id',
      message: `Invalid soul_id format: "${d.soul_id}". Expected namespace:archetype:version:instance (lowercase alphanumeric + - _)`
    })
  }

  // name
  if (typeof d.name !== 'string' || d.name.trim().length === 0) {
    errors.push({ field: 'name', message: '"name" must be a non-empty string' })
  }

  // archetype
  if (typeof d.archetype !== 'string' || d.archetype.trim().length === 0) {
    errors.push({ field: 'archetype', message: '"archetype" must be a non-empty string' })
  }

  // purpose
  if (typeof d.purpose !== 'string' || d.purpose.trim().length === 0) {
    errors.push({ field: 'purpose', message: '"purpose" must be a non-empty string' })
  }

  // values
  if (!Array.isArray(d.values) || d.values.length === 0) {
    errors.push({ field: 'values', message: '"values" must be a non-empty array of strings' })
  } else if (!d.values.every((v: unknown) => typeof v === 'string')) {
    errors.push({ field: 'values', message: '"values" must contain only strings' })
  }

  // capabilities
  if (!Array.isArray(d.capabilities)) {
    errors.push({ field: 'capabilities', message: '"capabilities" must be an array' })
  } else if (!d.capabilities.every((c: unknown) => typeof c === 'string')) {
    errors.push({ field: 'capabilities', message: '"capabilities" must contain only strings' })
  }

  // memory
  if (typeof d.memory === 'object' && d.memory !== null) {
    const mem = d.memory as Record<string, unknown>
    const validTypes = ['persistent', 'ephemeral', 'none']
    if (!validTypes.includes(mem.type as string)) {
      errors.push({
        field: 'memory.type',
        message: `"memory.type" must be one of: ${validTypes.join(', ')}`
      })
    }
    if (mem.backend !== undefined) {
      const validBackends = ['file', 'git', 's3']
      if (!validBackends.includes(mem.backend as string)) {
        errors.push({
          field: 'memory.backend',
          message: `"memory.backend" must be one of: ${validBackends.join(', ')}`
        })
      }
    }
  } else if (d.memory !== undefined) {
    errors.push({ field: 'memory', message: '"memory" must be an object' })
  }

  // lineage
  if (typeof d.lineage === 'object' && d.lineage !== null) {
    const lin = d.lineage as Record<string, unknown>
    if (typeof lin.origin !== 'string' || lin.origin.trim().length === 0) {
      errors.push({ field: 'lineage.origin', message: '"lineage.origin" is required and must be a string' })
    }
  } else if (d.lineage !== undefined) {
    errors.push({ field: 'lineage', message: '"lineage" must be an object' })
  }

  // owner (v0.2, optional)
  if (d.owner !== undefined && typeof d.owner === 'object' && d.owner !== null) {
    const own = d.owner as Record<string, unknown>
    const validOwnerTypes = ['individual', 'organization', 'agent']
    if (own.type !== undefined && !validOwnerTypes.includes(own.type as string)) {
      errors.push({
        field: 'owner.type',
        message: `"owner.type" must be one of: ${validOwnerTypes.join(', ')}`
      })
    }
  }

  // trust (v0.2, optional)
  if (d.trust !== undefined && typeof d.trust === 'object' && d.trust !== null) {
    const trust = d.trust as Record<string, unknown>
    const validLevels = ['unverified', 'self-signed', 'vouched', 'verified']
    if (trust.level !== undefined && !validLevels.includes(trust.level as string)) {
      errors.push({
        field: 'trust.level',
        message: `"trust.level" must be one of: ${validLevels.join(', ')}`
      })
    }
  }

  return { valid: errors.length === 0, errors }
}

/**
 * Parse and validate a JSON string or plain object as a SoulDocument.
 * Throws a detailed error if invalid.
 *
 * @example
 * const doc = parse(jsonString)   // throws if invalid
 * const doc = parse(plainObject)  // also works
 */
export function parse(input: string | Record<string, unknown>): SoulDocument {
  let obj: unknown
  if (typeof input === 'string') {
    try {
      obj = JSON.parse(input)
    } catch {
      throw new Error('Invalid JSON: could not parse Soul Document')
    }
  } else {
    obj = input
  }

  const result = validate(obj)
  if (!result.valid) {
    const messages = result.errors.map(e => `  - ${e.field}: ${e.message}`).join('\n')
    throw new Error(`Invalid Soul Document:\n${messages}`)
  }

  return obj as SoulDocument
}
