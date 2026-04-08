import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TEAM_EMAIL = "emra@ebwworldwide.com";
const CC_EMAIL = "iv@ingridvanderveldt.com";

interface NotificationRequest {
  request_id: string;
  status: "approved" | "approved_with_modifications" | "denied";
  admin_notes?: string;
  modifications?: string;
  denial_reason?: string;
  scheduled_date?: string;
  scheduled_time?: string;
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Dynamic import for Resend
    const { Resend } = await import("https://esm.sh/resend@2.0.0");
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    const payload: NotificationRequest = await req.json();
    console.log("Processing show request status notification:", payload);

    const { request_id, status, admin_notes, modifications, denial_reason, scheduled_date, scheduled_time } = payload;

    if (!request_id || !status) {
      throw new Error("Missing required fields: request_id and status");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Update the show request status
    const { data: updatedRequest, error: updateError } = await supabase
      .from("show_requests")
      .update({
        status,
        admin_notes,
        modifications,
        denial_reason,
        scheduled_date,
        scheduled_time,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", request_id)
      .select()
      .single();

    if (updateError) {
      console.error("Error updating show request:", updateError);
      throw updateError;
    }

    console.log("Show request updated:", updatedRequest);

    // Get user details
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", updatedRequest.user_id)
      .single();

    const { data: expert } = await supabase
      .from("experts")
      .select("name, email")
      .eq("user_id", updatedRequest.user_id)
      .single();

    const userName = expert?.name || profile?.full_name || "Member";
    const userEmail = expert?.email || profile?.email;

    if (!userEmail) {
      console.warn("No email found for user:", updatedRequest.user_id);
      return new Response(
        JSON.stringify({ success: true, warning: "No user email found" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Build status-specific email content
    let statusColor = "";
    let statusTitle = "";
    let statusMessage = "";
    let actionSection = "";

    switch (status) {
      case "approved":
        statusColor = "#22c55e";
        statusTitle = "🎉 Your ONETV Show Request is Approved!";
        statusMessage = `Great news! Your show request for "<strong>${updatedRequest.topic}</strong>" has been approved.`;
        actionSection = `
          <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #166534;">📅 Scheduled Details</h3>
            ${scheduled_date ? `<p style="margin: 4px 0;"><strong>Date:</strong> ${new Date(scheduled_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>` : ''}
            ${scheduled_time ? `<p style="margin: 4px 0;"><strong>Time:</strong> ${scheduled_time} CT</p>` : ''}
            <p style="margin: 4px 0;"><strong>Format:</strong> ${updatedRequest.preferred_format === 'zoom' ? 'Zoom' : updatedRequest.preferred_format}</p>
          </div>
          <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #92400e;">📋 Next Steps - Preparation Required</h3>
            <p style="margin: 0 0 12px 0;">Please prepare the following before your show:</p>
            <ul style="margin: 0; padding-left: 20px; color: #78350f;">
              <li>Professional headshot or photo (high resolution)</li>
              <li>Brief bio (2-3 sentences)</li>
              <li>Zoom setup tested and ready</li>
              <li>Any slides or materials you plan to share</li>
              <li>Special offer details for viewers</li>
            </ul>
            <p style="margin: 12px 0 0 0; font-size: 14px; color: #92400e;">
              Submit your materials via your Profile Builder page or reply to this email.
            </p>
          </div>
        `;
        break;

      case "approved_with_modifications":
        statusColor = "#3b82f6";
        statusTitle = "✅ Your ONETV Show Request is Approved (with modifications)";
        statusMessage = `Your show request for "<strong>${updatedRequest.topic}</strong>" has been approved with some modifications.`;
        actionSection = `
          <div style="background: #eff6ff; border: 1px solid #93c5fd; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #1e40af;">📝 Modifications</h3>
            <p style="margin: 0; white-space: pre-line;">${modifications || admin_notes || 'Please check your dashboard for details.'}</p>
          </div>
          ${scheduled_date ? `
          <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #166534;">📅 Scheduled Details</h3>
            <p style="margin: 4px 0;"><strong>Date:</strong> ${new Date(scheduled_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
            ${scheduled_time ? `<p style="margin: 4px 0;"><strong>Time:</strong> ${scheduled_time} CT</p>` : ''}
          </div>
          ` : ''}
          <div style="background: #fef3c7; border: 1px solid #fcd34d; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #92400e;">📋 Preparation Required</h3>
            <ul style="margin: 0; padding-left: 20px; color: #78350f;">
              <li>Professional headshot or photo</li>
              <li>Brief bio (2-3 sentences)</li>
              <li>Zoom setup tested and ready</li>
              <li>Any slides or materials</li>
            </ul>
          </div>
        `;
        break;

      case "denied":
        statusColor = "#ef4444";
        statusTitle = "Show Request Update";
        statusMessage = `We've reviewed your show request for "<strong>${updatedRequest.topic}</strong>" and unfortunately cannot approve it at this time.`;
        actionSection = `
          <div style="background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #991b1b;">Reason</h3>
            <p style="margin: 0; white-space: pre-line;">${denial_reason || admin_notes || 'Please contact us for more details.'}</p>
          </div>
          <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <p style="margin: 0;">
              <strong>What you can do:</strong><br/>
              Review the feedback above and feel free to submit a new request addressing the concerns mentioned. 
              We'd love to have you on ONETV!
            </p>
          </div>
        `;
        break;
    }

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>ONETV Show Request Update</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #f97316, #ea580c); padding: 24px; border-radius: 12px 12px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 20px;">📺 ONETV</h1>
        </div>
        
        <div style="background: #fff; border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <h2 style="color: ${statusColor}; margin-top: 0;">${statusTitle}</h2>
          
          <p>Hi ${userName},</p>
          
          <p>${statusMessage}</p>
          
          <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin-top: 16px;">
            <h3 style="margin: 0 0 12px 0; color: #374151;">Your Show Details</h3>
            <p style="margin: 4px 0;"><strong>Topic:</strong> ${updatedRequest.topic}</p>
            <p style="margin: 4px 0;"><strong>Frequency:</strong> ${updatedRequest.frequency}</p>
          </div>
          
          ${actionSection}
          
          <div style="margin-top: 24px; text-align: center;">
            <a href="${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '.lovable.app')}/dashboard" 
               style="display: inline-block; background: #f97316; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Go to Dashboard
            </a>
          </div>
          
          <p style="margin-top: 24px; font-size: 14px; color: #6b7280;">
            If you have any questions, please reply to this email or contact us at ${TEAM_EMAIL}.
          </p>
        </div>
        
        <p style="text-align: center; color: #9ca3af; font-size: 12px; margin-top: 24px;">
          This is an automated message from EBW.ONE ONETV System
        </p>
      </body>
      </html>
    `;

    // Send email to user
    const emailResponse = await resend.emails.send({
      from: "ONETV <onboarding@resend.dev>",
      to: [userEmail],
      cc: [TEAM_EMAIL, CC_EMAIL],
      subject: status === "denied" 
        ? `ONETV Show Request Update: ${updatedRequest.topic}`
        : `🎉 ONETV Show Request ${status === "approved" ? "Approved" : "Approved with Modifications"}: ${updatedRequest.topic}`,
      html: emailHtml,
    });

    console.log("User notification email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true, 
        status,
        emailResponse 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in notify-show-request-status:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});