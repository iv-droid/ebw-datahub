import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AssessmentConfirmationRequest {
  email: string;
  name?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

  try {
    const { email, name }: AssessmentConfirmationRequest = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    const firstName = name?.split(" ")[0] || "there";
    const assessmentUrl = "https://ebwworldwide.brilliantassessments.com/Home/Index/?responseCode=SdMMcjTJoCuAr8qcr0Fiw41GsQc6hpL0uSszC4E1HeoDbEdo5wKorrXs7rWO41zpL0uS1OOtmVdSZQTwfoUpL0uSts6ufzrNATEzMTgzMjceQu0aLs";
    const dashboardUrl = "https://hub.ebw.one";

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; background-color: #f8f9fa; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f8f9fa; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                  
                  <!-- Header -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 40px 30px; text-align: center;">
                      <div style="width: 60px; height: 60px; background-color: rgba(255,255,255,0.2); border-radius: 50%; margin: 0 auto 16px;">
                        <span style="font-size: 30px; line-height: 60px;">✓</span>
                      </div>
                      <h1 style="color: #ffffff; font-size: 24px; margin: 0; font-weight: 700;">
                        Thank You for Your Purchase!
                      </h1>
                    </td>
                  </tr>
                  
                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px 30px;">
                      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                        Hi ${firstName}! 🎉
                      </p>
                      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                        Your <strong>ONE Blueprint Assessment</strong> is now unlocked and ready to begin.
                      </p>
                      
                      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                        👉 <strong>Start your assessment here:</strong>
                      </p>
                      
                      <!-- CTA Button -->
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 20px 0 30px;">
                        <tr>
                          <td align="center">
                            <a href="${assessmentUrl}" style="display: inline-block; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: #ffffff; text-decoration: none; font-weight: 600; font-size: 16px; padding: 16px 40px; border-radius: 8px;">
                              Start My Assessment →
                            </a>
                          </td>
                        </tr>
                      </table>
                      
                      <p style="color: #374151; font-size: 16px; line-height: 1.6; margin: 0 0 20px;">
                        This is the first step in creating a clear, personalized strategy for where you are now — and where you want to go.
                      </p>
                      
                      <!-- Short on Time Section -->
                      <div style="background-color: #f0f9ff; border-left: 4px solid #0ea5e9; border-radius: 8px; padding: 20px; margin: 30px 0;">
                        <p style="color: #0369a1; font-size: 14px; line-height: 1.7; margin: 0;">
                          <strong>⏱️ Short on time?</strong><br>
                          You can start now and return anytime. Just press SAVE to SAVE your progress as you go.
                        </p>
                      </div>
                      
                      <p style="color: #374151; font-size: 15px; line-height: 1.7; margin: 0 0 20px;">
                        If you need help at any point, <strong>Mentor IV</strong> is available inside the platform to support you, answer questions, and guide you step by step. You'll also find opportunities to join live online Q&A gatherings for additional clarity and connection.
                      </p>
                      
                      <!-- Divider -->
                      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
                      
                      <p style="color: #6b7280; font-size: 13px; text-align: center; margin: 0 0 20px;">
                        <em>5-Minute Read Below for Full Details & What to Expect</em>
                      </p>
                      
                      <!-- Welcome Section -->
                      <div style="background-color: #fefce8; border-radius: 12px; padding: 24px; margin: 30px 0;">
                        <h2 style="color: #854d0e; font-size: 18px; margin: 0 0 16px; font-weight: 600;">
                          🎉 Welcome to Your ONE Blueprint Journey
                        </h2>
                        <p style="color: #713f12; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                          Congratulations on making one of the most meaningful investments you will ever make — an investment in yourself, your leadership, and your growth.
                        </p>
                        <p style="color: #713f12; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                          The EBW.ONE Full Assessment was developed from decades of real-world experience and is built on the same proven pathway our Founder used to build seven 7-figure ventures, including two 8-figure companies and one 9-figure company.
                        </p>
                        <p style="color: #713f12; font-size: 14px; line-height: 1.7; margin: 0 0 12px;">
                          Whether you are:
                        </p>
                        <ul style="color: #713f12; font-size: 14px; line-height: 1.8; margin: 0 0 16px; padding-left: 20px;">
                          <li>Just getting started</li>
                          <li>Seeking clarity on where you are now and how to move forward</li>
                          <li>Or a seasoned leader committed to continuous growth and peak performance</li>
                        </ul>
                        <p style="color: #713f12; font-size: 14px; line-height: 1.7; margin: 0;">
                          <strong>The ONE Blueprint meets you where you are — and helps you get where you want to go.</strong>
                        </p>
                      </div>
                      
                      <!-- What You've Unlocked Section -->
                      <div style="background-color: #f0fdf4; border-radius: 12px; padding: 24px; margin: 30px 0;">
                        <h2 style="color: #166534; font-size: 16px; margin: 0 0 16px; font-weight: 600;">
                          🔓 What You've Unlocked
                        </h2>
                        <p style="color: #15803d; font-size: 14px; line-height: 1.7; margin: 0 0 12px;">
                          Once you complete the assessment, you will receive:
                        </p>
                        <ul style="color: #15803d; font-size: 14px; line-height: 1.9; margin: 0; padding-left: 0; list-style: none;">
                          <li style="margin-bottom: 8px;">✅ A personalized <strong>40+ page ONE Blueprint</strong> with insights, strategy, and next steps</li>
                          <li style="margin-bottom: 8px;">✅ Guidance used to inform the intelligence that curates opportunities to you inside The ONE Network and by Mentor IV to support your journey</li>
                          <li style="margin-bottom: 8px;">✅ An updated <strong>Certified ONE Badge</strong>, increasing your visibility across the network</li>
                          <li>✅ Enhanced matching with the right opportunities, connections, and resources</li>
                        </ul>
                      </div>
                      
                      <!-- Take Your Time Section -->
                      <div style="background-color: #fef3c7; border-radius: 12px; padding: 24px; margin: 30px 0;">
                        <h2 style="color: #92400e; font-size: 16px; margin: 0 0 16px; font-weight: 600;">
                          ⏱️ Take Your Time — Quality Matters
                        </h2>
                        <p style="color: #78350f; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                          Please take your time and answer each section thoughtfully. You can save your progress and return whenever you like.
                        </p>
                        <p style="color: #78350f; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                          If you're unsure about terminology or a question:
                        </p>
                        <ul style="color: #78350f; font-size: 14px; line-height: 1.8; margin: 0 0 16px; padding-left: 20px;">
                          <li>Visit your <a href="${dashboardUrl}" style="color: #ea580c; text-decoration: underline;">Create Dashboard</a></li>
                          <li>Access Blueprint Tools and educational videos</li>
                          <li>Ask <strong>Mentor IV</strong> directly for real-time guidance</li>
                        </ul>
                        <p style="color: #78350f; font-size: 14px; line-height: 1.7; margin: 0 0 16px;">
                          Think of this like a world-class medical evaluation — the more accurate and complete the information, the more precise and powerful your personalized strategy will be.
                        </p>
                        <p style="color: #78350f; font-size: 14px; line-height: 1.7; margin: 0;">
                          Some members complete the assessment in <strong>2 hours</strong>, others over a few days, and some take up to <strong>two weeks</strong>. There's no rush. What matters most is reflection and honesty so we can design a strategy that truly serves you.
                        </p>
                      </div>
                      
                      <!-- What Happens Next Section -->
                      <div style="background-color: #f5f3ff; border-radius: 12px; padding: 24px; margin: 30px 0;">
                        <h2 style="color: #5b21b6; font-size: 16px; margin: 0 0 16px; font-weight: 600;">
                          📋 What Happens Next
                        </h2>
                        <ol style="color: #6d28d9; font-size: 14px; line-height: 1.9; margin: 0; padding-left: 20px;">
                          <li style="margin-bottom: 10px;">
                            <strong>Complete Your Assessment</strong> — thoughtfully and at your own pace
                          </li>
                          <li style="margin-bottom: 10px;">
                            <strong>Receive Your ONE Blueprint</strong> — your personalized 40+ page strategy
                          </li>
                          <li style="margin-bottom: 10px;">
                            <strong>Earn Your Certified ONE Badge</strong> — increase visibility and credibility
                          </li>
                          <li>
                            <strong>Unlock Premium Access</strong> — connections, opportunities, and support
                          </li>
                        </ol>
                      </div>
                      
                      <p style="color: #374151; font-size: 14px; line-height: 1.7; margin: 20px 0;">
                        If you have questions along the way, remember — that's exactly why <strong>Mentor IV</strong> exists. Ask often.
                      </p>
                      <p style="color: #374151; font-size: 14px; line-height: 1.7; margin: 0 0 30px;">
                        And keep an eye out for live online Q&A sessions where you can learn, ask questions, and connect with others on the same journey.
                      </p>
                      
                      <!-- Final CTA -->
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
                        <tr>
                          <td align="center">
                            <a href="${assessmentUrl}" style="display: inline-block; background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); color: #ffffff; text-decoration: none; font-weight: 600; font-size: 16px; padding: 16px 40px; border-radius: 8px;">
                              Start My Assessment Now →
                            </a>
                          </td>
                        </tr>
                      </table>
                      
                      <p style="color: #374151; font-size: 15px; line-height: 1.7; margin: 30px 0 0; text-align: center;">
                        <strong>We are honored to walk this path with you.</strong>
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #1f2937; padding: 30px; text-align: center;">
                      <p style="color: #d1d5db; font-size: 14px; margin: 0 0 8px;">
                        With you every step of the way,
                      </p>
                      <p style="color: #ffffff; font-size: 16px; font-weight: 600; margin: 0 0 4px;">
                        The ONE Network Team
                      </p>
                      <p style="color: #9ca3af; font-size: 14px; margin: 0;">
                        EBW.ONE
                      </p>
                      <p style="color: #6b7280; font-size: 12px; margin: 20px 0 0;">
                        © ${new Date().getFullYear()} ONE Network by EBW. All rights reserved.
                      </p>
                    </td>
                  </tr>
                  
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const emailResponse = await resend.emails.send({
      from: "ONE Network <noreply@ebw.one>",
      to: [email],
      subject: "🎉 Your ONE Blueprint Is Ready — Start Your Assessment",
      html: emailHtml,
    });

    console.log("Assessment confirmation email sent:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, data: emailResponse }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error sending assessment confirmation email:", error);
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
