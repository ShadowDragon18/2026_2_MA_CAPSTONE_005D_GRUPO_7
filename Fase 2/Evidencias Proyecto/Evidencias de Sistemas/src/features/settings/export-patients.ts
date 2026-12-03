import writeXlsxFile from 'write-excel-file/browser'
import type { Cell } from 'write-excel-file/browser'
import { listPatients } from '@/features/patients/api'
import {
  getCaptadorName,
  getPatientFullName,
  hasPatientActivity,
} from '@/features/patients/utils'
import { formatShortDate, formatTime } from '@/lib/format'
import { EMPTY_PATIENT_FILTERS } from '@/types/patient'
import type { Patient, PatientDateFilter } from '@/types/patient'

const HEADER_STYLE = {
  fontWeight: 'bold' as const,
  backgroundColor: '#e8f0fe',
}

function header(value: string, align?: 'right'): Cell {
  return { value, ...HEADER_STYLE, ...(align ? { align } : {}) }
}

// Ancho de cada columna, en caracteres (mismo orden que las cabeceras).
const COLUMN_WIDTHS = [
  12, 12, 14, 26, 7, 14, 20, 18, 13, 10, 10, 11, 14, 12, 9, 30, 24, 24,
]

function textCell(value: string | null | undefined): Cell {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function numberCell(
  value: number | null,
  format: string,
): Cell {
  if (value === null) {
    return null
  }

  return { value, type: Number, format, align: 'right' }
}

function patientRow(patient: Patient): Cell[] {
  return [
    textCell(formatShortDate(patient.registeredAt)),
    textCell(patient.documentType),
    textCell(patient.documentNumber),
    textCell(getPatientFullName(patient)),
    numberCell(patient.age, '0'),
    textCell(patient.benefit),
    textCell(getCaptadorName(patient)),
    textCell(patient.opticalName),
    numberCell(patient.amount, '"$"#,##0'),
    textCell(patient.entryTime ? formatTime(patient.entryTime) : null),
    textCell(patient.exitTime ? formatTime(patient.exitTime) : null),
    numberCell(patient.durationMinutes, '0" min"'),
    textCell(patient.paymentMethod),
    textCell(patient.paymentStatus),
    textCell(patient.isWarranty ? 'Sí' : 'No'),
    textCell(patient.generalObservation),
    textCell(patient.condition),
    textCell(patient.email),
  ]
}

function timestampForFilename(): string {
  return new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
}

export interface ExportPatientsResult {
  /** Cuántos pacientes quedaron en el archivo. */
  exportedCount: number
  /** Cuántos había en total antes de quitar los que no tienen actividad. */
  totalCount: number
}

/**
 * Descarga un .xlsx (planilla real de Excel, no un .csv) con los pacientes
 * del periodo elegido. Se excluyen los que nunca tuvieron una atención ni
 * un pago registrado (sin hora de entrada/salida, sin pago, sin condición
 * y sin monto): existen en el sistema pero no aportan nada al reporte.
 */
export async function exportPatientsToExcel(
  dateFilter: PatientDateFilter,
): Promise<ExportPatientsResult> {
  const allPatients = await listPatients({
    ...EMPTY_PATIENT_FILTERS,
    date: dateFilter,
  })
  const patients = allPatients.filter(hasPatientActivity)

  const headerRow: Cell[] = [
    header('Fecha registro'),
    header('Tipo documento'),
    header('Documento'),
    header('Nombre completo'),
    header('Edad', 'right'),
    header('Prestación'),
    header('Captador'),
    header('Óptica'),
    header('Monto', 'right'),
    header('H. entrada'),
    header('H. salida'),
    header('Promedio', 'right'),
    header('Modo pago'),
    header('Estado pago'),
    header('Garantía'),
    header('Observación general'),
    header('Condición'),
    header('Email'),
  ]

  const data = [headerRow, ...patients.map(patientRow)]

  if (patients.length > 0) {
    await writeXlsxFile(data, {
      columns: COLUMN_WIDTHS.map((width) => ({ width })),
      sheet: 'Pacientes',
      stickyRowsCount: 1,
    }).toFile(`pacientes-exilus-${timestampForFilename()}.xlsx`)
  }

  return { exportedCount: patients.length, totalCount: allPatients.length }
}
