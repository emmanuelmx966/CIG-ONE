#!/usr/bin/env node
/**
 * CIG ONE — genera los manuales de usuario por módulo (ES y EN) a partir del
 * registro de metadatos: entidades, campos, permisos, flujo de estados y URL.
 * Salida: docs/{es,en}/{usuario,user}/manual-por-{modulo,module}/<id>.md
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ALL_ENTITIES, GROUP_LABELS, MODULES } from '../packages/core/src/modules/index.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function fieldTable(entityDef, locale) {
  const header =
    locale === 'es'
      ? '| Campo | Tipo | Obligatorio | Descripción |'
      : '| Field | Type | Required | Description |'
  const rows = entityDef.fields.map((f) => {
    const type = f.type === 'decimal' && f.precision ? `NUMERIC(${f.precision[0]},${f.precision[1]})` : f.type
    const required = f.required ? (locale === 'es' ? 'sí' : 'yes') : '—'
    const desc = [f.enumValues ? `${f.enumValues.join(' · ')}` : '', f.fk ? `→ ${f.fk.entity}` : '']
      .filter(Boolean)
      .join(' ')
    return `| \`${f.name}\` | ${type} | ${required} | ${f.label[locale]}${desc === '' ? '' : ` — ${desc}`} |`
  })
  return [header, '| --- | --- | --- | --- |', ...rows].join('\n')
}

function workflowSection(entityDef, locale) {
  if (entityDef.workflow === undefined) return ''
  const wf = entityDef.workflow
  const lines =
    locale === 'es'
      ? ['### Flujo de estados', '', `Estado inicial: \`${wf.initial}\``, '']
      : ['### Status workflow', '', `Initial status: \`${wf.initial}\``, '']
  for (const tr of wf.transitions) {
    const perm = tr.permission ? ` *(requiere ${tr.permission})*` : ''
    lines.push(locale === 'es' ? `- \`${tr.from}\` → \`${tr.to}\`${perm}` : `- \`${tr.from}\` → \`${tr.to}\`${perm}`)
  }
  lines.push('')
  return lines.join('\n')
}

function render(mod, locale) {
  const isEs = locale === 'es'
  const dir = isEs ? 'usuario/manual-por-modulo' : 'user/manual-by-module'
  const L = (es, en) => (isEs ? es : en)
  const lines = []
  lines.push(`# ${mod.name[locale]}`)
  lines.push('')
  lines.push(`> ${L('Módulo', 'Module')} \`${mod.id}\` — ${GROUP_LABELS[mod.group][locale]} · ${L('Ruta', 'Route')}: \`/${locale}/modules/${mod.id}\``)
  lines.push('')
  lines.push(mod.description[locale])
  lines.push('')
  lines.push(`## ${L('Permisos', 'Permissions')}`)
  lines.push('')
  lines.push(mod.actions.map((a) => `\`${mod.id}:${a}\``).join(' · '))
  lines.push('')
  lines.push(`## ${L('Entidades', 'Entities')}`)
  for (const entityDef of mod.entities) {
    lines.push('')
    lines.push(`### ${entityDef.label[locale]} (\`${entityDef.slug}\`)`)
    lines.push('')
    lines.push(
      `- ${L('Tabla', 'Table')}: \`${entityDef.table}\`` +
        (entityDef.plantScoped ? ` · ${L('datos por planta', 'per-plant data')}` : '') +
        (entityDef.readOnly ? ` · ${L('solo lectura', 'read-only')}` : ''),
    )
    lines.push('')
    lines.push(fieldTable(entityDef, locale))
    lines.push('')
    lines.push(workflowSection(entityDef, locale))
  }
  lines.push('---')
  lines.push('')
  lines.push(
    L(
      `Documentación generada desde el registro de módulos (\`packages/core/src/modules\`); el sistema de 45 módulos comparte la misma interfaz genérica de listado, creación, edición, transiciones y auditoría.`,
      `Documentation generated from the module registry (\`packages/core/src/modules\`); the 45-module system shares the same generic interface for listing, creating, editing, transitions and auditing.`,
    ),
  )
  return { path: path.join(ROOT, 'docs', locale, dir, `${mod.id}.md`), content: lines.join('\n') + '\n' }
}

let count = 0
for (const locale of ['es', 'en']) {
  for (const mod of MODULES) {
    const out = render(mod, locale)
    await mkdir(path.dirname(out.path), { recursive: true })
    await writeFile(out.path, out.content)
    count += 1
  }
  // Index per locale
  const isEs = locale === 'es'
  const dir = isEs ? 'usuario/manual-por-modulo' : 'user/manual-by-module'
  const index = [
    isEs ? '# Manuales por módulo' : '# Manuals by module',
    '',
    isEs
      ? 'CIG ONE incluye 45 módulos funcionales. Cada manual describe permisos, entidades, campos y flujo de estados. Generados desde el registro de módulos del código fuente.'
      : 'CIG ONE ships 45 functional modules. Each manual describes permissions, entities, fields and status flow. Generated from the source-code module registry.',
    '',
    ...MODULES.map((m) => `- [${m.name[locale]}](./${m.id}.md)`),
    '',
  ].join('\n')
  await writeFile(path.join(ROOT, 'docs', locale, dir, 'README.md'), index)
}

console.log(`module manuals written: ${count} files + 2 indexes (${ALL_ENTITIES.length} entities documented)`)
