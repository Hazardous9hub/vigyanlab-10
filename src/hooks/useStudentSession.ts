import { useCallback, useEffect, useState } from 'react';
import {
  normalizeEmail,
  normalizePhone,
  readStoredStudent,
  sanitizeProgressPayload,
  writeStoredStudent,
} from '../lib/studentAuth';
import { supabase } from '../lib/supabase';
import type { StudentProfile, VigyanProgress } from '../types/vigyan';

export interface SignInResult {
  ok: boolean;
  error?: string;
  student?: StudentProfile;
  remoteProgress?: VigyanProgress;
}

interface UpsertRpcResponse {
  id: string;
  name: string;
  phone: string;
  email: string;
  sessionToken: string;
  progress: unknown;
}

export function useStudentSession() {
  const [student, setStudent] = useState<StudentProfile | null>(() => readStoredStudent());
  const [isSyncing, setIsSyncing] = useState(false);

  // Upgrade any pre-.env local non-guest profile to a live Supabase session token automatically
  useEffect(() => {
    const client = supabase;
    if (!client || !student || student.isGuest || student.sessionToken) return;
    if (!student.phone || !student.email) return;

    let cancelled = false;
    void client
      .rpc('upsert_student_session', {
        p_name: student.name,
        p_phone: student.phone,
        p_email: student.email,
      })
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        const payload = data as UpsertRpcResponse;
        const upgraded: StudentProfile = {
          id: payload.id,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          sessionToken: payload.sessionToken,
          isGuest: false,
        };
        setStudent(upgraded);
        writeStoredStudent(upgraded);
      });

    return () => {
      cancelled = true;
    };
  }, [student]);

  const continueAsGuest = useCallback((guestName = 'Guest Explorer') => {
    const cleanName = guestName.trim() || 'Guest Explorer';
    const guestProfile: StudentProfile = {
      id: `guest-${Date.now()}`,
      name: cleanName,
      phone: '',
      email: '',
      isGuest: true,
    };
    setStudent(guestProfile);
    writeStoredStudent(guestProfile);
    return guestProfile;
  }, []);

  const signInStudent = useCallback(
    async (rawName: string, rawPhone: string, rawEmail: string): Promise<SignInResult> => {
      const name = rawName.trim();
      if (name.length < 2) {
        return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
      }

      const phone = normalizePhone(rawPhone);
      if (!phone) {
        return { ok: false, error: 'Please enter a valid 10-digit mobile number.' };
      }

      const email = normalizeEmail(rawEmail);
      if (!email) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }

      if (!supabase) {
        const localProfile: StudentProfile = {
          id: `local-${phone}`,
          name,
          phone,
          email,
          isGuest: false,
        };
        setStudent(localProfile);
        writeStoredStudent(localProfile);
        return { ok: true, student: localProfile };
      }

      setIsSyncing(true);
      try {
        const { data, error } = await supabase.rpc('upsert_student_session', {
          p_name: name,
          p_phone: phone,
          p_email: email,
        });

        if (error || !data) {
          return {
            ok: false,
            error: error?.message ?? 'Could not sign in right now. Try Guest Preview or retry.',
          };
        }

        const payload = data as UpsertRpcResponse;
        const profile: StudentProfile = {
          id: payload.id,
          name: payload.name,
          phone: payload.phone,
          email: payload.email,
          sessionToken: payload.sessionToken,
          isGuest: false,
        };
        setStudent(profile);
        writeStoredStudent(profile);

        return {
          ok: true,
          student: profile,
          remoteProgress: sanitizeProgressPayload(payload.progress),
        };
      } finally {
        setIsSyncing(false);
      }
    },
    [],
  );

  const signOut = useCallback(() => {
    setStudent(null);
    writeStoredStudent(null);
  }, []);

  return {
    student,
    isGuest: student?.isGuest ?? true,
    isSyncing,
    signInStudent,
    continueAsGuest,
    signOut,
  };
}
