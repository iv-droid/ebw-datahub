/**
 * BANXX Credit SDK for Satellite Projects
 * ========================================
 * Copy this file to any satellite project to enable credit-gated actions.
 * 
 * Setup:
 * 1. Add HUB_API_KEY secret to your satellite project (same as SYNC_API_KEY)
 * 2. Import this SDK where needed
 * 3. Call checkCredits() on page load to cache balance
 * 4. Wrap premium actions with canAffordAction() or gatedAction()
 */

// Configure these for your satellite project
const HUB_URL = "https://ggymfztavwgwitnqbkcd.supabase.co/functions/v1";

interface CreditCheckResult {
  found: boolean;
  credits: number;
  tier: "free" | "gold" | "rose" | "black";
  canAfford: boolean;
  cost: number;
  shortfall: number;
  upgradeUrl: string;
  walletUrl: string;
}

interface CreditCache {
  credits: number;
  tier: string;
  lastChecked: number;
  upgradeUrl: string;
  walletUrl: string;
}

// Credit costs (must match Hub)
export const CREDIT_COSTS = {
  ai_chat: 1,
  connection_request: 5,
  profile_boost: 25,
  premium_feature: 10,
  event_access: 15,
  investor_intro: 50,
  strategy_call: 100,
} as const;

export type CreditAction = keyof typeof CREDIT_COSTS;

// Session storage key for credit cache
const CACHE_KEY = "banxx_credits_cache";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get cached credits (or null if stale/missing)
 */
export function getCachedCredits(): CreditCache | null {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const data = JSON.parse(cached) as CreditCache;
    const age = Date.now() - data.lastChecked;
    
    if (age > CACHE_TTL) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    
    return data;
  } catch {
    return null;
  }
}

/**
 * Cache credits locally
 */
function setCachedCredits(data: CreditCache): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Check credits from Hub API (call on page load)
 */
export async function checkCredits(
  email: string,
  apiKey: string,
  action?: CreditAction
): Promise<CreditCheckResult> {
  const response = await fetch(`${HUB_URL}/check-credits`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({ email, action }),
  });

  if (!response.ok) {
    throw new Error(`Credit check failed: ${response.status}`);
  }

  const result = await response.json() as CreditCheckResult;
  
  // Cache the result
  setCachedCredits({
    credits: result.credits,
    tier: result.tier,
    lastChecked: Date.now(),
    upgradeUrl: result.upgradeUrl,
    walletUrl: result.walletUrl,
  });
  
  return result;
}

/**
 * Check if user can afford an action (uses cache, fast)
 */
export function canAffordAction(action: CreditAction): boolean {
  const cache = getCachedCredits();
  if (!cache) return true; // Assume yes if no cache (will verify on action)
  
  return cache.credits >= CREDIT_COSTS[action];
}

/**
 * Get current cached credit balance
 */
export function getCurrentCredits(): number {
  const cache = getCachedCredits();
  return cache?.credits ?? 0;
}

/**
 * Show upgrade prompt (opens Hub in new tab)
 */
export function showUpgradePrompt(action: string, cost: number): void {
  const cache = getCachedCredits();
  const shortfall = Math.max(0, cost - (cache?.credits ?? 0));
  
  // Create inline modal (or use your project's modal system)
  const modal = document.createElement("div");
  modal.id = "banxx-upgrade-modal";
  modal.innerHTML = `
    <div style="position: fixed; inset: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 9999;">
      <div style="background: #1a1a2e; border-radius: 16px; padding: 32px; max-width: 400px; text-align: center; border: 1px solid #333;">
        <h2 style="color: #fff; margin: 0 0 8px; font-size: 24px;">⚡ Need More Credits</h2>
        <p style="color: #888; margin: 0 0 24px;">
          <strong>${action}</strong> costs <strong>${cost} credits</strong><br/>
          You have <strong>${cache?.credits ?? 0} credits</strong> (need ${shortfall} more)
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button onclick="window.open('${cache?.upgradeUrl ?? "https://hub.ebw.one/pricing-analytics"}', '_blank'); document.getElementById('banxx-upgrade-modal').remove();" 
                  style="background: linear-gradient(135deg, #f59e0b, #ef4444); color: #fff; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: 600;">
            Get More Credits
          </button>
          <button onclick="document.getElementById('banxx-upgrade-modal').remove();" 
                  style="background: transparent; color: #888; border: 1px solid #444; padding: 12px 24px; border-radius: 8px; cursor: pointer;">
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

/**
 * Gated action wrapper - executes action only if affordable
 */
export async function gatedAction(
  action: CreditAction,
  actionLabel: string,
  callback: () => void | Promise<void>
): Promise<boolean> {
  const cost = CREDIT_COSTS[action];
  
  if (!canAffordAction(action)) {
    showUpgradePrompt(actionLabel, cost);
    return false;
  }
  
  await callback();
  
  // Deduct from local cache (optimistic)
  const cache = getCachedCredits();
  if (cache) {
    setCachedCredits({
      ...cache,
      credits: Math.max(0, cache.credits - cost),
      lastChecked: Date.now(),
    });
  }
  
  return true;
}

/**
 * Invalidate cache (call after upgrade or credit purchase)
 */
export function invalidateCreditCache(): void {
  sessionStorage.removeItem(CACHE_KEY);
}

/**
 * React hook helper (for React projects)
 * Usage: const { credits, canAfford, gate } = useBanxxCredits(email, apiKey);
 */
export function createBanxxHook(email: string, apiKey: string) {
  // Initial load
  checkCredits(email, apiKey).catch(console.error);
  
  return {
    getCredits: getCurrentCredits,
    canAfford: canAffordAction,
    gate: gatedAction,
    refresh: () => checkCredits(email, apiKey),
    invalidate: invalidateCreditCache,
  };
}
