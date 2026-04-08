import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { toast } from "sonner";

// Credit cost for RSVP (will be fetched from ecosystem_config)
const DEFAULT_RSVP_CREDIT_COST = 10;

export interface ShowRsvp {
  id: string;
  user_id: string;
  show_id: string;
  show_title: string;
  show_day: string;
  show_time: string;
  seat_limit: number;
  zoom_link: string | null;
  created_at: string;
  cancelled_at: string | null;
  credits_charged: number;
  is_guaranteed?: boolean;
  membership_tier?: string | null;
}

// Membership tier priority order (higher index = higher priority)
export const MEMBERSHIP_TIER_PRIORITY: Record<string, number> = {
  free: 0,
  gold: 1,
  rose: 2,
  black: 3,
};

export interface ShowWaitlist {
  id: string;
  user_id: string;
  show_id: string;
  show_title: string;
  show_day: string;
  show_time: string;
  position: number;
  notified_at: string | null;
  created_at: string;
  expires_at: string | null;
}

// Generate random seat limits (25-50 in increments of 5) for each show
const seatLimits = [25, 30, 35, 40, 45, 50];
export const getRandomSeatLimit = (id: string) => {
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return seatLimits[hash % seatLimits.length];
};

export function useShowRsvp() {
  const { user } = useAuth();
  const { setShowUpgradePrompt } = useCredits();
  const queryClient = useQueryClient();

  // Fetch RSVP credit cost from ecosystem_config
  const { data: rsvpCreditCost = DEFAULT_RSVP_CREDIT_COST } = useQuery({
    queryKey: ['rsvp-credit-cost'],
    queryFn: async () => {
      const { data } = await supabase
        .from('ecosystem_config')
        .select('config_value')
        .eq('config_key', 'credit_burn_show_rsvp')
        .single();
      
      if (data?.config_value && typeof data.config_value === 'object') {
        const val = data.config_value as { amount?: number };
        return val.amount ?? DEFAULT_RSVP_CREDIT_COST;
      }
      return DEFAULT_RSVP_CREDIT_COST;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch user's wallet balance
  const { data: walletBalance = 0 } = useQuery({
    queryKey: ['wallet-balance', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { data } = await supabase
        .from('wallet_balances')
        .select('credits')
        .eq('user_id', user.id)
        .single();
      return data?.credits ?? 0;
    },
    enabled: !!user?.id,
  });

  // Fetch all RSVPs (for counting)
  const { data: allRsvps = [], isLoading: loadingRsvps } = useQuery({
    queryKey: ['show-rsvps-all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('show_rsvps')
        .select('*')
        .is('cancelled_at', null);
      
      if (error) throw error;
      return data as ShowRsvp[];
    },
    refetchInterval: 30000, // Refresh every 30 seconds for real-time feel
  });

  // Fetch user's RSVPs
  const { data: userRsvps = [], isLoading: loadingUserRsvps } = useQuery({
    queryKey: ['show-rsvps-user', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('show_rsvps')
        .select('*')
        .eq('user_id', user.id)
        .is('cancelled_at', null);
      
      if (error) throw error;
      return data as ShowRsvp[];
    },
    enabled: !!user?.id,
  });

  // Fetch user's waitlist entries
  const { data: userWaitlist = [], isLoading: loadingWaitlist } = useQuery({
    queryKey: ['show-waitlist-user', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('show_waitlist')
        .select('*')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return data as ShowWaitlist[];
    },
    enabled: !!user?.id,
  });

  // Get RSVP count for a specific show
  const getRsvpCount = useCallback((showId: string) => {
    return allRsvps.filter(r => r.show_id === showId).length;
  }, [allRsvps]);

  // Check if user has RSVPd to a show
  const hasUserRsvpd = useCallback((showId: string) => {
    return userRsvps.some(r => r.show_id === showId);
  }, [userRsvps]);

  // Check if user is on waitlist for a show
  const isUserOnWaitlist = useCallback((showId: string) => {
    return userWaitlist.some(w => w.show_id === showId);
  }, [userWaitlist]);

  // Get waitlist position for a show
  const getWaitlistPosition = useCallback((showId: string) => {
    const entry = userWaitlist.find(w => w.show_id === showId);
    return entry?.position || null;
  }, [userWaitlist]);

  // Check if user can afford RSVP
  const canAffordRsvp = useCallback(() => {
    return walletBalance >= rsvpCreditCost;
  }, [walletBalance, rsvpCreditCost]);

  // Get user's membership tier
  const { data: userProfile } = useQuery({
    queryKey: ['user-profile-tier', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('network_profiles')
        .select('membership_tier')
        .eq('user_id', user.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  const userMembershipTier = userProfile?.membership_tier || 'free';

  // Check if user has a guaranteed spot (paid members get priority)
  const hasGuaranteedAccess = useCallback((showId: string) => {
    const userRsvp = userRsvps.find(r => r.show_id === showId);
    return userRsvp?.is_guaranteed ?? false;
  }, [userRsvps]);

  // Get guaranteed spot count for a show
  const getGuaranteedCount = useCallback((showId: string) => {
    return allRsvps.filter(r => r.show_id === showId && r.is_guaranteed).length;
  }, [allRsvps]);

  // RSVP mutation - FREE reservation (no credits by default)
  const rsvpMutation = useMutation({
    mutationFn: async ({ 
      showId, 
      showTitle, 
      showDay, 
      showTime,
      useGuaranteed = false,
    }: { 
      showId: string; 
      showTitle: string; 
      showDay: string; 
      showTime: string;
      useGuaranteed?: boolean;
    }) => {
      if (!user?.id) throw new Error("Must be logged in");
      
      const seatLimit = getRandomSeatLimit(showId);
      const currentCount = getRsvpCount(showId);
      
      // For guaranteed spots, check if there's room in the guaranteed allocation (50% of seats)
      const guaranteedLimit = Math.floor(seatLimit * 0.5);
      const currentGuaranteed = getGuaranteedCount(showId);
      
      if (useGuaranteed && currentGuaranteed >= guaranteedLimit) {
        throw new Error("GUARANTEED_FULL");
      }
      
      if (!useGuaranteed && currentCount >= seatLimit) {
        throw new Error("SHOW_FULL");
      }

      let creditsToCharge = 0;
      
      // Only charge credits for guaranteed spots
      if (useGuaranteed) {
        // Check if user has enough credits
        const { data: wallet } = await supabase
          .from('wallet_balances')
          .select('credits')
          .eq('user_id', user.id)
          .single();

        const currentCredits = wallet?.credits ?? 0;
        if (currentCredits < rsvpCreditCost) {
          throw new Error("INSUFFICIENT_CREDITS");
        }

        creditsToCharge = rsvpCreditCost;

        // Deduct credits from wallet
        const { error: walletError } = await supabase
          .from('wallet_balances')
          .update({ 
            credits: currentCredits - rsvpCreditCost,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id);

        if (walletError) throw walletError;

        // Record the transaction
        await supabase.from('wallet_transactions').insert({
          user_id: user.id,
          type: 'debit',
          amount: 0,
          credits: -rsvpCreditCost,
          description: `ONE TV Guaranteed Spot: ${showTitle}`,
          reference_type: 'show_rsvp',
          claimed: true,
          claimed_at: new Date().toISOString()
        });
      }

      // Create the RSVP
      const { data, error } = await supabase
        .from('show_rsvps')
        .insert({
          user_id: user.id,
          show_id: showId,
          show_title: showTitle,
          show_day: showDay,
          show_time: showTime,
          seat_limit: seatLimit,
          credits_charged: creditsToCharge,
          is_guaranteed: useGuaranteed,
          membership_tier: userMembershipTier,
        })
        .select()
        .single();

      if (error) {
        // Refund credits if RSVP fails and we charged
        if (useGuaranteed && creditsToCharge > 0) {
          const { data: wallet } = await supabase
            .from('wallet_balances')
            .select('credits')
            .eq('user_id', user.id)
            .single();
          
          await supabase
            .from('wallet_balances')
            .update({ 
              credits: (wallet?.credits ?? 0) + creditsToCharge,
              updated_at: new Date().toISOString()
            })
            .eq('user_id', user.id);
        }
        
        if (error.code === '23505') {
          throw new Error("ALREADY_RSVPD");
        }
        throw error;
      }
      return { ...data, useGuaranteed };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-all'] });
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-user'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-balance'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-credits'] });
      
      if (data.useGuaranteed) {
        toast.success(
          `🎉 Guaranteed spot secured! ${rsvpCreditCost} BANXX charged for ${data.show_title}`,
          { duration: 4000 }
        );
      } else {
        toast.success(
          `✅ You're reserved for ${data.show_title}! Upgrade to a guaranteed spot for priority access.`,
          { duration: 4000 }
        );
      }
    },
    onError: (error: Error) => {
      if (error.message === "SHOW_FULL") {
        toast.error("This show is fully booked! Try joining the waitlist.");
      } else if (error.message === "GUARANTEED_FULL") {
        toast.error("All guaranteed spots are taken. You can still reserve a free spot!");
      } else if (error.message === "ALREADY_RSVPD") {
        toast.info("You've already reserved a seat for this show.");
      } else if (error.message === "INSUFFICIENT_CREDITS") {
        setShowUpgradePrompt(true);
        toast.error(`You need ${rsvpCreditCost} BANXX for a guaranteed spot. Reserve for free or earn more credits!`);
      } else {
        toast.error("Failed to reserve seat. Please try again.");
      }
    },
  });

  // Join waitlist mutation
  const joinWaitlistMutation = useMutation({
    mutationFn: async ({ 
      showId, 
      showTitle, 
      showDay, 
      showTime 
    }: { 
      showId: string; 
      showTitle: string; 
      showDay: string; 
      showTime: string;
    }) => {
      if (!user?.id) throw new Error("Must be logged in");

      const { data, error } = await supabase
        .from('show_waitlist')
        .insert({
          user_id: user.id,
          show_id: showId,
          show_title: showTitle,
          show_day: showDay,
          show_time: showTime,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error("ALREADY_ON_WAITLIST");
        }
        throw error;
      }
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['show-waitlist-user'] });
      toast.success(
        `📋 You're #${data.position} on the waitlist for ${data.show_title}! We'll notify you when a spot opens.`,
        { duration: 5000 }
      );
    },
    onError: (error: Error) => {
      if (error.message === "ALREADY_ON_WAITLIST") {
        toast.info("You're already on the waitlist for this show.");
      } else {
        toast.error("Failed to join waitlist. Please try again.");
      }
    },
  });

  // Cancel RSVP mutation
  const cancelRsvpMutation = useMutation({
    mutationFn: async (showId: string) => {
      if (!user?.id) throw new Error("Must be logged in");

      const { error } = await supabase
        .from('show_rsvps')
        .update({ cancelled_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('show_id', showId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-all'] });
      queryClient.invalidateQueries({ queryKey: ['show-rsvps-user'] });
      toast.success("Your reservation has been cancelled.");
    },
    onError: () => {
      toast.error("Failed to cancel reservation. Please try again.");
    },
  });

  // Leave waitlist mutation
  const leaveWaitlistMutation = useMutation({
    mutationFn: async (showId: string) => {
      if (!user?.id) throw new Error("Must be logged in");

      const { error } = await supabase
        .from('show_waitlist')
        .delete()
        .eq('user_id', user.id)
        .eq('show_id', showId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['show-waitlist-user'] });
      toast.success("You've been removed from the waitlist.");
    },
    onError: () => {
      toast.error("Failed to leave waitlist. Please try again.");
    },
  });

  // Subscribe to real-time updates
  useEffect(() => {
    const channel = supabase
      .channel('show-rsvps-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'show_rsvps' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['show-rsvps-all'] });
          queryClient.invalidateQueries({ queryKey: ['show-rsvps-user'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'show_waitlist' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['show-waitlist-user'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Calculate totals
  const totalSpots = allRsvps.reduce((acc, r) => {
    // Only count unique shows
    return acc;
  }, 0);

  return {
    allRsvps,
    userRsvps,
    userWaitlist,
    loadingRsvps,
    loadingUserRsvps,
    loadingWaitlist,
    getRsvpCount,
    getGuaranteedCount,
    hasUserRsvpd,
    hasGuaranteedAccess,
    isUserOnWaitlist,
    getWaitlistPosition,
    canAffordRsvp,
    rsvpCreditCost,
    walletBalance,
    userMembershipTier,
    rsvp: rsvpMutation.mutate,
    isRsvping: rsvpMutation.isPending,
    joinWaitlist: joinWaitlistMutation.mutate,
    isJoiningWaitlist: joinWaitlistMutation.isPending,
    cancelRsvp: cancelRsvpMutation.mutate,
    isCancellingRsvp: cancelRsvpMutation.isPending,
    leaveWaitlist: leaveWaitlistMutation.mutate,
    isLeavingWaitlist: leaveWaitlistMutation.isPending,
  };
}