-- ==============================================================================
-- HUTECO INFRASTRUCTURE DEVELOPMENT PRIVATE LIMITED
-- Migration 004: Explicit Schema, Table, Sequence & Function Grants
-- Ensures service_role, authenticated, and anon roles have required privileges
-- alongside existing Row Level Security (RLS) policies.
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Service role (server-side API routes)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Public read-only tables (filtered by RLS)
GRANT SELECT ON
  public.materials,
  public.material_prices,
  public.estimate_settings,
  public.projects
TO anon, authenticated;

-- Authenticated Admin tables (protected by Supabase Auth + RLS)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.customers,
  public.estimates,
  public.estimate_items,
  public.materials,
  public.material_prices,
  public.estimate_settings,
  public.projects,
  public.contact_enquiries,
  public.notification_logs
TO authenticated;

GRANT USAGE, SELECT ON SEQUENCE public.estimate_number_seq TO service_role, authenticated;
