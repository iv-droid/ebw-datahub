import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[ACCOUNTABILITY-EMAILS] ${step}${detailsStr}`);
};

// AI personas for different senders
const PERSONAS = {
  iv: {
    name: "IV",
    role: "Your Partner & Colleague",
    style: "Friendly, collaborative, peer-to-peer. Use 'we' language. Casual but professional.",
    signoff: "Your partner in this,\n— IV 🤝"
  },
  mentor_iv: {
    name: "Mentor IV",
    role: "Your Mentor, Guide & Accountability Partner",
    style: "Warm, wise, encouraging. Share insights and lessons. Strategic guidance with accountability. Keep you on track while building confidence.",
    signoff: "Believing in your journey,\n— Mentor IV ✨"
  },
  pam: {
    name: "Pam",
    role: "Your Executive EA",
    style: "Professional, organized, helpful. Clear action items. Executive assistant efficiency.",
    signoff: "Here to help,\n— Pam 📋"
  }
};

// Calculate projected earnings from referral goals
const calculateProjectedEarnings = (referralsPerMonth: number, avgMembershipPrice: number) => {
  const ASSESSMENT_PRICE = 197;
  const YEAR_1_RATE = 0.20;
  
  let year1Monthly = 0;
  for (let month = 1; month <= 12; month++) {
    let monthEarning = 0;
    for (let cohortMonth = 1; cohortMonth <= month; cohortMonth++) {
      monthEarning += referralsPerMonth * avgMembershipPrice * YEAR_1_RATE;
      if (cohortMonth === month) {
        monthEarning += referralsPerMonth * ASSESSMENT_PRICE * YEAR_1_RATE;
      }
    }
    year1Monthly = monthEarning;
  }
  
  return {
    month12Monthly: Math.round(year1Monthly),
    totalReferrals: referralsPerMonth * 12
  };
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting accountability email job");

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    
    if (!resendKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    if (!lovableKey) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const resend = new Resend(resendKey);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get today's frequency type based on date
    const today = new Date();
    const dayOfWeek = today.getDay();
    const dayOfMonth = today.getDate();
    
    // Determine which frequency users to include
    const frequencies: string[] = ['daily'];
    if (dayOfWeek === 1) frequencies.push('weekly'); // Monday
    if (dayOfMonth === 1) frequencies.push('monthly'); // 1st of month

    logStep("Checking for users with frequencies", { frequencies });

    // Get users with active preferences
    const { data: prefsData, error: prefsError } = await supabase
      .from('accountability_preferences')
      .select('*')
      .eq('is_active', true)
      .in('email_frequency', frequencies);

    if (prefsError) {
      throw new Error(`Failed to fetch preferences: ${prefsError.message}`);
    }

    if (!prefsData || prefsData.length === 0) {
      logStep("No active preferences found for today's frequencies");
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    logStep("Found users to email", { count: prefsData.length });

    let emailsSent = 0;

    for (const pref of prefsData) {
      try {
        // Get user profile and email
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', pref.user_id)
          .maybeSingle();

        if (!profile?.email) {
          logStep("Skipping user - no email", { userId: pref.user_id });
          continue;
        }

        // Get user's assessment data for personalization
        const { data: assessmentData } = await supabase
          .from('assessment_data')
          .select('*')
          .eq('user_id', pref.user_id)
          .maybeSingle();

        // Get referral progress for goals tracking
        const { count: referralCount } = await supabase
          .from('referrals')
          .select('*', { count: 'exact', head: true })
          .eq('referrer_id', pref.user_id);

        // Determine which persona to use (pick first enabled)
        let persona = PERSONAS.mentor_iv; // default
        let personaKey = 'mentor_iv';
        if (pref.receive_from_iv) {
          persona = PERSONAS.iv;
          personaKey = 'iv';
        } else if (pref.receive_from_mentor_iv) {
          persona = PERSONAS.mentor_iv;
          personaKey = 'mentor_iv';
        } else if (pref.receive_from_pam) {
          persona = PERSONAS.pam;
          personaKey = 'pam';
        }

        // Build context for AI
        const firstName = profile.full_name?.split(' ')[0] || 'Friend';
        const reminderTypes: string[] = [];
        if (pref.reminder_goals) reminderTypes.push('goal reminders');
        if (pref.reminder_progress) reminderTypes.push('progress updates');
        if (pref.reminder_motivation) reminderTypes.push('motivational insights');
        if (pref.reminder_accountability) reminderTypes.push('accountability check-ins');

        // Build referral goals context if set
        let referralGoalsContext = '';
        if (pref.referral_goals_monthly && pref.referral_goals_membership_price) {
          const projections = calculateProjectedEarnings(
            pref.referral_goals_monthly,
            pref.referral_goals_membership_price
          );
          
          const currentReferrals = referralCount || 0;
          const monthsSinceGoals = pref.referral_goals_updated_at 
            ? Math.floor((Date.now() - new Date(pref.referral_goals_updated_at).getTime()) / (30 * 24 * 60 * 60 * 1000))
            : 0;
          const expectedReferrals = pref.referral_goals_monthly * Math.max(1, monthsSinceGoals);
          const progressPercent = expectedReferrals > 0 ? Math.round((currentReferrals / expectedReferrals) * 100) : 0;
          
          referralGoalsContext = `
