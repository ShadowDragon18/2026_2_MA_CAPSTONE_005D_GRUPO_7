import { downloadFile } from '@/lib/download-file'
import { requireSupabase } from '@/lib/supabase/client'

// Tablas con datos del negocio incluidas en el backup. Se dejan afuera a
// propósito las tablas de cuentas y seguridad (profiles, login_attempts,
// audit_logs): son datos internos/sensibles, no el historial clínico o
// administrativo que este respaldo busca proteger.
const BACKUP_TABLES = [
  'patients',
  'consultations',
  'prescriptions',
  'optics',
  'captadores',
  'captador_entries',
  'clinic_settings',
] as const

export interface SystemBackupResult {
  generatedAt: string
  counts: Record<string, number>
}

function timestampForFilename(generatedAt: string): string {
  return generatedAt.slice(0, 19).replace(/[:T]/g, '-')
}

/**
 * Descarga un respaldo completo (.json) de todas las tablas del negocio.
 * Es un respaldo de lectura: este botón no restaura datos, solo los baja.
 */
export async function downloadSystemBackup(): Promise<SystemBackupResult> {
  const client = requireSupabase()
  const generatedAt = new Date().toISOString()
  const tables: Record<string, unknown[]> = {}
  const counts: Record<string, number> = {}

  for (const table of BACKUP_TABLES) {
    const { data, error } = await client.from(table).select('*')

    if (error) {
      // Tabla aún no creada en esta instalación: se omite sin romper el
      // resto del respaldo (igual se hace en otras partes del código).
      if (error.code === '42P01' || error.code === 'PGRST205') {
        tables[table] = []
        counts[table] = 0
        continue
      }

      throw new Error(`No fue posible respaldar la tabla "${table}".`)
    }

    tables[table] = data ?? []
    counts[table] = data?.length ?? 0
  }

  const json = JSON.stringify({ generatedAt, tables }, null, 2)
  downloadFile(
    json,
    `exilus-backup-${timestampForFilename(generatedAt)}.json`,
    'application/json',
  )

  return { generatedAt, counts }
}
