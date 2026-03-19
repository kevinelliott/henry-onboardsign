export type DocumentType = 'offer_letter' | 'nda' | 'direct_deposit' | 'benefits_enrollment' | 'it_policy'

export interface Document {
  id: string
  type: DocumentType
  label: string
  required: boolean
  signed_at?: string | null
  signature_data?: string | null
}

export interface OnboardingPacket {
  id: string
  user_id: string | null
  employee_name: string
  employee_email: string
  role_title: string
  start_date?: string | null
  token: string
  status: 'pending' | 'in_progress' | 'complete' | 'expired'
  documents: Document[]
  it_credentials_released: boolean
  completed_at?: string | null
  created_at: string
}

export interface DocumentSignature {
  id: string
  packet_id: string
  document_type: DocumentType
  employee_name: string
  signature_data?: string | null
  ip_address?: string | null
  signed_at: string
}

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  offer_letter: 'Offer Letter',
  nda: 'Non-Disclosure Agreement',
  direct_deposit: 'Direct Deposit Authorization',
  benefits_enrollment: 'Benefits Enrollment',
  it_policy: 'IT & Acceptable Use Policy',
}

export const DOCUMENT_DESCRIPTIONS: Record<DocumentType, string> = {
  offer_letter: 'Review and accept your employment offer including compensation, title, and start date.',
  nda: "Acknowledge and agree to the company's confidentiality and non-disclosure terms.",
  direct_deposit: 'Provide your banking information for payroll direct deposit.',
  benefits_enrollment: 'Select your health, dental, and retirement benefits.',
  it_policy: "Review and acknowledge the company's IT and acceptable use policies.",
}

export const DOCUMENT_ICONS: Record<DocumentType, string> = {
  offer_letter: '📄',
  nda: '🔒',
  direct_deposit: '🏦',
  benefits_enrollment: '🏥',
  it_policy: '💻',
}
