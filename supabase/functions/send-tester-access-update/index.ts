import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Get site password from environment (rotated secret)
const SITE_PASSWORD = Deno.env.get("EBW_SITE_ACCESS_CODE") || "(check with team lead)";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting tester access update email blast...");

    // Dynamic import for Resend
    const { Resend } = await import("https://esm.sh/resend@2.0.0");
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all testers with email and their access codes
    const { data: testers, error: fetchError } = await supabase
      .from("testers")
      .select(`
        id,
        name,
        email
      `)
      .not("email", "is", null)
      .order("name");

    if (fetchError) {
      console.error("Error fetching testers:", fetchError);
      throw fetchError;
    }

    if (!testers || testers.length === 0) {
      console.log("No testers found.");
      return new Response(
        JSON.stringify({ message: "No testers to email" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Fetch access codes for each tester
    const testerIds = testers.map(t => t.id);
    const { data: accessCodes } = await supabase
      .from("tester_access_codes")
      .select("tester_id, code")
      .in("tester_id", testerIds);

    const codeMap = new Map(accessCodes?.map(ac => [ac.tester_id, ac.code]) || []);

    console.log(`Found ${testers.length} testers to email`);

    const results = [];
    const errors = [];

    for (const tester of testers) {
      const accessCode = codeMap.get(tester.id) || "[Check Portal]";
      
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>IMPORTANT ACCESS UPDATE</title>
        </head>
        <body style="font-family: 'Georgia', 'Times New Roman', serif; max-width: 650px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 40px 20px;">
          <div style="background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-radius: 20px; padding: 48px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
            
            <div style="text-align: center; margin-bottom: 32px;">
              <div style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 12px 24px; border-radius: 8px; margin-bottom: 16px;">
                <span style="color: #ffffff; font-size: 14px; font-weight: 600; letter-spacing: 2px;">⚠️ IMPORTANT ACCESS UPDATE</span>
              </div>
              <h1 style="color: #1a1a2e; margin: 0; font-size: 28px; font-weight: 700; line-height: 1.3;">
                Hi ${tester.name}!
              </h1>
              <p style="color: #6b7280; margin: 12px 0 0 0; font-size: 16px;">
                Please review your 3 access codes below
              </p>
            </div>

            <div style="color: #374151; font-size: 16px; line-height: 1.8;">
              
              <p style="margin-bottom: 24px;">
                We want to make sure you have all the correct codes for your testing session. Here's a clear breakdown of the <strong>3 codes</strong> you'll need:
              </p>

              <!-- CODE 1: Tester Portal -->
              <div style="background: linear-gradient(135deg, #1a1a2e 0%, #2d3748 100%); border-radius: 16px; padding: 24px; margin: 20px 0;">
                <div style="display: flex; align-items: center; margin-bottom: 12px;">
                  <span style="background: #d4af37; color: #1a1a2e; font-weight: bold; padding: 4px 12px; border-radius: 20px; font-size: 14px;">CODE 1</span>
                  <span style="color: #d4af37; margin-left: 12px; font-weight: 600;">Tester Portal Access</span>
                </div>
                <p style="color: #e5e7eb; margin: 0 0 12px 0; font-size: 14px;">
                  Use this code to enter the <strong style="color: #f4d03f;">Tester Portal</strong> at ebw.one/tester-portal:
                </p>
                <div style="text-align: center;">
                  <span style="font-family: 'Courier New', monospace; font-size: 28px; color: #f4d03f; letter-spacing: 3px; background: rgba(212,175,55,0.2); padding: 12px 24px; border-radius: 8px; display: inline-block;">
                    ${accessCode}
                  </span>
                </div>
              </div>

              <!-- CODE 2: LITE Assessment -->
              <div style="background: linear-gradient(135deg, #065f46 0%, #047857 100%); border-radius: 16px; padding: 24px; margin: 20px 0;">
                <div style="display: flex; align-items: center; margin-bottom: 12px;">
                  <span style="background: #10b981; color: #ffffff; font-weight: bold; padding: 4px 12px; border-radius: 20px; font-size: 14px;">CODE 2</span>
                  <span style="color: #10b981; margin-left: 12px; font-weight: 600;">LITE Assessment Referral</span>
                </div>
                <p style="color: #d1fae5; margin: 0 0 12px 0; font-size: 14px;">
                  When the assessment asks "Who invited you?" — enter:
                </p>
                <div style="background: rgba(255,255,255,0.1); border-radius: 12px; padding: 16px; text-align: center;">
                  <p style="color: #d1fae5; margin: 0 0 8px 0; font-size: 13px;">Name:</p>
                  <span style="font-family: 'Courier New', monospace; font-size: 20px; color: #ffffff; display: block; margin-bottom: 12px;">
                    Ingrid Vanderveldt
                  </span>
                  <p style="color: #d1fae5; margin: 0 0 8px 0; font-size: 13px;">Referral Code:</p>
                  <span style="font-family: 'Courier New', monospace; font-size: 24px; color: #10b981; letter-spacing: 2px; background: rgba(16,185,129,0.2); padding: 8px 16px; border-radius: 8px; display: inline-block;">
                    679AF336
                  </span>
                </div>
                <p style="color: #a7f3d0; margin: 16px 0 0 0; font-size: 13px; text-align: center; font-style: italic;">
                  ⚠️ Do NOT use your tester portal code here — use IV's code above so your feedback is attributed to this testing program!
                </p>
              </div>

              <!-- CODE 3: Site Access -->
              <div style="background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); border-radius: 16px; padding: 24px; margin: 20px 0;">
                <div style="display: flex; align-items: center; margin-bottom: 12px;">
                  <span style="background: #a78bfa; color: #1a1a2e; font-weight: bold; padding: 4px 12px; border-radius: 20px; font-size: 14px;">CODE 3</span>
                  <span style="color: #c4b5fd; margin-left: 12px; font-weight: 600;">EBW.ONE Site Password</span>
                </div>
                <p style="color: #ede9fe; margin: 0 0 12px 0; font-size: 14px;">
                  When prompted for the site access password on ebw.one, enter:
                </p>
                <div style="text-align: center;">
                  <span style="font-family: 'Courier New', monospace; font-size: 22px; color: #ffffff; letter-spacing: 2px; background: rgba(167,139,250,0.3); padding: 12px 24px; border-radius: 8px; display: inline-block;">
                    ${SITE_PASSWORD}
                  </span>
                </div>
              </div>

              <!-- Quick Reference -->
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 28px 0; border-radius: 0 12px 12px 0;">
                <h3 style="color: #92400e; margin: 0 0 12px 0; font-size: 16px;">📋 Quick Reference</h3>
                <table style="width: 100%; font-size: 14px; color: #78350f;">
                  <tr>
                    <td style="padding: 4px 0;"><strong>1. Tester Portal:</strong></td>
                    <td style="padding: 4px 0; font-family: monospace;">${accessCode}</td>
                  </tr>
                  <tr>
                    <td style="padding: 4px 0;"><strong>2. Assessment Referral:</strong></td>
                    <td style="padding: 4px 0; font-family: monospace;">679AF336</td>
                  </tr>
                  <tr>
                    <td style="padding: 4px 0;"><strong>3. Site Password:</strong></td>
                    <td style="padding: 4px 0; font-family: monospace;">${SITE_PASSWORD}</td>
                  </tr>
                </table>
              </div>

              <p style="text-align: center; color: #6b7280; font-size: 15px; margin-top: 24px;">
                Thank you for being part of our confidential testing program! 💛
              </p>
            </div>

            <div style="border-top: 2px solid #e5e7eb; margin-top: 32px; padding-top: 24px; text-align: center;">
              <p style="color: #1a1a2e; font-size: 18px; margin: 0; font-style: italic;">
                With gratitude,
              </p>
              <p style="color: #d4af37; font-size: 28px; margin: 8px 0 0 0; font-family: 'Brush Script MT', cursive;">
                ~ IV 💛
              </p>
            </div>
          </div>
          
          <p style="text-align: center; color: rgba(255,255,255,0.5); font-size: 12px; margin-top: 24px;">
            EBW.ONE Confidential Tester Program
          </p>
        </body>
        </html>
      `;

      try {
        const emailResponse = await resend.emails.send({
          from: "EBW.ONE <hello@ebw.one>",
          to: [tester.email],
          subject: "⚠️ IMPORTANT ACCESS UPDATE — Your 3 Testing Codes",
          html: emailHtml,
        });

        console.log(`Email sent to ${tester.name} (${tester.email}):`, emailResponse);
        results.push({ name: tester.name, email: tester.email, status: "sent" });
      } catch (emailError: any) {
        console.error(`Failed to send to ${tester.email}:`, emailError);
        errors.push({ name: tester.name, email: tester.email, error: emailError.message });
      }
    }

    console.log(`Access update emails complete. Sent: ${results.length}, Failed: ${errors.length}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        sent: results.length,
        failed: errors.length,
        results,
        errors
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-tester-access-update:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
