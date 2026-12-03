export const DOCUMENT_TYPES = ['RUT', 'Passport', 'Extranjero'] as const
export type DocumentType = (typeof DOCUMENT_TYPES)[number]

export const DOCUMENT_TYPE_OPTIONS = ['RUT', 'Extranjero'] as const

export const BENEFIT_TYPES = [
  'Fonasa',
  'Fonasa A',
  'Bloqueado',
  'Extranjero',
  'No se pudo',
] as const
export type BenefitType = (typeof BENEFIT_TYPES)[number]

export const PAYMENT_METHODS = [
  'Transferencia',
  'Efectivo',
  'Débito',
  'P/P',
  'Pagado',
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_STATUSES = ['Pagado', 'P/P'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export type PatientDateFilter =
  | 'all'
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'this_month'
  | 'this_year'

export const PATIENT_DATE_FILTER_OPTIONS: {
  value: PatientDateFilter
  label: string
}[] = [
  { value: 'all', label: 'Todas' },
  { value: 'today', label: 'Hoy' },
  { value: 'yesterday', label: 'Ayer' },
  { value: 'this_week', label: 'Esta semana' },
  { value: 'this_month', label: 'Este mes' },
  { value: 'this_year', label: 'Este año' },
]

export type PatientCompletionFilter = 'all' | 'incomplete' | 'complete'

export type PatientSort = 'recent' | 'oldest'

export interface Patient {
  id: string
  registeredAt: string
  documentType: DocumentType
  documentNumber: string | null
  firstName: string
  middleName: string | null
  lastName: string | null
  secondLastName: string | null
  age: number | null
  benefit: BenefitType | null
  captadorFirstName: string | null
  captadorLastName: string | null
  opticalName: string | null
  amount: number
  entryTime: string | null
  exitTime: string | null
  durationMinutes: number | null
  paymentMethod: PaymentMethod | null
  paymentStatus: PaymentStatus | null
  generalObservation: string | null
  condition: string | null
  email: string | null
  colorTag: string | null
  isWarranty: boolean
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

export interface PatientFilters {
  search: string
  date: PatientDateFilter
  opticalName: string
  paymentStatus: PaymentStatus | 'all'
  completion: PatientCompletionFilter
  sort: PatientSort
}

export const EMPTY_PATIENT_FILTERS: PatientFilters = {
  search: '',
  date: 'all',
  opticalName: '',
  paymentStatus: 'all',
  completion: 'all',
  sort: 'recent',
}

// Al cargar la página se parte en "Hoy" (no "Todas") para no traer de
// entrada el historial completo de pacientes. "Limpiar filtros" sigue
// llevando a "Todas", porque ahí el usuario pide verlos todos a propósito.
export const DEFAULT_PATIENT_FILTERS: PatientFilters = {
  ...EMPTY_PATIENT_FILTERS,
  date: 'today',
}
