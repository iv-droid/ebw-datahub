CREATE OR REPLACE FUNCTION public.set_credit_expiration()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_days INT;
BEGIN
  -- Only set expiration on credit (earn) transactions, not debits
  IF NEW.type = 'credit' AND NEW.expires_at IS NULL THEN
    -- Read expiration days dynamically from ecosystem_config
    SELECT COALESCE((config_value->>'days')::int, 90)
    INTO v_days
    FROM ecosystem_config
    WHERE config_key = 'credit_expiration_days';
    
    -- Fallback if config row doesn't exist
    IF v_days IS NULL THEN
      v_days := 90;
    END IF;
    
    NEW.expires_at := now() + (v_days || ' days')::interval;
  END IF;
  RETURN NEW;
END;
$function$;