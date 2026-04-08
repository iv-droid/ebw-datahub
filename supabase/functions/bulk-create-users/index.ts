import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Users to create with their referrer codes
const usersToCreate = [
  // Page 1 - US Members (missing from system)
  { name: "Heather S. Wolf", email: "heather@ebwworldwide.com", tier: "gold", referrer: "IV" },
  { name: "Shirley Hogsett", email: "shirley@destinyspeaks.net", tier: "gold", referrer: "IV" },
  { name: "Anna McCoy", email: "anna@annamccoy.com", tier: "gold", referrer: "IV" },
  { name: "Jan Ansell", email: "jan.ansell@gmail.com", tier: "black", referrer: "IV" },
  { name: "Kathleen Blackwell", email: "aedstrom@gmail.com", tier: "rose", referrer: "IV" },
  { name: "Celeste LaRocca", email: "celeste@tunetexasmagazine.com", tier: "gold", referrer: "IV" },
  { name: "Shannon Jones", email: "shannon@atxworldtravel.net", tier: "gold", referrer: "IV" },
  { name: "Emily Kahn", email: "emily@greenfernevents.com", tier: "black", referrer: "IV" },
  { name: "Donna Lemm", email: "dlemm@imcc.com", tier: "gold", referrer: null },
  { name: "Lisa Jetton", email: "ldjetton21@gmail.com", tier: "gold", referrer: null },
  { name: "Nina Kirkpatrick", email: "nan@abundancehometg.com", tier: "gold", referrer: "JANA_LEE" },
  { name: "Tamesha Peak", email: "tamesha776@gmail.com", tier: "gold", referrer: "JAMIE" },
  { name: "Laura Burton", email: "laura@lauraburtoninteriors.com", tier: "gold", referrer: "JANA_LEE" },
  { name: "Nancy Nguyen", email: "nnancy1027@gmail.com", tier: "gold", referrer: "IV" },
  { name: "Isabel Spess", email: "spessisabel@gmail.com", tier: "gold", referrer: "KRISTI" },
  { name: "Azure Brown", email: "contact@mediationbae.com", tier: "gold", referrer: "ANNA" },
  { name: "Stephanie Eddy", email: "stephanie.eddy@me.com", tier: "gold", referrer: "JAN_ANSELL" },
  { name: "Juliane Autry", email: "julianne@financialfoothold.com", tier: "gold", referrer: "DONNA_WALKER" },
  { name: "Jamie Vandenberge", email: "jamie@ebwworldwide.com", tier: "white", referrer: "IV" },
  { name: "Barbara Hollace", email: "barbara@barbarahollace.com", tier: "gold", referrer: "EMRA" },
  { name: "Jennifer Brewer-Maddox", email: "jmaddox@acctdeptmgtservices.com", tier: "gold", referrer: "EMRA" },
  { name: "Heather Baumli", email: "hbaumli@gmail.com", tier: "gold", referrer: "IV" },
  { name: "Charlotte Akor", email: "charlotteakor@gmail.com", tier: "gold", referrer: "PRECIOUS" },
  { name: "Kathy Burnsed", email: "perfecttimingtoday@gmail.com", tier: "gold", referrer: "EMRA" },
  { name: "Pat Pearson", email: "patp@patpearson.com", tier: "gold", referrer: "IV" },
  { name: "Patrina Lingard", email: "patrinalingard@gmail.com", tier: "gold", referrer: "JAN_ANSELL" },
  { name: "Shirley Perez", email: "shirleynhd@gmail.com", tier: "gold", referrer: "EMRA" },
  { name: "Mariu Zelaya", email: "franyelzelaya@gmail.com", tier: "gold", referrer: "IV" },
  { name: "Cristina Diaz", email: "cris@minero.io", tier: "gold", referrer: "IV" },
  { name: "Jenaro Diaz", email: "jedi@minero.io", tier: "gold", referrer: "IV" },
  
  // Page 2 - Namibia (all IV referrals)
  { name: "Linda Mupupa", email: "lindamasterc@gmail.com", tier: "white", referrer: "IV" },
  { name: "Samora Nailenge", email: "samoranailenge@gmail.com", tier: "white", referrer: "IV" },
  { name: "Maguno Kathindi", email: "magunokathindi@gmail.com", tier: "white", referrer: "IV" },
  { name: "Wilhelm Venasiu", email: "wilhelmvenasiu@gmail.com", tier: "white", referrer: "IV" },
  { name: "Elly Kaby", email: "ellykabyuuyumba@gmail.com", tier: "white", referrer: "IV" },
  { name: "Festus Tjimani", email: "ftjimani@gmail.com", tier: "white", referrer: "IV" },
  { name: "Justina Gerwasius", email: "jgerwasius@gmail.com", tier: "white", referrer: "IV" },
  { name: "Sarah Abraham", email: "sarahabraham841@gmail.com", tier: "white", referrer: "IV" },
  { name: "Fisabo Lusungu Mapalo", email: "mapalofisabo@gmail.com", tier: "white", referrer: "IV" },
  { name: "Bertha Ndinomayele Haimbili", email: "berthahaimbili@gmail.com", tier: "white", referrer: "IV" },
  { name: "Venesia Nakatse", email: "venesianakatse321@gmail.com", tier: "white", referrer: "IV" },
  { name: "Pennatjie Nghidinua", email: "penna438@gmail.com", tier: "yellow", referrer: "IV" },
  { name: "Moses", email: "mosespn@state.gov", tier: "white", referrer: "IV" },
  { name: "Willem Emvula", email: "willememvula@gmail.com", tier: "white", referrer: "IV" },
  { name: "Annamarie Sindimba", email: "anne.sindimba2013@gmail.com", tier: "white", referrer: "IV" },
  { name: "Rage Alison", email: "ragealison@yahoo.com", tier: "white", referrer: "IV" },
  { name: "Frans Koita", email: "franskoita@dklafrika.com", tier: "white", referrer: "IV" },
];

