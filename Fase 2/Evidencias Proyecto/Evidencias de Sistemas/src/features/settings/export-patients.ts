import { listPatients } from '@/features/patients/api'
import { getCaptadorName, getPatientFullName } from '@/features/patients/utils'
import {
  formatCurrency,
  formatDurationMinutes,
  formatShortDate,
  formatTime,
} from '@/lib/format'
import { downloadFile } from '@/lib/download-file'
import { EMPTY_PATIENT_FILTERS } from '@/types/patient'
import type { Patient } from '@/types/patient'

const CSV_HEADERS = [
  'Fecha registro',
  'Tipo documento',
  'Documento',
  'Nombre completo',
  'Edad',
  'Prestación',
  'Captador',
  'Óptica',
  'Monto',
  'H. entrada',
  'H. salida',
  'Promedio',
  'Modo pago',
  'Estado pago',
  'Garantía',
  'Observación general',
  'Condición',
  'Email',
]

function patientToRow(patient: Patient): string[] {
  return [
    formatShortDate(patient.registeredAt),
    patient.documentType,
    patient.documentNumber ?? '',
    getPatientFullName(patient),
    patient.age !== null ? String(patient.age) : '',
    patient.benefit ?? '',
    getCaptadorName(patient),
    patient.opticalName ?? '',
    formatCurrency(patient.amount),
    patient.entryTime ? formatTime(patient.entryTime) : '',
    patient.exitTime ? formatTime(patient.exitTime) : '',
    patient.durationMinutes !== null
      ? formatDurationMinutes(patient.durationMinutes)
      : '',
    patient.paymentMethod ?? '',
    patient.paymentStatus ?? '',
    patient.isWarranty ? 'Sí' : 'No',
    patient.generalObservation ?? '',
    patient.condition ?? '',
    patient.email ?? '',
  ]
}

// Si el valor incluye una coma, comillas o un salto de línea hay que
// encerrarlo en comillas y escapar las que ya tuviera, como pide el CSV.
function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }

  return value
}

function buildCsv(rows: string[][]): string {
  const lines = rows.map((row) => row.map(csvEscape).join(','))
  // El BOM al inicio hace que Excel detecte UTF-8 y muestre bien las tildes.
  return `﻿${lines.join('\r\n')}`
}

function timestampForFilename(): string {
  return new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
}

/**
 * Descarga un .csv (se abre directo en Excel) con todos los pacientes
 * registrados, sin aplicar los filtros de la pantalla de Pacientes.
 * Devuelve cuántos pacientes se incluyeron.
 */
export async function exportPatientsToExcel(): Promise<number> {
  const patients = await listPatients(EMPTY_PATIENT_FILTERS)
  const rows = [CSV_HEADERS, ...patients.map(patientToRow)]

  downloadFile(
    buildCsv(rows),
    `pacientes-exilus-${timestampForFilename()}.csv`,
    'text/csv;charset=utf-8;',
  )

  return patients.length
}
