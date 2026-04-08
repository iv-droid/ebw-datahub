
-- =============================================
-- MULTI-AGENT DATA CAPTURE SCHEMA
-- Captures ALL user interactions for data intelligence
-- =============================================

-- 1. AGENT SESSIONS - Track every agent interaction
CREATE TABLE public.agent_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  agent_type TEXT NOT NULL CHECK (agent_type IN ('mentor_iv', 'julia', 'accountability_partner', 'money_mentor', 'cash_machine', 'profile_builder')),
  session_mode TEXT NOT NULL DEFAULT 'voice' CHECK (session_mode IN ('voice', 'text')),
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER,
  total_user_messages INTEGER DEFAULT 0,
  total_agent_messages INTEGER DEFAULT 0,
  credits_consumed NUMERIC(10,2) DEFAULT 0,
  routed_from_agent TEXT,
  routed_to_agent TEXT,
  session_outcome TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 2. AGENT_CONVERSATIONS - Every message in every session
CREATE TABLE public.agent_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.agent_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  message_index INTEGER NOT NULL DEFAULT 0,
  tokens_used INTEGER,
  latency_ms INTEGER,
  voice_duration_seconds NUMERIC(6,2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. USER_GOALS - Goals set with Accountability Partner
CREATE TABLE public.user_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID REFERENCES public.agent_sessions(id),
  goal_statement TEXT NOT NULL,
  goal_type TEXT CHECK (goal_type IN ('revenue', 'product', 'funding', 'team', 'personal', 'other')),
  target_date DATE,
  target_metric TEXT,
  target_value NUMERIC,
  current_value NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'abandoned')),
  priority INTEGER DEFAULT 1 CHECK (priority BETWEEN 1 AND 5),
  completed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. USER_TASKS - Tasks/commitments from goals (max 3 active per goal)
CREATE TABLE public.user_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  goal_id UUID REFERENCES public.user_goals(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.agent_sessions(id),
  task_description TEXT NOT NULL,
  due_date DATE,
  due_time TIME,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'rescheduled')),
  commitment_confirmed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  completion_notes TEXT,
  blocker_reason TEXT,
  rescheduled_from UUID REFERENCES public.user_tasks(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 5. FINANCIAL_MODELS - Money Mentor outputs
CREATE TABLE public.financial_models (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID REFERENCES public.agent_sessions(id),
  model_name TEXT NOT NULL,
  model_version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'confirmed', 'archived')),
  
  -- Revenue Engine
  revenue_type TEXT CHECK (revenue_type IN ('product', 'service', 'subscription', 'transaction', 'mixed')),
  price_per_unit NUMERIC(12,2),
  arpu NUMERIC(12,2),
  units_per_month INTEGER,
  sales_cycle_days INTEGER,
  
  -- Costs
  cogs_per_unit NUMERIC(12,2),
  fixed_monthly_expenses NUMERIC(12,2),
  variable_expense_rate NUMERIC(5,2),
  
  -- Cash Flow
  starting_cash NUMERIC(12,2),
  monthly_burn NUMERIC(12,2),
  break_even_month INTEGER,
  
  -- Full assumptions (stored as JSONB for flexibility)
  assumptions JSONB DEFAULT '{}'::jsonb,
  
  -- Scenarios
  base_case JSONB DEFAULT '{}'::jsonb,
  downside_case JSONB DEFAULT '{}'::jsonb,
  upside_case JSONB DEFAULT '{}'::jsonb,
  
  -- Monte Carlo ranges (if requested)
  monte_carlo_ranges JSONB,
  monte_carlo_results JSONB,
  
  -- Proforma data (monthly for 24 months)
  proforma_data JSONB DEFAULT '[]'::jsonb,
  
  -- Investor narrative
  investor_narrative TEXT,
  
  confirmed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. EARNINGS_PLANS - Cash Machine outputs
CREATE TABLE public.earnings_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID REFERENCES public.agent_sessions(id),
  plan_name TEXT NOT NULL DEFAULT 'Max Earnings Plan',
  plan_duration_days INTEGER DEFAULT 14,
  
  -- Diagnostic answers
  current_product TEXT,
  current_price NUMERIC(12,2),
  current_monthly_revenue NUMERIC(12,2),
  fastest_path_target TEXT CHECK (fastest_path_target IN ('1000', '10000', '100000', 'other')),
  lead_source TEXT,
  biggest_bottleneck TEXT CHECK (biggest_bottleneck IN ('leads', 'conversion', 'delivery', 'pricing', 'confidence', 'other')),
  
  -- Analysis
  primary_earnings_lever TEXT,
  secondary_earnings_lever TEXT,
  
  -- Plan
  action_items JSONB DEFAULT '[]'::jsonb,
  recommended_agent_sequence JSONB DEFAULT '[]'::jsonb,
  next_step_now TEXT,
  
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 7. AGENT_ROUTING_LOG - Track all agent handoffs
CREATE TABLE public.agent_routing_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  from_session_id UUID REFERENCES public.agent_sessions(id),
  to_session_id UUID REFERENCES public.agent_sessions(id),
  from_agent TEXT NOT NULL,
  to_agent TEXT NOT NULL,
  routing_reason TEXT,
  user_accepted BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 8. CHECK-IN SCHEDULES - For accountability partner
