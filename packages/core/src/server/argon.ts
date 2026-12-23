/**
 * CIG ONE — Argon2id password hashing (the ONLY allowed algorithm).
 * Parameters follow the OWASP 2024+ baseline: 19 MiB memory, 2 iterations,
 * parallelism 1. Stored hashes are `$argon2id$v=..$m=..,t=..,p=..$salt$hash`.
 */
import { hash as argon2Hash, verify as argon2Verify } from '@node-rs/argon2'
import type { DictionaryKey } from '../i18n/es.ts'

export const ARGON2_PARAMS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const

export async function hashPassword(password: string): Promise<string> {
  return argon2Hash(password, ARGON2_PARAMS)
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return argon2Verify(hash, password)
}

export function isArgon2idHash(hash: string): boolean {
  return hash.startsWith('$argon2id$')
}

/**
 * True when the stored hash uses parameters below the current policy and
 * should be re-hashed at the next successful login. @node-rs/argon2 does not
 * ship needsRehash(), so we parse the encoded hash ourselves.
 */
export function needsRehash(hash: string): boolean {
  const match = /^\$argon2id\$v=(\d+)\$m=(\d+),t=(\d+),p=(\d+)\$/.exec(hash)
  if (match === null) return true
  const memory = match[2]
  const time = match[3]
  const parallelism = match[4]
  if (memory === undefined || time === undefined || parallelism === undefined) return true
  return (
    Number(memory) < ARGON2_PARAMS.memoryCost ||
    Number(time) < ARGON2_PARAMS.timeCost ||
    Number(parallelism) < ARGON2_PARAMS.parallelism
  )
}

export interface PasswordStrength {
  ok: boolean
  errorKey?: DictionaryKey
}

/** Strong password policy: 12+ chars, upper, lower, digit and symbol. */
export function validatePasswordStrength(password: string): PasswordStrength {
  const ok =
    password.length >= 12 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  return ok ? { ok } : { ok: false, errorKey: 'auth.weakPassword' }
}
