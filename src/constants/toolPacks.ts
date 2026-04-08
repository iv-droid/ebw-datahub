/**
 * ============================================
 * TOOL PACKS - Organized capabilities for each specialized agent
 * ============================================
 * 
 * Reference this file when updating agent tools in the ElevenLabs dashboard.
 * Each tool in these packs must be configured as a "Client Tool" with Type: Client.
 * 
 * WORKFLOW:
 * 1. Check this file for the tool list
 * 2. Configure each tool in ElevenLabs dashboard under Tools tab
 * 3. Set Type: Client for each tool
 * 4. Add parameter descriptions so the LLM extracts them from transcripts
 * 5. The React component (e.g., ProfileBuilderAgent) handles execution
 * 6. The edge function (e.g., elevenlabs-profile-builder-tools) processes requests
 */

export const TOOL_PACKS = {
  // ============================================
  // THE ACCOUNTABILITY PACK - Claire's 10 capabilities
  // Agent ID: agent_6401ken69sjmewqahrx97feswabx
  // ============================================
  accountability_core: [
    "get_active_goal",           // Fetch user's current active goal
    "create_goal",               // Create a new goal with title and deadline
    "get_commitments",           // List all commitments for the active goal
    "stage_commitment_update",   // Stage a commitment change (requires confirmation)
    "commit_commitment_update",  // Save staged commitment changes
    "log_progress",              // Log progress update for a commitment
    "schedule_checkin",          // Schedule a future check-in call
    "mark_commitment_complete",  // Mark a commitment as completed
    "get_staged_commitments",    // Review staged commitment changes
    "clear_staged_commitments"   // Discard staged changes without saving
  ],

  // ============================================
  // THE PROFILE BUILDER PACK - Alexandra's 20 capabilities
  // Agent ID: agent_4001ken37v3cepbvthpv0q21j3ey
  // ============================================
  // ============================================
  profile_builder_core: [
    // Core Profile (6 tools)
    "get_current_profile",       // Fetch comprehensive profile with badge, links, membership tier
    "get_interview_progress",    // Check profile completion percentage
    "stage_profile_update",      // Stage profile field changes (requires confirmation)
    "commit_profile_update",     // Save staged profile changes to database
    "get_staged_changes",        // Review currently staged changes
    "clear_staged_changes",      // Discard staged changes without saving
    
    // Pricing & Packages (3 tools)
    "stage_pricing_config",      // Configure hourly rate, session durations, currency, BANXX acceptance
    "stage_package",             // Add a custom coaching/consulting package
    "commit_packages",           // Save all staged packages to database
    
    // Stripe Integration (2 tools)
    "get_stripe_connect_status", // Check if Stripe is connected for payments
    "initiate_stripe_onboarding",// Start Stripe Connect onboarding flow
    
    // Hosted Payment Links (3 tools)
    "list_payment_links",        // List all existing hosted checkout links
    "create_payment_link",       // Create hosted checkout link. Revenue split 80% expert / 20% platform AFTER Stripe fees deducted
    "deactivate_payment_link",   // Deactivate an existing payment link
    
    // Website Preference (1 tool)
    "stage_website_preference",  // Record existing website or desire for new one
    
    // ONEBOARD & ONETV Listing (1 tool)
    "stage_listing_preference",  // Ask about listing on ONEBOARD and/or hosting on ONETV
    
    // Supply Chain Solutions (1 tool)
    "stage_supply_chain_listing", // Toggle on/off for Supply Chain Solutions directory listing
    
    // Client Reminders (4 tools)
    "get_client_list",           // Fetch expert's clients for payment tracking
    "stage_reminder_config",     // Configure payment reminder settings
    "commit_reminder_config",    // Save reminder configuration
    "send_payment_reminder"      // Send payment reminder to a specific client
  ],

  // ============================================
  // THE TRANSLATION LENS PACK - IV's 6 READ-ONLY capabilities
  // Agent ID: IV_TRANSLATOR_AGENT_ID (TODO: Replace when created in ElevenLabs)
  // ============================================
  // IV is STRICTLY READ-ONLY. No data modification tools.
  // ============================================
  translation_lens_core: [
    "get_user_context",           // Fetch user's profile, badge, and readiness context
    "get_readiness_interpretation", // Explain readiness signals from different perspectives
    "interpret_alignment_gap",    // Explain why alignment may not exist between parties
    "get_market_context",         // Perplexity-based market positioning context
    "get_ecosystem_data",         // Firecrawl-based ecosystem insights
    "explain_badge_meaning"       // What a badge level signals to different parties
  ]
} as const;

// Type helpers for tool validation
export type AccountabilityTool = typeof TOOL_PACKS.accountability_core[number];
export type ProfileBuilderTool = typeof TOOL_PACKS.profile_builder_core[number];
export type TranslationLensTool = typeof TOOL_PACKS.translation_lens_core[number];

// Agent to Pack mapping
export const AGENT_TOOL_PACKS = {
  claire: 'accountability_core',
  alexandra: 'profile_builder_core',
  iv_translator: 'translation_lens_core'
} as const;

// Quick reference for ElevenLabs dashboard configuration
export const TOOL_PARAMETER_HINTS = {
  // Profile Builder parameters that need extraction from transcripts
  profile_builder: {
    updates: 'JSON object with profile fields to update (e.g., { "bio": "...", "hourly_rate": 150 })',
    hourly_rate: 'Number - the rate in dollars (e.g., 150, 500)',
    session_durations: 'Array of numbers in minutes (e.g., [15, 30, 60])',
    package_name: 'String - name of the package (e.g., "Executive Coaching Bundle")',
    package_price: 'Number - price in dollars',
    reminder_frequency: 'String - "daily", "weekly", or "monthly"',
    days_before_due: 'Number - how many days before payment is due to send reminder',
    client_email: 'Email address of the client to send reminder to',
    // BANXX acceptance parameters
    accepts_banxx: 'Boolean - whether the expert accepts BANXX credits (e.g., true, false)',
    max_banxx_credits: 'Number - maximum BANXX credits accepted per session (e.g., 200). Null for unlimited.',
    banxx_only_rate: 'Number - rate in BANXX credits if accepting 100% BANXX payment (e.g., 500)',
    // ONEBOARD & ONETV listing parameters
    wants_to_list_oneboard: 'Boolean - whether to list on The ONEBOARD marketplace',
    wants_to_host_onetv: 'Boolean - whether to host shows on ONETV. If true, listing on ONEBOARD is required.',
    // Supply Chain Solutions listing
    wants_supply_chain_listing: 'Boolean - whether to be listed in the Supply Chain Solutions directory for enterprise buyers',
  },
  // Translation Lens parameters (READ-ONLY agent)
  translation_lens: {
    perspective: 'String - user perspective: "innovator", "investor", "corporate", or "government"',
    query: 'String - category, solution, or badge level to interpret',
    geography: 'String - optional geographic context (e.g., "North America", "Europe")',
    url: 'String - URL for ecosystem data retrieval',
  }
} as const;
