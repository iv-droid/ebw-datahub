import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Recipient {
  name: string;
  email: string;
  country: string;
}

interface SponsoredMembershipEmailRequest {
  membershipTier: string;
  sponsorName: string;
  sponsorEmail: string;
  isAnonymous: boolean;
  recipients: Recipient[];
  giftMessage?: string;
  totalAmount: number;
  bulkDiscountApplied: boolean;
  activationCodes?: string[];
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-SPONSORED-MEMBERSHIP-EMAIL] ${step}${detailsStr}`);
};

const tierColors: Record<string, string> = {
  GOLD: '#F59E0B',
  ROSE: '#F43F5E',
  BLACK: '#1F2937',
};

const tierNames: Record<string, string> = {
  GOLD: 'GOLD Card',
  ROSE: 'ROSE Card',
  BLACK: 'BLACK Card',
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const data: SponsoredMembershipEmailRequest = await req.json();
    const { membershipTier, sponsorName, sponsorEmail, isAnonymous, recipients, giftMessage, totalAmount, bulkDiscountApplied, activationCodes } = data;

    logStep("Processing emails for recipients", { count: recipients.length, tier: membershipTier, hasActivationCodes: !!activationCodes });

    const displaySponsor = isAnonymous ? 'An anonymous supporter' : sponsorName;
    const tierColor = tierColors[membershipTier] || '#7C3AED';
    const tierName = tierNames[membershipTier] || membershipTier;

    // Send email to each recipient
    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      const activationCode = activationCodes?.[i] || '';
      
      logStep("Sending email to recipient", { email: recipient.email, name: recipient.name, hasCode: !!activationCode });

      const recipientHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, ${tierColor} 0%, ${tierColor}dd 100%); border-radius: 16px 16px 0 0; padding: 40px 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
                🎁 You've Received a Gift!
              </h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">
                Someone special believes in your journey
              </p>
            </div>
            
            <div style="background: white; padding: 40px 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <p style="font-size: 18px; color: #374151; margin: 0 0 20px 0;">
                Hi ${recipient.name}! 👋
              </p>
              
              <p style="font-size: 16px; color: #6b7280; line-height: 1.6; margin: 0 0 20px 0;">
                <strong>${displaySponsor}</strong> has sponsored an Annual <strong style="color: ${tierColor};">${tierName}</strong> Membership for you at EBW ONE Network!
              </p>
              
              ${giftMessage ? `
              <div style="background: #f9fafb; border-left: 4px solid ${tierColor}; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
                <p style="font-style: italic; color: #374151; margin: 0; font-size: 15px;">
                  "${giftMessage}"
                </p>
                <p style="color: #9ca3af; margin: 10px 0 0 0; font-size: 13px;">
                  — ${displaySponsor}
                </p>
              </div>
              ` : ''}
              
              ${activationCode ? `
              <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 2px dashed #10b981; border-radius: 12px; padding: 25px; margin: 25px 0; text-align: center;">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #047857; font-weight: 600;">Your Activation Code:</p>
                <p style="margin: 0; font-size: 28px; color: #065f46; font-weight: 700; font-family: monospace; letter-spacing: 2px;">
                  ${activationCode}
                </p>
                <p style="margin: 15px 0 0 0; font-size: 12px; color: #6b7280;">
                  Use this code when you sign up to activate your membership
                </p>
              </div>
              ` : ''}
              
              <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 12px; padding: 25px; margin: 25px 0; text-align: center;">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #92400e;">Your Membership Includes:</p>
                <p style="margin: 0; font-size: 16px; color: #78350f; font-weight: 600;">
                  ✓ Full Assessment & ONE Blueprint<br>
                  ✓ Access to ONE Network Community<br>
                  ✓ Monthly Coaching Calls<br>
                  ✓ Priority Support & Resources
                </p>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://hub.ebw.one/auth${activationCode ? `?code=${activationCode}` : ''}" 
                   style="display: inline-block; background: linear-gradient(135deg, ${tierColor} 0%, ${tierColor}dd 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 50px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 14px rgba(0,0,0,0.15);">
                  Activate Your Membership →
                </a>
              </div>
              
              <p style="font-size: 14px; color: #9ca3af; text-align: center; margin: 20px 0 0 0;">
                Questions? Reply to this email or contact us at support@ebw.one
              </p>
            </div>
            
            <div style="text-align: center; padding: 20px;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                © ${new Date().getFullYear()} EBW ONE Network. All rights reserved.
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await resend.emails.send({
          from: "EBW ONE Network <membership@ebw.one>",
          to: [recipient.email],
          subject: `🎁 ${displaySponsor} has gifted you a ${tierName} Membership!`,
          html: recipientHtml,
        });
        logStep("Email sent to recipient", { email: recipient.email });
      } catch (emailError) {
        console.error("Failed to send recipient email:", emailError);
      }
    }

    // Build recipient list for admin email
    const recipientListHtml = recipients.map((r, i) => 
      `<tr>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${i + 1}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${r.name}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${r.email}</td>
        <td style="padding: 8px 12px; border-bottom: 1px solid #e5e7eb;">${r.country}</td>
      </tr>`
    ).join('');

    // Send copy to IV
    const adminHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
        <div style="max-width: 700px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); border-radius: 16px 16px 0 0; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px; font-weight: 700;">
              💝 New Sponsored Memberships!
            </h1>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 0 0 16px 16px;">
            <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h3 style="margin: 0 0 15px 0; color: #374151;">Sponsor Details</h3>
              <p style="margin: 5px 0; color: #6b7280;"><strong>Name:</strong> ${sponsorName || 'Anonymous'}</p>
              <p style="margin: 5px 0; color: #6b7280;"><strong>Email:</strong> ${sponsorEmail || 'Not provided'}</p>
              <p style="margin: 5px 0; color: #6b7280;"><strong>Anonymous:</strong> ${isAnonymous ? 'Yes' : 'No'}</p>
            </div>
            
            <div style="background: #fef3c7; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h3 style="margin: 0 0 15px 0; color: #92400e;">Purchase Summary</h3>
              <p style="margin: 5px 0; color: #78350f;"><strong>Tier:</strong> ${tierName}</p>
              <p style="margin: 5px 0; color: #78350f;"><strong>Recipients:</strong> ${recipients.length}</p>
              <p style="margin: 5px 0; color: #78350f;"><strong>Bulk Discount (15%):</strong> ${bulkDiscountApplied ? 'Yes' : 'No'}</p>
              <p style="margin: 5px 0; color: #78350f; font-size: 18px;"><strong>Total:</strong> $${totalAmount}</p>
            </div>
            
            ${giftMessage ? `
            <div style="background: #f0fdf4; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <h3 style="margin: 0 0 10px 0; color: #166534;">Gift Message</h3>
              <p style="margin: 0; color: #15803d; font-style: italic;">"${giftMessage}"</p>
            </div>
            ` : ''}
            
            <h3 style="margin: 20px 0 15px 0; color: #374151;">Recipients</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <thead>
                <tr style="background: #f3f4f6;">
                  <th style="padding: 10px 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">#</th>
                  <th style="padding: 10px 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Name</th>
                  <th style="padding: 10px 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Email</th>
                  <th style="padding: 10px 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">Country</th>
                </tr>
              </thead>
              <tbody>
                ${recipientListHtml}
              </tbody>
            </table>
          </div>
        </div>
      </body>
      </html>
    `;

    try {
      await resend.emails.send({
        from: "EBW ONE Network <notifications@ebw.one>",
        to: ["iv@ingridvanderveldt.com"],
        subject: `💝 New Sponsored Memberships: ${recipients.length}x ${tierName} by ${sponsorName || 'Anonymous'}`,
        html: adminHtml,
      });
      logStep("Admin notification sent to iv@ingridvanderveldt.com");
    } catch (adminEmailError) {
      console.error("Failed to send admin email:", adminEmailError);
    }

    // Also send confirmation to sponsor if they provided email
    if (sponsorEmail) {
      const sponsorHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
          <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%); border-radius: 16px 16px 0 0; padding: 40px 30px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px;">
                Thank You, ${sponsorName}! 💝
              </h1>
            </div>
            
            <div style="background: white; padding: 40px 30px; border-radius: 0 0 16px 16px;">
              <p style="font-size: 18px; color: #374151; margin: 0 0 20px 0;">
                Your sponsorship is complete!
              </p>
              
              <p style="font-size: 16px; color: #6b7280; line-height: 1.6;">
                You've gifted <strong>${recipients.length}</strong> ${tierName} membership${recipients.length > 1 ? 's' : ''} to:
              </p>
              
              <ul style="color: #374151; line-height: 1.8;">
                ${recipients.map(r => `<li>${r.name} (${r.email})</li>`).join('')}
              </ul>
              
              ${bulkDiscountApplied ? '<p style="color: #059669; font-weight: 600;">✓ 15% bulk discount applied!</p>' : ''}
              
              <p style="font-size: 20px; color: #374151; font-weight: 600; margin: 20px 0;">
                Total: $${totalAmount}
              </p>
              
              <p style="font-size: 14px; color: #9ca3af; margin-top: 30px;">
                Each recipient will receive an email with instructions to activate their membership.
                Thank you for investing in their entrepreneurial journey!
              </p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await resend.emails.send({
          from: "EBW ONE Network <membership@ebw.one>",
          to: [sponsorEmail],
          subject: `✓ Your ${recipients.length} sponsored membership${recipients.length > 1 ? 's are' : ' is'} confirmed!`,
          html: sponsorHtml,
        });
        logStep("Confirmation sent to sponsor", { email: sponsorEmail });
      } catch (sponsorEmailError) {
        console.error("Failed to send sponsor confirmation:", sponsorEmailError);
      }
    }

    return new Response(
      JSON.stringify({ success: true, recipientCount: recipients.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