// Map tier to belt_color
function tierToBeltColor(tier: string): string {
  const tierMap: Record<string, string> = {
    'white': 'white',
    'yellow': 'yellow',
    'gold': 'yellow', // Gold = Yellow belt
    'rose': 'orange', // Rose = Orange belt
    'black': 'black',
  };
  return tierMap[tier.toLowerCase()] || 'white';
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all existing emails to avoid duplicates
    const { data: existingProfiles } = await supabase
      .from("profiles")
      .select("email");
    
    const existingEmails = new Set(existingProfiles?.map(p => p.email?.toLowerCase()) || []);

    // Get referrer IDs
    const referrerMap: Record<string, string> = {
      'IV': '679af336-2c1b-4948-8547-e2b89a18d509',
      'EMRA': '65d61f77-bd6c-4323-941e-ef9ebce82ec5',
      'DONNA_WALKER': '13aa4c1a-ec66-4473-af0d-367c83bbb835',
      'JANA_LEE': '96210886-4ad7-4265-8c45-2390eaa90545',
      'KRISTI': '00e0819d-a410-44d8-b769-b38aaa529d4d',
      'PRECIOUS': 'df2f4f21-1399-4c26-93b0-b2695e653cff',
    };

    const results = {
      created: [] as string[],
      skipped: [] as string[],
      errors: [] as { email: string; error: string }[],
    };

    // We need to create some referrers first (Jan Ansell, Anna McCoy, Jamie, Pat Pearson)
    // to get their IDs before creating users who were referred by them
    const priorityUsers = usersToCreate.filter(u => 
      ['Jan Ansell', 'Anna McCoy', 'Jamie Vandenberge', 'Pat Pearson'].includes(u.name)
    );
    const otherUsers = usersToCreate.filter(u => 
      !['Jan Ansell', 'Anna McCoy', 'Jamie Vandenberge', 'Pat Pearson'].includes(u.name)
    );

    // Process priority users first
    for (const user of [...priorityUsers, ...otherUsers]) {
      const emailLower = user.email.toLowerCase();
      
      if (existingEmails.has(emailLower)) {
        results.skipped.push(`${user.name} (${user.email}) - already exists`);
        continue;
      }

      try {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: user.email,
          email_confirm: true, // Auto-confirm
          user_metadata: { 
            full_name: user.name,
            referral_code: user.referrer ? (referrerMap[user.referrer] ? user.referrer : null) : null
          }
        });

        if (authError) {
          results.errors.push({ email: user.email, error: authError.message });
          continue;
        }

        const userId = authData.user.id;
        
        // Update referrer map if this is a priority user
        if (user.name === 'Jan Ansell') referrerMap['JAN_ANSELL'] = userId;
        if (user.name === 'Anna McCoy') referrerMap['ANNA'] = userId;
        if (user.name === 'Jamie Vandenberge') referrerMap['JAMIE'] = userId;
        if (user.name === 'Pat Pearson') referrerMap['PAT_PEARSON'] = userId;

        // The trigger should have created the profile and wallet
        // Now create the network_profile with the correct belt color
        const beltColor = tierToBeltColor(user.tier);
        
        const { error: npError } = await supabase
          .from("network_profiles")
          .upsert({
            user_id: userId,
            display_name: user.name,
            belt_color: beltColor,
            badge_level: 'emerging',
            user_type: 'entrepreneur_first_time',
            is_active: true,
            country: user.email.includes('@gmail.com') && usersToCreate.indexOf(user) >= 30 ? 'Namibia' : 'USA',
          }, { onConflict: 'user_id' });

        if (npError) {
          console.error(`Network profile error for ${user.email}:`, npError);
        }

        // Set referred_by if there's a referrer
        if (user.referrer && referrerMap[user.referrer]) {
          const referrerId = referrerMap[user.referrer];
          
          // Update profile with referred_by
          await supabase
            .from("profiles")
            .update({ referred_by: referrerId })
            .eq("id", userId);

          // Create referral record
          await supabase
            .from("referrals")
            .insert({
              referrer_id: referrerId,
              referred_user_id: userId,
              status: 'signed_up',
              commission_rate: 20.00,
              commission_tier: 'initial',
              referral_started_at: new Date().toISOString(),
            });

          // Award 10 credits to referrer
          const { data: wallet } = await supabase
            .from("wallet_balances")
            .select("credits, lifetime_credits")
            .eq("user_id", referrerId)
            .single();

          if (wallet) {
            await supabase
              .from("wallet_balances")
              .update({
                credits: wallet.credits + 10,
                lifetime_credits: wallet.lifetime_credits + 10,
              })
              .eq("user_id", referrerId);

            await supabase
              .from("wallet_transactions")
              .insert({
                user_id: referrerId,
                type: 'credit',
                amount: 0,
                credits: 10,
                description: `Referral signup bonus - ${user.name}`,
                reference_type: 'referral_signup',
                reference_id: userId,
              });
          }
        }

        existingEmails.add(emailLower);
        results.created.push(`${user.name} (${user.email}) - belt: ${tierToBeltColor(user.tier)}${user.referrer ? `, referred by ${user.referrer}` : ''}`);
        
      } catch (error: any) {
        results.errors.push({ email: user.email, error: error.message });
      }
    }

    return new Response(JSON.stringify(results, null, 2), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Error in bulk-create-users:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});