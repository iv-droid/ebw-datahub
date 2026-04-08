import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TesterEmailRequest {
  email_type: "welcome" | "login" | "reminder" | "completion" | "video_uploaded" | "access_code";
  tester_id: string;
  tester_name: string;
  tester_email: string;
  tester_code?: string;
  portal_url?: string;
  session_id?: string;
}

const getEmailContent = (type: string, name: string, testerCode?: string, portalUrl?: string) => {
  switch (type) {
    case "welcome":
      return {
        subject: "Welcome to the CONFIDENTIAL EBW.ONE Early Tester Portal (and snapshot of the REVEAL!)!",
        html: `
          <div style="font-family: 'Georgia', 'Times New Roman', serif; max-width: 650px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 40px 20px;">
            <div style="background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-radius: 20px; padding: 48px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
              
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #f4d03f 50%, #d4af37 100%); padding: 12px 24px; border-radius: 8px; margin-bottom: 16px;">
                  <span style="color: #1a1a2e; font-size: 14px; font-weight: 600; letter-spacing: 2px;">🔒 CONFIDENTIAL</span>
                </div>
                <h1 style="color: #1a1a2e; margin: 0; font-size: 32px; font-weight: 700; line-height: 1.3;">
                  Welcome to the<br/>
                  <span style="background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;">EBW.ONE</span> 
                  Early Tester Portal
                </h1>
              </div>

              <div style="color: #374151; font-size: 17px; line-height: 1.8;">
                <p style="margin-bottom: 20px;">
                  Dear ${name},
                </p>
                
                <p style="margin-bottom: 20px;">
                  Thank you so much for taking the time to be part of this incredibly meaningful (and prayerfully world-changing!) initiative.
                </p>

                <div style="background: linear-gradient(135deg, #1a1a2e 0%, #2d3748 100%); border-radius: 16px; padding: 28px; margin: 28px 0; color: #ffffff;">
                  <p style="margin: 0 0 16px 0; font-size: 15px;">
                    <strong style="color: #d4af37;">📍 Portal URL:</strong><br/>
                    <a href="${portalUrl || 'https://hub.ebw.one/tester-portal'}" style="color: #f4d03f; text-decoration: none; word-break: break-all;">${portalUrl || 'https://hub.ebw.one/tester-portal'}</a>
                  </p>
                  <p style="margin: 0; font-size: 15px;">
                    <strong style="color: #d4af37;">🔑 Your Unique Tester Code:</strong><br/>
                    <span style="font-family: 'Courier New', monospace; font-size: 20px; color: #f4d03f; letter-spacing: 2px; background: rgba(212,175,55,0.2); padding: 8px 16px; border-radius: 8px; display: inline-block; margin-top: 8px;">${testerCode || '[YOUR CODE]'}</span>
                  </p>
                </div>

                <p style="margin-bottom: 20px;">
                  Please plan to spend at least <strong>15 minutes</strong>, and more if you'd like — stay however long you choose!
                </p>

                <p style="margin-bottom: 24px;">
                  As a participant in the <strong>Confidential EBW.ONE Tester Portal</strong>, you now have access to get a head start on all the pieces that are open.
                </p>

                <div style="text-align: center; margin: 32px 0;">
                  <a href="${portalUrl || 'https://hub.ebw.one/tester-portal'}" style="display: inline-block; background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%); color: #1a1a2e; text-decoration: none; padding: 16px 40px; border-radius: 12px; font-weight: 700; font-size: 16px; box-shadow: 0 8px 24px rgba(212,175,55,0.4); transition: transform 0.2s;">
                    ✨ Click Here to Enter the Portal
                  </a>
                </div>

                <p style="margin-bottom: 8px; color: #6b7280; font-style: italic; text-align: center;">
                  All the instructions are inside when you arrive, and we can't wait to see you inside!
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
          </div>
        `,
      };

    case "login":
      return {
        subject: "Welcome to the BANXX Tester Portal! 🎯",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 40px 20px;">
            <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <h1 style="color: #10b981; margin: 0 0 20px 0; font-size: 28px;">Hey ${name}! 👋</h1>
              <p style="color: #374151; font-size: 16px; line-height: 1.6;">
                Welcome to the BANXX Tester Portal! We're excited to have you help us make our platform even better.
              </p>
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 12px; padding: 24px; margin: 24px 0; color: white;">
                <h3 style="margin: 0 0 12px 0; font-size: 18px;">💰 You'll Earn BANXX Credits!</h3>
                <p style="margin: 0; font-size: 14px; opacity: 0.9;">
                  Complete your testing session to earn <strong>25 BANXX credits</strong>. Report confirmed bugs for <strong>15-25 bonus credits</strong> each!
                </p>
              </div>
              <h3 style="color: #1f2937; font-size: 18px; margin: 24px 0 16px 0;">Your Testing Steps:</h3>
              <ol style="color: #374151; font-size: 14px; line-height: 2; padding-left: 20px;">
                <li>Review the project and understand what to test</li>
                <li>Create a Zoom meeting to record your screen + audio</li>
                <li>Share your real-time thoughts as you navigate</li>
                <li>Upload your recording to the shared Google Drive</li>
                <li>Mark each step complete in the portal</li>
              </ol>
              <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">
                Your authentic reactions and feedback are incredibly valuable. Thank you! 🙏
              </p>
            </div>
          </div>
        `,
      };

    case "reminder":
      return {
        subject: "Friendly Reminder: Complete Your Testing Session 📋",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 40px 20px;">
            <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <h1 style="color: #f59e0b; margin: 0 0 20px 0; font-size: 28px;">Hey ${name}! ⏰</h1>
              <p style="color: #374151; font-size: 16px; line-height: 1.6;">
                Just a friendly check-in! We noticed you haven't completed your testing session yet.
              </p>
              <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 0 8px 8px 0;">
                <p style="color: #92400e; margin: 0; font-size: 14px;">
                  <strong>Don't miss out on your 25 BANXX credits!</strong> Complete your session to claim your reward.
                </p>
              </div>
              <p style="color: #374151; font-size: 16px; line-height: 1.6;">
                Your feedback is incredibly valuable to us. Even 15-20 minutes of recorded testing helps us improve tremendously!
              </p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 24px;">
                Need help? Reply to this email and we'll assist you. 💪
              </p>
            </div>
          </div>
        `,
      };

    case "completion":
      return {
        subject: "🎉 Amazing Work! Testing Session Complete!",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 40px 20px;">
            <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <div style="text-align: center; margin-bottom: 24px;">
                <span style="font-size: 64px;">🏆</span>
              </div>
              <h1 style="color: #10b981; margin: 0 0 20px 0; font-size: 28px; text-align: center;">Congratulations, ${name}!</h1>
              <p style="color: #374151; font-size: 16px; line-height: 1.6; text-align: center;">
                You've successfully completed your testing session!
              </p>
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 12px; padding: 32px; margin: 24px 0; color: white; text-align: center;">
                <h2 style="margin: 0 0 8px 0; font-size: 32px;">+25 BANXX Credits</h2>
                <p style="margin: 0; font-size: 14px; opacity: 0.9;">Added to your account</p>
              </div>
              <p style="color: #374151; font-size: 16px; line-height: 1.6; text-align: center;">
                Your authentic feedback will help us build a better experience for everyone. You're making a real difference! 
              </p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 24px; text-align: center;">
                Thank you for being part of the BANXX community! 💚
              </p>
            </div>
          </div>
        `,
      };

    case "video_uploaded":
      return {
        subject: "✅ Video Upload Confirmed! Your Recording is Safe",
        html: `
          <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8fafc; padding: 40px 20px;">
            <div style="background: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
              <div style="text-align: center; margin-bottom: 24px;">
                <span style="font-size: 64px;">📹</span>
              </div>
              <h1 style="color: #10b981; margin: 0 0 20px 0; font-size: 28px; text-align: center;">Video Received, ${name}!</h1>
              <p style="color: #374151; font-size: 16px; line-height: 1.6; text-align: center;">
                Your feedback recording has been successfully uploaded and is now safely stored.
              </p>
              <div style="background: #ecfdf5; border: 2px solid #10b981; border-radius: 12px; padding: 24px; margin: 24px 0; text-align: center;">
                <p style="color: #065f46; margin: 0; font-size: 16px; font-weight: 600;">
                  ✓ Upload Complete & Confirmed
                </p>
                <p style="color: #047857; margin: 8px 0 0 0; font-size: 14px;">
                  Your Step 4 is now automatically marked as complete!
                </p>
              </div>
              <p style="color: #374151; font-size: 16px; line-height: 1.6; text-align: center;">
                Just one more step to go — head back to your checklist and mark Step 5 to finish your session!
              </p>
              <p style="color: #6b7280; font-size: 14px; margin-top: 24px; text-align: center;">
                Thank you for your valuable feedback! 🙏
              </p>
            </div>
          </div>
        `,
      };

    case "access_code":
      return {
        subject: "🔑 Your EBW.ONE Access Code - Ready to Enter!",
        html: `
          <div style="font-family: 'Georgia', 'Times New Roman', serif; max-width: 650px; margin: 0 auto; background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); padding: 40px 20px;">
            <div style="background: linear-gradient(180deg, #ffffff 0%, #f8f9fa 100%); border-radius: 20px; padding: 48px; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
              
              <div style="text-align: center; margin-bottom: 32px;">
                <div style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 12px 24px; border-radius: 8px; margin-bottom: 16px;">
                  <span style="color: #ffffff; font-size: 14px; font-weight: 600; letter-spacing: 2px;">🎬 YOU'RE RECORDING!</span>
                </div>
                <h1 style="color: #1a1a2e; margin: 0; font-size: 28px; font-weight: 700; line-height: 1.3;">
                  Here's Your Access Code, ${name}!
                </h1>
              </div>

              <div style="color: #374151; font-size: 17px; line-height: 1.8;">
                <p style="margin-bottom: 20px; text-align: center;">
                  You're all set! Enter this code on the <strong>ebw.one</strong> page you're recording:
                </p>

                <div style="background: linear-gradient(135deg, #1a1a2e 0%, #2d3748 100%); border-radius: 16px; padding: 32px; margin: 28px 0; text-align: center;">
                  <p style="color: #d4af37; margin: 0 0 12px 0; font-size: 14px; font-weight: 600; letter-spacing: 2px;">
                    YOUR ACCESS CODE
                  </p>
                  <span style="font-family: 'Courier New', monospace; font-size: 36px; color: #f4d03f; letter-spacing: 4px; background: rgba(212,175,55,0.2); padding: 16px 32px; border-radius: 12px; display: inline-block;">
                    ${testerCode || 'CODE'}
                  </span>
                </div>

                <div style="background: #ecfdf5; border-left: 4px solid #10b981; padding: 16px 20px; margin: 24px 0; border-radius: 0 12px 12px 0;">
                  <p style="color: #065f46; margin: 0; font-size: 15px;">
                    <strong>💡 Reminder:</strong> Keep your Zoom recording running as you explore! Your authentic reactions and feedback are exactly what we need.
                  </p>
                </div>

                <p style="margin-bottom: 8px; color: #6b7280; font-style: italic; text-align: center;">
                  Take your time, explore everything, and share your thoughts out loud!
                </p>
              </div>

              <div style="border-top: 2px solid #e5e7eb; margin-top: 32px; padding-top: 24px; text-align: center;">
                <p style="color: #1a1a2e; font-size: 18px; margin: 0; font-style: italic;">
                  Happy exploring!
                </p>
                <p style="color: #d4af37; font-size: 28px; margin: 8px 0 0 0; font-family: 'Brush Script MT', cursive;">
                  ~ The EBW Team 💛
                </p>
              </div>
            </div>
          </div>
        `,
      };

    default:
      return { subject: "BANXX Tester Portal", html: "<p>Hello!</p>" };
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email_type, tester_id, tester_name, tester_email, tester_code, portal_url, session_id }: TesterEmailRequest = await req.json();

    // For access_code email type, use the secret instead of passed code
    let codeToUse = tester_code;
    if (email_type === "access_code") {
      codeToUse = Deno.env.get("EBW_SITE_ACCESS_CODE") || tester_code;
    }

    const { subject, html } = getEmailContent(email_type, tester_name, codeToUse, portal_url);

    const emailResponse = await resend.emails.send({
      from: "EBW.ONE <hello@ebw.one>",
      to: [tester_email],
      subject,
      html,
    });

    console.log(`${email_type} email sent to ${tester_email}:`, emailResponse);

    // Update database to track email sent
    if (session_id) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      const updateField = `${email_type}_email_sent_at`;
      await supabase
        .from("tester_sessions")
        .update({ [updateField]: new Date().toISOString() })
        .eq("id", session_id);
    }

    return new Response(JSON.stringify({ success: true, ...emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error sending tester email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
