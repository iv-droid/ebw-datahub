import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SecurityContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, subject, message }: SecurityContactRequest = await req.json();

    // Validate inputs
    if (!name || !email || !message) {
      return new Response(
        JSON.stringify({ error: "Name, email, and message are required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email address" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const subjectLine = subject || "Security Inquiry";

    // Send confirmation email to the sender
    const confirmationEmail = await resend.emails.send({
      from: "EBW Security Team <security@ebwnetworks.com>",
      to: [email],
      subject: `We received your security inquiry: ${subjectLine}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">EBW Networks Security</h1>
          </div>
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
            <h2 style="color: #1a1a1a; margin-top: 0;">Thank you for contacting us, ${name}!</h2>
            <p>We have received your security inquiry and our team will review it promptly.</p>
            <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p style="margin: 0 0 10px 0;"><strong>Subject:</strong> ${subjectLine}</p>
              <p style="margin: 0;"><strong>Your message:</strong></p>
              <p style="margin: 10px 0 0 0; white-space: pre-wrap;">${message}</p>
            </div>
            <p>Our security team takes all inquiries seriously and will respond within 24-48 business hours.</p>
            <p style="margin-bottom: 0;">Best regards,<br><strong>EBW Networks Security Team</strong></p>
          </div>
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>© ${new Date().getFullYear()} EBW Networks. All rights reserved.</p>
            <p>This email was sent in response to your security inquiry.</p>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Confirmation email sent to sender:", confirmationEmail);

    // Send notification email to the internal team (iv@ebwworldwide.com)
    const internalEmail = await resend.emails.send({
      from: "EBW Security Contact Form <security@ebwnetworks.com>",
      to: ["iv@ebwworldwide.com"],
      reply_to: email,
      subject: `[Security Inquiry] ${subjectLine} - from ${name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">New Security Inquiry</h1>
          </div>
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e5e5; border-top: none; border-radius: 0 0 12px 12px;">
            <h2 style="color: #1a1a1a; margin-top: 0;">Security Contact Form Submission</h2>
            
            <div style="background: #fef3c7; border-left: 4px solid #f97316; padding: 15px; margin: 20px 0;">
              <p style="margin: 0;"><strong>⚠️ This is a security inquiry requiring attention</strong></p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-weight: bold; width: 120px;">From:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-weight: bold;">Email:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5;"><a href="mailto:${email}">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-weight: bold;">Subject:</td>
                <td style="padding: 10px; border-bottom: 1px solid #e5e5e5;">${subjectLine}</td>
              </tr>
              <tr>
                <td style="padding: 10px; font-weight: bold; vertical-align: top;">Message:</td>
                <td style="padding: 10px; white-space: pre-wrap;">${message}</td>
              </tr>
            </table>
            
            <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin-top: 20px;">
              <p style="margin: 0; font-size: 14px;">
                <strong>Reply directly</strong> to this email to respond to the sender, or email them at 
                <a href="mailto:${email}">${email}</a>
              </p>
            </div>
          </div>
          <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
            <p>Submitted at: ${new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' })} CT</p>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Internal notification email sent:", internalEmail);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Your security inquiry has been submitted successfully" 
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in security-contact function:", error);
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