CREATE TABLE public.checkin_schedules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  goal_id UUID REFERENCES public.user_goals(id) ON DELETE CASCADE,
  frequency TEXT NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('daily', 'weekly', 'biweekly', 'monthly')),
  preferred_day TEXT CHECK (preferred_day IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')),
  preferred_time TIME,
  timezone TEXT DEFAULT 'America/New_York',
  is_active BOOLEAN DEFAULT true,
  last_checkin_at TIMESTAMP WITH TIME ZONE,
  next_checkin_at TIMESTAMP WITH TIME ZONE,
  consent_given BOOLEAN DEFAULT false,
  consent_given_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

CREATE INDEX idx_agent_sessions_user_id ON public.agent_sessions(user_id);
CREATE INDEX idx_agent_sessions_agent_type ON public.agent_sessions(agent_type);
CREATE INDEX idx_agent_sessions_started_at ON public.agent_sessions(started_at DESC);

CREATE INDEX idx_agent_conversations_session_id ON public.agent_conversations(session_id);
CREATE INDEX idx_agent_conversations_user_id ON public.agent_conversations(user_id);
CREATE INDEX idx_agent_conversations_created_at ON public.agent_conversations(created_at DESC);

CREATE INDEX idx_user_goals_user_id ON public.user_goals(user_id);
CREATE INDEX idx_user_goals_status ON public.user_goals(status);

CREATE INDEX idx_user_tasks_user_id ON public.user_tasks(user_id);
CREATE INDEX idx_user_tasks_goal_id ON public.user_tasks(goal_id);
CREATE INDEX idx_user_tasks_status ON public.user_tasks(status);
CREATE INDEX idx_user_tasks_due_date ON public.user_tasks(due_date);

CREATE INDEX idx_financial_models_user_id ON public.financial_models(user_id);
CREATE INDEX idx_earnings_plans_user_id ON public.earnings_plans(user_id);
CREATE INDEX idx_agent_routing_log_user_id ON public.agent_routing_log(user_id);
CREATE INDEX idx_checkin_schedules_user_id ON public.checkin_schedules(user_id);
CREATE INDEX idx_checkin_schedules_next_checkin ON public.checkin_schedules(next_checkin_at);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE public.agent_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_routing_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkin_schedules ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own sessions" ON public.agent_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions" ON public.agent_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own sessions" ON public.agent_sessions FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own conversations" ON public.agent_conversations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own conversations" ON public.agent_conversations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own goals" ON public.user_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals" ON public.user_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON public.user_goals FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own tasks" ON public.user_tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own tasks" ON public.user_tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own tasks" ON public.user_tasks FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own financial models" ON public.financial_models FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own financial models" ON public.financial_models FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own financial models" ON public.financial_models FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own earnings plans" ON public.earnings_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own earnings plans" ON public.earnings_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own earnings plans" ON public.earnings_plans FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own routing log" ON public.agent_routing_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own routing log" ON public.agent_routing_log FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own checkin schedules" ON public.checkin_schedules FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkin schedules" ON public.checkin_schedules FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkin schedules" ON public.checkin_schedules FOR UPDATE USING (auth.uid() = user_id);

-- Hub admins can see all data for analytics
CREATE POLICY "Hub admins can view all sessions" ON public.agent_sessions FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all conversations" ON public.agent_conversations FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all goals" ON public.user_goals FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all tasks" ON public.user_tasks FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all financial models" ON public.financial_models FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all earnings plans" ON public.earnings_plans FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all routing logs" ON public.agent_routing_log FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));
CREATE POLICY "Hub admins can view all checkin schedules" ON public.checkin_schedules FOR SELECT USING (public.has_role(auth.uid(), 'hub_admin'));

-- =============================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================

CREATE TRIGGER update_user_goals_updated_at BEFORE UPDATE ON public.user_goals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_user_tasks_updated_at BEFORE UPDATE ON public.user_tasks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_financial_models_updated_at BEFORE UPDATE ON public.financial_models FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_earnings_plans_updated_at BEFORE UPDATE ON public.earnings_plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER update_checkin_schedules_updated_at BEFORE UPDATE ON public.checkin_schedules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
