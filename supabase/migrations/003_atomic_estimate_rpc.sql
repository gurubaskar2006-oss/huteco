-- ==============================================================================
-- HUTECO INFRASTRUCTURE DEVELOPMENT PRIVATE LIMITED
-- Migration 003: Atomic Estimate Submission RPC
-- Ensures customer, estimate, line items, and initial notification logs
-- are created in a single transaction with idempotency protection.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.submit_huteco_estimate(
  p_idempotency_key TEXT,
  p_full_name TEXT,
  p_mobile_number TEXT,
  p_email TEXT,
  p_construction_location TEXT,
  p_consent_given BOOLEAN,
  p_building_type TEXT,
  p_built_up_area NUMERIC,
  p_number_of_floors INTEGER,
  p_finish_level TEXT,
  p_quick_estimate_rate NUMERIC,
  p_quick_estimate_total NUMERIC,
  p_detailed_estimate_total NUMERIC,
  p_labour_cost NUMERIC,
  p_other_charges NUMERIC,
  p_grand_total NUMERIC,
  p_validity_days INTEGER,
  p_assumptions JSONB,
  p_exclusions JSONB,
  p_rate_snapshot JSONB,
  p_estimate_inputs JSONB,
  p_items JSONB,
  p_email_status TEXT,
  p_email_recipient TEXT,
  p_whatsapp_status TEXT,
  p_whatsapp_recipient TEXT
)
RETURNS TABLE (
  estimate_id UUID,
  estimate_number TEXT,
  customer_id UUID,
  created_at TIMESTAMPTZ,
  already_existed BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing_estimate RECORD;
  v_customer_id UUID;
  v_estimate_id UUID;
  v_estimate_number TEXT;
  v_created_at TIMESTAMPTZ;
  v_item JSONB;
BEGIN
  -- Idempotency check
  SELECT e.id, e.estimate_number, e.customer_id, e.created_at
  INTO v_existing_estimate
  FROM public.estimates e
  WHERE e.idempotency_key = p_idempotency_key
  LIMIT 1;

  IF FOUND THEN
    RETURN QUERY SELECT
      v_existing_estimate.id,
      v_existing_estimate.estimate_number,
      v_existing_estimate.customer_id,
      v_existing_estimate.created_at,
      TRUE;
    RETURN;
  END IF;

  -- Insert Customer
  INSERT INTO public.customers (
    full_name,
    mobile_number,
    email,
    construction_location,
    consent_given
  )
  VALUES (
    trim(p_full_name),
    trim(p_mobile_number),
    NULLIF(trim(COALESCE(p_email, '')), ''),
    trim(p_construction_location),
    p_consent_given
  )
  RETURNING id INTO v_customer_id;

  -- Insert Estimate
  INSERT INTO public.estimates (
    idempotency_key,
    customer_id,
    building_type,
    built_up_area,
    number_of_floors,
    finish_level,
    quick_estimate_rate,
    quick_estimate_total,
    detailed_estimate_total,
    labour_cost,
    other_charges,
    grand_total,
    validity_days,
    assumptions,
    exclusions,
    rate_snapshot,
    estimate_inputs
  )
  VALUES (
    p_idempotency_key,
    v_customer_id,
    p_building_type,
    p_built_up_area,
    p_number_of_floors,
    p_finish_level,
    p_quick_estimate_rate,
    p_quick_estimate_total,
    p_detailed_estimate_total,
    p_labour_cost,
    p_other_charges,
    p_grand_total,
    p_validity_days,
    p_assumptions,
    p_exclusions,
    p_rate_snapshot,
    p_estimate_inputs
  )
  RETURNING id, public.estimates.estimate_number, public.estimates.created_at
  INTO v_estimate_id, v_estimate_number, v_created_at;

  -- Insert Estimate Line Items
  IF p_items IS NOT NULL AND jsonb_array_length(p_items) > 0 THEN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
      INSERT INTO public.estimate_items (
        estimate_id,
        item_name,
        category,
        quantity,
        unit,
        unit_price,
        wastage_percentage,
        total_cost,
        calculation_notes
      )
      VALUES (
        v_estimate_id,
        v_item->>'itemName',
        COALESCE(v_item->>'category', 'Material'),
        COALESCE((v_item->>'quantity')::NUMERIC, 0),
        COALESCE(v_item->>'unit', 'Unit'),
        COALESCE((v_item->>'unitPrice')::NUMERIC, 0),
        COALESCE((v_item->>'wastagePercentage')::NUMERIC, 0),
        COALESCE((v_item->>'totalCost')::NUMERIC, 0),
        v_item->>'calculationNotes'
      );
    END LOOP;
  END IF;

  -- Insert initial notification jobs
  INSERT INTO public.notification_logs (estimate_id, notification_type, recipient, status)
  VALUES
    (v_estimate_id, 'email', NULLIF(p_email_recipient, ''), p_email_status),
    (v_estimate_id, 'whatsapp', NULLIF(p_whatsapp_recipient, ''), p_whatsapp_status);

  RETURN QUERY SELECT
    v_estimate_id,
    v_estimate_number,
    v_customer_id,
    v_created_at,
    FALSE;
END;
$$;
