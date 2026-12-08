import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Loader2, Send, Trash2 } from 'lucide-react';
import { sendAssistantMessage } from '../lib/api';
import type { AssistantMessage, BusinessProfile, Campaign } from '../types';

interface AssistantPageProps {
  businessProfile: BusinessProfile;
  campaigns: Campaign[];
  messages: AssistantMessage[];
  onAppendMessages: (userText: string, modelText: string) => Promise<void>;
  onClearHistory: () => Promise<void>;
}

const STARTER_PROMPTS = [
  'Write a friendly weekend Instagram post for our top product',
  'Suggest a $100 local campaign to bring more customers on Tuesdays',
  'Which customer segment should we focus on first this month?',
  'Give me 3 WhatsApp broadcast ideas for repeat customers',
];

export function AssistantPage({
  businessProfile,
  campaigns,
  messages,
  onAppendMessages,
  onClearHistory,
}: AssistantPageProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [pendingUserMsg, setPendingUserMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, pendingUserMsg]);

  const handleSend = async (textToSend?: string) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText || sending) return;

    setInput('');
    setSending(true);
    setPendingUserMsg(cleanText);
    setError(null);

    try {
      const history = messages.map((m) => ({ role: m.role, text: m.text }));
      const res = await sendAssistantMessage({
        businessProfile,
        campaigns,
        history,
        message: cleanText,
      });
      await onAppendMessages(cleanText, res.reply);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'MarketMate AI could not respond right now. Please try again.'
      );
      setInput(cleanText);
    } finally {
      setPendingUserMsg(null);
      setSending(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-3xl sm:text-4xl font-semibold text-white tracking-tight leading-tight"
          >
            AI Marketing Assistant
          </h1>
          <p className="text-sm text-[#9EB3A7] mt-1">
            Context-aware advisor grounded in {businessProfile.businessName}&apos;s profile and{' '}
            {campaigns.length} saved campaign{campaigns.length === 1 ? '' : 's'}.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={async () => {
              setClearing(true);
              try {
                await onClearHistory();
              } finally {
                setClearing(false);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/12 bg-white/[0.05] text-xs font-semibold text-[#9EB3A7] hover:text-[#FCA5A5] hover:border-[#7F2A32] self-start sm:self-auto transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {clearing ? 'Clearing...' : 'Clear Chat'}
          </button>
        )}
      </div>

      {/* Main Chat Container */}
      <div className="border border-white/[0.09] rounded-2xl overflow-hidden flex flex-col h-[calc(100vh-230px)] min-h-[500px] figma-surface-3d">
        {/* Active Business Context Bar */}
        <div className="px-5 py-3 bg-[#091712] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs text-[#9EB3A7]">
          <span>
            Active context:{' '}
            <strong className="text-white">{businessProfile.businessName}</strong> ·{' '}
            {businessProfile.category} · {businessProfile.location}
          </span>
          <span className="text-[#C6E8A0] font-medium">
            {businessProfile.preferredPlatforms.join(', ')}
          </span>
        </div>

        {/* Message Stream */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.length === 0 && !pendingUserMsg ? (
            <div className="max-w-xl mx-auto py-8 text-center space-y-6">
              <div>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-2xl sm:text-3xl font-semibold text-white mb-1.5"
                >
                  How can I help grow {businessProfile.businessName} today?
                </h2>
                <p className="text-sm text-[#9EB3A7]">
                  Ask for captions, campaign plans, customer segment advice, or promotional offers.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="p-3.5 rounded-xl border border-white/10 bg-[#091712] hover:border-[#C6E8A0]/50 hover:bg-[#145C45]/30 text-xs font-medium text-[#E6EFEA] leading-relaxed transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#145C45] border border-[#C6E8A0]/30 text-white'
                        : 'bg-[#091712] border border-white/10 text-[#F4F7F5]'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>
                    {msg.role === 'model' && (
                      <div className="mt-2.5 pt-2 border-t border-white/[0.08] flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9EB3A7] hover:text-[#C6E8A0]"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-[#C6E8A0]" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy reply
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {pendingUserMsg && (
                <>
                  <div className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed bg-[#145C45] border border-[#C6E8A0]/30 text-white">
                      {pendingUserMsg}
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-4 py-3 bg-[#091712] border border-white/10 text-xs text-[#9EB3A7] inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C6E8A0]" />
                      MarketMate AI is drafting advice...
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="mx-5 mb-2 p-3 rounded-xl bg-[#2B1215] border border-[#7F2A32] text-xs text-[#FCA5A5]"
          >
            {error}
          </div>
        )}

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="p-4 border-t border-white/[0.08] bg-[#0A1813] flex items-center gap-2.5"
        >
          <input
            type="text"
            maxLength={1500}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${businessProfile.businessName}'s content, campaigns, or offers...`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-white/15 bg-[#091712] text-sm text-white placeholder:text-[#6E867A] focus:border-[#C6E8A0] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#C6E8A0] text-[#0B1D16] text-sm font-bold hover:bg-[#b8df8e] disabled:opacity-50 transition-all whitespace-nowrap shrink-0 figma-btn-lime-3d"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
