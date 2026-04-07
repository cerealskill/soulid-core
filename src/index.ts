// @soulid/core — public API
// Spec: https://soulid.io  |  github.com/soulid-spec/spec

export type {
  SoulId,
  SoulIdParts,
  SoulDocument,
  PartialSoulDocument,
  SoulMemory,
  SoulLineage,
  SoulOwner,
  SoulSignature,
  SoulTrust,
  SoulRuntimeHints,
  SoulStorage,
  SoulIPFS,
  SoulDID,
  SoulAnchor,
  MemoryType,
  MemoryBackend,
  OwnerType,
  TrustLevel,
  AnchorNetwork,
  RuntimeAdapterBinding,
} from './types.js'

export { isSoulId, parseSoulId, createSoulId, generateInstance } from './soul-id.js'
export type { ValidationError, ValidationResult } from './validate.js'
export { validate, parse } from './validate.js'
