import React from 'react';
import {
  ArrowRight,
  FileBarChart2,
  FileCode2,
  Globe,
  MailSearch,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { NavSection } from '../modules/types';

export interface DemoLaunchRequest {
  section: NavSection;
  presetId?: string;
}

interface DemoModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchDemo: (req: DemoLaunchRequest) => void;
}

export const DemoModeModal: React.FC<DemoModeModalProps> = ({
  isOpen,
  onClose,
  onLaunchDemo,
}) => {
  if (!isOpen) return null;

  const demoActions = [
    {
      title: 'Sample Phishing Email (High-Risk)',
      desc: 'Loads a spoofed PayPal account-suspension lure with typosquatted URL, OTP prompt, and risky attachment into Email Scanner.',
      badge: 'Sample Demo Data',
      icon: MailSearch,
      action: { section: 'email-scanner' as NavSection, presetId: 'high-risk-phishing' },
    },
    {
      title: 'Sample Safe Email',
      desc: 'Loads an authentic internal IT maintenance notice with matching domain and zero credential prompts.',
      badge: 'Sample Demo Data',
      icon: ShieldCheck,
      action: { section: 'email-scanner' as NavSection, presetId: 'safe-email' },
    },
    {
      title: 'Sample Suspicious Website URL',
      desc: 'Inspects a deceptive typosquatted URL with HTTP transport, .xyz TLD, and external redirect parameter.',
      badge: 'Sample Demo Data',
      icon: Globe,
      action: { section: 'website-scanner' as NavSection, presetId: 'typosquat-xyz' },
    },
    {
      title: 'Sample Safe Website URL',
      desc: 'Inspects a clean HTTPS documentation URL with no suspicious structural indicators.',
      badge: 'Sample Demo Data',
      icon: Globe,
      action: { section: 'website-scanner' as NavSection, presetId: 'safe-mdn' },
    },
    {
      title: 'Example Spoofed Email Headers',
      desc: 'Analyzes raw RFC-5322 headers showing SPF softfail, DKIM/DMARC fail, and Reply-To domain hijacking.',
      badge: 'Sample Demo Data',
      icon: FileCode2,
      action: { section: 'header-analyzer' as NavSection, presetId: 'header-fail-mismatch' },
    },
    {
      title: 'Preconfigured Phishing Simulations',
      desc: 'Opens the 3 interactive sandboxed simulations (Fake Login, Fake Bank Alert, Prize Scam).',
      badge: 'Interactive Sandbox',
      icon: Target,
      action: { section: 'attack-simulation' as NavSection },
    },
    {
      title: 'Example Security Reports & Exports',
      desc: 'Enables sample baseline data and opens Security Reports with CSV & PDF download controls.',
      badge: 'Sample Demo Data',
      icon: FileBarChart2,
      action: { section: 'security-reports' as NavSection },
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-mode-title"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-[#111A2E] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Optional Demo Mode · Isolated Sample Dataset</span>
            </div>
            <h2
              id="demo-mode-title"
              className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50"
            >
              Explore PhishGuard Demo Mode
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Demo Mode runs in a completely separate sandboxed state with preloaded safe and phishing emails, URLs, email headers, analytics charts, and example reports. Your Live Mode history and statistics remain untouched, and you can exit Demo Mode at any time.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Demo Explorer"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Primary Full Demo Mode Banner */}
          <div className="p-4 rounded-xl border border-cyan-500/40 bg-cyan-500/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Launch Full Demo Dashboard & Sample Analytics
              </div>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                Opens Demo Mode with preloaded sample emails, URLs, header results, threat charts, training progress, and downloadable sample reports.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onLaunchDemo({ section: 'dashboard' });
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Enter Demo Mode
            </button>
          </div>

          {/* Individual Demo Scenarios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {demoActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    onLaunchDemo(item.action);
                    onClose();
                  }}
                  className="group text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] hover:border-blue-500 dark:hover:border-cyan-500 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Icon className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />
                      <span className="text-[11px] font-medium text-cyan-700 dark:text-cyan-400">
                        {item.badge}
                      </span>
                    </div>
                    <div className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Launch in Demo Mode</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
