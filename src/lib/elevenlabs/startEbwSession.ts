// src/lib/elevenlabs/startEbwSession.ts

export type AgentRole = "PROFILE_BUILDER" | "ACCOUNTABILITY" | "MONEY_MENTOR" | "CASH_MACHINE" | "IV_TRANSLATOR";

// ---- IMPORTANT ----
// Adjust this import to match how you're using the ElevenLabs React SDK in Lovable.
// If you already have `conversation` from a hook, pass it in instead.
export type ElevenConversation = {
  startSession: (args: Record<string, any>) => Promise<any>;
};

// SessionContext structure from the edge function
export interface SessionContext {
  session: {
    sessionId: string;
    agentRole: string;
    createdAt: string;
  };
  user: {
    userId: string;
    displayName: string;
    timezone: string;
    permissions: string[];
  };
  ebw: {
    level: number | string;
    badge: string;
    currentFocus: string;
    nextMilestone: string;
    lastAction?: string;
  };
  safety: {
    requireExplicitSaveConfirmation: boolean;
    neverInventMetrics: boolean;
    previewThenCommit: boolean;
  };
  routingHints: {
    firstToolCall: string;
    draftTool: string;
    saveTool: string; // Maps to commit_tool for consistency
  };
}

export type TokenResponse = {
  token: string;
  sessionContext: SessionContext;
};

export type DynamicVariables = {
  // Session
  session_id: string;
  agent_role: string;
  created_at: string;
  // User
  user_id: string;
  display_name: string;
  timezone: string;
  permissions: string;
  // EBW
  ebw_level: string | number;
  ebw_badge: string;
  current_focus: string;
  next_milestone: string;
  last_action: string;
  // Safety / Guardrails
  require_save_confirmation: boolean;
  never_invent_metrics: boolean;
  preview_then_commit: boolean;
  // Routing hints (tool names)
  first_tool_call: string;
  draft_tool: string;
  commit_tool: string; // Consistent naming: saveTool -> commit_tool
};

/**
 * Build dynamicVariables from sessionContext.
 * Keep these SMALL and SAFE. No raw financials, no full profiles.
 */
export function buildDynamicVariablesFromContext(ctx: SessionContext): DynamicVariables {
  return {
    // Session
    session_id: ctx.session.sessionId,
    agent_role: ctx.session.agentRole,
    created_at: ctx.session.createdAt,
    // User
    user_id: ctx.user.userId,
    display_name: ctx.user.displayName,
    timezone: ctx.user.timezone,
    permissions: (ctx.user.permissions ?? []).join(","), // Scopes only, not data
    // EBW
    ebw_level: ctx.ebw.level,
    ebw_badge: ctx.ebw.badge,
    current_focus: ctx.ebw.currentFocus,
    next_milestone: ctx.ebw.nextMilestone,
    last_action: ctx.ebw.lastAction ?? "",
    // Safety / Guardrails
    require_save_confirmation: ctx.safety.requireExplicitSaveConfirmation,
    never_invent_metrics: ctx.safety.neverInventMetrics,
    preview_then_commit: ctx.safety.previewThenCommit,
    // Routing hints - map saveTool to commit_tool for consistency with "preview then commit"
    first_tool_call: ctx.routingHints.firstToolCall,
    draft_tool: ctx.routingHints.draftTool,
    commit_tool: ctx.routingHints.saveTool,
  };
}

export interface StartEbwSessionArgs {
  conversation: ElevenConversation;
  role: AgentRole;
  // Your edge function path that returns { token, sessionContext }
  tokenEndpoint: string;
  // Optional extra headers if your endpoint needs auth
  tokenRequestHeaders?: Record<string, string>;
  // Optional: userId to send to token endpoint (if not using auth headers)
  userId?: string;
}

/**
 * Start an ElevenLabs session in TOKEN MODE with dynamicVariables from sessionContext.
 *
 * Usage:
 *   await startEbwElevenSession({
 *     conversation,
 *     role: "PROFILE_BUILDER",
 *     tokenEndpoint: "/api/elevenlabs-conversation-token"
 *   });
 */
export async function startEbwElevenSession(args: StartEbwSessionArgs) {
  const {
    conversation,
    role,
    tokenEndpoint,
    tokenRequestHeaders = {},
    userId,
  } = args;

  // Map role to agent key matching the AGENTS object in the edge function
  const agentKeyMap: Record<AgentRole, string> = {
    PROFILE_BUILDER: "profile_builder",
    ACCOUNTABILITY: "accountability",
    MONEY_MENTOR: "money_mentor",
    CASH_MACHINE: "cash_machine",
    IV_TRANSLATOR: "iv_translator",
  };

  // 1) Fetch token + sessionContext from your edge function
  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...tokenRequestHeaders,
    },
    body: JSON.stringify({
      agent: agentKeyMap[role], // Use 'agent' key with lowercase agent key
      ...(userId && { userId }),
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Token endpoint failed: ${res.status} ${res.statusText} ${text}`);
  }

  const data = (await res.json()) as TokenResponse;

  if (!data?.token) {
    throw new Error("Missing ElevenLabs token.");
  }

  if (!data?.sessionContext) {
    throw new Error("Missing sessionContext from token endpoint.");
  }

  const ctx = data.sessionContext;

  // 2) Build dynamicVariables from sessionContext (small + safe)
  const dynamicVariables = buildDynamicVariablesFromContext(ctx);

  // 3) Start ElevenLabs session (TOKEN MODE) with dynamicVariables
  return await conversation.startSession({
    conversationToken: data.token,
    connectionType: "webrtc",
    // Highly recommended: stable id for continuity on ElevenLabs side
    userId: ctx.user.userId,
    // Your "StartSession context payload"
    dynamicVariables,
  });
}
