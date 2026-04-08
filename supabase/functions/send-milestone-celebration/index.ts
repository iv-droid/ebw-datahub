import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[MILESTONE-CELEBRATION] ${step}${detailsStr}`);
};

// Milestone definitions
const MILESTONES = [
  { count: 10, credits: 25, title: "Rising Star", emoji: "⭐", color: "#f59e0b" },
  { count: 25, credits: 50, title: "Momentum Builder", emoji: "🚀", color: "#8b5cf6" },
  { count: 50, credits: 100, title: "Network Champion", emoji: "👑", color: "#ec4899" },
  { count: 100, credits: 250, title: "Legacy Maker", emoji: "💎", color: "#14b8a6" },
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, check_all_users } = await req.json();
    
    logStep("Starting milestone check", { user_id, check_all_users });

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");
    if (!lovableKey) throw new Error("LOVABLE_API_KEY not configured");

    const resend = new Resend(resendKey);
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let usersToCheck: string[] = [];

    if (check_all_users) {
      // Get all users who have referrals
      const { data: referrers } = await supabase
        .from('referrals')
        .select('referrer_id')
        .not('referrer_id', 'is', null);
      
      if (referrers) {
        usersToCheck = [...new Set(referrers.map(r => r.referrer_id))];
      }
    } else if (user_id) {
      usersToCheck = [user_id];
    } else {
      return new Response(JSON.stringify({ error: "user_id or check_all_users required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    logStep("Users to check", { count: usersToCheck.length });

    let celebrationsSent = 0;

    for (const userId of usersToCheck) {
      try {
        // Count user's referrals
        const { count: referralCount } = await supabase
          .from('referrals')
          .select('*', { count: 'exact', head: true })
          .eq('referrer_id', userId);

        if (!referralCount || referralCount === 0) continue;

        logStep("Checking user milestones", { userId, referralCount });

        // Get user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', userId)
          .maybeSingle();

        if (!profile?.email) continue;

        const firstName = profile.full_name?.split(' ')[0] || 'Friend';

        // Check each milestone
        for (const milestone of MILESTONES) {
          if (referralCount >= milestone.count) {
            // Check if already celebrated
            const { data: existing } = await supabase
              .from('wallet_transactions')
              .select('id')
              .eq('user_id', userId)
              .eq('reference_type', `milestone_${milestone.count}`)
              .maybeSingle();

            if (existing) continue; // Already celebrated

            logStep("Celebrating milestone!", { userId, milestone: milestone.count, referralCount });

            // Generate personalized celebration message
            const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${lovableKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                model: "google/gemini-2.5-flash-lite",
                messages: [
                  { 
                    role: "system", 
                    content: "You write warm, celebratory messages for women entrepreneurs hitting milestones. Keep it brief (under 100 words), enthusiastic, and inspiring." 
                  },
                  { 
                    role: "user", 
                    content: `Write a celebration message for ${firstName} who just hit ${milestone.count} referrals in the ONE Network! They earned the "${milestone.title}" badge ${milestone.emoji} and ${milestone.credits} bonus BANXX credits. Make it feel like a huge achievement!` 
                  }
                ],
              }),
            });

            let celebrationMessage = `You've hit ${milestone.count} referrals and earned the "${milestone.title}" badge! This is a huge milestone in your journey. Keep building that network!`;
            
            if (aiResponse.ok) {
              const aiData = await aiResponse.json();
              celebrationMessage = aiData.choices?.[0]?.message?.content || celebrationMessage;
            }

            // Send celebration email
            await resend.emails.send({
              from: `ONE Network <onboarding@resend.dev>`,
              to: [profile.email],
              subject: `${milestone.emoji} You've earned the ${milestone.title} badge!`,
              html: `
                <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 0;">
                  <!-- Hero Banner -->
                  <div style="background: linear-gradient(135deg, ${milestone.color} 0%, ${milestone.color}dd 100%); padding: 40px 20px; text-align: center; border-radius: 12px 12px 0 0;">
                    <div style="font-size: 64px; margin-bottom: 16px;">${milestone.emoji}</div>
                    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">
                      Congratulations, ${firstName}!
                    </h1>
                    <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0; font-size: 18px;">
                      You've unlocked the <strong>${milestone.title}</strong> badge
                    </p>
                  </div>
                  
                  <!-- Stats Card -->
                  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
                    <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
                      <div style="font-size: 48px; font-weight: bold; color: #92400e;">${milestone.count}</div>
                      <div style="color: #78350f; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Referrals Achieved</div>
                    </div>
                    
                    <!-- Bonus Credits -->
                    <div style="background: #ecfdf5; border: 2px solid #10b981; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 24px;">
                      <div style="color: #059669; font-size: 14px; margin-bottom: 4px;">🎁 BONUS REWARD</div>
                      <div style="font-size: 32px; font-weight: bold; color: #047857;">+${milestone.credits} BANXX</div>
                      <div style="color: #059669; font-size: 12px;">Added to your wallet</div>
                    </div>
                    
                    <!-- Message -->
                    <div style="line-height: 1.8; color: #374151; white-space: pre-wrap;">
${celebrationMessage}
                    </div>
                    
                    <!-- CTA -->
                    <div style="text-align: center; margin-top: 24px;">
                      <a href="https://hub.ebw.one/dashboard" style="display: inline-block; background: linear-gradient(135deg, ${milestone.color} 0%, ${milestone.color}dd 100%); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                        View Your Dashboard
                      </a>
                    </div>
                  </div>
                  
                  <!-- Footer -->
                  <div style="background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none;">
                    <p style="margin: 0; color: #6b7280; font-size: 12px;">
                      Keep sharing and growing! Your next milestone awaits. 🚀
                    </p>
                  </div>
                </div>
              `,
            });

            // Award bonus credits - get current balance and update
            const { data: currentBalance } = await supabase
              .from('wallet_balances')
              .select('credits, lifetime_credits')
              .eq('user_id', userId)
              .maybeSingle();

            if (currentBalance) {
              await supabase
                .from('wallet_balances')
                .update({
                  credits: currentBalance.credits + milestone.credits,
                  lifetime_credits: currentBalance.lifetime_credits + milestone.credits
                })
                .eq('user_id', userId);
            }

            // Record the milestone celebration transaction
            await supabase
              .from('wallet_transactions')
              .insert({
                user_id: userId,
                type: 'credit',
                amount: 0,
                credits: milestone.credits,
                description: `${milestone.emoji} ${milestone.title} Badge - ${milestone.count} Referrals Milestone!`,
                reference_type: `milestone_${milestone.count}`,
                reference_id: null,
                claimed: true,
                claimed_at: new Date().toISOString()
              });

            celebrationsSent++;
            logStep("Celebration sent!", { userId, milestone: milestone.count });
          }
        }
      } catch (userError) {
        logStep("Error processing user", { 
          userId, 
          error: userError instanceof Error ? userError.message : String(userError) 
        });
      }
    }

    logStep("Job completed", { celebrationsSent });

    return new Response(JSON.stringify({ celebrations_sent: celebrationsSent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });

  } catch (error) {
    logStep("ERROR", { message: error instanceof Error ? error.message : String(error) });
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
