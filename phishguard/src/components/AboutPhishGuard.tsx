import React from 'react';
import { BookOpen, Cpu, Lock, Shield, ShieldAlert } from 'lucide-react';

export const AboutPhishGuard: React.FC = () => {
  return (
    <div className="space-y-6 max-w-5xl">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
          <Shield className="w-4 h-4" />
          <span>About PhishGuard</span>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Purpose, Architecture & Detection Methodology
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          PhishGuard is an educational cybersecurity awareness and phishing detection platform created to demonstrate how social engineering, domain spoofing, and deceptive URLs operate—while training users to inspect suspicious indicators safely inside the browser.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <Cpu className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>How PhishGuard Works</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Every analyzer and training module runs deterministically inside client-side browser JavaScript without sending inputs to external APIs or databases:
          </p>
          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <li>• <strong>Email Scanner:</strong> Applies 10 weighted heuristic rules evaluating sender domain integrity, brand mismatches, social engineering urgency, credential/OTP requests, link structure, shorteners, typosquatting, attachments, and financial lures.</li>
            <li>• <strong>Header Analyzer:</strong> Unfolds raw RFC-5322 headers offline, checking From, Reply-To, Return-Path alignment, Received relay hops, and Authentication-Results outcomes.</li>
            <li>• <strong>Website Scanner:</strong> Parses URL syntax locally without making HTTP requests, auditing protocol, IP hosts, Punycode IDN labels, subdomain chains, and encoded redirect parameters.</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <BookOpen className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>Risk Scoring Methodology (0–100)</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Instead of opaque black-box verdicts, each triggered rule adds transparent points capped at 100 and maps to five standardized classifications:
          </p>
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">0 – 14 · Safe</span>
              <span className="text-slate-500 dark:text-slate-400">No significant risk cues</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="text-cyan-600 dark:text-cyan-400 font-semibold">15 – 34 · Low</span>
              <span className="text-slate-500 dark:text-slate-400">Minor supporting signals</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="text-amber-600 dark:text-amber-400 font-semibold">35 – 59 · Medium</span>
              <span className="text-slate-500 dark:text-slate-400">Suspicious indicators present</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="text-orange-600 dark:text-orange-400 font-semibold">60 – 79 · High</span>
              <span className="text-slate-500 dark:text-slate-400">Strong phishing patterns</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-red-600 dark:text-red-400 font-semibold">80 – 100 · Critical</span>
              <span className="text-slate-500 dark:text-slate-400">Multiple severe spoofing/lure cues</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <Lock className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>Privacy & Static Architecture</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Built with HTML5, Tailwind CSS, TypeScript, React, Lucide icons, and jsPDF for static GitHub Pages hosting. Scan history stored in browser LocalStorage retains only sanitized target summaries (never full email body contents or credentials).
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            <span>Scope & Limitations</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Because PhishGuard runs strictly offline without backend threat feeds or live DNS queries, it cannot verify domain registration age, live TLS certificates, WHOIS ownership, or zero-day malware payloads. Always pair awareness training with enterprise email authentication and endpoint defenses.
          </p>
        </div>
      </div>
    </div>
  );
};
