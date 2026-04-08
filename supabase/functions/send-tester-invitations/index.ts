import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TesterData {
  id: string;
  name: string;
  email: string;
  alternate_emails: string[] | null;
}

// Generate a unique 8-character code
function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars like O, 0, I, 1
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Get first name from full name
function getFirstName(fullName: string): string {
  return fullName.split(' ')[0];
}

const handler = async (req: Request): Promise<Response> => {
  console.log("=== send-tester-invitations function called ===");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all active testers
    const { data: testers, error: fetchError } = await supabase
      .from("testers")
      .select("id, name, email, alternate_emails")
      .eq("is_active", true);

    if (fetchError) {
      console.error("Error fetching testers:", fetchError);
      throw fetchError;
    }

    console.log(`Found ${testers?.length || 0} active testers`);

    const results: { name: string; email: string; code: string; success: boolean; error?: string }[] = [];

    for (const tester of testers || []) {
      try {
        // Generate unique access code
        let accessCode = generateAccessCode();
        
        // Check if code already exists (unlikely but safe)
        const { data: existingCode } = await supabase
          .from("tester_access_codes")
          .select("id")
          .eq("code", accessCode)
          .maybeSingle();

        if (existingCode) {
          accessCode = generateAccessCode(); // Regenerate if collision
        }

        // Check if tester already has a code
        const { data: existingTesterCode } = await supabase
          .from("tester_access_codes")
          .select("id, code")
          .eq("description", tester.name)
          .maybeSingle();

        let finalCode = accessCode;

        if (existingTesterCode) {
          console.log(`Tester ${tester.name} already has code: ${existingTesterCode.code}`);
          finalCode = existingTesterCode.code;
        } else {
          // Create access code in database
          const { error: insertError } = await supabase
            .from("tester_access_codes")
            .insert({
              code: accessCode,
              description: tester.name, // This is what shows in the greeting!
              is_active: true,
              expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
            });

          if (insertError) {
            console.error(`Error creating code for ${tester.name}:`, insertError);
            results.push({ name: tester.name, email: tester.email, code: accessCode, success: false, error: insertError.message });
            continue;
          }
          console.log(`Created access code for ${tester.name}: ${accessCode}`);
        }

        // Send welcome email
        const firstName = getFirstName(tester.name);
        const portalUrl = "https://hub.ebw.one/tester-portal";

        const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8f9fa;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); border-radius: 16px; padding: 40px; color: #ffffff;">
      
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 700; color: #d4af37;">
          🎉 You're Invited!
        </h1>
        <p style="margin: 12px 0 0 0; font-size: 16px; color: #e0e0e0;">
          Exclusive First Tester Access to EBW.ONE
        </p>
      </div>

      <!-- Personal Greeting -->
      <p style="font-size: 18px; color: #ffffff; margin-bottom: 24px;">
        Hi ${firstName}! 👋
      </p>

      <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6; margin-bottom: 24px;">
        It is beyond words that I can express how grateful I am for you as a first <strong style="color: #d4af37;">Confidential First Group of Testers</strong> for the brand new EBW.ONE platform. Please have fun AND also know — you WILL find a lot of bugs! There are aspects not yet turned on, others working — and the Agents are in training behind the scenes. You can see some of our upcoming ones and there are more coming to help our members show up and shine, amplify, connect and grow in every way.
      </p>
      <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6; margin-bottom: 24px;">
        I am shipping this to you a tad embarrassed that it isn't "all there yet" AND... I am excited and ready to get your input, feedback and help. Thank you for making this dream possible and in an ideal world — a dream that truly changes the world for better with you as an important part of it!
      </p>
      <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6; margin-bottom: 24px;">
        Thank you thank you thank you — I hope you have fun and love seeing the potential and experiencing it as I am building it! Let's change the world together! 🌍
      </p>

      <!-- Access Credentials Box -->
      <div style="background: rgba(212, 175, 55, 0.1); border: 2px solid #d4af37; border-radius: 12px; padding: 24px; margin: 28px 0;">
        <p style="margin: 0 0 16px 0; font-size: 15px; color: #ffffff;">
          <strong style="color: #d4af37;">📍 Tester Portal:</strong><br/>
          <a href="${portalUrl}" style="color: #f4d03f; text-decoration: none; word-break: break-all; font-size: 14px;">${portalUrl}</a>
        </p>
        <p style="margin: 0; font-size: 15px; color: #ffffff;">
          <strong style="color: #d4af37;">🔑 Your Personal Access Code:</strong><br/>
          <span style="font-family: 'Courier New', monospace; font-size: 24px; color: #f4d03f; letter-spacing: 3px; background: rgba(212,175,55,0.2); padding: 12px 20px; border-radius: 8px; display: inline-block; margin-top: 12px; font-weight: bold;">
            ${finalCode}
          </span>
        </p>
      </div>

      <!-- What to Expect -->
      <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 20px; margin: 24px 0;">
        <p style="font-size: 14px; color: #d4af37; margin: 0 0 12px 0; font-weight: 600;">
          What happens when you log in:
        </p>
        <ul style="margin: 0; padding-left: 20px; color: #e0e0e0; font-size: 14px; line-height: 1.8;">
          <li>You'll see a personal welcome message from me</li>
          <li>Clear instructions on how to test the platform</li>
          <li>A way to record your feedback (you'll earn BANXX credits!)</li>
          <li>Early access to features before anyone else sees them</li>
        </ul>
      </div>

      <p style="font-size: 15px; color: #e0e0e0; line-height: 1.6; margin: 24px 0;">
        Your feedback is invaluable. You're helping shape something that will impact entrepreneurs around the world.
      </p>

      <!-- CTA Button -->
      <div style="text-align: center; margin: 32px 0;">
        <a href="${portalUrl}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8962e 100%); color: #1a1a2e; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: 700; font-size: 16px; text-transform: uppercase; letter-spacing: 1px;">
          Enter Tester Portal →
        </a>
      </div>

      <!-- Signature -->
      <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 24px; margin-top: 32px;">
        <p style="font-size: 15px; color: #e0e0e0; margin: 0;">
          With gratitude,
        </p>
        <p style="font-size: 20px; color: #d4af37; margin: 8px 0 0 0; font-style: italic;">
          — IV 💛
        </p>
        <p style="font-size: 13px; color: #888; margin: 8px 0 0 0;">
          Founder, EBW.ONE
        </p>
      </div>

    </div>

    <!-- Footer -->
    <div style="text-align: center; margin-top: 24px;">
      <p style="font-size: 12px; color: #666;">
        This is a confidential invitation. Please do not share your access code.
      </p>
    </div>
  </div>
</body>
</html>
        `;

        const emailResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: "EBW.ONE <hello@ebw.one>",
            to: [tester.email, ...(tester.alternate_emails || [])],
            bcc: ["iv@ebwworldwide.com"],
            subject: `🎉 ${firstName}, You're Invited! Your EBW.ONE Tester Access`,
            html: emailHtml,
          }),
        });

        const emailResult = await emailResponse.json();

        console.log(`Email sent to ${tester.email}:`, emailResult);
        
        // Track email in database
        const trackingData = {
          tester_id: tester.id,
          email_type: 'invitation',
          status: emailResponse.ok ? 'sent' : 'failed',
          resend_email_id: emailResult.id || null,
          sent_at: emailResponse.ok ? new Date().toISOString() : null,
          failed_at: !emailResponse.ok ? new Date().toISOString() : null,
          failure_reason: !emailResponse.ok ? JSON.stringify(emailResult) : null,
        };
        
        const { error: trackingError } = await supabase
          .from("tester_email_tracking")
          .insert(trackingData);
        
        if (trackingError) {
          console.error(`Error tracking email for ${tester.email}:`, trackingError);
        }
        
        results.push({ name: tester.name, email: tester.email, code: finalCode, success: emailResponse.ok });

      } catch (testerError: any) {
        console.error(`Error processing tester ${tester.name}:`, testerError);
        results.push({ name: tester.name, email: tester.email, code: '', success: false, error: testerError.message });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    console.log(`=== Completed: ${successCount} success, ${failCount} failed ===`);

    return new Response(
      JSON.stringify({
        message: `Sent ${successCount} invitations successfully${failCount > 0 ? `, ${failCount} failed` : ''}`,
        results,
        summary: { total: results.length, success: successCount, failed: failCount }
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error("Error in send-tester-invitations:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
