/** CIG ONE — structured JSON logging to stdout. */
type Level = 'debug' | 'info' | 'warn' | 'error'

const LEVELS: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 }

function currentLevel(): number {
  const raw = process.env.CIG_LOG_LEVEL ?? 'info'
  const level = (['debug', 'info', 'warn', 'error'] as const).find((l) => l === raw)
  return LEVELS[level ?? 'info']
}

function log(level: Level, message: string, fields: Record<string, unknown> = {}): void {
  if (LEVELS[level] < currentLevel()) return
  const line = JSON.stringify({ ts: new Date().toISOString(), level, message, ...fields })
  if (level === 'error') console.error(line)
  else console.log(line)
}

export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => log('debug', message, fields),
  info: (message: string, fields?: Record<string, unknown>) => log('info', message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => log('warn', message, fields),
  error: (message: string, fields?: Record<string, unknown>) => log('error', message, fields),
}
