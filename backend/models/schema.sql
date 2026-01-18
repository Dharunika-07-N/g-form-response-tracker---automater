-- FacultyTrack Database Schema

-- 1. faculty_users
CREATE TABLE faculty_users (
  faculty_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  department VARCHAR(100),
  employee_id VARCHAR(50) UNIQUE,
  phone VARCHAR(15),
  created_at TIMESTAMP DEFAULT NOW(),
  last_login TIMESTAMP
);

-- 2. student_registry
CREATE TABLE student_registry (
  student_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  register_no VARCHAR(50) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  department VARCHAR(100),
  semester VARCHAR(10),
  section VARCHAR(10),
  phone VARCHAR(15),
  added_by UUID REFERENCES faculty_users(faculty_id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. forms
CREATE TABLE forms (
  form_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unique_link_id VARCHAR(100) UNIQUE NOT NULL, -- for public URL
  title VARCHAR(255) NOT NULL,
  description TEXT,
  deadline TIMESTAMP NOT NULL,
  created_by UUID REFERENCES faculty_users(faculty_id),
  department VARCHAR(100),
  semester VARCHAR(10),
  section VARCHAR(10),
  sheet_id VARCHAR(255), -- Google Sheet ID
  sheet_url TEXT,
  whatsapp_message TEXT, -- Pre-formatted message
  is_active BOOLEAN DEFAULT true,
  allow_late_submission BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. form_questions
CREATE TABLE form_questions (
  question_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(form_id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50) NOT NULL CHECK (
    question_type IN ('short_text', 'long_text', 'mcq', 'checkbox', 'file_upload', 'date', 'number', 'email', 'phone')
  ),
  options JSONB, -- for MCQ/checkbox: ["Option 1", "Option 2"]
  is_required BOOLEAN DEFAULT false,
  order_index INTEGER NOT NULL,
  max_file_size INTEGER, -- in MB
  allowed_file_types TEXT[], -- ['pdf', 'docx', 'jpg']
  validation_rules JSONB, -- custom validation
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. form_responses
CREATE TABLE form_responses (
  response_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(form_id) ON DELETE CASCADE,
  register_no VARCHAR(50) NOT NULL, -- captured from form
  student_name VARCHAR(255) NOT NULL,
  student_email VARCHAR(255),
  answers JSONB NOT NULL, -- {"question_id": "answer", ...}
  submitted_at TIMESTAMP DEFAULT NOW(),
  submitted_from_ip VARCHAR(45),
  synced_to_sheets BOOLEAN DEFAULT false,
  sync_error TEXT
);

CREATE INDEX idx_form_register ON form_responses (form_id, register_no);

-- 6. expected_submissions
CREATE TABLE expected_submissions (
  expectation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(form_id) ON DELETE CASCADE,
  student_id UUID REFERENCES student_registry(student_id),
  register_no VARCHAR(50) NOT NULL,
  email_sent BOOLEAN DEFAULT false,
  reminder_sent_count INTEGER DEFAULT 0,
  last_reminder_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(form_id, student_id)
);

-- 7. email_logs
CREATE TABLE email_logs (
  log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(form_id),
  recipient_email VARCHAR(255) NOT NULL,
  recipient_register_no VARCHAR(50),
  email_type VARCHAR(50), -- 'form_link', 'reminder', 'deadline_alert'
  sent_at TIMESTAMP DEFAULT NOW(),
  status VARCHAR(20) DEFAULT 'sent',
  error_message TEXT
);

-- 8. tracking_snapshots (for analytics)
CREATE TABLE tracking_snapshots (
  snapshot_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  form_id UUID REFERENCES forms(form_id),
  total_expected INTEGER,
  total_submitted INTEGER,
  submission_rate DECIMAL(5,2),
  captured_at TIMESTAMP DEFAULT NOW()
);
