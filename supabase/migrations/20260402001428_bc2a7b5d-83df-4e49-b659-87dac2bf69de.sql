
CREATE UNIQUE INDEX idx_wallet_tx_dedup_no_ref
ON public.wallet_transactions (user_id, reference_type)
WHERE type = 'credit' 
  AND reference_id IS NULL
  AND reference_type IN ('banxx_account_setup', 'lite_assessment', 'full_assessment', 'milestone_badge');

CREATE UNIQUE INDEX idx_wallet_tx_dedup_with_ref
ON public.wallet_transactions (user_id, reference_type, reference_id)
WHERE type = 'credit' 
  AND reference_id IS NOT NULL
  AND reference_type IN ('referral_signup');
