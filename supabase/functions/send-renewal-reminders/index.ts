/**
 * send-renewal-reminders Edge Function
 * 
 * Sends assessment renewal reminder emails at scheduled intervals:
 * 60, 30, 15, 3, 2, and 1 day before the annual renewal date.
 */

import "https://esm.sh/@supabase/functions-js/src/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Reminder schedule: days before due date
const REMINDER_DAYS = [60, 30, 15, 3, 2, 1];

interface UserWithDueDate {
  user_id: string;
  email: string;
  full_name: string;
  assessment_completed_at: string;
  renewal_date: string;
  days_until_due: number;
}

// Resend email helper using fetch API
async function sendEmailWithResend(
  to: string, 
  subject: string, 
  html: string
): Promise<{ error: { message: string } | null }> {
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  if (!RESEND_API_KEY) {
    return { error: { message: "RESEND_API_KEY not configured" } };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ONE Network <noreply@ebw.one>",
        to: [to],
        subject,
        html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return { error: { message: errorText } };
    }

    return { error: null };
  } catch (err) {
    return { error: { message: err instanceof Error ? err.message : "Unknown error" } };
  }
}

function getSubjectLine(daysUntilDue: number): string {
  if (daysUntilDue === 1) return '⏰ FINAL REMINDER: Your ONE Blueprint expires tomorrow!';
  if (daysUntilDue === 2) return '⏰ 2 days left: Renew your ONE Blueprint';
  if (daysUntilDue === 3) return '🔔 3 days until your ONE Blueprint expires';
  if (daysUntilDue === 15) return '📅 15 days left: Time to plan your Blueprint renewal';
  if (daysUntilDue === 30) return '📆 30 days notice: Your ONE Blueprint renewal is coming up';
  if (daysUntilDue === 60) return '🎯 60 days out: Start thinking about your Blueprint renewal';
  return `Your ONE Blueprint renewal is in ${daysUntilDue} days`;
}

function getEmailHtml(user: UserWithDueDate): string {
  const renewalDateFormatted = new Date(user.renewal_date).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const urgencyMessage = user.days_until_due <= 3 
    ? `<p style="color: #dc2626; font-weight: bold;">⚠️ Your Blueprint expires in just ${user.days_until_due} day${user.days_until_due === 1 ? '' : 's'}! Don't lose access to your personalized support.</p>`
    : user.days_until_due <= 15
    ? `<p style="color: #d97706;">Your renewal date is approaching. Schedule time to complete your updated assessment.</p>`
    : `<p>This is a friendly reminder to start thinking about your annual Blueprint update.</p>`;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; border-radius: 16px 16px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 28px;">ONE Blueprint Renewal</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0;">Time to update your entrepreneurial roadmap</p>
      </div>
      
      <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
        <p style="font-size: 18px;">Hi ${user.full_name.split(' ')[0]},</p>
        
        ${urgencyMessage}
        
        <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          <p style="margin: 0; font-weight: 600;">📅 Renewal Date: ${renewalDateFormatted}</p>
          <p style="margin: 5px 0 0; color: #666;">That's ${user.days_until_due} day${user.days_until_due === 1 ? '' : 's'} from now</p>
        </div>
        
        <h3 style="color: #1f2937; margin-top: 25px;">Why Update Your Blueprint?</h3>
        <ul style="color: #4b5563; padding-left: 20px;">
          <li><strong>Stay Current:</strong> Your support is only as good as the information we have</li>
          <li><strong>AI Guidance:</strong> Mentor IV uses your Blueprint to give personalized advice</li>
          <li><strong>Badge Accuracy:</strong> Your ONE Signal & Badge reflects your true stage</li>
          <li><strong>Network Value:</strong> Updated profiles attract better connections</li>
        </ul>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://hub.ebw.one/blueprint" style="display: inline-block; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">
            Update My Blueprint →
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 14px;">
          Had a breakthrough this year? A big sale, new funding, or reached a new level? 
          You can retake your assessment anytime using BANXX credits!
        </p>
      </div>
      
      <div style="background: #f9fafb; padding: 20px; border-radius: 0 0 16px 16px; border: 1px solid #e5e7eb; border-top: none; text-align: center;">
        <p style="color: #6b7280; font-size: 12px; margin: 0;">
          © ${new Date().getFullYear()} EBW Networks | THE ONE Network<br>
          <a href="https://hub.ebw.one" style="color: #f97316;">ebw.one</a>
        </p>
      </div>
    </body>
    </html>
  `;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('[send-renewal-reminders] Starting reminder check...');

    // Get all users with completed assessments
    const { data: assessments, error: assessmentError } = await supabase
      .from('assessment_data')
      .select('user_id, completed_at')
      .not('completed_at', 'is', null);

    if (assessmentError) {
      console.error('[send-renewal-reminders] Error fetching assessments:', assessmentError);
      throw assessmentError;
    }

    if (!assessments || assessments.length === 0) {
      console.log('[send-renewal-reminders] No assessments found');
      return new Response(JSON.stringify({ message: 'No assessments to process', sent: 0 }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const usersToRemind: UserWithDueDate[] = [];

    for (const assessment of assessments) {
      const completedAt = new Date(assessment.completed_at);
      const renewalDate = new Date(completedAt);
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
      renewalDate.setHours(0, 0, 0, 0);

      const diffTime = renewalDate.getTime() - today.getTime();
      const daysUntilDue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Check if this day matches our reminder schedule
      if (REMINDER_DAYS.includes(daysUntilDue)) {
        // Get user email
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', assessment.user_id)
          .maybeSingle();

        if (profile?.email) {
          usersToRemind.push({
            user_id: assessment.user_id,
            email: profile.email,
            full_name: profile.full_name || 'ONE Network Member',
            assessment_completed_at: assessment.completed_at,
            renewal_date: renewalDate.toISOString(),
            days_until_due: daysUntilDue,
          });
        }
      }
    }

    console.log(`[send-renewal-reminders] Found ${usersToRemind.length} users to remind`);

    let sentCount = 0;
    const errors: string[] = [];

    for (const user of usersToRemind) {
      const subject = getSubjectLine(user.days_until_due);
      const html = getEmailHtml(user);

      try {
        const { error: emailError } = await sendEmailWithResend(user.email, subject, html);

        if (emailError) {
          console.error(`[send-renewal-reminders] Failed to send to ${user.email}:`, emailError);
          errors.push(`${user.email}: ${emailError.message}`);
        } else {
          console.log(`[send-renewal-reminders] Sent reminder to ${user.email} (${user.days_until_due} days)`);
          sentCount++;
        }
      } catch (err) {
        console.error(`[send-renewal-reminders] Exception sending to ${user.email}:`, err);
        errors.push(`${user.email}: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }

    return new Response(JSON.stringify({ 
      message: `Sent ${sentCount} reminder emails`,
      sent: sentCount,
      errors: errors.length > 0 ? errors : undefined,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[send-renewal-reminders] Error:', error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
