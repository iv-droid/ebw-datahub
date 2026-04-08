import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
};

// Generate a unique activation code for sponsored memberships
function generateActivationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like O, 0, I, 1
  let code = 'SM-'; // Sponsored Membership prefix
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
    
    if (!stripeSecretKey || !webhookSecret) {
      console.error('Missing Stripe configuration');
      return new Response(
        JSON.stringify({ error: 'Stripe not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
      httpClient: Stripe.createFetchHttpClient(),
    });

    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      console.error('No stripe signature');
      return new Response(
        JSON.stringify({ error: 'No signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.text();
    let event: Stripe.Event;

    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      console.error('Webhook signature verification failed:', errorMessage);
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Received Stripe event:', event.type);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(supabase, stripe, session);
        break;
      }
      
      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        await handleInvoicePaid(supabase, stripe, invoice);
        break;
      }
      
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionChange(supabase, stripe, subscription);
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionCanceled(supabase, subscription);
        break;
      }
      
      default:
        console.log('Unhandled event type:', event.type);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Webhook error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function handleCheckoutCompleted(supabase: any, stripe: Stripe, session: Stripe.Checkout.Session) {
  console.log('Processing checkout completed:', session.id);
  
  const customerEmail = session.customer_email || session.customer_details?.email;
  const customerId = session.customer as string;
  const amountTotal = (session.amount_total || 0) / 100; // Convert from cents
  const productType = session.metadata?.product_type;
  const checkoutType = session.metadata?.type;
  
  // Extract commission tracking metadata
  const commissionEligible = session.metadata?.commission_eligible === 'true';
  const commissionRate = parseInt(session.metadata?.commission_rate || '0');
  const referrerCode = session.metadata?.referrer_code;
  
  console.log('Commission tracking:', { 
    commissionEligible, 
    commissionRate, 
    referrerCode,
    productType,
    amount: amountTotal 
  });
  
  // Handle gift card purchases first (before requiring profile)
  if (checkoutType === 'gift_card') {
    console.log('Processing gift card purchase');
    // Gift cards are NOT commission-eligible at purchase time
    // Commission applies when the gift card is redeemed for an eligible product
    try {
      const giftCardData = {
        recipientEmail: session.metadata?.recipient_email,
        recipientName: session.metadata?.recipient_name,
        senderName: session.metadata?.sender_name,
        amount: parseFloat(session.metadata?.amount || '0'),
        giftCardCode: session.metadata?.gift_card_code,
        giftMessage: session.metadata?.gift_message || undefined,
        buyerEmail: customerEmail,
      };
      
      // Create gift card record in database
      const { error: insertError } = await supabase
        .from('gift_cards')
        .insert({
          code: giftCardData.giftCardCode,
          amount_cents: Math.round(giftCardData.amount * 100),
          purchased_by_email: customerEmail,
          recipient_email: giftCardData.recipientEmail,
          recipient_name: giftCardData.recipientName,
          sender_name: giftCardData.senderName,
          gift_message: giftCardData.giftMessage || null,
          stripe_session_id: session.id,
          status: 'active',
        });
      
      if (insertError) {
        console.error('Failed to create gift card record:', insertError);
      } else {
        console.log('Gift card record created successfully');
      }
      
      console.log('Sending gift card emails:', giftCardData);
      
      const emailResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-gift-card-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        },
        body: JSON.stringify(giftCardData),
      });
      
      if (!emailResponse.ok) {
        console.error('Failed to send gift card emails:', await emailResponse.text());
      } else {
        console.log('Gift card emails sent successfully');
      }
    } catch (emailError) {
      console.error('Error processing gift card:', emailError);
    }
    return;
  }

  // Handle sponsored membership purchases
  if (checkoutType === 'sponsored_membership') {
    console.log('Processing sponsored membership purchase');
    try {
      const sponsoredData = {
        membershipTier: session.metadata?.membership_tier || 'GOLD',
        sponsorName: session.metadata?.sponsor_name || 'Anonymous',
        sponsorEmail: session.metadata?.sponsor_email || '',
        isAnonymous: session.metadata?.is_anonymous === 'true',
        recipients: JSON.parse(session.metadata?.recipients_json || '[]'),
        giftMessage: session.metadata?.gift_message || undefined,
        totalAmount: (session.amount_total || 0) / 100,
        bulkDiscountApplied: session.metadata?.bulk_discount_applied === 'true',
      };
      
      // Process referral commission for sponsored memberships (they ARE commission-eligible)
      if (commissionEligible && referrerCode) {
        await processReferralCommission(supabase, referrerCode, sponsoredData.totalAmount, commissionRate, {
          productType: 'sponsored_membership',
          tier: sponsoredData.membershipTier,
          sessionId: session.id,
          recipientCount: sponsoredData.recipients.length,
        });
      }
      
      // Generate activation codes and store in database
      const activationCodes: string[] = [];
      for (const recipient of sponsoredData.recipients) {
        const activationCode = generateActivationCode();
        activationCodes.push(activationCode);
        
        // Calculate per-recipient amount (approximate)
        const perRecipientAmount = Math.round((sponsoredData.totalAmount / sponsoredData.recipients.length) * 100);
        
        const { error: insertError } = await supabase
          .from('sponsored_memberships')
          .insert({
            stripe_session_id: session.id,
            sponsor_name: sponsoredData.isAnonymous ? null : sponsoredData.sponsorName,
            sponsor_email: sponsoredData.sponsorEmail || null,
            is_anonymous: sponsoredData.isAnonymous,
            recipient_name: recipient.name,
            recipient_email: recipient.email,
            recipient_country: recipient.country,
            tier: sponsoredData.membershipTier,
            amount_cents: perRecipientAmount,
            currency: 'usd',
            status: 'active',
            activation_code: activationCode,
            message: sponsoredData.giftMessage || null,
          });
        
        if (insertError) {
          console.error('Failed to create sponsored membership record:', insertError);
        } else {
          console.log('Sponsored membership record created for:', recipient.email, 'code:', activationCode);
        }
      }
      
      // Add activation codes to email data
      const emailData = {
        ...sponsoredData,
        activationCodes,
      };
      
      console.log('Sending sponsored membership emails:', { 
        tier: sponsoredData.membershipTier, 
        recipientCount: sponsoredData.recipients.length 
      });
      
      const emailResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-sponsored-membership-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        },
        body: JSON.stringify(emailData),
      });
      
      if (!emailResponse.ok) {
        console.error('Failed to send sponsored membership emails:', await emailResponse.text());
      } else {
        console.log('Sponsored membership emails sent successfully');
      }
    } catch (emailError) {
      console.error('Error processing sponsored membership:', emailError);
    }
    return;
  }

  if (!customerEmail) {
    console.error('No customer email in session');
    return;
  }

  // Find user by email in profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('email', customerEmail)
    .maybeSingle();

  if (!profile) {
    console.log('No profile found for email:', customerEmail);
    return;
  }

  const userId = profile.id;

  // Process referral commission if eligible
  if (commissionEligible && referrerCode) {
    await processReferralCommission(supabase, referrerCode, amountTotal, commissionRate, {
      productType: productType || 'membership',
      sessionId: session.id,
      purchaserId: userId,
      purchaserEmail: customerEmail,
    });
  } else if (referrerCode && !commissionEligible) {
    console.log('Referrer found but product not commission-eligible:', {
      referrerCode,
      productType,
      reason: session.metadata?.commission_exclusion_reason || 'Not eligible'
    });
  }

  // Update or create stripe customer mapping in network_profiles
  await supabase
    .from('network_profiles')
    .update({ 
      stripe_customer_id: customerId,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  // Determine credits based on the session metadata or line items
  const creditsToAdd = session.metadata?.credits ? parseInt(session.metadata.credits) : 100;

  // Add credits to wallet
  await addCreditsToWallet(supabase, userId, creditsToAdd, amountTotal, 'purchase', session.id);
  
  console.log('Checkout processed for user:', userId, 'credits:', creditsToAdd);

  // If this was an assessment purchase, send confirmation email
  if (productType === 'assessment') {
    console.log('Sending assessment confirmation email to:', customerEmail);
    try {
      const emailResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-assessment-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
        },
        body: JSON.stringify({
          email: customerEmail,
          name: profile.full_name || '',
        }),
      });
      
      if (!emailResponse.ok) {
        console.error('Failed to send assessment confirmation email:', await emailResponse.text());
      } else {
        console.log('Assessment confirmation email sent successfully');
      }
    } catch (emailError) {
      console.error('Error sending assessment confirmation email:', emailError);
    }
  }
}

