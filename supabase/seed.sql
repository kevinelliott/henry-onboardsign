-- Seed data for OnboardSign demo
-- Creates: Acme Corp org, 3 document templates, 1 demo packet

-- Insert demo organization
insert into organizations (id, name, slug, plan)
values (
  'a1b2c3d4-0000-0000-0000-000000000001',
  'Acme Corp',
  'acme-corp',
  'pro'
) on conflict (slug) do nothing;

-- Insert document templates
insert into document_templates (org_id, name, type, content, requires_signature)
values
(
  'a1b2c3d4-0000-0000-0000-000000000001',
  'Offer Letter',
  'offer_letter',
  '<h2>Employment Offer Letter</h2><p>Dear {{employee_name}},</p><p>We are pleased to offer you the position of <strong>{{employee_title}}</strong> at Acme Corp, effective <strong>{{start_date}}</strong>.</p><p>This is an at-will employment offer. By signing, you accept the terms outlined above.</p>',
  true
),
(
  'a1b2c3d4-0000-0000-0000-000000000001',
  'Non-Disclosure Agreement',
  'nda',
  '<h2>Non-Disclosure Agreement</h2><p>This NDA is entered into between Acme Corp and <strong>{{employee_name}}</strong>.</p><p>You agree to keep all company information confidential during and after employment.</p>',
  true
),
(
  'a1b2c3d4-0000-0000-0000-000000000001',
  'Direct Deposit Authorization',
  'direct_deposit',
  '<h2>Direct Deposit Authorization</h2><p>I, <strong>{{employee_name}}</strong>, authorize Acme Corp to deposit my paycheck directly to my bank account as provided to HR.</p>',
  true
)
on conflict do nothing;

-- Insert demo packet with known token
insert into packets (
  id,
  org_id,
  token,
  employee_name,
  employee_email,
  employee_title,
  start_date,
  status
)
values (
  'b1b2c3d4-0000-0000-0000-000000000001',
  'a1b2c3d4-0000-0000-0000-000000000001',
  'demo-token-123',
  'Alex Johnson',
  'alex.johnson@example.com',
  'Software Engineer',
  current_date + interval '7 days',
  'pending'
) on conflict (token) do nothing;

-- Insert packet documents for demo packet
insert into packet_documents (packet_id, name, type, content, requires_signature, status, order_index)
values
(
  'b1b2c3d4-0000-0000-0000-000000000001',
  'Offer Letter',
  'offer_letter',
  '<h2>Employment Offer Letter</h2><p>Dear Alex Johnson,</p><p>We are pleased to offer you the position of <strong>Software Engineer</strong> at Acme Corp. Your start date is in 7 days.</p><p>This is an at-will employment relationship. By signing below, you accept this offer.</p>',
  true,
  'pending',
  0
),
(
  'b1b2c3d4-0000-0000-0000-000000000001',
  'Non-Disclosure Agreement',
  'nda',
  '<h2>Non-Disclosure Agreement</h2><p>This NDA is entered into between Acme Corp and <strong>Alex Johnson</strong>.</p><p>As an employee, you agree to keep all Acme Corp confidential information strictly confidential during and for 2 years after your employment.</p>',
  true,
  'pending',
  1
),
(
  'b1b2c3d4-0000-0000-0000-000000000001',
  'Direct Deposit Authorization',
  'direct_deposit',
  '<h2>Direct Deposit Authorization</h2><p>I, <strong>Alex Johnson</strong>, authorize Acme Corp to initiate direct deposit of my net pay to the bank account I will register with HR.</p>',
  true,
  'pending',
  2
)
on conflict do nothing;
