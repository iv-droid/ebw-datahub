import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const TEAM_EMAIL = "emra@ebwworldwide.com";
const CC_EMAIL = "iv@ingridvanderveldt.com";

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting daily show request digest...");

    // Dynamic import for Resend
    const { Resend } = await import("https://esm.sh/resend@2.0.0");
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all pending show requests
    const { data: pendingRequests, error: fetchError } = await supabase
      .from("show_requests")
      .select(`
        id,
        topic,
        description,
        offering,
        frequency,
        proposed_day,
        proposed_time,
        preferred_format,
        created_at,
        user_id
      `)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (fetchError) {
      console.error("Error fetching pending requests:", fetchError);
      throw fetchError;
    }

    if (!pendingRequests || pendingRequests.length === 0) {
      console.log("No pending show requests found.");
      return new Response(
        JSON.stringify({ message: "No pending requests to report" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Found ${pendingRequests.length} pending show requests`);

    // Fetch user details for each request
    const userIds = [...new Set(pendingRequests.map(r => r.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    const { data: experts } = await supabase
      .from("experts")
      .select("user_id, name, email")
      .in("user_id", userIds);

    // Create lookup maps
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    const expertMap = new Map(experts?.map(e => [e.user_id, e]) || []);

    // Build email HTML
    const requestRows = pendingRequests.map(request => {
      const profile = profileMap.get(request.user_id);
      const expert = expertMap.get(request.user_id);
      const name = expert?.name || profile?.full_name || "Unknown";
      const email = expert?.email || profile?.email || "No email";
      
      return `
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <td style="padding: 12px; vertical-align: top;">
            <strong>${name}</strong><br/>
            <span style="color: #6b7280; font-size: 12px;">${email}</span>
          </td>
          <td style="padding: 12px; vertical-align: top;">
            <strong>${request.topic}</strong><br/>
            <span style="color: #6b7280; font-size: 13px;">${request.description?.substring(0, 100)}${request.description?.length > 100 ? '...' : ''}</span>
          </td>
          <td style="padding: 12px; vertical-align: top;">
            ${request.frequency}<br/>
            <span style="color: #6b7280; font-size: 12px;">${request.proposed_day || 'Any day'} at ${request.proposed_time || 'Any time'}</span>
          </td>
          <td style="padding: 12px; vertical-align: top; font-size: 12px; color: #6b7280;">
            ${new Date(request.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </td>
        </tr>
      `;
    }).join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>ONETV Show Requests Digest</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #f97316, #ea580c); padding: 24px; border-radius: 12px 12px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">📺 ONETV Show Requests</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0 0;">Daily Digest - ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        
        <div style="background: #fff; border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <p style="margin-top: 0;">
            <strong>${pendingRequests.length} pending request${pendingRequests.length !== 1 ? 's' : ''}</strong> awaiting review:
          </p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
            <thead>
              <tr style="background: #f9fafb; border-bottom: 2px solid #e5e7eb;">
                <th style="padding: 12px; text-align: left; font-weight: 600;">Requestor</th>
                <th style="padding: 12px; text-align: left; font-weight: 600;">Topic</th>
                <th style="padding: 12px; text-align: left; font-weight: 600;">Schedule</th>
                <th style="padding: 12px; text-align: left; font-weight: 600;">Submitted</th>
              </tr>
            </thead>
            <tbody>
              ${requestRows}
            </tbody>
          </table>
          
          <div style="margin-top: 24px; padding: 16px; background: #fef3c7; border-radius: 8px;">
            <p style="margin: 0; color: #92400e;">
              <strong>Action Required:</strong> Please review these requests in the admin dashboard and approve, modify, or deny them.
            </p>
          </div>
          
          <div style="margin-top: 24px; text-align: center;">
            <a href="${Deno.env.get("SUPABASE_URL")?.replace('.supabase.co', '.lovable.app')}/admin" 
               style="display: inline-block; background: #f97316; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
              Open Admin Dashboard
            </a>
          </div>
        </div>
        
        <p style="text-align: center; color: #9ca3af; font-size: 12px; margin-top: 24px;">
          This is an automated message from EBW.ONE ONETV System
        </p>
      </body>
      </html>
    `;

    // Send email
    const emailResponse = await resend.emails.send({
      from: "ONETV System <onboarding@resend.dev>",
      to: [TEAM_EMAIL],
      cc: [CC_EMAIL],
      subject: `📺 ONETV: ${pendingRequests.length} Show Request${pendingRequests.length !== 1 ? 's' : ''} Pending Review`,
      html: emailHtml,
    });

    console.log("Daily digest email sent successfully:", emailResponse);

    return new Response(
      JSON.stringify({ 
        success: true, 
        pendingCount: pendingRequests.length,
        emailResponse 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in daily-show-request-digest:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});