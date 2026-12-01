import React, { useMemo, useState } from 'react';
import {
  Download,
  FileBarChart2,
  FileText,
  Globe,
  LogOut,
  MailSearch,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  exportFullSecurityReportPdf,
  exportSecurityReportCsv,
} from '../modules/reportExport';
import {
  EmailAnalysisResult,
  HeaderAnalysisResult,
  NavSection,
  QuizState,
  SimulationAttempt,
  WebsiteAnalysisResult,
} from '../modules/types';

interface SecurityReportsProps {
  emailScans: EmailAnalysisResult[];
  websiteScans: WebsiteAnalysisResult[];
  headerScans: HeaderAnalysisResult[];
  simulations: Record<string, SimulationAttempt>;
  quiz: QuizState;
  totalQuizQuestions: number;
  isDemoMode: boolean;
  onEnterDemoMode: () => void;
  onExitDemoMode: () => void;
  onClearSessionData: () => void;
  onNavigate: (section: NavSection) => void;
}

type HistoryFilter = 'all' | 'email' | 'website' | 'header';

export const SecurityReports: React.FC<SecurityReportsProps> = ({
  emailScans,
  websiteScans,
  headerScans,
  simulations,
  quiz,
  totalQuizQuestions,
  isDemoMode,
  onEnterDemoMode,
  onExitDemoMode,
  onClearSessionData,
  onNavigate,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  const summary = useMemo(() => {
    const totalScans = emailScans.length + websiteScans.length + headerScans.length;
    const safeScans =
      emailScans.filter((e) => e.riskLevel === 'Safe').length +
      websiteScans.filter((w) => w.riskLevel === 'Safe').length +
      headerScans.filter((h) => h.riskLevel === 'Safe').length;
    const suspiciousScans =
      emailScans.filter((e) => e.riskLevel === 'Low' || e.riskLevel === 'Medium').length +
      websiteScans.filter((w) => w.riskLevel === 'Low' || w.riskLevel === 'Medium').length +
      headerScans.filter((h) => h.riskLevel === 'Low' || h.riskLevel === 'Medium').length;
    const highRiskScans =
      emailScans.filter((e) => e.riskLevel === 'High' || e.riskLevel === 'Critical').length +
      websiteScans.filter((w) => w.riskLevel === 'High' || w.riskLevel === 'Critical').length +
      headerScans.filter((h) => h.riskLevel === 'High' || h.riskLevel === 'Critical').length;

    const safeEmails = emailScans.filter((e) => e.riskLevel === 'Safe').length;
    const suspiciousEmails = emailScans.filter(
      (e) => e.riskLevel === 'Low' || e.riskLevel === 'Medium'
    ).length;
    const highRiskEmails = emailScans.filter(
      (e) => e.riskLevel === 'High' || e.riskLevel === 'Critical'
    ).length;

    const safeWebsites = websiteScans.filter((w) => w.riskScore < 15).length;
    const cautionWebsites = websiteScans.filter((w) => w.riskScore >= 15 && w.riskScore < 60).length;
    const highRiskWebsites = websiteScans.filter((w) => w.riskScore >= 60).length;

    const simAttempts = Object.values(simulations);
    const avgSimScore =
      simAttempts.length > 0
        ? Math.round(simAttempts.reduce((acc, s) => acc + s.score, 0) / simAttempts.length)
        : 0;

    const quizPct = quiz.submitted ? Math.round((quiz.score / totalQuizQuestions) * 100) : 0;

    return {
      totalScans,
      safeScans,
      suspiciousScans,
      highRiskScans,
      safeEmails,
      suspiciousEmails,
      highRiskEmails,
      safeWebsites,
      cautionWebsites,
      highRiskWebsites,
      simAttempts,
      avgSimScore,
      quizPct,
    };
  }, [emailScans, websiteScans, headerScans, simulations, quiz, totalQuizQuestions]);

  const unifiedHistory = useMemo(() => {
    const rows = [
      ...emailScans.map((e) => ({
        id: e.id,
        kind: 'email' as const,
        typeLabel: 'Email Scan',
        timestamp: e.timestamp,
        inputSummary: e.sanitizedSummary || `${e.subject} (${e.sender})`,
        score: e.riskScore,
        classification: e.riskLevel,
        isSampleDemo: Boolean(e.isSampleDemo),
      })),
      ...websiteScans.map((w) => ({
        id: w.id,
        kind: 'website' as const,
        typeLabel: 'Website Scan',
        timestamp: w.timestamp,
        inputSummary: w.rawUrl,
        score: w.riskScore,
        classification: w.riskLevel,
        isSampleDemo: Boolean(w.isSampleDemo),
      })),
      ...headerScans.map((h) => ({
        id: h.id,
        kind: 'header' as const,
        typeLabel: 'Header Scan',
        timestamp: h.timestamp,
        inputSummary: `From: ${h.fromAddress}`,
        score: h.riskScore,
        classification: h.riskLevel,
        isSampleDemo: Boolean(h.isSampleDemo),
      })),
    ];

    return rows
      .filter((r) => (historyFilter === 'all' ? true : r.kind === historyFilter))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [emailScans, websiteScans, headerScans, historyFilter]);

  const handleExportCsv = () => {
    exportSecurityReportCsv({
      emailScans,
      websiteScans,
      headerScans,
      simulations,
      quiz,
      totalQuizQuestions,
      isDemoMode,
    });
  };

  const handleExportPdf = () => {
    exportFullSecurityReportPdf({
      emailScans,
      websiteScans,
      headerScans,
      simulations,
      quiz,
      totalQuizQuestions,
      isDemoMode,
    });
  };

  const emailMax = Math.max(
    1,
    summary.safeEmails,
    summary.suspiciousEmails,
    summary.highRiskEmails
  );
  const urlMax = Math.max(
    1,
    summary.safeWebsites,
    summary.cautionWebsites,
    summary.highRiskWebsites
  );

  return (
    <div className="space-y-6">
      {/* Header + Actions */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Scan History, Analytics & Reports
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {isDemoMode
                ? 'DEMO MODE – SAMPLE DATA: Reviewing example security reports and preloaded scan analytics.'
                : 'Unified sanitized scan log and live training analytics across email, URL, and header inspections.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isDemoMode ? (
              <button
                type="button"
                onClick={onExitDemoMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit Demo
              </button>
            ) : (
              <button
                type="button"
                onClick={onEnterDemoMode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-cyan-500/50 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Demo
              </button>
            )}

            {!isDemoMode && (
              !confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-red-300 dark:border-red-900/60 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear History
                </button>
              ) : (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearSessionData();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Download PDF Report
            </button>
          </div>
        </div>
      </div>

      {/* Summary Metric Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          { label: 'Total Scans', value: summary.totalScans },
          { label: 'Safe Scans', value: summary.safeScans },
          { label: 'Suspicious Scans', value: summary.suspiciousScans },
          { label: 'High-Risk Scans', value: summary.highRiskScans },
          {
            label: 'Quiz Performance',
            value: quiz.submitted ? `${summary.quizPct}%` : 'Pending',
          },
          {
            label: 'Simulation Avg',
            value: summary.simAttempts.length > 0 ? `${summary.avgSimScore}%` : 'Pending',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{card.label}</div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {summary.totalScans === 0 && !isDemoMode && (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111A2E] p-10 text-center">
          <FileBarChart2 className="w-10 h-10 mx-auto text-blue-600 dark:text-cyan-400 opacity-75" />
          <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-50">
            No reports generated yet.
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Analyze an email, header, or website URL to populate live security reports, or switch to Demo Mode to explore sample reports.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('email-scanner')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
            >
              <MailSearch className="w-3.5 h-3.5" />
              Scan an Email
            </button>
            <button
              type="button"
              onClick={() => onNavigate('website-scanner')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              Scan a Website
            </button>
            <button
              type="button"
              onClick={onEnterDemoMode}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-cyan-500/50 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Explore Demo
            </button>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                Email Inspection Breakdown
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Classification counts across {emailScans.length} analyzed emails
              </p>
            </div>
            <FileBarChart2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          </div>

          <div className="space-y-4">
            {[
              { label: 'Safe Emails', count: summary.safeEmails, color: 'bg-emerald-500' },
              {
                label: 'Suspicious Emails (Low / Medium)',
                count: summary.suspiciousEmails,
                color: 'bg-amber-500',
              },
              {
                label: 'High-Risk Emails (High / Critical)',
                count: summary.highRiskEmails,
                color: 'bg-red-500',
              },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {row.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                    {row.count}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all duration-300`}
                    style={{ width: `${Math.round((row.count / emailMax) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Website Scan Risk Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Structural risk distribution across {websiteScans.length} inspected URLs
            </p>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Low Risk Pattern', count: summary.safeWebsites, color: 'bg-emerald-500' },
              {
                label: 'Caution / Suspicious Structure',
                count: summary.cautionWebsites,
                color: 'bg-amber-500',
              },
              {
                label: 'High-Risk Phishing Pattern',
                count: summary.highRiskWebsites,
                color: 'bg-red-500',
              },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {row.label}
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                    {row.count}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${row.color} transition-all duration-300`}
                    style={{ width: `${Math.round((row.count / urlMax) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unified Scan History Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Local Scan History (Sanitized)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stores scan type, timestamp, sanitized input summary, score, and classification without retaining sensitive email body text
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
            {[
              { id: 'all' as HistoryFilter, label: 'All' },
              { id: 'email' as HistoryFilter, label: 'Email' },
              { id: 'website' as HistoryFilter, label: 'Website' },
              { id: 'header' as HistoryFilter, label: 'Header' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setHistoryFilter(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  historyFilter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {unifiedHistory.length === 0 ? (
          <div className="p-10 text-center">
            <FileBarChart2 className="w-8 h-8 mx-auto text-blue-600 dark:text-cyan-400 opacity-75" />
            <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {summary.totalScans === 0
                ? 'No reports generated yet.'
                : 'No scan history records match this filter.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('email-scanner')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
              >
                <MailSearch className="w-3.5 h-3.5" />
                Scan an Email
              </button>
              <button
                type="button"
                onClick={() => onNavigate('website-scanner')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                Scan a Website
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                  <th className="py-3 px-6">Scan Type</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Analyzed Input Summary</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4 text-right">Risk Score</th>
                  <th className="py-3 px-6">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {unifiedHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-6 whitespace-nowrap font-semibold text-slate-900 dark:text-slate-100">
                      {row.typeLabel}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {new Date(row.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 max-w-md truncate font-mono text-slate-700 dark:text-slate-300">
                      {row.inputSummary}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {row.isSampleDemo ? 'Sample Demo' : 'Session Scan'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {row.score}/100
                    </td>
                    <td
                      className={`py-3 px-6 whitespace-nowrap font-semibold ${
                        row.score >= 60
                          ? 'text-red-600 dark:text-red-400'
                          : row.score >= 15
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {row.classification}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
