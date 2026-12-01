import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FileCode2,
  Globe,
  GraduationCap,
  Info,
  LogOut,
  MailSearch,
  PieChart,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  EmailAnalysisResult,
  HeaderAnalysisResult,
  NavSection,
  QuizState,
  SimulationAttempt,
  WebsiteAnalysisResult,
} from '../modules/types';

interface DashboardProps {
  emailScans: EmailAnalysisResult[];
  websiteScans: WebsiteAnalysisResult[];
  headerScans: HeaderAnalysisResult[];
  simulations: Record<string, SimulationAttempt>;
  quiz: QuizState;
  totalQuizQuestions: number;
  isDemoMode: boolean;
  onExitDemoMode: () => void;
  onOpenDemoMode: () => void;
  onNavigate: (section: NavSection) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  emailScans,
  websiteScans,
  headerScans,
  simulations,
  quiz,
  totalQuizQuestions,
  isDemoMode,
  onExitDemoMode,
  onOpenDemoMode,
  onNavigate,
}) => {
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const validEmails = emailScans.filter((e, idx, arr) => {
      if (!isDemoMode && e.isSampleDemo) return false;
      return arr.findIndex((item) => item.id === e.id) === idx;
    });
    const validWebsites = websiteScans.filter((w, idx, arr) => {
      if (!isDemoMode && w.isSampleDemo) return false;
      return arr.findIndex((item) => item.id === w.id) === idx;
    });
    const validHeaders = headerScans.filter((h, idx, arr) => {
      if (!isDemoMode && h.isSampleDemo) return false;
      return arr.findIndex((item) => item.id === h.id) === idx;
    });

    const totalEmails = validEmails.length;
    const phishingEmails = validEmails.filter(
      (e) => e.riskLevel === 'Medium' || e.riskLevel === 'High' || e.riskLevel === 'Critical'
    ).length;
    const safeEmails = validEmails.filter((e) => e.riskLevel === 'Safe' || e.riskLevel === 'Low').length;
    const suspiciousWebsites = validWebsites.filter((w) => w.riskScore >= 15).length;
    const totalScans = validEmails.length + validWebsites.length + validHeaders.length;

    const simulatedDemoAccuracy = 94.2;

    return {
      totalEmails,
      phishingEmails,
      safeEmails,
      suspiciousWebsites,
      totalScans,
      simulatedDemoAccuracy,
    };
  }, [emailScans, websiteScans, headerScans, isDemoMode]);

  // Build Threat Activity chart buckets from actual scan records
  const activityData = useMemo(() => {
    const buckets = [
      { label: 'Safe', emailCount: 0, urlCount: 0, color: '#22C55E' },
      { label: 'Low Risk', emailCount: 0, urlCount: 0, color: '#06B6D4' },
      { label: 'Medium', emailCount: 0, urlCount: 0, color: '#F59E0B' },
      { label: 'High', emailCount: 0, urlCount: 0, color: '#F97316' },
      { label: 'Critical', emailCount: 0, urlCount: 0, color: '#EF4444' },
    ];

    for (const e of emailScans) {
      if (e.riskLevel === 'Safe') buckets[0].emailCount += 1;
      else if (e.riskLevel === 'Low') buckets[1].emailCount += 1;
      else if (e.riskLevel === 'Medium') buckets[2].emailCount += 1;
      else if (e.riskLevel === 'High') buckets[3].emailCount += 1;
      else buckets[4].emailCount += 1;
    }

    for (const w of websiteScans) {
      if (w.riskScore < 15) buckets[0].urlCount += 1;
      else if (w.riskScore < 35) buckets[1].urlCount += 1;
      else if (w.riskScore < 55) buckets[2].urlCount += 1;
      else if (w.riskScore < 75) buckets[3].urlCount += 1;
      else buckets[4].urlCount += 1;
    }

    const maxTotal = Math.max(1, ...buckets.map((b) => b.emailCount + b.urlCount));
    return { buckets, maxTotal };
  }, [emailScans, websiteScans]);

  // Threat Distribution across indicator categories from real analyzed items
  const threatDistribution = useMemo(() => {
    const counts: Record<string, number> = {
      'Domain & Brand Spoofing': 0,
      'Credential Harvesting': 0,
      'URL & Redirect Risks': 0,
      'Social Engineering & Finance': 0,
      'Attachment & Transport': 0,
    };

    const allIndicators = [
      ...emailScans.flatMap((e) => e.indicators),
      ...websiteScans.flatMap((w) => w.indicators),
    ];

    for (const ind of allIndicators) {
      const cat = ind.category.toLowerCase();
      if (cat.includes('brand') || cat.includes('domain') || cat.includes('typosquat') || cat.includes('homograph') || cat.includes('sender')) {
        counts['Domain & Brand Spoofing'] += 1;
      } else if (cat.includes('credential')) {
        counts['Credential Harvesting'] += 1;
      } else if (cat.includes('url') || cat.includes('subdomain') || cat.includes('redirect') || cat.includes('path') || cat.includes('host')) {
        counts['URL & Redirect Risks'] += 1;
      } else if (cat.includes('social') || cat.includes('financial') || cat.includes('linguistic')) {
        counts['Social Engineering & Finance'] += 1;
      } else {
        counts['Attachment & Transport'] += 1;
      }
    }

    const entries = Object.entries(counts).map(([name, value]) => ({ name, value }));
    const total = entries.reduce((acc, item) => acc + item.value, 0);
    return { entries, total };
  }, [emailScans, websiteScans]);

  const recentScans = useMemo(() => {
    const combined = [
      ...emailScans.map((e) => ({
        id: e.id,
        kind: 'Email' as const,
        target: e.sanitizedSummary || `${e.subject} (${e.sender})`,
        score: e.riskScore,
        classification: e.riskLevel,
        timestamp: e.timestamp,
        isSampleDemo: Boolean(e.isSampleDemo),
        section: 'email-scanner' as NavSection,
      })),
      ...websiteScans.map((w) => ({
        id: w.id,
        kind: 'Website' as const,
        target: w.rawUrl,
        score: w.riskScore,
        classification: w.status,
        timestamp: w.timestamp,
        isSampleDemo: Boolean(w.isSampleDemo),
        section: 'website-scanner' as NavSection,
      })),
      ...headerScans.map((h) => ({
        id: h.id,
        kind: 'Header' as const,
        target: `From: ${h.fromAddress}`,
        score: h.riskScore,
        classification: h.riskLevel,
        timestamp: h.timestamp,
        isSampleDemo: Boolean(h.isSampleDemo),
        section: 'header-analyzer' as NavSection,
      })),
    ];

    return combined
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 7);
  }, [emailScans, websiteScans, headerScans]);

  const simsCompleted = Object.keys(simulations).length;
  const simPercent = Math.round((simsCompleted / 3) * 100);
  const quizAnsweredCount = Object.keys(quiz.answers).length;
  const quizPercent = quiz.submitted
    ? Math.round((quiz.score / totalQuizQuestions) * 100)
    : Math.round((quizAnsweredCount / totalQuizQuestions) * 100);

  return (
    <div className="relative space-y-6">
      {/* Subtle Main Dashboard Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 lg:left-64 z-0 overflow-hidden"
      >
        <img
          src="./assets/aistudio/image_783f3a40.png"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-[0.07] dark:opacity-[0.16]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50/75 via-slate-50/85 to-slate-50/95 dark:from-[#080D1A]/70 dark:via-[#080D1A]/85 dark:to-[#080D1A]/95" />
      </div>

      {/* Main Dashboard Hero Banner with Background Image */}
      <div className="relative z-10 overflow-hidden rounded-xl border border-slate-300/70 dark:border-cyan-500/30 bg-[#080D1A] min-h-[220px] flex items-center">
        <img
          src="./assets/aistudio/image_783f3a40.png"
          alt="Digital world map with glowing cybersecurity shield and padlock"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#070B16]/95 via-[#091226]/82 to-[#091226]/35"
        />

        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-300">
              {isDemoMode ? (
                <span>DEMO MODE – SAMPLE DATA</span>
              ) : (
                <span>PhishGuard · Detect Threats. Simulate Attacks. Stay Protected.</span>
              )}
              <span aria-hidden="true">·</span>
              <span>Browser-Local Heuristic Engine</span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              {!isDemoMode && metrics.totalScans === 0
                ? 'Welcome to PhishGuard'
                : 'Detect Threats. Simulate Attacks. Stay Protected.'}
            </h1>
            <p className="mt-2 text-sm text-slate-200/90 leading-relaxed">
              {!isDemoMode && metrics.totalScans === 0
                ? 'Your security dashboard is ready. Start analyzing emails and websites to monitor potential threats.'
                : 'Analyze suspicious emails and URLs using client-side rule engines, practice spotting lures in sandboxed attack simulations, and track awareness progress with zero external data transmission.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isDemoMode ? (
              <button
                type="button"
                onClick={onExitDemoMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-amber-400/70 bg-amber-500/20 backdrop-blur-md text-amber-200 hover:bg-amber-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit Demo
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenDemoMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-cyan-400/60 bg-cyan-500/20 backdrop-blur-md text-cyan-200 hover:bg-cyan-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Demo
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('email-scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MailSearch className="w-4 h-4" />
              Scan an Email
            </button>
            <button
              type="button"
              onClick={() => onNavigate('website-scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-500/60 bg-slate-900/75 backdrop-blur-md text-slate-100 hover:bg-slate-800/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              Scan a Website
            </button>
          </div>
        </div>
      </div>

      {/* 5 Primary KPI Cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Emails Analyzed</span>
            <MailSearch className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {metrics.totalEmails}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {isDemoMode ? 'Sample demo dataset' : 'Live browser session'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Phishing Emails Detected</span>
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-red-600 dark:text-red-400">
            {metrics.phishingEmails}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Medium, High, or Critical risk
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Safe Emails</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {metrics.safeEmails}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Low or Safe heuristic score
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Suspicious Websites Detected</span>
            <Globe className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {metrics.suspiciousWebsites}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Out of {websiteScans.length} URL scans
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Detection Accuracy</span>
            <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          {isDemoMode ? (
            <>
              <div className="mt-3 font-mono text-3xl font-bold tabular-nums text-cyan-600 dark:text-cyan-400">
                {metrics.simulatedDemoAccuracy}%
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Simulated demo metric (not a real-world benchmark)
              </div>
            </>
          ) : (
            <>
              <div className="mt-3 text-xl font-bold text-slate-700 dark:text-slate-200">
                Not enough data
              </div>
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Available once a valid labelled evaluation dataset is present
              </div>
            </>
          )}
        </div>
      </div>

      {/* Charts Row: Threat Activity + Threat Distribution */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Threat Activity Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Threat Activity by Severity Tier
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Email and URL inspections grouped by heuristic score tier
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
                Emails
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
                Websites
              </span>
            </div>
          </div>

          {emailScans.length === 0 && websiteScans.length === 0 ? (
            <div className="my-4 text-center py-10 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              <Activity className="w-8 h-8 mx-auto text-blue-600 dark:text-cyan-400 opacity-75" />
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                No scan activity yet.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Run your first email or URL inspection to populate severity tier activity charts.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('email-scanner')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <MailSearch className="w-3.5 h-3.5" />
                  Scan an Email
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('website-scanner')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Scan a Website
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 560 220" className="w-full h-56 min-w-[420px]" role="img" aria-label="Threat activity bar chart">
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = 175 - ratio * 140;
                  const val = Math.round(activityData.maxTotal * ratio);
                  return (
                    <g key={idx}>
                      <line
                        x1="40"
                        y1={y}
                        x2="540"
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x="30"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {activityData.buckets.map((bucket, idx) => {
                  const groupX = 72 + idx * 94;
                  const emailHeight = (bucket.emailCount / activityData.maxTotal) * 140;
                  const urlHeight = (bucket.urlCount / activityData.maxTotal) * 140;
                  const isHovered = hoveredBarIndex === idx;

                  return (
                    <g
                      key={bucket.label}
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                      className="cursor-pointer"
                    >
                      {isHovered && (
                        <rect
                          x={groupX - 10}
                          y="24"
                          width="72"
                          height="160"
                          rx="6"
                          className="fill-slate-100 dark:fill-slate-800/40"
                        />
                      )}
                      {/* Email bar */}
                      <rect
                        x={groupX}
                        y={175 - emailHeight}
                        width="22"
                        height={Math.max(2, emailHeight)}
                        rx="3"
                        className="fill-blue-600 transition-opacity"
                        opacity={emailHeight === 0 ? 0.2 : 1}
                      />
                      {/* URL bar */}
                      <rect
                        x={groupX + 28}
                        y={175 - urlHeight}
                        width="22"
                        height={Math.max(2, urlHeight)}
                        rx="3"
                        className="fill-cyan-500 transition-opacity"
                        opacity={urlHeight === 0 ? 0.2 : 1}
                      />

                      {/* Value labels */}
                      <text
                        x={groupX + 11}
                        y={169 - emailHeight}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                      >
                        {bucket.emailCount}
                      </text>
                      <text
                        x={groupX + 39}
                        y={169 - urlHeight}
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                      >
                        {bucket.urlCount}
                      </text>

                      {/* X Axis label */}
                      <text
                        x={groupX + 25}
                        y="198"
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-400 text-[11px] font-medium"
                      >
                        {bucket.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Phishing Threat Distribution */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Phishing Threat Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Heuristic indicators triggered across analyzed emails and URLs
            </p>
          </div>

          {threatDistribution.total === 0 ? (
            <div className="my-6 text-center py-8 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              <PieChart className="w-8 h-8 mx-auto text-blue-600 dark:text-cyan-400 opacity-75" />
              <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Threat distribution will appear after your first scan.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('email-scanner')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  <MailSearch className="w-3.5 h-3.5" />
                  Scan an Email
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('website-scanner')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Scan a Website
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5">
              {threatDistribution.entries.map((item, idx) => {
                const pct = Math.round((item.value / threatDistribution.total) * 100);
                const barColors = [
                  'bg-red-500',
                  'bg-amber-500',
                  'bg-cyan-500',
                  'bg-blue-600',
                  'bg-indigo-500',
                ];
                return (
                  <div key={item.name}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {item.name}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {item.value} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColors[idx % barColors.length]} transition-all duration-300`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total signals logged</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {threatDistribution.total}
            </span>
          </div>
        </div>
      </div>

      {/* Awareness Progress & Quick Access */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Security Awareness Progress
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track interactive attack simulations and knowledge quiz completion
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Attack Simulation Scenarios
                </span>
                <span className="font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                  {simsCompleted} / 3 completed ({simPercent}%)
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                  style={{ width: `${simPercent}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('attack-simulation')}
                className="mt-2.5 text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {simsCompleted === 3 ? 'Review Attack Simulations' : 'Continue Attack Simulations'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Cybersecurity Awareness Quiz
                </span>
                <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                  {quiz.submitted
                    ? `Score: ${quiz.score} / ${totalQuizQuestions} (${quizPercent}%)`
                    : `${quizAnsweredCount} / ${totalQuizQuestions} answered`}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${quizPercent}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('awareness-quiz')}
                className="mt-2.5 text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                {quiz.submitted ? 'Review Quiz Answers' : 'Take Awareness Quiz'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Access Grid */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
            Quick Module Access
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Launch any inspection tool, simulation lab, or reporting module directly
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[
              {
                section: 'email-scanner' as NavSection,
                title: 'Email Scanner',
                desc: '10-rule heuristic email check',
                icon: MailSearch,
              },
              {
                section: 'header-analyzer' as NavSection,
                title: 'Header Analyzer',
                desc: 'SPF, DKIM & Reply-To audit',
                icon: FileCode2,
              },
              {
                section: 'website-scanner' as NavSection,
                title: 'Website Scanner',
                desc: 'Local URL structure audit',
                icon: Globe,
              },
              {
                section: 'attack-simulation' as NavSection,
                title: 'Attack Simulation',
                desc: '3 interactive phishing labs',
                icon: Target,
              },
              {
                section: 'awareness-quiz' as NavSection,
                title: 'Awareness Quiz',
                desc: '22-question randomized test',
                icon: GraduationCap,
              },
              {
                section: 'learning-center' as NavSection,
                title: 'Learning Center',
                desc: '12 security threat guides',
                icon: BookOpen,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => onNavigate(item.section)}
                  className="group text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 hover:border-blue-500/60 dark:hover:border-cyan-500/60 hover:bg-blue-50/40 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-blue-600 dark:text-cyan-400" />
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <div className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Security Scans Table */}
      <div className="relative z-10 rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-[#111A2E]/88 backdrop-blur-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Recent Security Scans
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Combined feed of recent email and website inspections
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('security-reports')}
            className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline self-start sm:self-auto cursor-pointer"
          >
            Open Full Reports
          </button>
        </div>

        {recentScans.length === 0 ? (
          <div className="p-10 text-center">
            <MailSearch className="w-9 h-9 mx-auto text-blue-600 dark:text-cyan-400 opacity-75" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              You haven&apos;t analyzed any emails or websites yet.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Start a scan or enter Demo Mode to view sample inspection history.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('email-scanner')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                <MailSearch className="w-3.5 h-3.5" />
                Scan an Email
              </button>
              <button
                type="button"
                onClick={() => onNavigate('website-scanner')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                Scan a Website
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                  <th className="py-3 px-6">Module</th>
                  <th className="py-3 px-4">Target Inspected</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-right">Risk Score</th>
                  <th className="py-3 px-6">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-sm">
                {recentScans.map((row) => {
                  const isHigh = row.score >= 60;
                  const isMed = row.score >= 15 && row.score < 60;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => onNavigate(row.section)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-6 whitespace-nowrap font-medium text-slate-800 dark:text-slate-200">
                        {row.kind}
                      </td>
                      <td className="py-3 px-4 max-w-md truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                        {row.target}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                        {row.isSampleDemo ? 'Sample Demo' : 'Your Scan'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                        {row.score}/100
                      </td>
                      <td className="py-3 px-6 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                            isHigh
                              ? 'text-red-600 dark:text-red-400'
                              : isMed
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {isHigh ? (
                            <AlertTriangle className="w-3.5 h-3.5" />
                          ) : isMed ? (
                            <Info className="w-3.5 h-3.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {row.classification}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
