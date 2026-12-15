import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  bookSession,
  calculateBalance,
  cancelSession,
  completeSession,
  createOffer,
  submitRating,
} from '../engine/skillswap';
import { AppState, Member, OperationResult, SessionDuration, SkillLevel } from '../types/domain';
import { clearAndResetState, loadInitialState, saveState } from './storage';
import { useSound } from './SoundContext';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error';
  text: string;
}

interface SkillSwapContextValue {
  state: AppState;
  currentMember: Member;
  currentBalance: number;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (kind: 'success' | 'error', text: string) => void;
  selectMember: (memberId: string) => void;
  book: (offerId: string, slotId: string) => OperationResult<{ booking: import('../types/domain').Booking }>;
  cancel: (bookingId: string) => OperationResult<{ refund: number; booking: import('../types/domain').Booking }>;
  complete: (bookingId: string) => OperationResult<{ booking: import('../types/domain').Booking }>;
  rate: (bookingId: string, score: number, comment?: string) => OperationResult<{ rating: import('../types/domain').Rating }>;
  publishOffer: (params: {
    title: string;
    category: string;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    description: string;
    slotStartTimes: string[];
  }) => OperationResult<{ offer: import('../types/domain').SkillOffer; slots: import('../types/domain').TimeSlot[] }>;
  resetDemo: () => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

export function SkillSwapProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const { playSound } = useSound();

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ id: `${Date.now()}-${Math.random()}`, kind, text });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const currentMember = useMemo(
    () =>
      state.members.find((m) => m.id === state.selectedMemberId) ?? state.members[0],
    [state.members, state.selectedMemberId]
  );

  const currentBalance = useMemo(
    () => calculateBalance(state, currentMember.id),
    [state, currentMember.id]
  );

  const selectMember = useCallback(
    (memberId: string) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      setState((prev) => ({ ...prev, selectedMemberId: memberId }));
      playSound('click');
      showToast('success', `Switched active member to ${target.name}`);
    },
    [state.members, showToast, playSound]
  );

  const book = useCallback(
    (offerId: string, slotId: string) => {
      const result = bookSession(state, {
        learnerId: currentMember.id,
        offerId,
        slotId,
        now: new Date(),
      });
      if (result.ok) {
        setState(result.state);
        playSound('bookingSuccess');
        showToast('success', result.message);
      } else {
        playSound('error');
        showToast('error', result.error);
      }
      return result;
    },
    [state, currentMember.id, showToast, playSound]
  );

  const cancel = useCallback(
    (bookingId: string) => {
      const result = cancelSession(state, {
        bookingId,
        learnerId: currentMember.id,
        now: new Date(),
      });
      if (result.ok) {
        setState(result.state);
        playSound('cancelSession');
        showToast('success', result.message);
      } else {
        playSound('error');
        showToast('error', result.error);
      }
      return result;
    },
    [state, currentMember.id, showToast, playSound]
  );

  const complete = useCallback(
    (bookingId: string) => {
      const result = completeSession(state, {
        bookingId,
        mentorId: currentMember.id,
        now: new Date(),
      });
      if (result.ok) {
        setState(result.state);
        playSound('creditReceived');
        showToast('success', result.message);
      } else {
        playSound('error');
        showToast('error', result.error);
      }
      return result;
    },
    [state, currentMember.id, showToast, playSound]
  );

  const rate = useCallback(
    (bookingId: string, score: number, comment?: string) => {
      const result = submitRating(state, {
        bookingId,
        learnerId: currentMember.id,
        score,
        comment,
        now: new Date(),
      });
      if (result.ok) {
        setState(result.state);
        playSound('bookingSuccess');
        showToast('success', result.message);
      } else {
        playSound('error');
        showToast('error', result.error);
      }
      return result;
    },
    [state, currentMember.id, showToast, playSound]
  );

  const publishOffer = useCallback(
    (params: {
      title: string;
      category: string;
      level: SkillLevel;
      duration: SessionDuration;
      creditCost: number;
      description: string;
      slotStartTimes: string[];
    }) => {
      const result = createOffer(state, {
        mentorId: currentMember.id,
        ...params,
        now: new Date(),
      });
      if (result.ok) {
        setState(result.state);
        playSound('bookingSuccess');
        showToast('success', result.message);
      } else {
        playSound('error');
        showToast('error', result.error);
      }
      return result;
    },
    [state, currentMember.id, showToast, playSound]
  );

  const resetDemo = useCallback(() => {
    const fresh = clearAndResetState();
    setState(fresh);
    playSound('click');
    showToast('success', 'Demo dataset restored with fresh time slots.');
  }, [showToast, playSound]);

  const value = useMemo<SkillSwapContextValue>(
    () => ({
      state,
      currentMember,
      currentBalance,
      toast,
      dismissToast,
      showToast,
      selectMember,
      book,
      cancel,
      complete,
      rate,
      publishOffer,
      resetDemo,
    }),
    [
      state,
      currentMember,
      currentBalance,
      toast,
      dismissToast,
      showToast,
      selectMember,
      book,
      cancel,
      complete,
      rate,
      publishOffer,
      resetDemo,
    ]
  );

  return <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>;
}

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within SkillSwapProvider');
  }
  return ctx;
}
