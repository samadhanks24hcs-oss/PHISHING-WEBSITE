import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Globe,
  KeyRound,
  MailCheck,
  MailWarning,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
} from 'lucide-react';
import { PHISHING_TYPES, PROTECTION_CHECKLIST } from '../modules/learningContent';

type LearningTab = 'overview' | 'types' | 'fake-websites' | 'auth-defenses';

export const LearningCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<LearningTab>('overview');

  const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    'phishing-attacks': ShieldAlert,
    'spear-phishing': UserCheck,
    whaling: ShieldCheck,
    smishing: Smartphone,
    vishing: PhoneCall,
    'email-spoofing': MailWarning,
    'clone-phishing': AlertCircle,
    'social-engineering': Users,
  };

  return (
    <div className="space-y-6">
      {/* Header + Segmented Navigation */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Threat Intelligence & Learning Center
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Comprehensive guides on phishing variants, social engineering, fake websites, passwords, 2FA, and SPF/DKIM/DMARC authentication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800">
            {[
              { id: 'overview' as LearningTab, label: 'How Phishing Works' },
              { id: 'types' as LearningTab, label: 'Attack Types (8)' },
              { id: 'fake-websites' as LearningTab, label: 'Fake Websites' },
              { id: 'auth-defenses' as LearningTab, label: 'Passwords, 2FA & SPF/DKIM/DMARC' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab 1: Overview & Attack Lifecycle */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-cyan-400">
              <BookOpen className="w-4 h-4" />
              <span>Core Definition</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              What Is Phishing?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Phishing is a social engineering attack where adversaries impersonate trusted organizations, colleagues, or automated services to trick victims into revealing passwords, one-time MFA codes, payment information, or executing malicious attachments.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Rather than breaking encryption mathematically, phishing exploits human cognitive shortcuts—urgency, fear of account loss, authority bias, and routine trust in familiar brand visuals.
            </p>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              How Phishing Attacks Work (5-Stage Lifecycle)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Every stage offers an opportunity for technical controls or user awareness to break the chain.
            </p>

            <div className="overflow-x-auto">
              <svg viewBox="0 0 680 170" className="w-full min-w-[540px] h-44" role="img" aria-label="Five stage phishing attack lifecycle diagram">
                {[
                  { x: 10, step: '01', title: 'Reconnaissance', sub: 'Target & brand OSINT' },
                  { x: 146, step: '02', title: 'Infrastructure', sub: 'Lookalike domain & kit' },
                  { x: 282, step: '03', title: 'Lure Delivery', sub: 'Email, SMS, or call' },
                  { x: 418, step: '04', title: 'Deception', sub: 'Urgency & fake portal' },
                  { x: 554, step: '05', title: 'Exploitation', sub: 'Account takeover' },
                ].map((node, idx) => (
                  <g key={node.step}>
                    <rect
                      x={node.x}
                      y="24"
                      width="116"
                      height="112"
                      rx="10"
                      className="fill-slate-50 dark:fill-[#080D1A] stroke-slate-300 dark:stroke-slate-700"
                      strokeWidth="1.5"
                    />
                    <text
                      x={node.x + 14}
                      y="48"
                      className="fill-blue-600 dark:fill-cyan-400 font-mono text-[11px] font-bold"
                    >
                      Stage {node.step}
                    </text>
                    <text
                      x={node.x + 14}
                      y="76"
                      className="fill-slate-900 dark:fill-slate-100 text-[12px] font-semibold"
                    >
                      {node.title}
                    </text>
                    <text
                      x={node.x + 14}
                      y="98"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {node.sub}
                    </text>
                    {idx < 4 && (
                      <path
                        d={`M ${node.x + 120} 80 L ${node.x + 132} 80`}
                        className="stroke-blue-500 dark:stroke-cyan-400"
                        strokeWidth="2"
                        markerEnd="url(#arrow)"
                      />
                    )}
                  </g>
                ))}
                <defs>
                  <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 8 5 L 0 9 z" className="fill-blue-500 dark:fill-cyan-400" />
                  </marker>
                </defs>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: All 8 Attack & Social Engineering Types */}
      {activeTab === 'types' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PHISHING_TYPES.map((item) => {
            const Icon = typeIcons[item.id] || MailWarning;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {item.channel}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                    {item.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.summary}
                  </p>
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                    Example: {item.example}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                      Common Red Flags
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.redFlags.map((flag, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {flag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong className="font-semibold text-blue-600 dark:text-cyan-400">
                    Defense:
                  </strong>{' '}
                  {item.defense}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 3: Fake Websites */}
      {activeTab === 'fake-websites' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-cyan-400 mb-2">
            <Globe className="w-4 h-4" />
            <span>URL Dissection Guide</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            How to Identify Fake Websites (Anatomy of a Deceptive URL)
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Always read the host from right to left starting immediately before the first single slash.
          </p>

          <div className="mt-5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] font-mono text-xs sm:text-sm overflow-x-auto whitespace-nowrap">
            <span className="text-amber-600 dark:text-amber-400">https://</span>
            <span className="text-slate-500 dark:text-slate-400">login.brand-support.</span>
            <span className="text-red-600 dark:text-red-400 font-bold underline decoration-2 underline-offset-4">
              verify-user.xyz
            </span>
            <span className="text-cyan-700 dark:text-cyan-400">/auth?redirect=https://...</span>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] space-y-1.5">
              <div className="font-semibold text-amber-700 dark:text-amber-400">
                1. Protocol (HTTPS)
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                HTTPS encrypts traffic in transit, yet attackers routinely obtain free TLS certificates. Never rely on the padlock alone to trust a site.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                2. Subdomain Decoy
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Attackers place familiar names like "login.brand-support" on the left so mobile screens hide the true domain further right.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] space-y-1.5">
              <div className="font-semibold text-red-600 dark:text-red-400">
                3. True Registered Domain
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                The two labels right before the "/" (verify-user.xyz) identify who actually owns and controls the server.
              </p>
            </div>
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] space-y-1.5">
              <div className="font-semibold text-cyan-700 dark:text-cyan-400">
                4. Path & Redirects
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Watch for brand names hidden in paths, "@" symbols before hosts, raw IP addresses, Punycode (xn--), and open redirect query parameters.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Passwords, Two-Factor Auth, SPF/DKIM/DMARC & Protection Checklist */}
      {activeTab === 'auth-defenses' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <KeyRound className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>Password Security</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Never reuse passwords across sites. Use a reputable password manager with 14+ character random passwords—password managers also refuse to auto-fill on lookalike phishing domains.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>Two-Factor Authentication (2FA)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                FIDO2 passkeys and hardware keys bind cryptographically to the true domain origin, defeating real-time phishing proxies. Never share SMS/authenticator OTP codes with callers or unexpected forms.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
                <MailCheck className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <span>SPF, DKIM & DMARC</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong>SPF</strong> publishes authorized sending IPs; <strong>DKIM</strong> adds a cryptographic header signature; <strong>DMARC</strong> enforces domain alignment with the visible From header and instructs receivers to quarantine or reject spoofs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROTECTION_CHECKLIST.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-5 flex items-start gap-3.5"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
