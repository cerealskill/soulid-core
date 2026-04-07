// ============================================================
// @soulid/core — Types for SOUL ID Soul Documents
// Spec: https://soulid.io  |  github.com/soulid-spec/spec
// ============================================================

// ─── soul_id ────────────────────────────────────────────────
/** Canonical soul_id string: namespace:archetype:version:instance */
export type SoulId = string

/** Parsed components of a soul_id */
export interface SoulIdParts {
  namespace: string
  archetype: string
  version: string
  instance: string
}

// ─── Memory ─────────────────────────────────────────────────
export type MemoryType = 'persistent' | 'ephemeral' | 'none'
export type MemoryBackend = 'file' | 'git' | 's3'

export interface SoulMemory {
  type: MemoryType
  scope?: string
  backend?: MemoryBackend
}

// ─── Lineage ─────────────────────────────────────────────────
export interface SoulLineage {
  /** The originating soul_id namespace:archetype:version (without instance) */
  origin: string
  parent?: string | null
  forked_from?: string | null
  version?: string
  created_at?: string
  source?: string
}

// ─── Owner (v0.2) ────────────────────────────────────────────
export type OwnerType = 'individual' | 'organization' | 'agent'

export interface SoulOwner {
  id: string
  type?: OwnerType
  did?: string
  public_key?: string
}

// ─── Signature (v0.2) ────────────────────────────────────────
export interface SoulSignature {
  algorithm: string
  value: string
  signed_at?: string
}

// ─── Trust (v0.2) ────────────────────────────────────────────
export type TrustLevel = 'unverified' | 'self-signed' | 'vouched' | 'verified'

export interface SoulTrust {
  level?: TrustLevel
  vouchers?: SoulId[]
}

// ─── Runtime Hints (v0.3) ────────────────────────────────────
export interface RuntimeAdapterBinding {
  runtime?: string
  version?: string
  workspace?: string
  identity_binding?: Record<string, unknown>
  memory_binding?: Record<string, unknown>
  capability_binding?: Record<string, unknown>
}

export interface SoulRuntimeHints {
  preferred?: string[]
  compatibility?: string[]
  adapters?: Record<string, RuntimeAdapterBinding>
  /** Flat fields used in practice */
  preferred_runtime?: string
  model?: string
  soul_file?: string
  memory_strategy?: string
  [key: string]: unknown
}

// ─── Storage / IPFS (v0.6) ───────────────────────────────────
export interface SoulIPFS {
  cid?: string
  gateway?: string
  pinned_at?: string
}

export interface SoulStorage {
  ipfs?: SoulIPFS
}

// ─── DID (v0.6) ──────────────────────────────────────────────
export interface SoulDID {
  /** did:soul:<namespace>:<archetype>:<instance> */
  id?: string
  document_url?: string
}

// ─── On-chain Anchors (v0.6) ─────────────────────────────────
export type AnchorNetwork = 'base' | 'ethereum' | 'polygon' | 'arbitrum'

export interface SoulAnchor {
  network: AnchorNetwork
  contract?: string
  tx: string
  block?: number
  anchored_at?: string
}

// ─── Soul Document ───────────────────────────────────────────
/**
 * SOUL ID Soul Document — the portable identity record for an autonomous entity.
 *
 * @see https://soulid.io/docs
 * @see https://github.com/soulid-spec/spec
 */
export interface SoulDocument {
  /** Canonical identity string: namespace:archetype:version:instance */
  soul_id: SoulId

  /** Human-readable name */
  name: string

  /** The entity's archetype — its essential nature or role */
  archetype: string

  /** A concise statement of the entity's primary purpose */
  purpose: string

  /** Core values that guide behavior */
  values: string[]

  /** Named capabilities the entity can exercise */
  capabilities: string[]

  /** Memory configuration */
  memory: SoulMemory

  /** Provenance and evolution chain */
  lineage: SoulLineage

  // ── v0.2 fields ──
  owner?: SoulOwner
  signature?: SoulSignature
  trust?: SoulTrust

  // ── v0.3 fields ──
  runtime_hints?: SoulRuntimeHints
  tags?: string[]

  // ── v0.6 fields ──
  storage?: SoulStorage
  did?: SoulDID
  anchors?: SoulAnchor[]

  /** Allow extra fields per spec (additionalProperties: true) */
  [key: string]: unknown
}

/** Partial Soul Document — for construction or update operations */
export type PartialSoulDocument = Partial<SoulDocument> & {
  soul_id: SoulId
}
