import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// PPP Tier multipliers for discounted pricing
const PPP_MULTIPLIERS: Record<number, number> = {
  1: 1,    // Full price
  2: 0.80, // 20% off
  3: 0.60, // 40% off
  4: 0.45, // 55% off
  5: 0.30, // 70% off
};

// Country to PPP tier mapping
const COUNTRY_TIERS: Record<string, number> = {
  // Tier 1 - Full price
  US: 1, CH: 1, NO: 1, SG: 1, IE: 1, LU: 1, QA: 1, AE: 1, HK: 1, DK: 1, NL: 1, SE: 1, AU: 1, AT: 1, BH: 1, BN: 1,
  // Tier 2 - 20% off
  DE: 2, CA: 2, BE: 2, FI: 2, GB: 2, FR: 2, JP: 2, NZ: 2, IL: 2, KR: 2, IT: 2, ES: 2, CZ: 2, PT: 2,
  // Tier 3 - 40% off
  PL: 3, HU: 3, GR: 3, CL: 3, HR: 3, RO: 3, TR: 3, MY: 3, RU: 3, MX: 3, CN: 3, TH: 3, AR: 3, KZ: 3,
  // Tier 4 - 55% off
  BR: 4, CO: 4, ZA: 4, UA: 4, PE: 4, ID: 4, EG: 4, JO: 4, VN: 4, PH: 4, MA: 4, BA: 4,
  // Tier 5 - 70% off
  IN: 5, LR: 5, NG: 5, PK: 5, BD: 5, KE: 5, GH: 5, NP: 5, ET: 5, TZ: 5, UG: 5, RW: 5, MM: 5, KH: 5, LK: 5, ZM: 5, MW: 5, SN: 5,
};

// Base prices in cents for memberships (monthly)
const MEMBERSHIP_PRICES: Record<string, number> = {
  GOLD: 5900,  // $59/mo
  ROSE: 19700, // $197/mo
  BLACK: 49700, // $497/mo
};

interface Recipient {
  name: string;
  email: string;
  country: string;
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SPONSORED-MEMBERSHIP] ${step}${detailsStr}`);
};

const getPPPAdjustedPrice = (basePrice: number, countryCode: string): number => {
  const countryTier = COUNTRY_TIERS[countryCode.toUpperCase()] || 1;
  const multiplier = PPP_MULTIPLIERS[countryTier];
  return Math.round(basePrice * multiplier);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const body = await req.json();
    const {
      membershipTier, // GOLD, ROSE, or BLACK
      sponsorName,
      sponsorEmail,
      isAnonymous,
      recipients, // Array of { name, email, country }
      giftMessage,
    } = body;

    logStep("Request body", { membershipTier, sponsorEmail, recipientCount: recipients?.length, isAnonymous });

    // Validate required fields
    if (!membershipTier || !recipients || !Array.isArray(recipients) || recipients.length === 0) {
      throw new Error("Missing required fields: membershipTier, recipients (array)");
    }

    if (!['GOLD', 'ROSE', 'BLACK'].includes(membershipTier)) {
      throw new Error("Invalid membership tier. Must be GOLD, ROSE, or BLACK");
    }

    // Validate all recipients have required fields
    for (let i = 0; i < recipients.length; i++) {
      const r = recipients[i];
      if (!r.name || !r.email || !r.country) {
        throw new Error(`Recipient ${i + 1} is missing required fields (name, email, country)`);
      }
    }

    const basePrice = MEMBERSHIP_PRICES[membershipTier];
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const origin = req.headers.get("origin") || "https://hub.ebw.one";

    // Build line items for each recipient
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = recipients.map((recipient: Recipient, index: number) => {
      const adjustedPrice = getPPPAdjustedPrice(basePrice, recipient.country);
      const countryTier = COUNTRY_TIERS[recipient.country.toUpperCase()] || 1;
      
      return {
        price_data: {
          currency: 'usd',
          product_data: {
          name: `${membershipTier} Membership for ${recipient.name}`,
            description: `Monthly ${membershipTier} membership${countryTier > 1 ? ` (PPP adjusted for ${recipient.country})` : ''}`,
            metadata: {
              tier: membershipTier,
              recipient_name: recipient.name,
              recipient_email: recipient.email,
              recipient_country: recipient.country,
              ppp_tier: countryTier.toString(),
            },
          },
          unit_amount: adjustedPrice,
        },
        quantity: 1,
      };
    });

    // Calculate totals for discount
    const subtotal = recipients.reduce((sum: number, r: Recipient) => {
      return sum + getPPPAdjustedPrice(basePrice, r.country);
    }, 0);
    
    const hasBulkDiscount = recipients.length >= 5;
    
    logStep("Price calculation", { 
      recipientCount: recipients.length,
      subtotal: subtotal / 100,
      hasBulkDiscount,
    });

    // Build checkout session options
    // Corporate sponsorships ARE commission-eligible
    const sessionOptions: Stripe.Checkout.SessionCreateParams = {
      customer_email: sponsorEmail || undefined,
      line_items: lineItems,
      mode: 'payment', // One-time payment for sponsored memberships
      success_url: `${origin}/sponsor-success?tier=${membershipTier}&count=${recipients.length}`,
      cancel_url: `${origin}/pricing?checkout=canceled`,
      metadata: {
        type: 'sponsored_membership',
        membership_tier: membershipTier,
        sponsor_name: isAnonymous ? 'Anonymous' : (sponsorName || 'Anonymous'),
        sponsor_email: sponsorEmail || '',
        is_anonymous: isAnonymous ? 'true' : 'false',
        recipient_count: recipients.length.toString(),
        recipients_json: JSON.stringify(recipients),
        gift_message: giftMessage || '',
        bulk_discount_applied: hasBulkDiscount ? 'true' : 'false',
        // Commission tracking metadata - sponsored memberships ARE commission-eligible
        commission_eligible: 'true',
        commission_rate: '20',
        commission_structure: '20% first year, 2% ongoing',
        product_category: 'corporate_sponsorship',
      },
    };

    // Apply 15% bulk discount for 5+ recipients using coupon
    if (hasBulkDiscount) {
      // Create or get existing coupon for 15% off
      let coupon: Stripe.Coupon;
      try {
        coupon = await stripe.coupons.retrieve('SPONSOR_BULK_15');
      } catch {
        // Create coupon if it doesn't exist
        coupon = await stripe.coupons.create({
          id: 'SPONSOR_BULK_15',
          percent_off: 15,
          duration: 'once',
          name: 'Bulk Sponsorship Discount (5+ members)',
        });
      }
      sessionOptions.discounts = [{ coupon: coupon.id }];
      logStep("Bulk discount applied", { couponId: coupon.id });
    }

    const session = await stripe.checkout.sessions.create(sessionOptions);
    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    // Calculate final total for response
    const finalTotal = hasBulkDiscount ? Math.round(subtotal * 0.85) : subtotal;

    return new Response(
      JSON.stringify({ 
        url: session.url, 
        sessionId: session.id,
        subtotal: subtotal / 100,
        total: finalTotal / 100,
        bulkDiscountApplied: hasBulkDiscount,
        recipientCount: recipients.length,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
