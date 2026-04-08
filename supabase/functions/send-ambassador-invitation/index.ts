import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface InvitationRequest {
  requesterEmail: string;
  requesterName: string;
  ambassadorId: string;
  ambassadorName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { requesterEmail, requesterName, ambassadorId, ambassadorName }: InvitationRequest = await req.json();

    console.log("Sending invitation request email:", { requesterEmail, requesterName, ambassadorId, ambassadorName });

    // Validate inputs
    if (!requesterEmail || !requesterName || !ambassadorId || !ambassadorName) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Generate referral code from ambassador's ID (first 8 characters uppercase)
    const referralCode = ambassadorId.slice(0, 8).toUpperCase();
    
    // Create the signup link with the referral code
    const signupUrl = `https://one.ebwnetworks.com/auth?ref=${referralCode}`;

    // Send welcome email to the requester
    const emailResponse = await resend.emails.send({
      from: "EBW.ONE <hello@ebw.one>",
      to: [requesterEmail],
      subject: `Your Personal Invitation from ${ambassadorName} - Welcome to EBW.ONE!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8f4f0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f8f4f0; padding: 40px 20px;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                  <!-- Header -->
                  <tr>
                    <td style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 40px; text-align: center;">
                      <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700;">
                        Welcome to EBW.ONE
                      </h1>
                      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">
                        Your Personal Invitation Awaits
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Content -->
                  <tr>
                    <td style="padding: 40px;">
                      <p style="color: #1f2937; font-size: 18px; margin: 0 0 20px 0;">
                        Hi ${requesterName},
                      </p>
                      
                      <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                        Great news! You've received a personal invitation from <strong style="color: #f97316;">${ambassadorName}</strong>, 
                        one of our trusted EBW.ONE Ambassadors.
                      </p>
                      
                      <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
                        Use the exclusive invitation code below to join our global network of entrepreneurs, leaders, and changemakers.
                      </p>
                      
                      <!-- Invitation Code Box -->
                      <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 30px;">
                        <p style="color: #92400e; font-size: 14px; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">
                          Your Invitation Code
                        </p>
                        <p style="color: #78350f; font-size: 32px; font-weight: 700; margin: 0; font-family: monospace; letter-spacing: 2px;">
                          ${referralCode}
                        </p>
                        <p style="color: #92400e; font-size: 12px; margin: 8px 0 0 0;">
                          Referred by: ${ambassadorName}
                        </p>
                      </div>
                      
                      <!-- CTA Button -->
                      <table width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center">
                            <a href="${signupUrl}" style="display: inline-block; background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 50px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 15px rgba(249, 115, 22, 0.4);">
                              Join EBW.ONE Now →
                            </a>
                          </td>
                        </tr>
                      </table>
                      
                      <p style="color: #6b7280; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0; text-align: center;">
                        Or copy this link: <a href="${signupUrl}" style="color: #f97316;">${signupUrl}</a>
                      </p>
                    </td>
                  </tr>
                  
                  <!-- What You'll Get Section -->
                  <tr>
                    <td style="padding: 0 40px 40px 40px;">
                      <div style="background: #f9fafb; border-radius: 12px; padding: 24px;">
                        <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 16px 0;">
                          What awaits you:
                        </h3>
                        <ul style="color: #4b5563; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                          <li>Access to our exclusive entrepreneur network</li>
                          <li>Your personalized ONE Signal assessment</li>
                          <li>Connection with mentors and experts worldwide</li>
                          <li>Exclusive resources and learning opportunities</li>
                        </ul>
                      </div>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #1f2937; padding: 30px; text-align: center;">
                      <p style="color: #9ca3af; font-size: 14px; margin: 0 0 10px 0;">
                        © ${new Date().getFullYear()} EBW.ONE | Empowering Business Women Worldwide
                      </p>
                      <p style="color: #6b7280; font-size: 12px; margin: 0;">
                        You're receiving this because you requested an invitation from our ambassador network.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    // Log the invitation request for tracking
    const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Track this as a referral click
    await supabase.from("referral_clicks").insert({
      referrer_id: ambassadorId,
      referral_code: referralCode,
      source: "ambassador_page_invitation",
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Invitation email sent successfully",
        referralCode 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-ambassador-invitation function:", error);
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
