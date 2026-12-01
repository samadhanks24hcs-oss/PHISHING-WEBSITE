import React, { useState } from 'react';
import { ArrowUpRight, LogOut, Moon, RotateCcw, Shield, Sparkles, Sun, Trash2 } from 'lucide-react';
import { AppSettings, NavSection } from '../modules/types';

interface SettingsProps {
  settings: AppSettings;
  isDemoMode: boolean;
  onChangeTheme: (theme: 'dark' | 'light') => void;
  onEnterDemoMode: () => void;
  onExitDemoMode: () => void;
  onClearSessionData: () => void;
  onResetQuiz: () => void;
  onNavigate: (section: NavSection) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  settings,
  isDemoMode,
  onChangeTheme,
  onEnterDemoMode,
  onExitDemoMode,
  onClearSessionData,
  onResetQuiz,
  onNavigate,
}) => {
  const [sessionStatus, setSessionStatus] = useState<string>('');
  const [quizStatus, setQuizStatus] = useState<string>('');

  const handleClearSession = () => {
    onClearSessionData();
    setSessionStatus('All local scan history and simulation attempts have been cleared.');
  };

  const handleResetQuiz = () => {
    onResetQuiz();
    setQuizStatus('Awareness quiz answers, score, and randomized order have been reset.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Platform Settings & Project Information
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Customize theme preferences, manage local browser storage, and review PhishGuard’s technical scope.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('about')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>About PhishGuard</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Controls Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] divide-y divide-slate-200 dark:divide-slate-800">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Dark / Light Theme Toggle
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Saved locally in your browser so your preferred theme persists across visits.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark Mode
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light Mode
            </button>
          </div>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Application Mode (Live vs. Demo)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Demo Mode loads isolated sample scan records, analytics, and reports without altering your Live Mode browser storage.
            </p>
          </div>
          {isDemoMode ? (
            <button
              type="button"
              onClick={onExitDemoMode}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Exit Demo (Return to Live Mode)
            </button>
          ) : (
            <button
              type="button"
              onClick={onEnterDemoMode}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-cyan-500/50 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Enter Demo Mode
            </button>
          )}
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Clear Local Application Data
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Remove all email scans, website scans, header scans, and simulation attempts saved in browser storage.
            </p>
            {sessionStatus && (
              <p className="mt-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {sessionStatus}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleClearSession}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-red-300 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Local Data
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Reset Quiz Progress
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Clear your saved answers and final score in the 22-question Cybersecurity Awareness Quiz.
            </p>
            {quizStatus && (
              <p className="mt-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {quizStatus}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleResetQuiz}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Quiz Progress
          </button>
        </div>
      </div>

      {/* Application Info, Stack, Objective, Limitations & Disclaimer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-50">
            <Shield className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>Application Info & Technology Stack</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Project Objective:</strong> Provide an interactive, privacy-safe educational platform that demonstrates phishing attack mechanics, inspects suspicious emails, headers, and URLs locally, and trains users through sandboxed simulations and quizzes.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Technology Stack:</strong> HTML5, Tailwind CSS, TypeScript, React, Lucide Icons, jsPDF (client-side PDF generation), and browser LocalStorage—compiled to static files for GitHub Pages with zero backend servers or databases.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
            Project Limitations & Educational Disclaimer
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Limitations:</strong> Local JavaScript heuristics cannot query live DNS/WHOIS records, verify cryptographic DKIM signatures against domain public keys, inspect live web page DOMs, or replace real-time threat intelligence feeds.
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <strong>Educational Disclaimer:</strong> PhishGuard is strictly an educational awareness and heuristic demonstration tool. Never rely on local scoring alone for enterprise incident response.
          </p>
        </div>
      </div>
    </div>
  );
};
