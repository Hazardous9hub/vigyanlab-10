import { useRef, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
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
import { formatStudentCode, maskEmail, maskPhone } from '@/lib/studentAuth';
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
  onReplaceProgress?: (remote: VigyanProgress) => void;
  onOpenPrivacy?: () => void;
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
  onReplaceProgress,
  onOpenPrivacy,
  onComplete,
}: StudentSignInDialogProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!consentAccepted) {
      setError('Please confirm permission and agree to the Privacy Policy, or choose Preview as Guest.');
      consentRef.current?.focus();
      return;
    }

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
      const switchingAccount =
        Boolean(student && !student.isGuest && res.student && res.student.id !== student.id);
      if (switchingAccount && onReplaceProgress) {
        onReplaceProgress(res.remoteProgress);
      } else {
        onMergeProgress(res.remoteProgress);
      }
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
          setConsentAccepted(false);
          setName('');
          setPhone('');
          setEmail('');
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student ? 'Student Profile & Session' : 'Enter Your Student Details'}</DialogTitle>
          <DialogDescription>
            Your name, phone number, and email ID track your notes, quizzes, labs, and XP for your teacher.
          </DialogDescription>
        </DialogHeader>

        {student && onSignOut && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-3.5 py-2.5 text-xs">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-bold text-[var(--journal-ink)]">
                <span>Signed in as {student.name} {student.isGuest ? '(Guest)' : ''}</span>
                <button
                  type="button"
                  onClick={() => {
                    const code = formatStudentCode(student.id);
                    void navigator.clipboard?.writeText(code).then(() => {
                      setCopiedId(true);
                      window.setTimeout(() => setCopiedId(false), 1800);
                    });
                  }}
                  title="Copy Student ID"
                  className="rounded-full border border-[var(--journal-border)] bg-[var(--journal-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8]"
                >
                  {copiedId ? 'Copied!' : `ID: ${formatStudentCode(student.id)}`}
                </button>
              </div>
              {!student.isGuest && (
                <div className="font-mono text-[11px] text-[var(--journal-muted)]">
                  {maskPhone(student.phone)} • {maskEmail(student.email)}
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
              className="border-[#D9381E] text-[#D9381E] hover:bg-[#D9381E]/10"
            >
              <DoodleIcon name="log-out" size={15} strokeWidth={3.2} />
              <span>Log Out</span>
            </Button>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="student-name" className="text-xs font-bold text-[var(--journal-ink)]">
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
            <label htmlFor="student-phone" className="text-xs font-bold text-[var(--journal-ink)]">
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
            <label htmlFor="student-email" className="text-xs font-bold text-[var(--journal-ink)]">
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

          <label
            htmlFor="student-privacy-consent"
            className="flex items-start gap-2.5 rounded-xl border border-dashed border-[var(--journal-border)] bg-[var(--journal-wash)] px-3 py-2.5 text-xs leading-relaxed text-[var(--journal-muted)]"
          >
            <input
              ref={consentRef}
              id="student-privacy-consent"
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => {
                setConsentAccepted(e.target.checked);
                if (e.target.checked) setError(null);
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#1D4ED8]"
            />
            <span>
              I am sharing these details with a parent/guardian&apos;s permission (if under 18) and
              agree to the{' '}
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onOpenPrivacy?.();
                }}
                className="font-bold text-[#1D4ED8] underline underline-offset-2"
              >
                Privacy Policy
              </button>
              . Used only to track study progress — no ads, spam, or WhatsApp messages.
            </span>
          </label>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl border-2 border-[#D9381E] bg-[#D9381E]/10 px-3 py-2 text-xs font-bold text-[#D9381E]"
            >
              {error}
            </div>
          )}

          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <Button type="submit" disabled={isSyncing} className="flex-1 bg-[#1D4ED8] text-white">
              <DoodleIcon name="user" size={16} strokeWidth={3.2} />
              <span>{isSyncing ? 'Saving Session…' : 'Save & Open Chapters'}</span>
              <DoodleIcon name="arrow-right" size={16} strokeWidth={3.2} />
            </Button>

            <Button type="button" variant="outline" onClick={handleGuest}>
              <DoodleIcon name="book-open" size={16} strokeWidth={3.2} className="text-[#047857]" />
              <span>Preview as Guest</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
