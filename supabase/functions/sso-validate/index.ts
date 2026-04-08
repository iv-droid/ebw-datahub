import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { create, verify, getNumericDate } from "https://deno.land/x/djwt@v3.0.2/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-key',
};

// Generate a CryptoKey from the secret for JWT signing
async function getJwtKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('SSO_JWT_SECRET') || Deno.env.get('SYNC_API_KEY') || 'default-secret';
  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  
  return await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

// Create a session JWT token
async function createSessionToken(payload: {
  userId: string;
  email: string;
  fullName: string;
  referralCode: string;
}): Promise<string> {
  const key = await getJwtKey();
  
  const jwt = await create(
    { alg: "HS256", typ: "JWT" },
    {
      sub: payload.userId,
      email: payload.email,
      full_name: payload.fullName,
      referral_code: payload.referralCode,
      iss: "ebw-hub",
      iat: getNumericDate(0), // issued at now
      exp: getNumericDate(60 * 60 * 24), // expires in 24 hours
    },
    key
  );
  
  return jwt;
}

// Verify a session JWT token
async function verifySessionToken(token: string): Promise<{
  valid: boolean;
  payload?: {
    sub: string;
    email: string;
    full_name: string;
    referral_code: string;
  };
  error?: string;
}> {
  try {
    const key = await getJwtKey();
    const payload = await verify(token, key);
    
    return {
      valid: true,
      payload: {
        sub: payload.sub as string,
        email: payload.email as string,
        full_name: payload.full_name as string,
        referral_code: payload.referral_code as string,
      }
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Token verification failed';
    return {
      valid: false,
      error: errorMessage
    };
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate the sync key from the calling project
    const syncKey = req.headers.get('x-sync-key');
    const expectedKey = Deno.env.get('SYNC_API_KEY');

    if (!syncKey || syncKey !== expectedKey) {
      console.error('Invalid or missing sync key');
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    
    // Check if this is a token verification request
    if (body.action === 'verify' && body.token) {
      console.log('Verifying session token');
      const result = await verifySessionToken(body.token);
      
      if (!result.valid) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired token', details: result.error }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      console.log('Token verified for user:', result.payload?.email);
      return new Response(
        JSON.stringify({
          valid: true,
          user: {
            id: result.payload?.sub,
            email: result.payload?.email,
            full_name: result.payload?.full_name,
            referral_code: result.payload?.referral_code,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Standard login flow
    const { email, password } = body;

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Attempt to sign in the user to validate credentials
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      console.error('Auth failed:', authError?.message);
      return new Response(
        JSON.stringify({ error: 'Invalid credentials' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('User validated:', authData.user.email);

    // Fetch the user's profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
    }

    const fullName = profile?.full_name || authData.user.user_metadata?.full_name || '';
    const referralCode = profile?.referral_code || '';

    // Generate session token
    const sessionToken = await createSessionToken({
      userId: authData.user.id,
      email: authData.user.email!,
      fullName,
      referralCode,
    });

    console.log('Session token generated for user:', authData.user.email);

    // Return user data with session token
    return new Response(
      JSON.stringify({
        id: authData.user.id,
        email: authData.user.email,
        full_name: fullName,
        referral_code: referralCode,
        referred_by: profile?.referred_by || '',
        session_token: sessionToken,
        token_expires_in: 86400, // 24 hours in seconds
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('SSO validate error:', error);
    return new Response(
      JSON.stringify({ error: 'Validation failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
