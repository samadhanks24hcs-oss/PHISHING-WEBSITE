import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  FileBarChart2,
  FileCode2,
  Globe,
  GraduationCap,
  Info,
  LayoutDashboard,
  LogOut,
  MailSearch,
  Menu,
  Moon,
  Settings as SettingsIcon,
  Shield,
  Sparkles,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { AboutPhishGuard } from './components/AboutPhishGuard';
import { AttackSimulation } from './components/AttackSimulation';
import { AwarenessQuiz } from './components/AwarenessQuiz';
import { Dashboard } from './components/Dashboard';
import { DemoLaunchRequest, DemoModeModal } from './components/DemoModeModal';
import { EmailScanner } from './components/EmailScanner';
import { HeaderAnalyzer } from './components/HeaderAnalyzer';
import { LearningCenter } from './components/LearningCenter';
import { SecurityReports } from './components/SecurityReports';
import { Settings } from './components/Settings';
import { WebsiteScanner } from './components/WebsiteScanner';
import { QUIZ_QUESTIONS } from './modules/quiz';
import {
  clearQuizStorage,
  clearSessionScanData,
  createInitialQuizState,
  createSampleQuizState,
  loadQuizState,
  loadSettings,
  loadSimulationAttempts,
  loadUserEmailScans,
  loadUserHeaderScans,
  loadUserWebsiteScans,
  runOneTimeStorageMigration,
  SAMPLE_EMAIL_SCANS,
  SAMPLE_HEADER_SCANS,
  SAMPLE_SIMULATIONS,
  SAMPLE_WEBSITE_SCANS,
  saveQuizState,
  saveSettings,
  saveSimulationAttempts,
  saveUserEmailScans,
  saveUserHeaderScans,
  saveUserWebsiteScans,
} from './modules/storage';
import {
  AppSettings,
  EmailAnalysisResult,
  HeaderAnalysisResult,
  NavSection,
  QuizState,
  SimulationAttempt,
  WebsiteAnalysisResult,
} from './modules/types';

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'email-scanner', label: 'Email Scanner', icon: MailSearch },
  { id: 'header-analyzer', label: 'Header Analyzer', icon: FileCode2 },
  { id: 'website-scanner', label: 'Website Scanner', icon: Globe },
  { id: 'attack-simulation', label: 'Attack Simulation', icon: Target },
  { id: 'awareness-quiz', label: 'Awareness Quiz', icon: GraduationCap },
  { id: 'learning-center', label: 'Learning Center', icon: BookOpen },
  { id: 'security-reports', label: 'Security Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'about', label: 'About PhishGuard', icon: Info },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const [emailDemoTrigger, setEmailDemoTrigger] = useState<{ presetId: string; nonce: number } | null>(null);
  const [websiteDemoTrigger, setWebsiteDemoTrigger] = useState<{ presetId: string; nonce: number } | null>(null);
  const [headerDemoTrigger, setHeaderDemoTrigger] = useState<{ presetId: string; nonce: number } | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
    runOneTimeStorageMigration();
    return loadSettings();
  });

  // Live Mode State (persisted to browser LocalStorage)
  const [userEmailScans, setUserEmailScans] = useState<EmailAnalysisResult[]>(() =>
    loadUserEmailScans()
  );
  const [userWebsiteScans, setUserWebsiteScans] = useState<WebsiteAnalysisResult[]>(() =>
    loadUserWebsiteScans()
  );
  const [userHeaderScans, setUserHeaderScans] = useState<HeaderAnalysisResult[]>(() =>
    loadUserHeaderScans()
  );
  const [simulations, setSimulations] = useState<Record<string, SimulationAttempt>>(() =>
    loadSimulationAttempts()
  );
  const [quiz, setQuiz] = useState<QuizState>(() => loadQuizState());

  // Demo Mode State (isolated in-memory sandbox, never persisted to Live Mode LocalStorage)
  const [demoEmailScans, setDemoEmailScans] = useState<EmailAnalysisResult[]>(() => [
    ...SAMPLE_EMAIL_SCANS,
  ]);
  const [demoWebsiteScans, setDemoWebsiteScans] = useState<WebsiteAnalysisResult[]>(() => [
    ...SAMPLE_WEBSITE_SCANS,
  ]);
  const [demoHeaderScans, setDemoHeaderScans] = useState<HeaderAnalysisResult[]>(() => [
    ...SAMPLE_HEADER_SCANS,
  ]);
  const [demoSimulations, setDemoSimulations] = useState<Record<string, SimulationAttempt>>(() => ({
    ...SAMPLE_SIMULATIONS,
  }));
  const [demoQuiz, setDemoQuiz] = useState<QuizState>(() => createSampleQuizState());

  // Sync theme to DOM and LocalStorage immediately when changed
  const updateTheme = (theme: 'dark' | 'light') => {
    setSettings((prev) => {
      const next = { ...prev, theme };
      saveSettings(next);
      return next;
    });
  };

  // Ensure initial theme class is applied on first mount
  React.useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const activeEmailScans = isDemoMode ? demoEmailScans : userEmailScans;
  const activeWebsiteScans = isDemoMode ? demoWebsiteScans : userWebsiteScans;
  const activeHeaderScans = isDemoMode ? demoHeaderScans : userHeaderScans;
  const activeSimulations = isDemoMode ? demoSimulations : simulations;
  const activeQuiz = isDemoMode ? demoQuiz : quiz;

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetDemoDatasets = () => {
    setDemoEmailScans([...SAMPLE_EMAIL_SCANS]);
    setDemoWebsiteScans([...SAMPLE_WEBSITE_SCANS]);
    setDemoHeaderScans([...SAMPLE_HEADER_SCANS]);
    setDemoSimulations({ ...SAMPLE_SIMULATIONS });
    setDemoQuiz(createSampleQuizState());
  };

  const handleEnterDemoMode = (targetSection?: NavSection) => {
    if (!isDemoMode) {
      resetDemoDatasets();
    }
    setIsDemoMode(true);
    if (targetSection) {
      handleNavigate(targetSection);
    }
  };

  const handleExitDemoMode = () => {
    setIsDemoMode(false);
    setEmailDemoTrigger(null);
    setWebsiteDemoTrigger(null);
    setHeaderDemoTrigger(null);
  };

  const handleLaunchDemo = (req: DemoLaunchRequest) => {
    if (!isDemoMode) {
      resetDemoDatasets();
    }
    setIsDemoMode(true);
    const nonce = Date.now();
    if (req.section === 'email-scanner' && req.presetId) {
      setEmailDemoTrigger({ presetId: req.presetId, nonce });
    } else if (req.section === 'website-scanner' && req.presetId) {
      setWebsiteDemoTrigger({ presetId: req.presetId, nonce });
    } else if (req.section === 'header-analyzer' && req.presetId) {
      setHeaderDemoTrigger({ presetId: req.presetId, nonce });
    }
    handleNavigate(req.section);
  };

  const handleEmailScanComplete = (result: EmailAnalysisResult) => {
    if (isDemoMode || result.isSampleDemo) {
      setDemoEmailScans((prev) => {
        if (prev.some((item) => item.id === result.id)) return prev;
        if (
          result.isSampleDemo &&
          prev.some((item) => item.sanitizedSummary === result.sanitizedSummary && item.riskScore === result.riskScore)
        ) {
          return prev;
        }
        return [{ ...result, isSampleDemo: true }, ...prev];
      });
      return;
    }

    setUserEmailScans((prev) => {
      if (prev.some((item) => item.id === result.id)) return prev;
      const next = [{ ...result, isSampleDemo: false }, ...prev];
      saveUserEmailScans(next);
      return next;
    });
  };

  const handleWebsiteScanComplete = (result: WebsiteAnalysisResult) => {
    if (isDemoMode || result.isSampleDemo) {
      setDemoWebsiteScans((prev) => {
        if (prev.some((item) => item.id === result.id)) return prev;
        if (
          result.isSampleDemo &&
          prev.some((item) => item.rawUrl === result.rawUrl && item.riskScore === result.riskScore)
        ) {
          return prev;
        }
        return [{ ...result, isSampleDemo: true }, ...prev];
      });
      return;
    }

    setUserWebsiteScans((prev) => {
      if (prev.some((item) => item.id === result.id)) return prev;
      const next = [{ ...result, isSampleDemo: false }, ...prev];
      saveUserWebsiteScans(next);
      return next;
    });
  };

  const handleHeaderScanComplete = (result: HeaderAnalysisResult) => {
    if (isDemoMode || result.isSampleDemo) {
      setDemoHeaderScans((prev) => {
        if (prev.some((item) => item.id === result.id)) return prev;
        if (
          result.isSampleDemo &&
          prev.some((item) => item.fromAddress === result.fromAddress && item.riskScore === result.riskScore)
        ) {
          return prev;
        }
        return [{ ...result, isSampleDemo: true }, ...prev];
      });
      return;
    }

    setUserHeaderScans((prev) => {
      if (prev.some((item) => item.id === result.id)) return prev;
      const next = [{ ...result, isSampleDemo: false }, ...prev];
      saveUserHeaderScans(next);
      return next;
    });
  };

  const handleCompleteSimulation = (attempt: SimulationAttempt) => {
    if (isDemoMode) {
      setDemoSimulations((prev) => {
        const existing = prev[attempt.scenarioId];
        const nextAttempt =
          existing && existing.score > attempt.score ? existing : attempt;
        return { ...prev, [attempt.scenarioId]: nextAttempt };
      });
      return;
    }

    setSimulations((prev) => {
      const existing = prev[attempt.scenarioId];
      const nextAttempt =
        existing && existing.score > attempt.score ? existing : attempt;
      const next = { ...prev, [attempt.scenarioId]: nextAttempt };
      saveSimulationAttempts(next);
      return next;
    });
  };

  const handleUpdateQuiz = (next: QuizState) => {
    if (isDemoMode) {
      setDemoQuiz(next);
      return;
    }
    setQuiz(next);
    saveQuizState(next);
  };

  const handleClearSessionData = () => {
    clearSessionScanData();
    setUserEmailScans([]);
    setUserWebsiteScans([]);
    setUserHeaderScans([]);
    setSimulations({});
  };

  const handleResetQuiz = () => {
    if (isDemoMode) {
      setDemoQuiz(createInitialQuizState());
      return;
    }
    clearQuizStorage();
    const fresh = createInitialQuizState();
    saveQuizState(fresh);
    setQuiz(fresh);
  };

  const handleToggleTheme = () => {
    updateTheme(settings.theme === 'dark' ? 'light' : 'dark');
  };

  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-[#F8FAFC] pg-surface-grid">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        aria-label="Primary Sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-[#0B1222] border-r border-slate-200 dark:border-slate-800/90 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (activeSection !== 'dashboard') {
                handleNavigate('dashboard');
              }
            }}
            aria-label="Go to PhishGuard Dashboard"
            className="group flex-1 flex items-center gap-2.5 text-left px-2 py-1.5 rounded-lg hover:bg-slate-100/90 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-600/30 group-hover:bg-blue-500 transition-colors shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors whitespace-nowrap">
              PhishGuard
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/90 text-xs space-y-2">
          <div className="font-semibold text-slate-700 dark:text-slate-300">
            {isDemoMode ? 'Demo Training Progress' : 'Training Progress'}
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>Simulations</span>
            <span>{Object.keys(activeSimulations).length} / 3</span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>Awareness Quiz</span>
            <span>
              {activeQuiz.submitted
                ? `${activeQuiz.score}/${QUIZ_QUESTIONS.length}`
                : `${Object.keys(activeQuiz.answers).length}/${QUIZ_QUESTIONS.length}`}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-white/90 dark:bg-[#080D1A]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">PhishGuard</span>
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isDemoMode ? (
              <button
                type="button"
                onClick={handleExitDemoMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/60 bg-amber-500/15 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Exit Demo</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/10 text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explore Demo</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#111A2E] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden md:inline">Dark Mode</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('security-reports')}
              className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Reports
            </button>
          </div>
        </header>

        {/* Persistent Demo Mode Indicator Banner */}
        {isDemoMode && (
          <div
            role="status"
            className="relative z-20 px-4 sm:px-6 lg:px-8 py-2.5 bg-amber-500/15 dark:bg-amber-500/15 border-b border-amber-500/40 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>DEMO MODE – SAMPLE DATA</span>
              <span className="font-normal text-amber-800 dark:text-amber-300/90 hidden md:inline">
                Viewing isolated demonstration records. Your Live Mode scan history and metrics are unaffected.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="px-3 py-1 text-xs font-medium rounded-md border border-amber-500/50 text-amber-900 dark:text-amber-200 hover:bg-amber-500/20 transition-colors whitespace-nowrap cursor-pointer"
              >
                Demo Scenarios
              </button>
              <button
                type="button"
                onClick={handleExitDemoMode}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md bg-amber-600 hover:bg-amber-700 text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Return to Live Mode
              </button>
            </div>
          </div>
        )}

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <Dashboard
              emailScans={activeEmailScans}
              websiteScans={activeWebsiteScans}
              headerScans={activeHeaderScans}
              simulations={activeSimulations}
              quiz={activeQuiz}
              totalQuizQuestions={QUIZ_QUESTIONS.length}
              isDemoMode={isDemoMode}
              onExitDemoMode={handleExitDemoMode}
              onOpenDemoMode={() => setDemoModalOpen(true)}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'email-scanner' && (
            <EmailScanner
              isDemoMode={isDemoMode}
              onScanComplete={handleEmailScanComplete}
              demoTrigger={emailDemoTrigger}
            />
          )}

          {activeSection === 'header-analyzer' && (
            <HeaderAnalyzer
              isDemoMode={isDemoMode}
              onScanComplete={handleHeaderScanComplete}
              demoTrigger={headerDemoTrigger}
            />
          )}

          {activeSection === 'website-scanner' && (
            <WebsiteScanner
              isDemoMode={isDemoMode}
              onScanComplete={handleWebsiteScanComplete}
              demoTrigger={websiteDemoTrigger}
            />
          )}

          {activeSection === 'attack-simulation' && (
            <AttackSimulation
              attempts={activeSimulations}
              onCompleteAttempt={handleCompleteSimulation}
            />
          )}

          {activeSection === 'awareness-quiz' && (
            <AwarenessQuiz quizState={activeQuiz} onUpdateQuiz={handleUpdateQuiz} />
          )}

          {activeSection === 'learning-center' && <LearningCenter />}

          {activeSection === 'security-reports' && (
            <SecurityReports
              emailScans={activeEmailScans}
              websiteScans={activeWebsiteScans}
              headerScans={activeHeaderScans}
              simulations={activeSimulations}
              quiz={activeQuiz}
              totalQuizQuestions={QUIZ_QUESTIONS.length}
              isDemoMode={isDemoMode}
              onEnterDemoMode={() => handleEnterDemoMode()}
              onExitDemoMode={handleExitDemoMode}
              onClearSessionData={handleClearSessionData}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'settings' && (
            <Settings
              settings={settings}
              isDemoMode={isDemoMode}
              onChangeTheme={updateTheme}
              onEnterDemoMode={() => handleEnterDemoMode('dashboard')}
              onExitDemoMode={handleExitDemoMode}
              onClearSessionData={handleClearSessionData}
              onResetQuiz={handleResetQuiz}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'about' && <AboutPhishGuard />}
        </main>

        <footer className="relative z-10 px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>
            PhishGuard — Educational Phishing Simulation & Heuristic Detection Platform
          </span>
          <span>
            100% Client-Side Browser Execution · No External Servers or Databases
          </span>
        </footer>
      </div>

      <DemoModeModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        onLaunchDemo={handleLaunchDemo}
      />
    </div>
  );
}