REFERRAL GOALS (Mailbox Money Tracker):
- Monthly goal: ${pref.referral_goals_monthly} referrals/month
- Avg membership price set: $${pref.referral_goals_membership_price}/month
- Projected Month 12 income: $${projections.month12Monthly.toLocaleString()}/month
- Current progress: ${currentReferrals} referrals so far
- Progress vs goal: ${progressPercent}% of expected progress
${progressPercent >= 100 ? '🎉 They are ON TRACK or AHEAD! Celebrate this!' : 
  progressPercent >= 75 ? '💪 They are close to their goal! Encourage the final push!' :
  progressPercent >= 50 ? '📈 Good progress! Help them stay motivated!' :
  '🔥 They need encouragement to pick up the pace on referrals!'}

IMPORTANT: Include a brief, encouraging section about their Mailbox Money goals and progress. Reference specific numbers to show you're tracking their journey.`;
        }

        const aiPrompt = `You are ${persona.name}, ${persona.role} in the ONE Network ecosystem for women entrepreneurs.
Writing style: ${persona.style}

Write a personalized ${pref.email_frequency} email to ${firstName}.

${assessmentData ? `
Their Profile Context:
- Business: ${assessmentData.business_name || 'Not specified'}
- Industry: ${assessmentData.industry || 'Not specified'}
- Vision: ${assessmentData.vision || 'Building something meaningful'}
- 12-month goals: ${assessmentData.goals_12_months || 'Growing their business'}
- Overall Score: ${assessmentData.overall_score || 'N/A'}%
- Strengths: ${assessmentData.strengths?.join(', ') || 'Many!'}
- Growth Areas: ${assessmentData.growth_areas?.join(', ') || 'Being explored'}
` : 'They are new to the ecosystem and just getting started.'}
${referralGoalsContext}

Include these types of content: ${reminderTypes.join(', ')}.

Keep it warm, personal, and actionable. Under 300 words. 
End with: ${persona.signoff}

IMPORTANT: Do NOT include a subject line in the body. Just write the email content.`;

        // Generate personalized content with AI
        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: "You write warm, personalized accountability emails for women entrepreneurs. Keep emails concise, encouraging, and actionable." },
              { role: "user", content: aiPrompt }
            ],
          }),
        });

        if (!aiResponse.ok) {
          logStep("AI generation failed", { status: aiResponse.status });
          continue;
        }

        const aiData = await aiResponse.json();
        const emailContent = aiData.choices?.[0]?.message?.content;

        if (!emailContent) {
          logStep("No email content generated");
          continue;
        }

        // Generate subject line
        const hasReferralGoals = pref.referral_goals_monthly && pref.referral_goals_membership_price;
        const subjectPrompt = hasReferralGoals
          ? `Write a compelling email subject line (under 50 chars) for a ${pref.email_frequency} accountability email from ${persona.name} to ${firstName} that mentions their Mailbox Money goals or referral progress. Be warm and personal. No quotes.`
          : `Write a compelling email subject line (under 50 chars) for a ${pref.email_frequency} accountability email from ${persona.name} to ${firstName}. Be warm and personal. No quotes.`;
        
        const subjectResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-lite",
            messages: [
              { role: "user", content: subjectPrompt }
            ],
          }),
        });

        let subject = `${persona.name}: Your ${pref.email_frequency} check-in`;
        if (subjectResponse.ok) {
          const subjectData = await subjectResponse.json();
          subject = subjectData.choices?.[0]?.message?.content?.trim() || subject;
        }

        // Build referral goals progress bar for email if goals are set
        let referralGoalsSection = '';
        if (pref.referral_goals_monthly && pref.referral_goals_membership_price) {
          const projections = calculateProjectedEarnings(
            pref.referral_goals_monthly,
            pref.referral_goals_membership_price
          );
          const currentReferrals = referralCount || 0;
          const monthlyGoal = pref.referral_goals_monthly;
          const progressPercent = Math.min(100, Math.round((currentReferrals / (monthlyGoal * 12)) * 100));
          
          referralGoalsSection = `
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 20px; margin: 20px 0;">
                <h3 style="margin: 0 0 12px 0; color: #92400e; font-size: 16px; font-weight: bold;">📊 Your Mailbox Money Progress</h3>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                  <span style="color: #78350f; font-size: 14px;">Goal: ${monthlyGoal} referrals/month</span>
                  <span style="color: #78350f; font-size: 14px; font-weight: bold;">${currentReferrals} total</span>
                </div>
                <div style="background: #fef9c3; border-radius: 8px; height: 12px; overflow: hidden;">
                  <div style="background: linear-gradient(90deg, #f59e0b, #22c55e); height: 100%; width: ${progressPercent}%; border-radius: 8px;"></div>
                </div>
                <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(146, 64, 14, 0.2);">
                  <span style="color: #15803d; font-size: 18px; font-weight: bold;">$${projections.month12Monthly.toLocaleString()}/mo</span>
                  <span style="color: #78350f; font-size: 12px; margin-left: 8px;">projected at Month 12</span>
                </div>
              </div>`;
        }

        // Send the email
        const emailResponse = await resend.emails.send({
          from: `${persona.name} via ONE Network <onboarding@resend.dev>`,
          to: [profile.email],
          subject: subject,
          html: `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="text-align: center; margin-bottom: 30px;">
                <img src="https://hub.ebw.one/one-badge.png" alt="ONE Network" style="width: 60px; height: auto;" />
              </div>
              <div style="white-space: pre-wrap; line-height: 1.8; color: #333;">
${emailContent}
              </div>
              ${referralGoalsSection}
              <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                <p style="font-size: 12px; color: #888;">
                  <a href="https://hub.ebw.one/dashboard" style="color: #14b8a6;">Open your Dashboard</a> | 
                  <a href="https://hub.ebw.one/weekly-spark" style="color: #f59e0b;">Update Goals</a> |
                  <a href="https://hub.ebw.one/accountability" style="color: #14b8a6;">Manage Preferences</a>
                </p>
              </div>
            </div>
          `,
        });

        logStep("Email sent", { to: profile.email, persona: personaKey, hasGoals: !!referralGoalsSection });
        emailsSent++;

        // Store the message for dashboard display
        await supabase
          .from('accountability_messages')
          .insert({
            user_id: pref.user_id,
            persona: personaKey,
            subject: subject,
            content: emailContent,
            frequency: pref.email_frequency,
            sent_at: new Date().toISOString()
          });

        // Update last_email_sent_at
        await supabase
          .from('accountability_preferences')
          .update({ last_email_sent_at: new Date().toISOString() })
          .eq('user_id', pref.user_id);

      } catch (userError) {
        logStep("Error processing user", { 
          userId: pref.user_id, 
          error: userError instanceof Error ? userError.message : String(userError) 
        });
      }
    }

    logStep("Job completed", { emailsSent });

    return new Response(JSON.stringify({ sent: emailsSent }), {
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
