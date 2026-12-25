import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrivacyPolicyPageProps {
  onBack: () => void;
}

// Optional: set a dedicated contact email (e.g. 'vigyanlab.privacy@example.com') before sharing publicly.
const PRIVACY_CONTACT_EMAIL: string | null = null;
const LAST_UPDATED = 'December 25, 2026';

export function PrivacyPolicyPage({ onBack }: PrivacyPolicyPageProps) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-5 pb-8">
      <div className="journal-card bg-[var(--journal-header)] p-5 sm:p-6">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          <span>Back</span>
        </Button>

        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#047857]">
          <ShieldCheck className="h-4 w-4" strokeWidth={2} />
          <span>Plain-English Privacy Policy &amp; Academic Notice</span>
        </div>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--journal-ink)]">
          How VigyanLab 10 Handles Student Data
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--journal-muted)]">
          VigyanLab 10 is an independent, free educational side project created to help Class 10
          students learn, revise, and prepare for their Science board exams. This page explains in
          simple words what information we collect, why we collect it, and how we protect it.
        </p>
        <p className="mt-2 font-mono text-[11px] font-semibold text-[var(--journal-muted)]">
          Last updated: {LAST_UPDATED}
        </p>
      </div>

      {/* Short Promise Strip */}
      <div className="journal-card flex items-start gap-3 bg-[var(--marker-green)] p-4 sm:p-5">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#065F46]" strokeWidth={2} />
        <div className="text-sm leading-relaxed text-[var(--journal-ink)]">
          <strong>Our Promise:</strong> We never sell your details, never show ads, never run
          marketing campaigns, and never add your phone number to WhatsApp groups or spam lists.
          Your information is used <strong>only</strong> to save your study progress and help the
          teacher understand how students are learning and growing.
        </div>
      </div>

      <div className="journal-card flex flex-col gap-6 p-5 text-sm leading-relaxed text-[var(--journal-ink)] sm:p-7">
        <section className="space-y-2">
          <h3 className="text-base font-extrabold">1. What Information We Collect</h3>
          <p className="text-[var(--journal-muted)]">
            You can browse and study using <strong>Guest Preview</strong> without entering any
            personal details. In Guest Preview, nothing is sent to our database.
          </p>
          <p className="text-[var(--journal-muted)]">
            If you choose to sign in so your progress is saved across devices and visible to the
            teacher, we collect:
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[var(--journal-muted)]">
            <li>Your full name</li>
            <li>A 10-digit phone number</li>
            <li>An email address</li>
            <li>
              Your learning progress: chapters visited and completed, notes read, PYQs marked
              solved, quiz/lab/game scores, XP, clarity ratings, and activity timestamps
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-extrabold">2. Why We Collect It</h3>
          <ul className="list-disc space-y-1 pl-5 text-[var(--journal-muted)]">
            <li>To let you resume your saved notes, scores, and XP from another device.</li>
            <li>
              To help the teacher see which chapters students have revised, where students need
              extra help, and how they are progressing toward board exams.
            </li>
            <li>
              <strong>Not</strong> for advertising, profiling, WhatsApp broadcasts, SMS promotions,
              or selling/sharing with third-party marketers.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-extrabold">3. Who Can See Your Information</h3>
          <ul className="list-disc space-y-1 pl-5 text-[var(--journal-muted)]">
            <li>
              <strong>You:</strong> Your own progress and profile details on the device you signed
              in on.
            </li>
            <li>
              <strong>Authorized Teacher(s):</strong> Your name, contact details, and learning
              progress inside the password-protected Teacher Assessment Portal.
            </li>
            <li>
              <strong>Public Leaderboard:</strong> If you take part in the MCQ Sprint, top XP
              rankings display student names (without phone numbers or emails).
            </li>
            <li>
              <strong>Hosting &amp; Technical Services:</strong> We rely on{' '}
              <strong>Supabase</strong> (database and teacher login),{' '}
              <strong>Vercel / GitHub Pages</strong> (website hosting), and{' '}
              <strong>Google Fonts</strong> (typography). When you press play on an embedded video
              lesson, YouTube loads in privacy-enhanced mode (<code>youtube-nocookie.com</code>).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-extrabold">4. Students Under 18 &amp; Parent Permission</h3>
          <p className="text-[var(--journal-muted)]">
            Class 10 students are generally under 18 years of age. If you are under 18, please ask
            a parent or guardian for permission before entering your name, phone number, or email
            address. Parents or guardians may also use their own phone number or email address, or
            let the student use <strong>Preview as Guest</strong> so no personal contact details are
            stored on our server.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-extrabold">5. Browser Storage (No Ad Cookies)</h3>
          <p className="text-[var(--journal-muted)]">
            VigyanLab 10 does not use advertising or tracking cookies. We use your browser&apos;s{' '}
            <code>localStorage</code> solely to remember your light/dark theme preference, your
            offline study progress, solved PYQ markers, and (when signed in) your active session.
            If you are using a shared school computer, please click <strong>Log Out</strong> when
            you finish studying.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-extrabold">6. How Long We Keep Data &amp; Deleting It</h3>
          <p className="text-[var(--journal-muted)]">
            We keep student records only as long as needed for learning and board exam revision.
            Records are cleared after the academic year concludes (typically within 6 months of
            board exams) or within <strong>30 days</strong> of a deletion request.
          </p>
          <p className="text-[var(--journal-muted)]">
            Students or parents can ask to view, correct, or permanently delete their stored
            details at any time by{' '}
            {PRIVACY_CONTACT_EMAIL ? (
              <>
                emailing{' '}
                <a
                  href={`mailto:${PRIVACY_CONTACT_EMAIL}`}
                  className="font-semibold text-[#1D4ED8] underline underline-offset-2"
                >
                  {PRIVACY_CONTACT_EMAIL}
                </a>
                .
              </>
            ) : (
              'contacting the teacher or site creator who shared this VigyanLab 10 link with you.'
            )}
          </p>
        </section>

        <section className="space-y-2 border-t-2 border-dashed border-[var(--journal-border)] pt-5">
          <h3 className="text-base font-extrabold">7. Academic Disclaimer</h3>
          <p className="text-[var(--journal-muted)]">
            VigyanLab 10 is an independent educational study tool aligned to the CBSE 2026–27 Class
            10 Science syllabus. It is <strong>not</strong> officially affiliated with, sponsored
            by, or endorsed by NCERT or CBSE. Always verify exam-critical circulars and official
            marking schemes on the official NCERT/CBSE websites.
          </p>
        </section>
      </div>
    </article>
  );
}
export default PrivacyPolicyPage;
