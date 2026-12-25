import { useRef, useState } from 'react';
import { ArrowRight, Compass, LogOut, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { SignInResult } from '@/hooks/useStudentSession';
import type { StudentProfile, VigyanProgress } from '@/types/vigyan';

interface StudentSignInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: StudentProfile | null;
  isSyncing: boolean;
  onSignIn: (name: string, phone: string, email: string) => Promise<SignInResult>;
  onGuestContinue: (name?: string) => void;
  onSignOut?: () => void;
  onMergeProgress: (remote: VigyanProgress) => void;
  onComplete: () => void;
}

export function StudentSignInDialog({
  open,
  onOpenChange,
  student,
  isSyncing,
  onSignIn,
  onGuestContinue,
  onSignOut,
  onMergeProgress,
  onComplete,
}: StudentSignInDialogProps) {
  const [name, setName] = useState(student && !student.isGuest ? student.name : '');
  const [phone, setPhone] = useState(student && !student.isGuest ? student.phone : '');
  const [email, setEmail] = useState(student && !student.isGuest ? student.email : '');
  const [error, setError] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const res = await onSignIn(name, phone, email);
    if (!res.ok) {
      const msg = res.error ?? 'Check your details and try again.';
      setError(msg);
      if (msg.toLowerCase().includes('name')) nameRef.current?.focus();
      else if (msg.toLowerCase().includes('phone')) phoneRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }

    if (res.remoteProgress) {
      onMergeProgress(res.remoteProgress);
    }
    onOpenChange(false);
    onComplete();
  };

  const handleGuest = () => {
    onGuestContinue(name);
    onOpenChange(false);
    onComplete();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setError(null);
          setName(student && !student.isGuest ? student.name : '');
          setPhone(student && !student.isGuest ? student.phone : '');
          setEmail(student && !student.isGuest ? student.email : '');
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student ? 'Student Profile & Session' : 'Enter Your Student Details'}</DialogTitle>
          <DialogDescription>
            Your name, phone number, and email ID uniquely track your chapter scores, quizzes, and lab progress for your teacher.
          </DialogDescription>
        </DialogHeader>

        {student && onSignOut && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2.5 text-xs">
            <div className="min-w-0">
              <div className="font-semibold text-[#141413]">
                Signed in as {student.name} {student.isGuest ? '(Guest)' : ''}
              </div>
              {!student.isGuest && (
                <div className="font-mono text-[11px] text-[#575651]">
                  {student.phone} • {student.email}
                </div>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onSignOut();
                onOpenChange(false);
              }}
              className="border-[#D9381E]/50 text-[#D9381E] hover:border-[#D9381E] hover:bg-[#D9381E]/10"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Log Out</span>
            </Button>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="student-name" className="text-xs font-semibold text-[#141413]">
              Full Name
            </label>
            <Input
              ref={nameRef}
              id="student-name"
              name="name"
              autoComplete="name"
              aria-invalid={Boolean(error)}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma…"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="student-phone" className="text-xs font-semibold text-[#141413]">
              Phone Number (10 digits)
            </label>
            <Input
              ref={phoneRef}
              id="student-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              spellCheck={false}
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210…"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="student-email" className="text-xs font-semibold text-[#141413]">
              Email ID
            </label>
            <Input
              ref={emailRef}
              id="student-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com…"
            />
          </div>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="border border-[#D9381E] bg-[#D9381E]/10 px-3 py-2 text-xs font-medium text-[#D9381E]"
            >
              {error}
            </div>
          )}

          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <Button type="submit" disabled={isSyncing} className="flex-1">
              <UserCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>{isSyncing ? 'Saving Session…' : 'Save & Open Chapters'}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>

            <Button type="button" variant="outline" onClick={handleGuest}>
              <Compass className="h-4 w-4 text-[#1D4ED8]" strokeWidth={1.5} />
              <span>Preview as Guest</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
