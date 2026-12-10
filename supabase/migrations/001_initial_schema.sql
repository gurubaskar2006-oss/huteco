-- ==============================================================================
-- HUTECO INFRASTRUCTURE DEVELOPMENT PRIVATE LIMITED
-- Migration 001: Initial PostgreSQL Schema, Functions & Row Level Security
-- ==============================================================================

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. UTILITY FUNCTIONS
-- ------------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sequence for yearly estimate numbers (HUTECO-YYYY-000001)
CREATE SEQUENCE IF NOT EXISTS public.estimate_number_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_huteco_estimate_number()
RETURNS TEXT AS $$
DECLARE
  current_year TEXT;
  seq_val BIGINT;
BEGIN
  current_year := TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY');
  seq_val := NEXTVAL('public.estimate_number_seq');
  RETURN 'HUTECO-' || current_year || '-' || LPAD(seq_val::TEXT, 6, '0');
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 2. TABLES
-- ------------------------------------------------------------------------------

-- Customers
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile_number TEXT NOT NULL CHECK (char_length(trim(mobile_number)) >= 10),
  email TEXT,
  construction_location TEXT NOT NULL CHECK (char_length(trim(construction_location)) >= 2),
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_mobile ON public.customers (mobile_number);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON public.customers (created_at DESC);

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Estimates
CREATE TABLE IF NOT EXISTS public.estimates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_number TEXT UNIQUE NOT NULL DEFAULT public.generate_huteco_estimate_number(),
  idempotency_key TEXT UNIQUE NOT NULL,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  building_type TEXT NOT NULL CHECK (building_type IN ('Residential', 'Commercial', 'Other')),
  built_up_area NUMERIC(12, 2) NOT NULL CHECK (built_up_area > 0),
  number_of_floors INTEGER NOT NULL CHECK (number_of_floors >= 1 AND number_of_floors <= 100),
  finish_level TEXT NOT NULL CHECK (finish_level IN ('Basic', 'Standard', 'Premium')),
  quick_estimate_rate NUMERIC(12, 2) NOT NULL CHECK (quick_estimate_rate >= 0),
  quick_estimate_total NUMERIC(14, 2) NOT NULL CHECK (quick_estimate_total >= 0),
  detailed_estimate_total NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (detailed_estimate_total >= 0),
  labour_cost NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (labour_cost >= 0),
  other_charges NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (other_charges >= 0),
  grand_total NUMERIC(14, 2) NOT NULL CHECK (grand_total >= 0),
  estimate_status TEXT NOT NULL DEFAULT 'Submitted' CHECK (estimate_status IN ('Submitted', 'Reviewed', 'Archived')),
  lead_status TEXT NOT NULL DEFAULT 'New' CHECK (lead_status IN ('New', 'Contacted', 'Site Visit Scheduled', 'Quotation Sent', 'Converted', 'Closed')),
  validity_days INTEGER NOT NULL DEFAULT 15,
  assumptions JSONB NOT NULL DEFAULT '[]'::jsonb,
  exclusions JSONB NOT NULL DEFAULT '[]'::jsonb,
  rate_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimate_inputs JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_estimates_customer_id ON public.estimates (customer_id);
CREATE INDEX IF NOT EXISTS idx_estimates_created_at ON public.estimates (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_estimates_lead_status ON public.estimates (lead_status);

CREATE TRIGGER trg_estimates_updated_at
  BEFORE UPDATE ON public.estimates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Estimate Line Items
CREATE TABLE IF NOT EXISTS public.estimate_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id UUID NOT NULL REFERENCES public.estimates(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Material',
  quantity NUMERIC(14, 3) NOT NULL CHECK (quantity >= 0),
  unit TEXT NOT NULL,
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  wastage_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0 CHECK (wastage_percentage >= 0 AND wastage_percentage <= 100),
  total_cost NUMERIC(14, 2) NOT NULL CHECK (total_cost >= 0),
  calculation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_estimate_items_estimate_id ON public.estimate_items (estimate_id);

-- Materials Catalog
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  category TEXT NOT NULL,
  default_wastage_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_materials_updated_at
  BEFORE UPDATE ON public.materials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Material Prices (Versioned)
CREATE TABLE IF NOT EXISTS public.material_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id UUID NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  unit_price NUMERIC(12, 2) NOT NULL CHECK (unit_price >= 0),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_until TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_material_prices_material_active ON public.material_prices (material_id, active);

-- Estimate Settings (Per Sq. Ft. Finish Rates & Overheads)
CREATE TABLE IF NOT EXISTS public.estimate_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  building_type TEXT NOT NULL CHECK (building_type IN ('Residential', 'Commercial', 'Other')),
  finish_level TEXT NOT NULL CHECK (finish_level IN ('Basic', 'Standard', 'Premium')),
  rate_per_sqft NUMERIC(12, 2) NOT NULL CHECK (rate_per_sqft >= 0),
  labour_pct NUMERIC(5, 2) NOT NULL DEFAULT 25.00,
  other_charges_pct NUMERIC(5, 2) NOT NULL DEFAULT 5.00,
  validity_days INTEGER NOT NULL DEFAULT 15,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (building_type, finish_level)
);

CREATE TRIGGER trg_estimate_settings_updated_at
  BEFORE UPDATE ON public.estimate_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Projects Portfolio
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  image_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Contact Enquiries
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  mobile_number TEXT NOT NULL CHECK (char_length(trim(mobile_number)) >= 10),
  email TEXT,
  subject TEXT,
  message TEXT NOT NULL CHECK (char_length(trim(message)) >= 5),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_contact_enquiries_updated_at
  BEFORE UPDATE ON public.contact_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Notification Logs
CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id UUID REFERENCES public.estimates(id) ON DELETE CASCADE,
  enquiry_id UUID REFERENCES public.contact_enquiries(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('email', 'whatsapp')),
  recipient TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'not_configured')),
  provider_message_id TEXT,
  error_message TEXT,
  retry_count INTEGER NOT NULL DEFAULT 0,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_estimate_id ON public.notification_logs (estimate_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_status ON public.notification_logs (status);

-- ------------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estimate_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.estimate_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

-- Public read access ONLY for active non-sensitive configuration & published projects
CREATE POLICY "Public can view active materials"
  ON public.materials FOR SELECT
  TO anon, authenticated
  USING (active = TRUE);

CREATE POLICY "Public can view active material prices"
  ON public.material_prices FOR SELECT
  TO anon, authenticated
  USING (active = TRUE);

CREATE POLICY "Public can view active estimate settings"
  ON public.estimate_settings FOR SELECT
  TO anon, authenticated
  USING (active = TRUE);

CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (published = TRUE);

-- Authenticated Admin full access policies
-- Note: Public signups are disabled in Supabase Auth; only provisioned HUTECO admin users exist in auth.users.
CREATE POLICY "Admins have full access to customers"
  ON public.customers FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to estimates"
  ON public.estimates FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to estimate_items"
  ON public.estimate_items FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to materials"
  ON public.materials FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to material_prices"
  ON public.material_prices FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to estimate_settings"
  ON public.estimate_settings FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to contact_enquiries"
  ON public.contact_enquiries FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

CREATE POLICY "Admins have full access to notification_logs"
  ON public.notification_logs FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);
