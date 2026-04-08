
-- =============================================
-- BANXX WALLET RECONCILIATION - March 25, 2026
-- =============================================

-- STEP 1: Create backup tables
CREATE TABLE IF NOT EXISTS public.wallet_transactions_backup_20260325 AS 
SELECT * FROM public.wallet_transactions;

CREATE TABLE IF NOT EXISTS public.wallet_balances_backup_20260325 AS 
SELECT * FROM public.wallet_balances;

-- STEP 2: Delete duplicate transactions
-- Keep earliest row per (user_id, reference_type, credits, description), delete all later duplicates
DELETE FROM public.wallet_transactions
WHERE id IN (
  SELECT id FROM (
    SELECT id,
      ROW_NUMBER() OVER (
        PARTITION BY user_id, reference_type, credits, description 
        ORDER BY created_at ASC
      ) as rn
    FROM public.wallet_transactions
    WHERE type = 'credit'
  ) sub
  WHERE rn > 1
);

-- STEP 3: Mark all remaining unclaimed credit transactions as claimed
UPDATE public.wallet_transactions
SET claimed = true, claimed_at = now()
WHERE type = 'credit' AND (claimed = false OR claimed IS NULL);

-- STEP 4: Reconcile wallet_balances from the clean ledger
-- Set credits and lifetime_credits = SUM of all claimed credit transactions
-- (minus any debits if they exist)
UPDATE public.wallet_balances wb
SET 
  credits = COALESCE(ledger.total_credits, 0) - COALESCE(ledger.total_debits, 0),
  lifetime_credits = COALESCE(ledger.total_credits, 0)
FROM (
  SELECT 
    user_id,
    SUM(CASE WHEN type = 'credit' THEN credits ELSE 0 END) as total_credits,
    SUM(CASE WHEN type = 'debit' THEN credits ELSE 0 END) as total_debits
  FROM public.wallet_transactions
  GROUP BY user_id
) ledger
WHERE wb.user_id = ledger.user_id;
