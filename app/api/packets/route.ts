import { createServiceClient } from '@/lib/supabase'

const DOCUMENT_CONTENT: Record<string, string> = {
  offer_letter: `<h2>Employment Offer Letter</h2>
<p>Dear {{employee_name}},</p>
<p>We are pleased to offer you the position of <strong>{{employee_title}}</strong> at our organization, effective <strong>{{start_date}}</strong>.</p>
<h3>Terms of Employment</h3>
<ul>
<li><strong>Position:</strong> {{employee_title}}</li>
<li><strong>Start Date:</strong> {{start_date}}</li>
<li><strong>Employment Type:</strong> Full-time, at-will</li>
</ul>
<h3>Compensation</h3>
<p>Your compensation package will be discussed during your onboarding meeting with HR. This offer is contingent upon successful completion of all required onboarding documentation.</p>
<h3>Acceptance</h3>
<p>By signing below, you confirm that you accept this offer and agree to the terms of employment outlined above.</p>`,

  nda: `<h2>Non-Disclosure Agreement (NDA)</h2>
<p>This Non-Disclosure Agreement is entered into between the company and <strong>{{employee_name}}</strong>, effective as of the start date of employment.</p>
<h3>1. Confidential Information</h3>
<p>Employee agrees to keep confidential all non-public information, trade secrets, business strategies, customer data, technical information, and proprietary materials disclosed by the Company.</p>
<h3>2. Obligations</h3>
<p>Employee shall: (a) hold all Confidential Information in strict confidence; (b) not disclose Confidential Information to third parties without prior written consent; (c) use Confidential Information only for purposes of employment.</p>
<h3>3. Duration</h3>
<p>These confidentiality obligations remain in effect during employment and for two (2) years following termination of employment.</p>
<h3>4. Acknowledgment</h3>
<p>By signing, <strong>{{employee_name}}</strong> acknowledges reading, understanding, and agreeing to all terms of this Non-Disclosure Agreement.</p>`,

  direct_deposit: `<h2>Direct Deposit Authorization Form</h2>
<p>Employee Name: <strong>{{employee_name}}</strong></p>
<p>I authorize the Company to deposit my paycheck directly to my bank account. I understand I will need to provide my banking details to HR separately through the secure payroll portal.</p>
<h3>Authorization</h3>
<p>By signing this form, I authorize the Company and its payroll processor to initiate credit entries to my designated bank account.</p>
<h3>Important Notes</h3>
<ul>
<li>Direct deposit typically takes 1-2 pay periods to become effective</li>
<li>You will receive a paper check during the transition period</li>
<li>Contact HR immediately if any discrepancies occur</li>
</ul>`,

  benefits: `<h2>Benefits Enrollment</h2>
<p>Dear <strong>{{employee_name}}</strong>,</p>
<p>Welcome to our benefits program. Please review the following summary. You will complete your specific elections through our benefits portal on your start date.</p>
<h3>Available Benefits</h3>
<h4>Health Insurance</h4>
<p>We offer medical, dental, and vision coverage. The company covers 80% of premiums for employees and 60% for dependents. Enrollment must be completed within 30 days of your start date.</p>
<h4>Retirement (401k)</h4>
<p>We offer a 401(k) plan with up to 4% employer match. You become eligible after 90 days of employment.</p>
<h4>Other Benefits</h4>
<ul>
<li>Life insurance (2x annual salary, company-paid)</li>
<li>Short and long-term disability insurance</li>
<li>Employee Assistance Program (EAP)</li>
</ul>
<h3>Acknowledgment</h3>
<p>By signing, I acknowledge that I have reviewed the benefits overview and understand I will complete detailed elections through the HR benefits portal.</p>`,

  policy: `<h2>IT & Acceptable Use Policy</h2>
<p>Employee: <strong>{{employee_name}}</strong></p>
<h3>1. Acceptable Use</h3>
<p>Company technology resources are provided for business purposes. Limited personal use is permitted provided it does not interfere with work duties.</p>
<h3>2. Security Requirements</h3>
<ul>
<li>Use strong, unique passwords for all company accounts</li>
<li>Enable multi-factor authentication (MFA) on all supported systems</li>
<li>Lock your workstation when stepping away</li>
<li>Report any suspected security incidents immediately to IT</li>
</ul>
<h3>3. Prohibited Activities</h3>
<p>Strictly prohibited: accessing unauthorized systems, sharing credentials, circumventing security controls, harassment via company systems, or disclosing company data to unauthorized parties.</p>
<h3>4. Compliance</h3>
<p>Violation of this policy may result in disciplinary action up to and including termination. By signing, you confirm you have read, understood, and agree to comply with this policy.</p>`,

  custom: `<h2>Additional Document</h2>
<p>Dear <strong>{{employee_name}}</strong>,</p>
<p>Please review this document carefully and sign to acknowledge your agreement with its contents.</p>`,
}

const DOCUMENT_NAMES: Record<string, string> = {
  offer_letter: 'Offer Letter',
  nda: 'Non-Disclosure Agreement',
  direct_deposit: 'Direct Deposit Authorization',
  benefits: 'Benefits Enrollment',
  policy: 'IT & Acceptable Use Policy',
  custom: 'Custom Document',
}

export async function POST(request: Request) {
  const supabase = createServiceClient()
  try {
    const body = await request.json()
    const { employee_name, employee_email, employee_title, start_date, document_types } = body

    if (!employee_name || !employee_email) {
      return Response.json({ error: 'employee_name and employee_email are required' }, { status: 400 })
    }
    if (!document_types || document_types.length === 0) {
      return Response.json({ error: 'At least one document type is required' }, { status: 400 })
    }

    const { data: packet, error: packetError } = await supabase
      .from('packets')
      .insert({
        employee_name,
        employee_email,
        employee_title: employee_title || null,
        start_date: start_date || null,
        status: 'pending',
      })
      .select()
      .single()

    if (packetError) throw packetError

    const replacements: Record<string, string> = {
      '{{employee_name}}': employee_name,
      '{{employee_email}}': employee_email,
      '{{employee_title}}': employee_title || 'your role',
      '{{start_date}}': start_date ? new Date(start_date).toLocaleDateString() : 'your start date',
    }

    const documents = (document_types as string[]).map((type: string, index: number) => {
      let content = DOCUMENT_CONTENT[type] || DOCUMENT_CONTENT.custom
      for (const [key, val] of Object.entries(replacements)) {
        content = content.replaceAll(key, val)
      }
      return {
        packet_id: packet.id,
        name: DOCUMENT_NAMES[type] || 'Document',
        type,
        content,
        requires_signature: true,
        status: 'pending',
        order_index: index,
      }
    })

    const { error: docsError } = await supabase.from('packet_documents').insert(documents)
    if (docsError) throw docsError

    return Response.json({ id: packet.id, token: packet.token }, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    return Response.json({ error: message }, { status: 500 })
  }
}
