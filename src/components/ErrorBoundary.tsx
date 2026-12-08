import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something unexpected happened while loading MarketMate AI.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        if (parsed.error.includes('Quota exceeded')) {
          readable =
            'Daily database quota has been reached. Quota resets daily at midnight Pacific.';
        } else if (parsed.error.includes('permission') || parsed.error.includes('PERMISSION_DENIED')) {
          readable =
            'Access to that record was declined by workspace permissions. Please sign in again or refresh.';
        } else {
          readable = parsed.error;
        }
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('MarketMate AI ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#081410] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#0F221A] border border-white/10 rounded-2xl p-8 figma-surface-3d">
            <div className="w-10 h-10 rounded-xl bg-[#145C45]/35 border border-[#C6E8A0]/25 text-[#C6E8A0] flex items-center justify-center mb-5">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h1
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-2xl font-semibold text-white mb-2"
            >
              We hit a brief snag
            </h1>
            <p className="text-sm text-[#9EB3A7] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] transition-colors whitespace-nowrap figma-btn-lime-3d"
            >
              <RefreshCw className="w-4 h-4" />
              Reload MarketMate AI
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
