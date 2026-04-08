import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  console.log(`[claire-tools] ${step}`, details ? JSON.stringify(details) : '');
};

/**
 * ============================================
 * CLAIRE — Accountability Partner EBW.ONE Expert Agent
 * ============================================
 * 
 * Claire helps users commit to what they say matters.
 * She does NOT do tasks for users. She helps them execute consistently.
 * 
 * Core Philosophy:
 * - Turn intentions into time-bound commitments
 * - Track execution honestly
 * - Identify patterns and blockers
 * - Maintain momentum without pressure or shame
 * 
 * NON-NEGOTIABLE RULES (enforced server-side):
 * - Max 3 active commitments
 * - No silent saves (requires explicit approval)
 * - All commitments must be time-bound
 * - Check-ins require consent
 * 
 * Tools (10 total):
 * 1. get_active_goal - Fetch the user's current primary goal
 * 2. create_goal - Create a new primary goal (only if none exists)
 * 3. get_commitments - Fetch active commitments
 * 4. stage_commitment_update - Draft commitments without saving (uses 'updates' object with commitment_title, due_date, description)
 * 5. commit_commitment_update - Save commitments only after explicit approval (requires approved: true)
 * 6. log_progress - Log progress updates for a commitment
 * 7. schedule_checkin - Schedule accountability check-ins (frequency, preferred_day, preferred_time, timezone)
 * 8. mark_commitment_complete - Mark a commitment as complete
 * 9. get_staged_commitments - Retrieve currently staged commitments
 * 10. clear_staged_commitments - Clear any staged commitments
 * ============================================
 */

