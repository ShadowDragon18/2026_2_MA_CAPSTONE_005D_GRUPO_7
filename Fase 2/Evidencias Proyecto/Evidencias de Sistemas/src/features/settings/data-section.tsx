import { DatabaseBackup, FileSpreadsheet, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { NativeSelect } from '@/components/native-select'
import { downloadSystemBackup } from '@/features/settings/backup-api'
import { exportPatientsToExcel } from '@/features/settings/export-patients'
import { FormStatus } from '@/features/settings/form-status'
import { PATIENT_DATE_FILTER_OPTIONS } from '@/types/patient'
import type { PatientDateFilter } from '@/types/patient'

export function DataSection() {
  const [exportScope, setExportScope] = useState<PatientDateFilter>('all')
  const [exportState, setExportState] = useState<
    { busy: boolean; status: string | null; error: string | null }
  >({ busy: false, status: null, error: null })
  const [backupState, setBackupState] = useState<
    { busy: boolean; status: string | null; error: string | null }
  >({ busy: false, status: null, error: null })

  async function handleExport() {
    setExportState({ busy: true, status: null, error: null })
    try {
      const { exportedCount, totalCount } =
        await exportPatientsToExcel(exportScope)
      const omitted = totalCount - exportedCount
      setExportState({
        busy: false,
        status:
          exportedCount > 0
            ? `Se descargó la planilla con ${exportedCount} ${exportedCount === 1 ? 'paciente' : 'pacientes'}.` +
              (omitted > 0
                ? ` Se omitieron ${omitted} sin atención ni pago registrado.`
                : '')
            : 'No hay pacientes con atención o pago registrado en ese periodo.',
        error: null,
      })
    } catch (exportError) {
      setExportState({
        busy: false,
        status: null,
        error:
          exportError instanceof Error
            ? exportError.message
            : 'No fue posible generar la planilla.',
      })
    }
  }

  async function handleBackup() {
    setBackupState({ busy: true, status: null, error: null })
    try {
      const { counts } = await downloadSystemBackup()
      const total = Object.values(counts).reduce((sum, n) => sum + n, 0)
      setBackupState({
        busy: false,
        status: `Se descargó el respaldo con ${total} registros en total.`,
        error: null,
      })
    } catch (backupError) {
      setBackupState({
        busy: false,
        status: null,
        error:
          backupError instanceof Error
            ? backupError.message
            : 'No fue posible generar el respaldo.',
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Exportar a Excel</CardTitle>
          <CardDescription>
            Descarga una planilla .xlsx (se abre directo en Excel, con las
            columnas bien separadas) con los pacientes del periodo que
            elijas. No incluye pacientes sin ninguna atención ni pago
            registrado.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {exportState.status ? (
            <FormStatus tone="success" message={exportState.status} />
          ) : null}
          {exportState.error ? (
            <FormStatus tone="error" message={exportState.error} />
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <NativeSelect
              className="w-full sm:w-48"
              value={exportScope}
              aria-label="Periodo a exportar"
              onChange={(event) =>
                setExportScope(event.target.value as PatientDateFilter)
              }
            >
              {PATIENT_DATE_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </NativeSelect>

            <Button
              type="button"
              className="rounded-lg"
              disabled={exportState.busy}
              onClick={() => {
                void handleExport()
              }}
            >
              {exportState.busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="size-4" />
              )}
              Exportar a Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backup del sistema</CardTitle>
          <CardDescription>
            Descarga un respaldo (.json) con pacientes, consultas, recetas,
            ópticas, captadores y la configuración de la clínica. Es solo de
            lectura: guarda el archivo en un lugar seguro, no se usa para
            restaurar datos automáticamente dentro de Exilus.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {backupState.status ? (
            <FormStatus tone="success" message={backupState.status} />
          ) : null}
          {backupState.error ? (
            <FormStatus tone="error" message={backupState.error} />
          ) : null}

          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            disabled={backupState.busy}
            onClick={() => {
              void handleBackup()
            }}
          >
            {backupState.busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <DatabaseBackup className="size-4" />
            )}
            Crear backup completo
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
