import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, full_name, referrer_id } = await req.json();
    
    if (!email || !full_name) {
      return new Response(JSON.stringify({ error: "email and full_name required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Check if user already exists
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ 
        message: "User already exists", 
        user_id: existing.id 
      }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Create auth user
    const tempPassword = 'EBW-' + crypto.randomUUID().slice(0, 12) + '!';
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: tempPassword,
      options: {
        data: { full_name },
      },
    });

    console.log('SignUp result:', JSON.stringify({ userId: authData?.user?.id, authError, confirmed: authData?.user?.email_confirmed_at }));

    if (authError) {
      return new Response(JSON.stringify({ error: authError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const userId = authData?.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: "No user ID returned" }), {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Set referred_by if provided
    if (referrer_id) {
      await supabase.from("profiles").update({ referred_by: referrer_id }).eq("id", userId);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      user_id: userId,
      email,
      full_name 
    }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