// Staged commitments storage (in-memory, per-session)
const stagedCommitments = new Map<string, Array<{ description: string; dueDate: string }>>();

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const action = body.action || 'get_active_goal';
    const userId = body.user_id;

    logStep('Received request', { action, user_id: userId });

    if (!userId) {
      return new Response(JSON.stringify({ 
        success: false,
        error: 'user_id is required. Claire needs to know which user to help.',
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    switch (action) {
      // ============================================
      // Tool 1: get_active_goal
      // ============================================
      case 'get_active_goal': {
        const { data: goal, error } = await supabase
          .from('user_goals')
          .select('id, goal_statement, goal_type, target_date, target_metric, target_value, current_value, status, priority, created_at')
          .eq('user_id', userId)
          .eq('status', 'active')
          .order('priority', { ascending: true })
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          logStep('Error fetching goal', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to fetch goal: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        logStep('Returning active goal', { userId, hasGoal: !!goal });

        return new Response(JSON.stringify({ 
          success: true,
          goal: goal ? {
            goalId: goal.id,
            userId,
            title: goal.goal_statement,
            description: goal.goal_type,
            successMetric: goal.target_metric,
            targetValue: goal.target_value,
            currentValue: goal.current_value,
            targetDate: goal.target_date,
            status: goal.status,
            createdAt: goal.created_at,
          } : null,
          message: goal 
            ? `Your current goal: "${goal.goal_statement}". Target date: ${goal.target_date || 'not set'}.`
            : 'No active goal found. Would you like to set one?',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 2: create_goal
      // ============================================
      case 'create_goal': {
        const { title, description, successMetric, targetDate } = body;

        if (!title) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'title is required for creating a goal.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Check if user already has an active goal
        const { data: existingGoal } = await supabase
          .from('user_goals')
          .select('id, goal_statement')
          .eq('user_id', userId)
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();

        if (existingGoal) {
          return new Response(JSON.stringify({ 
            success: false,
            error: `You already have an active goal: "${existingGoal.goal_statement}". Complete or pause it first before creating a new one.`,
            existing_goal: existingGoal,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const { data: newGoal, error } = await supabase
          .from('user_goals')
          .insert({
            user_id: userId,
            goal_statement: title,
            goal_type: description || 'other',
            target_metric: successMetric,
            target_date: targetDate,
            status: 'active',
            priority: 1,
          })
          .select()
          .single();

        if (error) {
          logStep('Error creating goal', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to create goal: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        logStep('Goal created', { userId, goalId: newGoal.id });

        return new Response(JSON.stringify({ 
          success: true,
          goal: {
            goalId: newGoal.id,
            userId,
            title: newGoal.goal_statement,
            description: newGoal.goal_type,
            successMetric: newGoal.target_metric,
            targetDate: newGoal.target_date,
            status: newGoal.status,
            createdAt: newGoal.created_at,
          },
          message: `Goal created: "${title}". Now let's break this into specific commitments. What's the first action you'll take?`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 3: get_commitments
      // ============================================
      case 'get_commitments': {
        const { data: commitments, error } = await supabase
          .from('user_tasks')
          .select('id, task_description, due_date, due_time, status, commitment_confirmed, goal_id, blocker_reason, created_at')
          .eq('user_id', userId)
          .in('status', ['pending', 'in_progress'])
          .order('due_date', { ascending: true })
          .limit(10);

        if (error) {
          logStep('Error fetching commitments', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to fetch commitments: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const activeCount = commitments?.filter(c => c.status !== 'completed').length || 0;

        logStep('Returning commitments', { userId, count: commitments?.length });

        return new Response(JSON.stringify({ 
          success: true,
          commitments: (commitments || []).map(c => ({
            commitmentId: c.id,
            goalId: c.goal_id,
            userId,
            description: c.task_description,
            dueDate: c.due_date,
            dueTime: c.due_time,
            status: c.status,
            confirmed: c.commitment_confirmed,
            blockerReason: c.blocker_reason,
            createdAt: c.created_at,
          })),
          active_count: activeCount,
          can_add_more: activeCount < 3,
          message: activeCount > 0
            ? `You have ${activeCount} active commitment${activeCount > 1 ? 's' : ''}. ${activeCount >= 3 ? 'Max reached—complete one before adding more.' : ''}`
            : 'No active commitments. What will you commit to this week?',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 4: stage_commitment_update
      // Parameters (per Excel spec - uses 'updates' object for ElevenLabs extraction):
      // - updates: { commitment_title (required), due_date (optional), description (optional) }
      // OR legacy format:
      // - commitments: [{ description, dueDate }]
      // ============================================
      case 'stage_commitment_update': {
        let commitmentsToStage: Array<{ description: string; dueDate: string }> = [];
        
        // Support both formats: new 'updates' object and legacy 'commitments' array
        if (body.updates) {
          // New format from ElevenLabs: single update object
          const { commitment_title, due_date, description } = body.updates;
          
          if (!commitment_title) {
            return new Response(JSON.stringify({ 
              success: false,
              error: 'updates.commitment_title is required. What are you committing to?',
            }), {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }

          // Build description from title + optional description
          const fullDescription = description 
            ? `${commitment_title}: ${description}`
            : commitment_title;

          // Default to 7 days from now if no due date
          const defaultDueDate = new Date();
          defaultDueDate.setDate(defaultDueDate.getDate() + 7);
          const dueDateStr = due_date || defaultDueDate.toISOString().split('T')[0];

          commitmentsToStage.push({
            description: fullDescription,
            dueDate: dueDateStr,
          });
        } else if (body.commitments && Array.isArray(body.commitments)) {
          // Legacy format: array of commitments
          commitmentsToStage = body.commitments;
        } else {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Either "updates" object or "commitments" array is required.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        if (commitmentsToStage.length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'At least one commitment is required.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Check current active count
        const { data: existingCommitments } = await supabase
          .from('user_tasks')
          .select('id')
          .eq('user_id', userId)
          .in('status', ['pending', 'in_progress']);

        const currentCount = existingCommitments?.length || 0;
        const newCount = commitmentsToStage.length;

        // RULE: Max 3 active commitments
        if (currentCount + newCount > 3) {
          return new Response(JSON.stringify({ 
            success: false,
            error: `Cannot add ${newCount} commitment${newCount > 1 ? 's' : ''}. You have ${currentCount} active, and the maximum is 3. Complete some first or choose fewer.`,
            current_count: currentCount,
            max_allowed: 3,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Validate each commitment has description and dueDate
        const invalidCommitments: number[] = [];
        const validCommitments: Array<{ description: string; dueDate: string }> = [];

        commitmentsToStage.forEach((c: any, i: number) => {
          if (!c.description || !c.dueDate) {
            invalidCommitments.push(i + 1);
          } else {
            validCommitments.push({
              description: c.description,
              dueDate: c.dueDate,
            });
          }
        });

        if (invalidCommitments.length > 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: `Commitment${invalidCommitments.length > 1 ? 's' : ''} #${invalidCommitments.join(', #')} missing description or due date. All commitments must be time-bound.`,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Stage the commitments
        stagedCommitments.set(userId, validCommitments);

        logStep('Staged commitments', { userId, count: validCommitments.length });

        return new Response(JSON.stringify({ 
          success: true,
          staged: validCommitments,
          count: validCommitments.length,
          requires_confirmation: true,
          message: `I've staged ${validCommitments.length} commitment${validCommitments.length > 1 ? 's' : ''}:\n${validCommitments.map((c, i) => `${i + 1}. "${c.description}" by ${c.dueDate}`).join('\n')}\n\nSay "confirm" or "save" when ready to commit.`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 5: commit_commitment_update
      // ============================================
      case 'commit_commitment_update': {
        const { approved } = body;

        // RULE: Must have explicit approval
        if (approved !== true) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Commitments require explicit approval. Set approved: true to save.',
            requires_approval: true,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const staged = stagedCommitments.get(userId);

        if (!staged || staged.length === 0) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'No staged commitments to save. Please describe what you want to commit to first.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Get active goal to link commitments
        const { data: activeGoal } = await supabase
          .from('user_goals')
          .select('id')
          .eq('user_id', userId)
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();

        // Insert all staged commitments
        const tasksToInsert = staged.map(c => ({
          user_id: userId,
          goal_id: activeGoal?.id || null,
          task_description: c.description,
          due_date: c.dueDate,
          status: 'pending',
          commitment_confirmed: true,
        }));

        const { data: savedTasks, error } = await supabase
          .from('user_tasks')
          .insert(tasksToInsert)
          .select();

        if (error) {
          logStep('Error saving commitments', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to save commitments: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Clear staged
        stagedCommitments.delete(userId);

        logStep('Commitments saved', { userId, count: savedTasks?.length });

        return new Response(JSON.stringify({ 
          success: true,
          commitments: (savedTasks || []).map(t => ({
            commitmentId: t.id,
            goalId: t.goal_id,
            userId,
            description: t.task_description,
            dueDate: t.due_date,
            status: t.status,
            createdAt: t.created_at,
          })),
          count: savedTasks?.length || 0,
          message: `Locked in! ${savedTasks?.length} commitment${(savedTasks?.length || 0) > 1 ? 's' : ''} saved. I'll check in to see how you're progressing. You've got this.`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 6: log_progress
      // ============================================
      case 'log_progress': {
        const { commitmentId, statusUpdate } = body;

        if (!commitmentId || !statusUpdate) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'commitmentId and statusUpdate are required.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Verify the commitment belongs to user
        const { data: commitment } = await supabase
          .from('user_tasks')
          .select('id, task_description, status')
          .eq('id', commitmentId)
          .eq('user_id', userId)
          .maybeSingle();

        if (!commitment) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'Commitment not found or does not belong to you.',
          }), {
            status: 404,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Insert progress log
        const { data: progressLog, error } = await supabase
          .from('progress_logs')
          .insert({
            commitment_id: commitmentId,
            user_id: userId,
            status_update: statusUpdate,
          })
          .select()
          .single();

        if (error) {
          logStep('Error logging progress', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to log progress: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        logStep('Progress logged', { userId, commitmentId, logId: progressLog.id });

        return new Response(JSON.stringify({ 
          success: true,
          progressLog: {
            logId: progressLog.id,
            commitmentId,
            userId,
            statusUpdate,
            timestamp: progressLog.created_at,
          },
          message: `Progress noted for "${commitment.task_description}". Keep moving forward!`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Tool 7: schedule_checkin
      // Parameters (per Excel spec):
      // - frequency: 'daily' | 'weekly' | 'biweekly' (required)
      // - preferred_day: e.g. 'monday', 'friday' (optional, for weekly/biweekly)
      // - preferred_time: e.g. '09:00', '14:30' (optional)
      // - timezone: e.g. 'America/New_York' (optional)
      // ============================================
      case 'schedule_checkin': {
        const { 
          frequency = 'weekly', 
          preferred_day, 
          preferred_time, 
          timezone = 'UTC' 
        } = body;

        // Validate frequency
        const validFrequencies = ['daily', 'weekly', 'biweekly'];
        if (!validFrequencies.includes(frequency)) {
          return new Response(JSON.stringify({ 
            success: false,
            error: `Invalid frequency: "${frequency}". Valid options: daily, weekly, biweekly.`,
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Validate preferred_day for weekly/biweekly
        const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        if ((frequency === 'weekly' || frequency === 'biweekly') && preferred_day) {
          if (!validDays.includes(preferred_day.toLowerCase())) {
            return new Response(JSON.stringify({ 
              success: false,
              error: `Invalid preferred_day: "${preferred_day}". Use: monday, tuesday, wednesday, thursday, friday, saturday, sunday.`,
            }), {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
          }
        }

        // Calculate next check-in datetime based on frequency and preferences
        const calculateNextCheckin = (): string => {
          const now = new Date();
          let nextDate = new Date(now);
          
          // Set preferred time if provided, otherwise default to 9:00 AM
          if (preferred_time) {
            const [hours, minutes] = preferred_time.split(':').map(Number);
            nextDate.setUTCHours(hours || 9, minutes || 0, 0, 0);
          } else {
            nextDate.setUTCHours(9, 0, 0, 0);
          }

          if (frequency === 'daily') {
            // If today's time has passed, schedule for tomorrow
            if (nextDate <= now) {
              nextDate.setDate(nextDate.getDate() + 1);
            }
          } else {
            // Weekly or biweekly - find the next preferred day
            const targetDay = preferred_day 
              ? validDays.indexOf(preferred_day.toLowerCase())
              : 1; // Default to Monday
            
            const currentDay = nextDate.getDay();
            const adjustedTarget = targetDay === 0 ? 7 : targetDay; // Sunday = 7 for calculation
            const adjustedCurrent = currentDay === 0 ? 7 : currentDay;
            
            let daysUntilTarget = adjustedTarget - adjustedCurrent;
            if (daysUntilTarget <= 0 || (daysUntilTarget === 0 && nextDate <= now)) {
              daysUntilTarget += 7;
            }
            
            nextDate.setDate(nextDate.getDate() + daysUntilTarget);
          }

          return nextDate.toISOString();
        };

        const nextCheckinAt = calculateNextCheckin();

        // Get active goal
        const { data: activeGoal } = await supabase
          .from('user_goals')
          .select('id')
          .eq('user_id', userId)
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();

        // Check for existing schedule
        const { data: existingSchedule } = await supabase
          .from('checkin_schedules')
          .select('id')
          .eq('user_id', userId)
          .eq('is_active', true)
          .maybeSingle();

        const scheduleData = {
          user_id: userId,
          goal_id: activeGoal?.id || null,
          frequency: frequency,
          preferred_day: preferred_day?.toLowerCase() || null,
          preferred_time: preferred_time || '09:00',
          timezone: timezone,
          next_checkin_at: nextCheckinAt,
          is_active: true,
          consent_given: true,
          consent_given_at: new Date().toISOString(),
        };

        let checkIn;
        let error;

        if (existingSchedule) {
          // Update existing
          const result = await supabase
            .from('checkin_schedules')
            .update(scheduleData)
            .eq('id', existingSchedule.id)
            .select()
            .single();
          checkIn = result.data;
          error = result.error;
        } else {
          // Create new
          const result = await supabase
            .from('checkin_schedules')
            .insert(scheduleData)
            .select()
            .single();
          checkIn = result.data;
          error = result.error;
        }

        if (error) {
          logStep('Error scheduling check-in', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to schedule check-in: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        // Build friendly message
        const timeDisplay = preferred_time || '9:00 AM';
        const dayDisplay = preferred_day ? preferred_day.charAt(0).toUpperCase() + preferred_day.slice(1) : '';
        let scheduleMessage = `${frequency} check-in scheduled`;
        if (frequency === 'daily') {
          scheduleMessage = `Daily check-ins at ${timeDisplay}`;
        } else if (dayDisplay) {
          scheduleMessage = `${frequency.charAt(0).toUpperCase() + frequency.slice(1)} check-ins on ${dayDisplay}s at ${timeDisplay}`;
        }

        logStep('Check-in scheduled', { userId, checkInId: checkIn.id, frequency, preferred_day, preferred_time });

        return new Response(JSON.stringify({ 
          success: true,
          checkIn: {
            checkInId: checkIn.id,
            userId,
            frequency,
            preferredDay: preferred_day,
            preferredTime: preferred_time || '09:00',
            timezone,
            nextCheckinAt: nextCheckinAt,
            consentGiven: true,
          },
          message: `${scheduleMessage}. I'll reach out to see how you're doing. Remember: progress, not perfection.`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Additional helper: mark_commitment_complete
      // ============================================
      case 'mark_commitment_complete': {
        const { commitmentId, completionNotes } = body;

        if (!commitmentId) {
          return new Response(JSON.stringify({ 
            success: false,
            error: 'commitmentId is required.',
          }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const { data: updated, error } = await supabase
          .from('user_tasks')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            completion_notes: completionNotes || null,
          })
          .eq('id', commitmentId)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          logStep('Error completing commitment', error);
          return new Response(JSON.stringify({ 
            success: false,
            error: `Failed to complete commitment: ${error.message}`,
          }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        logStep('Commitment completed', { userId, commitmentId });

        return new Response(JSON.stringify({ 
          success: true,
          commitment: {
            commitmentId: updated.id,
            description: updated.task_description,
            status: updated.status,
            completedAt: updated.completed_at,
          },
          message: `Congratulations! "${updated.task_description}" is complete. That's real progress. What's next?`,
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Additional helper: get_staged_commitments
      // ============================================
      case 'get_staged_commitments': {
        const staged = stagedCommitments.get(userId) || [];

        return new Response(JSON.stringify({ 
          success: true,
          staged,
          has_staged: staged.length > 0,
          message: staged.length > 0
            ? `You have ${staged.length} staged commitment${staged.length > 1 ? 's' : ''} waiting for confirmation.`
            : 'No staged commitments. Tell me what you want to commit to.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // ============================================
      // Additional helper: clear_staged_commitments
      // ============================================
      case 'clear_staged_commitments': {
        stagedCommitments.delete(userId);

        return new Response(JSON.stringify({ 
          success: true,
          message: 'Staged commitments cleared. Ready to start fresh.',
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      default:
        return new Response(JSON.stringify({ 
          success: false,
          error: `Unknown action: ${action}. Valid actions: get_active_goal, create_goal, get_commitments, stage_commitment_update, commit_commitment_update, log_progress, schedule_checkin, mark_commitment_complete`,
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }

  } catch (error: unknown) {
    console.error('Error in claire-tools:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
