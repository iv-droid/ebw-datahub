import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-GIFT-CARD-EMAIL] ${step}${detailsStr}`);
};

interface GiftCardEmailRequest {
  recipientEmail: string;
  recipientName: string;
  senderName: string;
  amount: number;
  giftCardCode: string;
  giftMessage?: string;
  buyerEmail?: string;
}

const generateGiftCardEmail = (data: GiftCardEmailRequest) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #fdf2f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f43f5e 0%, #ec4899 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">❤️ You've Received a Gift!</h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="color: #374151; font-size: 18px; margin: 0 0 20px;">
                Hi <strong>${data.recipientName}</strong>!
              </p>
              
              <p style="color: #6b7280; font-size: 16px; margin: 0 0 30px; line-height: 1.6;">
                <strong>${data.senderName}</strong> has sent you a BANXX Gift Card – the gift of personalized access to opportunity with The ONE Network!
              </p>
              
              ${data.giftMessage ? `
              <div style="background-color: #fdf2f8; border-left: 4px solid #f43f5e; padding: 20px; margin: 0 0 30px; border-radius: 0 8px 8px 0;">
                <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px; font-style: italic;">Personal message from ${data.senderName}:</p>
                <p style="color: #374151; font-size: 16px; margin: 0; line-height: 1.6;">"${data.giftMessage}"</p>
              </div>
              ` : ''}
              
              <!-- Gift Card Display -->
              <div style="background: linear-gradient(135deg, #f43f5e 0%, #ec4899 100%); border-radius: 16px; padding: 30px; text-align: center; margin: 0 0 30px;">
                <p style="color: rgba(255,255,255,0.9); font-size: 14px; margin: 0 0 10px; text-transform: uppercase; letter-spacing: 2px;">BANXX Gift Card</p>
                <p style="color: white; font-size: 48px; font-weight: bold; margin: 0 0 20px;">$${data.amount}</p>
                <div style="background-color: rgba(255,255,255,0.2); border-radius: 8px; padding: 15px;">
                  <p style="color: rgba(255,255,255,0.8); font-size: 12px; margin: 0 0 5px;">Your Gift Card Code</p>
                  <p style="color: white; font-size: 20px; font-weight: bold; margin: 0; letter-spacing: 2px;">${data.giftCardCode}</p>
                </div>
              </div>
              
              <!-- How to Redeem -->
              <h2 style="color: #374151; font-size: 20px; margin: 0 0 15px;">How to Redeem Your Gift Card</h2>
              <ol style="color: #6b7280; font-size: 16px; margin: 0 0 30px; padding-left: 20px; line-height: 1.8;">
                <li>Visit <a href="https://hub.ebw.one/redeem?code=${data.giftCardCode}" style="color: #f43f5e; text-decoration: none; font-weight: 600;">ebw.one/redeem</a></li>
                <li>Sign in or create your free account</li>
                <li>Enter your gift card code: <strong>${data.giftCardCode}</strong></li>
                <li>Your credits will be added instantly!</li>
              </ol>
              
              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td align="center">
                    <a href="https://hub.ebw.one/redeem?code=${data.giftCardCode}" style="display: inline-block; background: linear-gradient(135deg, #f43f5e 0%, #ec4899 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 50px; font-weight: bold; font-size: 16px;">
                      Redeem Now →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center;">
              <p style="color: #9ca3af; font-size: 14px; margin: 0 0 10px;">
                With love from The ONE Network
              </p>
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                <a href="https://hub.ebw.one" style="color: #f43f5e; text-decoration: none;">ebw.one</a>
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

const generatePurchaseConfirmationEmail = (data: GiftCardEmailRequest) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" style="width: 100%; border-collapse: collapse;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px 20px; text-align: center;">
              <h1 style="color: white; margin: 0; font-size: 24px; font-weight: bold;">🎁 Gift Card Purchase Confirmation</h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 30px;">
              <p style="color: #374151; font-size: 16px; margin: 0 0 20px;">
                A BANXX Gift Card has been purchased!
              </p>
              
              <table style="width: 100%; border-collapse: collapse; margin: 0 0 20px;">
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">Amount:</td>
                  <td style="padding: 10px 0; color: #374151; font-size: 14px; font-weight: bold; text-align: right;">$${data.amount}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">Gift Card Code:</td>
                  <td style="padding: 10px 0; color: #374151; font-size: 14px; font-weight: bold; text-align: right;">${data.giftCardCode}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">From:</td>
                  <td style="padding: 10px 0; color: #374151; font-size: 14px; text-align: right;">${data.senderName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px;">To:</td>
                  <td style="padding: 10px 0; color: #374151; font-size: 14px; text-align: right;">${data.recipientName} (${data.recipientEmail})</td>
                </tr>
                ${data.giftMessage ? `
                <tr>
                  <td style="padding: 10px 0; color: #6b7280; font-size: 14px; vertical-align: top;">Message:</td>
                  <td style="padding: 10px 0; color: #374151; font-size: 14px; text-align: right;">"${data.giftMessage}"</td>
                </tr>
                ` : ''}
              </table>
              
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                The recipient has been notified via email with their redemption instructions.
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px; text-align: center;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                The ONE Network | <a href="https://hub.ebw.one" style="color: #f97316; text-decoration: none;">ebw.one</a>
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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");
    
    const data: GiftCardEmailRequest = await req.json();
    logStep("Request body", { recipientEmail: data.recipientEmail, amount: data.amount });

    if (!data.recipientEmail || !data.recipientName || !data.senderName || !data.amount || !data.giftCardCode) {
      throw new Error("Missing required fields");
    }

    // Send gift card email to recipient
    const recipientEmailResult = await resend.emails.send({
      from: "The ONE Network <noreply@ebw.one>",
      to: [data.recipientEmail],
      subject: `🎁 ${data.senderName} sent you a $${data.amount} BANXX Gift Card!`,
      html: generateGiftCardEmail(data),
    });
    logStep("Recipient email sent", recipientEmailResult);

    // Send copy to iv@ingridvanderveldt.com
    const adminEmailResult = await resend.emails.send({
      from: "The ONE Network <noreply@ebw.one>",
      to: ["iv@ingridvanderveldt.com"],
      subject: `[Gift Card Purchase] $${data.amount} from ${data.senderName} to ${data.recipientName}`,
      html: generatePurchaseConfirmationEmail(data),
    });
    logStep("Admin notification sent", adminEmailResult);

    // If buyer email is different from recipient, send them a confirmation too
    if (data.buyerEmail && data.buyerEmail !== data.recipientEmail) {
      const buyerEmailResult = await resend.emails.send({
        from: "The ONE Network <noreply@ebw.one>",
        to: [data.buyerEmail],
        subject: `Your BANXX Gift Card for ${data.recipientName} has been sent!`,
        html: generatePurchaseConfirmationEmail(data),
      });
      logStep("Buyer confirmation sent", buyerEmailResult);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
