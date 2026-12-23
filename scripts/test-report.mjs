#!/usr/bin/env node
/**
 * CIG ONE — consolidated test report (Markdown) from:
 *   - vitest JSON run (unit + integration)  → test-report/vitest.json
 *   - coverage summary                      → coverage/coverage-summary.json
 *   - E2E HTTP scenario                     → test-report/e2e.json
 * Output: test-report/report.md
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return null
  }
}

const vitest = await readJson(path.join(ROOT, 'test-report/vitest.json'))
const coverage = await readJson(path.join(ROOT, 'coverage/coverage-summary.json'))
const e2e = await readJson(path.join(ROOT, 'test-report/e2e.json'))

const lines = []
lines.push('# CIG ONE — Informe de ejecución de pruebas / Test run report')
lines.push('')
lines.push(`Generado / Generated: ${new Date().toISOString()}`)
lines.push('')

if (vitest !== null) {
  lines.push('## Vitest (unitarias + integración / unit + integration)')
  lines.push('')
  lines.push(`- Archivos de prueba / test files: **${vitest.numTotalTestSuites}**`)
  lines.push(`- Pruebas / tests: **${vitest.numPassedTests}/${vitest.numTotalTests} superadas (passed)**`)
  if (vitest.numFailedTests > 0) lines.push(`- Fallidas / failed: **${vitest.numFailedTests}**`)
  lines.push(`- Duración / duration: ${Math.round(vitest.testResults.reduce((acc, r) => acc + (r.duration ?? 0), 0)) / 1000}s`)
  lines.push('')
}

if (coverage !== null) {
  const t = coverage.total
  lines.push('## Cobertura de la lógica de negocio (`packages/core`) / Business-logic coverage')
  lines.push('')
  lines.push('| Métrica / Metric | % |')
  lines.push('| --- | --- |')
  for (const [key, label] of [
    ['statements', 'Sentencias / Statements'],
    ['lines', 'Líneas / Lines'],
    ['functions', 'Funciones / Functions'],
    ['branches', 'Ramas / Branches'],
  ]) {
    lines.push(`| ${label} | ${t[key].pct}% (${t[key].covered}/${t[key].total}) |`)
  }
  lines.push('')
  lines.push('> La capa de adaptación HTTP (`server/api-routes.ts`) se cubre con el E2E de 29 pasos, no con la métrica unitaria. / The HTTP adapter layer is covered by the 29-step E2E, not by the unit metric.')
  lines.push('')
}

if (e2e !== null) {
  lines.push('## E2E sobre HTTP (ambas apps en puertos distintos / both apps on distinct ports)')
  lines.push('')
  lines.push(`- Pasos / steps: **${e2e.passed}/${e2e.total} superados (passed)**`)
  lines.push(`- Puertos / ports: web=:${e2e.ports.web} admin=:${e2e.ports.admin}`)
  lines.push('')
  lines.push('| Paso / Step | Resultado | Detalle |')
  lines.push('| --- | --- | --- |')
  for (const step of e2e.steps) {
    lines.push(`| ${step.ok ? '✓' : '✕'} ${step.name} | ${step.ok ? 'OK' : 'FAIL'} | ${step.detail} |`)
  }
  lines.push('')
}

await mkdir(path.join(ROOT, 'test-report'), { recursive: true })
await writeFile(path.join(ROOT, 'test-report/report.md'), lines.join('\n'))
console.log(`report written: test-report/report.md (${e2e?.passed ?? 0}/${e2e?.total ?? 0} e2e, ${vitest?.numPassedTests ?? 0}/${vitest?.numTotalTests ?? 0} vitest)`)
