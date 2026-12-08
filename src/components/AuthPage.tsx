import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { BrandMark } from './BrandMark';

interface AuthPageProps {
  mode: 'signin' | 'signup';
  onBack: () => void;
}

export function AuthPage({ mode, onBack }: AuthPageProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Sign-in popup was closed before finishing. Click the button to try again.');
      } else if (code === 'auth/popup-blocked') {
        setError('Your browser blocked the sign-in popup. Please allow popups for this site and try again.');
      } else {
        setError('Could not complete Google Sign-In right now. Please try again in a moment.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#081410] text-[#F4F7F5] relative overflow-hidden flex flex-col">
      {/* Subtle atmospheric top forest glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[440px] bg-[radial-gradient(ellipse_at_top,rgba(34,134,96,0.28)_0%,transparent_70%)]"
      />

      <header className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9EB3A7] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>
        <BrandMark size="sm" />
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-5 py-12">
        <div className="max-w-md w-full border border-white/[0.1] rounded-3xl p-8 sm:p-10 figma-surface-3d">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C6E8A0] mb-2">
            {mode === 'signup' ? 'Create your workspace' : 'Welcome back'}
          </p>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight mb-2.5 leading-[1.08]"
          >
            {mode === 'signup'
              ? 'Get started with MarketMate AI'
              : 'Sign in to MarketMate AI'}
          </h1>
          <p className="text-sm text-[#9EB3A7] leading-relaxed mb-8">
            Use your Google account to securely save your business profile, campaigns, AI content
            library, and promotional offers.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5] leading-relaxed"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleSignIn}
            className="w-full py-3.5 px-4 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-60 transition-all flex items-center justify-center gap-3 figma-btn-lime-3d"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.18v2.92h5.27c-.23 1.48-1.66 4.35-5.27 4.35-3.17 0-5.76-2.62-5.76-5.87s2.59-5.87 5.76-5.87c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.1 14.68 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.17s4.01 8.97 8.97 8.97c5.18 0 8.61-3.64 8.61-8.76 0-.59-.06-1.04-.15-1.28Z"
              />
            </svg>
            {loading ? 'Signing in...' : 'Continue with Google'}
          </button>

          <div className="mt-8 pt-6 border-t border-white/[0.08] space-y-2.5 text-xs text-[#9EB3A7]">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#C6E8A0] shrink-0 mt-0.5" />
              <span>Your business profile and campaigns sync privately to your account.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#C6E8A0] shrink-0 mt-0.5" />
              <span>Protected by Firebase Authentication and owner-only database rules.</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
