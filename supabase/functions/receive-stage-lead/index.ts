import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const STAGE_CONFIG: Record<string, { color: string; label: string; emoji: string }> = {
  ask:       { color: "#FFFFFF", label: "ASK",       emoji: "🤍" },
  believe:   { color: "#FF8C00", label: "BELIEVE",   emoji: "🧡" },
  receive:   { color: "#FFD700", label: "RECEIVE",   emoji: "💛" },
  iam:       { color: "#22C55E", label: "I AM",      emoji: "💚" },
  do:        { color: "#3B82F6", label: "DO",         emoji: "💙" },
  give:      { color: "#8B5CF6", label: "GIVE",       emoji: "💜" },
  evermore:  { color: "#000000", label: "EVERMORE",   emoji: "🖤" },
  dream:     { color: "#EC4899", label: "DREAM",      emoji: "💗" },
  build:     { color: "#F59E0B", label: "BUILD",      emoji: "🔶" },
  grow:      { color: "#10B981", label: "GROW",       emoji: "🌱" },
  scale:     { color: "#6366F1", label: "SCALE",      emoji: "🚀" },
  lead:      { color: "#DC2626", label: "LEAD",       emoji: "👑" },
  legacy:    { color: "#78716C", label: "LEGACY",     emoji: "🏛️" },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, stage, source, submitted_at, phone } = await req.json();

    if (!name || !email || !stage) {
      return new Response(JSON.stringify({ error: "name, email, and stage are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Store lead
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error: dbError } = await supabase.from("worldwide_stage_leads").insert({
      name,
      email,
      stage: stage.toLowerCase(),
      source: source || "ebwworldwide.com",
      submitted_at: submitted_at || new Date().toISOString(),
      phone: phone || null,
    });

    if (dbError) {
      console.error("DB insert error:", dbError);
      throw new Error(dbError.message);
    }

    // Send emails via Resend
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const stageKey = stage.toLowerCase();
    const cfg = STAGE_CONFIG[stageKey] || { color: "#C4A052", label: stage.toUpperCase(), emoji: "✨" };
    const firstName = name.split(" ")[0];

    // Helper to send email via Resend
    const sendEmail = (to: string, subject: string, html: string, from?: string) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: from || "EBW.ONE <hello@ebw.one>",
          to: [to],
          subject,
          html,
        }),
      });

    // ─── SXSW Invite Flow ───
    if (stageKey === "sxsw-invite" && (source || "").toLowerCase() === "sxsw2026") {
      const sxswHtml = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0">
        <tr><td style="text-align:center;padding-bottom:24px;">
          <h1 style="margin:0;font-size:28px;color:#1a1a1a;">EBW <span style="color:#C4A052;">WORLDWIDE</span></h1>
          <p style="margin:4px 0 0;font-size:12px;color:#888;letter-spacing:2px;">EVERY BUSINESS WOMAN</p>
        </td></tr>
        <tr><td style="background:linear-gradient(135deg,#1a1a1a 0%,#2d2d2d 100%);padding:32px;border-radius:12px;text-align:center;">
          <p style="font-size:40px;margin:0;">🎤</p>
          <h2 style="margin:12px 0 0;font-size:22px;color:#C4A052;letter-spacing:1px;">SXSW 2026</h2>
          <p style="margin:8px 0 0;font-size:14px;color:#cccccc;">Exclusive Event Invitation Request</p>
        </td></tr>
        <tr><td style="padding:32px 0;">
          <p style="font-size:18px;color:#1a1a1a;margin:0 0 16px;">Hi ${firstName},</p>
          <p style="font-size:15px;color:#444;line-height:1.7;margin:0 0 16px;">
            Thank you for requesting an invitation to our exclusive <strong>EBW Worldwide event at SXSW 2026</strong>.
          </p>
          <p style="font-size:15px;color:#444;line-height:1.7;margin:0 0 16px;">
            Our team is reviewing your request and will follow up shortly with next steps.
          </p>
          <p style="font-size:15px;color:#444;line-height:1.7;margin:0 0 24px;">
            In the meantime, if you have any questions, reply to this email or reach out to
            <a href="mailto:info@ebwworldwide.com" style="color:#C4A052;text-decoration:none;font-weight:bold;">info@ebwworldwide.com</a>.
          </p>
          <p style="font-size:15px;color:#1a1a1a;margin:24px 0 0;">— The EBW Worldwide Team</p>
        </td></tr>
        <tr><td style="border-top:1px solid #eee;padding-top:20px;text-align:center;">
          <p style="font-size:12px;color:#999;margin:0;">© ${new Date().getFullYear()} EBW Worldwide. All rights reserved.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

      const sxswNotifyHtml = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f4f4f5;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;border:1px solid #e4e4e7;">
      <tr><td style="padding:24px;border-bottom:1px solid #e4e4e7;">
        <h2 style="margin:0;font-size:18px;color:#1a1a1a;">🎤 New SXSW 2026 Invite Request</h2>
      </td></tr>
      <tr><td style="padding:24px;">
        <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;color:#333;">
          <tr><td style="font-weight:bold;width:120px;">Name</td><td>${name}</td></tr>
          <tr><td style="font-weight:bold;">Email</td><td>${email}</td></tr>
          <tr><td style="font-weight:bold;">Phone</td><td>${phone || "Not provided"}</td></tr>
          <tr><td style="font-weight:bold;">Source</td><td>${source || "sxsw2026"}</td></tr>
          <tr><td style="font-weight:bold;">Submitted</td><td>${submitted_at || new Date().toISOString()}</td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

      const [confirmRes, notifyRes] = await Promise.all([
        sendEmail(email, "We've received your invitation request — EBW Worldwide @ SXSW 2026", sxswHtml, "EBW Worldwide <hello@ebw.one>"),
        sendEmail("iv@ebwworldwide.com", `🎤 SXSW Invite Request: ${name}`, sxswNotifyHtml),
      ]);

      if (!confirmRes.ok) console.error("SXSW confirm email failed:", await confirmRes.text());
      if (!notifyRes.ok) console.error("SXSW notify email failed:", await notifyRes.text());

      return new Response(JSON.stringify({ success: true, flow: "sxsw-invite" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ─── Standard Stage Welcome Flow ───

    // 1) Welcome email to lead
    const welcomeHtml = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0">
        <tr><td style="text-align:center;padding-bottom:24px;">
          <h1 style="margin:0;font-size:28px;color:#1a1a1a;">EBW<span style="color:#C4A052">.ONE</span></h1>
          <p style="margin:4px 0 0;font-size:12px;color:#888;letter-spacing:2px;">EVERY BUSINESS WOMAN</p>
        </td></tr>
        <tr><td style="background:${cfg.color};padding:32px;border-radius:12px;text-align:center;">
          <p style="font-size:48px;margin:0;">${cfg.emoji}</p>
          <h2 style="margin:12px 0 0;font-size:24px;color:${cfg.color === '#FFFFFF' || cfg.color === '#FFD700' ? '#1a1a1a' : '#ffffff'};">
            Stage: ${cfg.label}
          </h2>
        </td></tr>
        <tr><td style="padding:32px 0;">
          <p style="font-size:18px;color:#1a1a1a;margin:0 0 16px;">Hi ${firstName},</p>
          <p style="font-size:15px;color:#444;line-height:1.6;margin:0 0 16px;">
            Thank you for expressing interest in the <strong>${cfg.label}</strong> stage of the ABRIDGE journey.
            You've taken an important step toward building the business and life you envision.
          </p>
          <p style="font-size:15px;color:#444;line-height:1.6;margin:0 0 24px;">
            Our team will be in touch soon with resources and next steps tailored to where you are right now.
            In the meantime, explore what EBW.ONE has to offer.
          </p>
          <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
            <tr><td style="background:#C4A052;border-radius:8px;padding:14px 32px;">
              <a href="https://hub.ebw.one" style="color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;">
                Explore EBW.ONE →
              </a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="border-top:1px solid #eee;padding-top:20px;text-align:center;">
          <p style="font-size:12px;color:#999;margin:0;">© ${new Date().getFullYear()} EBW Worldwide. All rights reserved.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    // 2) Internal notification
    const notifyHtml = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f4f4f5;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;border:1px solid #e4e4e7;">
      <tr><td style="padding:24px;border-bottom:1px solid #e4e4e7;">
        <h2 style="margin:0;font-size:18px;color:#1a1a1a;">🔔 New Stage Lead</h2>
      </td></tr>
      <tr><td style="padding:24px;">
        <table width="100%" cellpadding="4" cellspacing="0" style="font-size:14px;color:#333;">
          <tr><td style="font-weight:bold;width:120px;">Name</td><td>${name}</td></tr>
          <tr><td style="font-weight:bold;">Email</td><td>${email}</td></tr>
          <tr><td style="font-weight:bold;">Stage</td><td>${cfg.emoji} ${cfg.label}</td></tr>
          <tr><td style="font-weight:bold;">Source</td><td>${source || "ebwworldwide.com"}</td></tr>
          <tr><td style="font-weight:bold;">Submitted</td><td>${submitted_at || new Date().toISOString()}</td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

    // Send both emails in parallel
    const [welcomeRes, notifyRes] = await Promise.all([
      sendEmail(email, `${cfg.emoji} Welcome to the ${cfg.label} Stage — EBW.ONE`, welcomeHtml),
      sendEmail("iv@ebwworldwide.com", `🔔 New ${cfg.label} Stage Lead: ${name}`, notifyHtml),
    ]);

    if (!welcomeRes.ok) console.error("Welcome email failed:", await welcomeRes.text());
    if (!notifyRes.ok) console.error("Notify email failed:", await notifyRes.text());

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("receive-stage-lead error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