// Process referral commission based on commission_eligible metadata
async function processReferralCommission(
  supabase: any,
  referrerCode: string,
  purchaseAmount: number,
  commissionRate: number,
  details: {
    productType: string;
    sessionId: string;
    purchaserId?: string;
    purchaserEmail?: string;
    tier?: string;
    recipientCount?: number;
  }
) {
  console.log('Processing referral commission:', { referrerCode, purchaseAmount, commissionRate, details });
  
  try {
    // Find referrer by their code (first 8 chars of user_id uppercase)
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, email, full_name');
    
    // Find referrer whose ID starts with the referrer code
    const referrerProfile = profiles?.find((p: any) => 
      p.id.substring(0, 8).toUpperCase() === referrerCode.toUpperCase()
    );
    
    if (!referrerProfile) {
      console.log('Referrer not found for code:', referrerCode);
      return;
    }
    
    const referrerId = referrerProfile.id;
    const commissionAmount = (purchaseAmount * commissionRate) / 100;
    
    console.log('Commission calculation:', {
      referrerId,
      purchaseAmount,
      commissionRate: `${commissionRate}%`,
      commissionAmount,
      productType: details.productType
    });
    
    // Update or create referral record
    const { data: existingReferral } = await supabase
      .from('referrals')
      .select('*')
      .eq('referrer_id', referrerId)
      .eq('referred_user_id', details.purchaserId || null)
      .maybeSingle();
    
    if (existingReferral) {
      // Update existing referral with commission
      await supabase
        .from('referrals')
        .update({
          status: 'converted',
          converted_at: new Date().toISOString(),
          total_commission: existingReferral.total_commission + commissionAmount,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingReferral.id);
      
      console.log('Updated existing referral with commission:', existingReferral.id);
    } else if (details.purchaserId) {
      // Create new referral record with commission
      await supabase
        .from('referrals')
        .insert({
          referrer_id: referrerId,
          referred_user_id: details.purchaserId,
          referred_email: details.purchaserEmail,
          status: 'converted',
          converted_at: new Date().toISOString(),
          commission_rate: commissionRate,
          commission_tier: 'initial',
          total_commission: commissionAmount,
        });
      
      console.log('Created new referral record with commission');
    }
    
    // Add commission to referrer's wallet
    const { data: wallet } = await supabase
      .from('wallet_balances')
      .select('*')
      .eq('user_id', referrerId)
      .maybeSingle();
    
    if (wallet) {
      await supabase
        .from('wallet_balances')
        .update({
          cash_balance: wallet.cash_balance + commissionAmount,
          lifetime_earnings: wallet.lifetime_earnings + commissionAmount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', referrerId);
    } else {
      await supabase
        .from('wallet_balances')
        .insert({
          user_id: referrerId,
          credits: 0,
          lifetime_credits: 0,
          cash_balance: commissionAmount,
          lifetime_earnings: commissionAmount
        });
    }
    
    // Record the commission transaction
    const productDescription = details.tier 
      ? `${details.productType} (${details.tier})` 
      : details.productType;
    
    const transactionDescription = details.recipientCount && details.recipientCount > 1
      ? `${commissionRate}% commission on ${productDescription} x${details.recipientCount}`
      : `${commissionRate}% commission on ${productDescription}`;
    
    await supabase
      .from('wallet_transactions')
      .insert({
        user_id: referrerId,
        type: 'commission',
        amount: commissionAmount,
        credits: 0,
        description: transactionDescription,
        reference_type: 'referral_commission',
        reference_id: details.sessionId,
        claimed: true,
        claimed_at: new Date().toISOString()
      });
    
    console.log('Commission processed successfully:', {
      referrerId,
      commissionAmount,
      productType: details.productType
    });
    
  } catch (error) {
    console.error('Error processing referral commission:', error);
  }
}

async function handleInvoicePaid(supabase: any, stripe: Stripe, invoice: Stripe.Invoice) {
  console.log('Processing invoice paid:', invoice.id);
  
  const customerId = invoice.customer as string;
  const amountPaid = (invoice.amount_paid || 0) / 100;
  
  // Find user by stripe customer ID
  const { data: networkProfile } = await supabase
    .from('network_profiles')
    .select('user_id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (!networkProfile) {
    // Try finding by email
    const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
    if (customer.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', customer.email)
        .maybeSingle();
      
      if (profile) {
        // Update network profile with stripe customer ID
        await supabase
          .from('network_profiles')
          .update({ stripe_customer_id: customerId })
          .eq('user_id', profile.id);
        
        // Add credits for subscription payment
        const creditsToAdd = invoice.lines.data[0]?.metadata?.credits 
          ? parseInt(invoice.lines.data[0].metadata.credits) 
          : 100;
        
        await addCreditsToWallet(supabase, profile.id, creditsToAdd, amountPaid, 'subscription', invoice.id);
        console.log('Invoice processed for user:', profile.id);
        return;
      }
    }
    console.log('No user found for customer:', customerId);
    return;
  }

  const creditsToAdd = invoice.lines.data[0]?.metadata?.credits 
    ? parseInt(invoice.lines.data[0].metadata.credits) 
    : 100;

  await addCreditsToWallet(supabase, networkProfile.user_id, creditsToAdd, amountPaid, 'subscription', invoice.id);
  console.log('Invoice processed for user:', networkProfile.user_id);
}

// Build price-to-tier map dynamically from ecosystem_config
async function buildPriceToTierMap(supabase: any): Promise<Record<string, string>> {
  const tierKeys = ['pricing_tier_starter', 'pricing_tier_gold', 'pricing_tier_rose', 'pricing_tier_black'];
  const { data, error } = await supabase
    .from('ecosystem_config')
    .select('config_key, config_value')
    .in('config_key', tierKeys);

  if (error || !data) {
    console.error('Failed to load pricing tiers from ecosystem_config, using empty map');
    return {};
  }

  const map: Record<string, string> = {};
  for (const row of data) {
    const val = row.config_value as any;
    const tier = row.config_key.replace('pricing_tier_', '');
    if (val?.stripe_price_id) {
      map[val.stripe_price_id] = tier;
    }
  }
  console.log('Dynamic PRICE_TO_TIER map loaded:', JSON.stringify(map));
  return map;
}

async function getTierFromSubscription(supabase: any, subscription: Stripe.Subscription): Promise<string> {
  const priceId = subscription.items.data[0]?.price?.id;
  if (priceId) {
    const priceToTier = await buildPriceToTierMap(supabase);
    if (priceToTier[priceId]) {
      return priceToTier[priceId];
    }
  }
  // Fallback: check metadata
  const metadataTier = subscription.metadata?.tier || subscription.items.data[0]?.price?.metadata?.tier;
  if (metadataTier) {
    return metadataTier.toLowerCase();
  }
  return 'free';
}

async function handleSubscriptionChange(supabase: any, stripe: Stripe, subscription: Stripe.Subscription) {
  console.log('Processing subscription change:', subscription.id, subscription.status);
  
  const customerId = subscription.customer as string;
  
  // Find user by stripe customer ID or email
  let userId: string | null = null;
  
  const { data: networkProfile } = await supabase
    .from('network_profiles')
    .select('user_id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (networkProfile) {
    userId = networkProfile.user_id;
  } else {
    const customer = await stripe.customers.retrieve(customerId) as Stripe.Customer;
    if (customer.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', customer.email)
        .maybeSingle();
      
      if (profile) {
        userId = profile.id;
        // Save stripe customer ID
        await supabase
          .from('network_profiles')
          .update({ stripe_customer_id: customerId })
          .eq('user_id', userId);
      }
    }
  }

  if (!userId) {
    console.log('No user found for subscription:', subscription.id);
    return;
  }

  // Determine membership tier from subscription price ID
  const membershipTier = subscription.status === 'active' || subscription.status === 'trialing'
    ? await getTierFromSubscription(supabase, subscription)
    : 'free';

  console.log('Detected membership tier:', membershipTier, 'from subscription:', subscription.id);

  // Update subscription status AND membership tier in network_profiles
  await supabase
    .from('network_profiles')
    .update({ 
      subscription_status: subscription.status,
      subscription_id: subscription.id,
      membership_tier: membershipTier,
      updated_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  console.log('Subscription updated for user:', userId, 'status:', subscription.status, 'tier:', membershipTier);
}

async function handleSubscriptionCanceled(supabase: any, subscription: Stripe.Subscription) {
  console.log('Processing subscription canceled:', subscription.id);
  
  const customerId = subscription.customer as string;
  
  const { data: networkProfile } = await supabase
    .from('network_profiles')
    .select('user_id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  if (!networkProfile) {
    console.log('No user found for canceled subscription');
    return;
  }

  await supabase
    .from('network_profiles')
    .update({ 
      subscription_status: 'canceled',
      membership_tier: 'free',
      updated_at: new Date().toISOString()
    })
    .eq('user_id', networkProfile.user_id);

  console.log('Subscription canceled for user:', networkProfile.user_id, '- tier reset to free');
}

async function addCreditsToWallet(
  supabase: any, 
  userId: string, 
  credits: number, 
  amount: number, 
  type: string,
  referenceId: string
) {
  // Update wallet balance
  const { data: wallet } = await supabase
    .from('wallet_balances')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (wallet) {
    await supabase
      .from('wallet_balances')
      .update({
        credits: wallet.credits + credits,
        lifetime_credits: wallet.lifetime_credits + credits,
        cash_balance: wallet.cash_balance + amount,
        lifetime_earnings: wallet.lifetime_earnings + amount,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);
  } else {
    await supabase
      .from('wallet_balances')
      .insert({
        user_id: userId,
        credits: credits,
        lifetime_credits: credits,
        cash_balance: amount,
        lifetime_earnings: amount
      });
  }

  // Record transaction
  await supabase
    .from('wallet_transactions')
    .insert({
      user_id: userId,
      type: type,
      amount: amount,
      credits: credits,
      description: `${type === 'subscription' ? 'Subscription payment' : 'Purchase'} - ${credits} credits`,
      reference_type: 'stripe',
      reference_id: referenceId
    });

  console.log('Added', credits, 'credits to user:', userId);
}
