/**
 * JUSTIFICATION: passwords are the primary attack surface of an ERP.
 * This suite pins the Argon2id contract: algorithm id, OWASP 2024 parameters,
 * verify semantics, rehash detection and the strong-password policy required
 * by the setup wizard and user management.
 */
import { describe, expect, it } from 'vitest'
import {
  ARGON2_PARAMS,
  hashPassword,
  isArgon2idHash,
  needsRehash,
  validatePasswordStrength,
  verifyPassword,
} from '../../packages/core/src/server/argon.ts'

describe('Argon2id password hashing', () => {
  it('produces $argon2id$ hashes with the OWASP 2024 parameters', async () => {
    const hash = await hashPassword('Cig0ne-2026!')
    expect(hash.startsWith('$argon2id$')).toBe(true)
    expect(hash).toContain(`m=${ARGON2_PARAMS.memoryCost},t=${ARGON2_PARAMS.timeCost},p=${ARGON2_PARAMS.parallelism}`)
  })

  it('verifies the correct password and rejects the wrong one', async () => {
    const hash = await hashPassword('C0rrect-Horse-Battery!')
    expect(await verifyPassword(hash, 'C0rrect-Horse-Battery!')).toBe(true)
    expect(await verifyPassword(hash, 'wrong-password')).toBe(false)
  })

  it('never stores plain text (hash differs from input and is salted)', async () => {
    const a = await hashPassword('same-password-123!')
    const b = await hashPassword('same-password-123!')
    expect(a).not.toEqual('same-password-123!')
    expect(a).not.toEqual(b) // per-hash random salt
  })

  it('detects hashes that need a rehash (weak parameters)', () => {
    const weak = '$argon2id$v=19$m=4096,t=1,p=1$c2FsdA$h4shh4shh4shh4shh4shh4shh4shh4shh4shh4shh4sh'
    const current = `$argon2id$v=19$m=${ARGON2_PARAMS.memoryCost},t=${ARGON2_PARAMS.timeCost},p=${ARGON2_PARAMS.parallelism}$c2FsdA$h4shh4shh4shh4shh4shh4shh4shh4shh4shh4shh4sh`
    expect(needsRehash(weak)).toBe(true)
    expect(needsRehash(current)).toBe(false)
    expect(needsRehash('garbage')).toBe(true)
    expect(isArgon2idHash('$argon2i$...')).toBe(false)
  })

  it('enforces the strong-password policy (12+ chars, upper, lower, digit, symbol)', () => {
    expect(validatePasswordStrength('Cig0ne-2026!').ok).toBe(true)
    expect(validatePasswordStrength('short').ok).toBe(false)
    expect(validatePasswordStrength('alllowercase123!').ok).toBe(false)
    expect(validatePasswordStrength('ALLUPPERCASE123!').ok).toBe(false)
    expect(validatePasswordStrength('NoDigits-Password!').ok).toBe(false)
    expect(validatePasswordStrength('NoSymbolsPassword1').ok).toBe(false)
    expect(validatePasswordStrength('abcdefghijklmno').ok).toBe(false)
  })
})
