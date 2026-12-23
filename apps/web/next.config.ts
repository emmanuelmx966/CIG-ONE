import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import url from 'node:url'
import type { NextConfig } from 'next'

// The monorepo keeps a single .env at the repository root; Next only loads
// .env from the app directory, so we pull the root file in here (without
// overriding variables that are already set).
const appDir = path.dirname(url.fileURLToPath(import.meta.url))
const rootEnvPath = path.resolve(appDir, '../../.env')
if (existsSync(rootEnvPath)) {
  for (const line of readFileSync(rootEnvPath, 'utf8').split('\n')) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
    const key = match?.[1]
    const value = match?.[2]
    if (key !== undefined && value !== undefined && process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

const nextConfig: NextConfig = {
  transpilePackages: ['@cig/core'],
  // Native/Node-only packages: keep them out of the server bundle and load
  // them with require() at runtime (pdfkit's browser build breaks SSR).
  serverExternalPackages: ['pg', 'pdfkit', 'exceljs'],
  poweredByHeader: false,
}

export default nextConfig
