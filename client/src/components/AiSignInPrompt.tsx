import { BellRing, ShieldCheck, Sparkles, Users, X } from 'lucide-react';

const AI_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Allotment checking',
    body: 'Check registrar results for your saved PAN and see allotted, not allotted or pending.',
  },
  {
    icon: Users,
    title: 'Retail allotment odds',
    body: 'Estimate your chance of getting one lot from the retail subscription figure.',
  },
  {
    icon: BellRing,
    title: 'GMP movement alerts',
    body: 'Get notified when the grey-market premium moves meaningfully.',
  },
  {
    icon: Sparkles,
    title: 'AI application insights',
    body: 'Plain-language summaries of subscription pace, GMP trend and upcoming dates.',
  },
];

export function AiSignInPrompt({
  open,
  onClose,
  onSignIn,
}: {
  open: boolean;
  onClose: () => void;
  onSignIn: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-prompt-title"
    >
      <div
        className="glass relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl border-b-0 !bg-[#0b1020] p-6 shadow-2xl sm:rounded-2xl sm:border-b"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 p-1 text-slate-400 hover:text-white"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
            <Sparkles size={20} />
          </span>
          <h2 id="ai-prompt-title" className="mt-3 text-lg font-bold text-white">
            Sign in to unlock AI features
          </h2>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-slate-400">
            AI tools use your saved PAN and alert settings, so they need an account. Browsing live IPOs stays free for
            guests.
          </p>
        </div>

        <div className="mt-5 space-y-2">
          {AI_FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.03] p-2.5"
            >
              <feature.icon size={15} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <div>
                <div className="text-[11.5px] font-semibold text-slate-100">{feature.title}</div>
                <div className="text-[10.5px] leading-relaxed text-slate-400">{feature.body}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={onSignIn}
            className="w-full rounded-xl bg-blue-500 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-600"
          >
            Sign in / Create account
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
          >
            Continue as guest
          </button>
        </div>

        <p className="mt-3 text-center text-[10px] text-slate-500">
          You can turn AI features on later from Settings.
        </p>
      </div>
    </div>
  );
}
