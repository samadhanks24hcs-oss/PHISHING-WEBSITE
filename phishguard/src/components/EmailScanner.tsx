import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  MailSearch,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { analyzeEmail, EMAIL_PRESETS, EmailScanInput } from '../modules/emailScanner';
import { exportSingleScanPdf } from '../modules/reportExport';
import { EmailAnalysisResult, FileAnalysisResult } from '../modules/types';
import { FileAttachmentScanner } from './FileAttachmentScanner';
import { RiskGauge } from './RiskGauge';

interface EmailScannerProps {
  isDemoMode: boolean;
  onScanComplete: (result: EmailAnalysisResult) => void;
  demoTrigger?: { presetId: string; nonce: number } | null;
}

const EMPTY_INPUT: EmailScanInput = {
  sender: '',
  subject: '',
  content: '',
  linksText: '',
};

export const EmailScanner: React.FC<EmailScannerProps> = ({
  isDemoMode,
  onScanComplete,
  demoTrigger,
}) => {
  const [form, setForm] = useState<EmailScanInput>(() =>
    isDemoMode ? EMAIL_PRESETS[2].data : EMPTY_INPUT
  );
  const [result, setResult] = useState<EmailAnalysisResult | null>(null);
  const [fileResult, setFileResult] = useState<FileAnalysisResult | null>(null);
  const [isDemoRun, setIsDemoRun] = useState<boolean>(isDemoMode);
  const [presetHint, setPresetHint] = useState<string>('');
  const [lastScannedKey, setLastScannedKey] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const runEmailScan = (inputData: EmailScanInput, markAsDemo = false) => {
    if (!inputData.sender.trim() && !inputData.subject.trim() && !inputData.content.trim()) {
      setErrorMsg('Please enter at least a sender address, subject, or email content to analyze.');
      return;
    }
    setErrorMsg('');
    setPresetHint('');
    const signature = `${markAsDemo ? 'demo' : 'live'}::${inputData.sender.trim()}|${inputData.subject.trim()}|${inputData.content.trim()}|${inputData.linksText.trim()}`;
    const analysis = analyzeEmail(inputData);
    const finalResult = markAsDemo ? { ...analysis, isSampleDemo: true } : analysis;
    setResult(finalResult);
    setIsDemoRun(markAsDemo);
    if (signature !== lastScannedKey) {
      setLastScannedKey(signature);
      onScanComplete(finalResult);
    }
  };

  useEffect(() => {
    if (demoTrigger) {
      const preset = EMAIL_PRESETS.find((p) => p.id === demoTrigger.presetId) || EMAIL_PRESETS[2];
      setForm(preset.data);
      runEmailScan(preset.data, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoTrigger?.nonce]);

  useEffect(() => {
    if (!isDemoMode && isDemoRun) {
      setResult(null);
      setIsDemoRun(false);
      setForm(EMPTY_INPUT);
      setLastScannedKey('');
      setPresetHint('');
    }
  }, [isDemoMode, isDemoRun]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    runEmailScan(form, isDemoMode);
  };

  const handleLoadPreset = (data: EmailScanInput) => {
    setForm(data);
    setErrorMsg('');
    if (isDemoMode) {
      runEmailScan(data, true);
    } else {
      setResult(null);
      setIsDemoRun(false);
      setPresetHint('Example loaded into form. Click "Analyze Email" below to run the scan.');
    }
  };

  const handleClear = () => {
    setForm(EMPTY_INPUT);
    setResult(null);
    setIsDemoRun(false);
    setErrorMsg('');
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    exportSingleScanPdf({
      scanType: 'Email Phishing Analysis',
      timestamp: result.timestamp,
      targetSummary: result.sanitizedSummary,
      riskScore: result.riskScore,
      riskClassification: result.riskLevel,
      indicators: result.indicators,
      recommendations: result.recommendations,
      extraNotes:
        result.extractedLinks.length > 0
          ? [`Extracted Links: ${result.extractedLinks.join(', ')}`]
          : undefined,
    });
  };

  const mapTone = (level: EmailAnalysisResult['riskLevel']) => {
    if (level === 'Critical') return 'critical';
    if (level === 'High') return 'high';
    if (level === 'Medium') return 'medium';
    if (level === 'Low') return 'low';
    return 'safe';
  };

  return (
    <div className="space-y-6">
      {/* Header + 3 Ready-Made Examples */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Email Phishing Detection Analyzer
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Inspect sender domains, brand mismatches, social engineering urgency, credential harvesting lures, embedded links, and risky attachments locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {EMAIL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.data)}
                title={preset.description}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-cyan-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="email-sender"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Sender Email Address
            </label>
            <input
              id="email-sender"
              type="text"
              value={form.sender}
              onChange={(e) => setForm({ ...form, sender: e.target.value })}
              placeholder="e.g. Support <alerts@paypa1-support.xyz>"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="email-subject"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Email Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Urgent: Verify your account within 24 hours"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="email-content"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Email Content
            </label>
            <textarea
              id="email-content"
              rows={7}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Paste the full email body here..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
            />
          </div>

          <div>
            <label
              htmlFor="email-links"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Links Contained in Email (optional — URLs in body are also auto-extracted)
            </label>
            <textarea
              id="email-links"
              rows={2}
              value={form.linksText}
              onChange={(e) => setForm({ ...form, linksText: e.target.value })}
              placeholder="https://example.com/verify"
              className="w-full px-3.5 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {presetHint && (
            <div className="p-3 rounded-lg border border-cyan-300 dark:border-cyan-800/60 bg-cyan-50/70 dark:bg-cyan-950/30 text-xs text-cyan-800 dark:text-cyan-300">
              {presetHint}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MailSearch className="w-4 h-4" />
              Analyze Email
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Clear Form
            </button>
          </div>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-6 space-y-4">
          {!result ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-8 text-center">
              <MailSearch className="w-10 h-10 mx-auto text-blue-600 dark:text-cyan-400 opacity-80" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
                Ready for Heuristic Email Inspection
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Paste email details or load one of the three examples above, then click <strong className="font-semibold text-slate-800 dark:text-slate-200">Analyze Email</strong> to run a scan.
              </p>
              <div className="mt-6 text-left border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
                <div className="font-semibold text-slate-700 dark:text-slate-300">
                  10-Point Weighted Heuristic Coverage:
                </div>
                <p>
                  Suspicious sender syntax · Brand/domain mismatch · Threatening urgency · Credential/OTP requests · Malicious URLs · URL shorteners · Brand typosquatting · Risky attachments · Financial bait · Social engineering supporting cues
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  {isDemoRun && (
                    <div className="mb-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Sample Demo Email Result (Educational Demonstration)
                    </div>
                  )}
                  <RiskGauge
                    score={result.riskScore}
                    label={`${result.riskLevel} Risk`}
                    tone={mapTone(result.riskLevel)}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF Report
                </button>
              </div>

              {/* Extracted Links Summary */}
              {result.extractedLinks.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Extracted Links Inspected ({result.extractedLinks.length})
                  </div>
                  <div className="space-y-1.5">
                    {result.extractedLinks.map((link, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300 break-all"
                      >
                        {link}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Identified Warning Signs */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Identified Warning Signs & Weighted Breakdown ({result.indicators.length})
                </h3>

                {result.indicators.length === 0 ? (
                  <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      No common phishing rules triggered on the provided text. Always remain cautious with unexpected requests, as sophisticated social engineering may avoid obvious keywords.
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.indicators.map((ind) => {
                      const isHigh = ind.severity === 'high';
                      const isMed = ind.severity === 'medium';
                      return (
                        <div
                          key={ind.id}
                          className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {isHigh ? (
                                <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                              ) : isMed ? (
                                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                              ) : (
                                <Info className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                              )}
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {ind.title}
                              </span>
                            </div>
                            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                              {ind.category} · +{ind.points} pts
                            </span>
                          </div>
                          <div className="mt-2 font-mono text-xs text-slate-700 dark:text-cyan-300 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded break-all">
                            Evidence: {ind.evidence}
                          </div>
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {ind.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recommended Safety Actions */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2.5">
                  Recommended Security Actions
                </h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Educational Heuristic Disclaimer */}
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  Educational Heuristic Notice:
                </strong>{' '}
                This analyzer executes deterministic JavaScript rules locally inside your browser for cybersecurity education. Only sanitized summary metadata (never email body text) is saved to local scan history.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* File & Attachment Security Scanner Section */}
      <FileAttachmentScanner onResultChange={setFileResult} />

      {/* Combined Educational Email Security Report (shown when both email & attachment are analyzed) */}
      {result && fileResult && (
        <div className="rounded-xl border border-cyan-500/40 bg-white dark:bg-[#111A2E] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                Combined Educational Email Security Report
              </div>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-50">
                Unified Email, URL &amp; Attachment Risk Assessment
              </h2>
            </div>

            {(() => {
              const combinedScore = Math.min(
                100,
                Math.max(result.riskScore, fileResult.riskScore) +
                  Math.round(Math.min(result.riskScore, fileResult.riskScore) * 0.25)
              );
              const combinedLabel =
                combinedScore >= 80
                  ? 'Critical Combined Risk'
                  : combinedScore >= 60
                    ? 'High Combined Risk'
                    : combinedScore >= 35
                      ? 'Medium Combined Risk'
                      : combinedScore >= 15
                        ? 'Low Combined Risk'
                        : 'Low / Safe-looking Pattern';

              const linkIndicators = result.indicators.filter(
                (i) =>
                  i.category.toLowerCase().includes('url') ||
                  i.category.toLowerCase().includes('link') ||
                  i.category.toLowerCase().includes('brand')
              );
              const urlRiskScore = Math.min(
                100,
                linkIndicators.reduce((acc, item) => acc + item.points, 0)
              );

              return (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      exportSingleScanPdf({
                        scanType: 'Email Phishing Analysis',
                        timestamp: new Date().toISOString(),
                        targetSummary: `${result.sanitizedSummary} + Attachment: ${fileResult.sanitizedFileName}`,
                        riskScore: combinedScore,
                        riskClassification: combinedLabel,
                        indicators: [...result.indicators, ...fileResult.indicators],
                        recommendations: [
                          ...result.recommendations,
                          ...fileResult.recommendations,
                        ],
                        extraNotes: [
                          `Email Content Risk: ${result.riskScore}/100 (${result.riskLevel})`,
                          `URL Risk: ${urlRiskScore}/100 (${result.extractedLinks.length} extracted link(s))`,
                          `Attachment Risk: ${fileResult.riskScore}/100 (${fileResult.riskLevel}) — ${fileResult.sanitizedFileName} [SHA-256: ${fileResult.sha256Hash}]`,
                          `Overall Educational Assessment: ${combinedScore}/100 (${combinedLabel})`,
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Combined PDF Report
                  </button>
                </>
              );
            })()}
          </div>

          {(() => {
            const linkIndicators = result.indicators.filter(
              (i) =>
                i.category.toLowerCase().includes('url') ||
                i.category.toLowerCase().includes('link') ||
                i.category.toLowerCase().includes('brand')
            );
            const urlRiskScore = Math.min(
              100,
              linkIndicators.reduce((acc, item) => acc + item.points, 0)
            );
            const combinedScore = Math.min(
              100,
              Math.max(result.riskScore, fileResult.riskScore) +
                Math.round(Math.min(result.riskScore, fileResult.riskScore) * 0.25)
            );
            const overallLabel =
              combinedScore >= 80
                ? 'Critical Risk'
                : combinedScore >= 60
                  ? 'High Risk'
                  : combinedScore >= 35
                    ? 'Medium Risk'
                    : combinedScore >= 15
                      ? 'Low Risk'
                      : 'Safe-looking';

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Email Content Risk
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                    {result.riskScore}/100
                  </div>
                  <div className="mt-1 text-xs font-medium text-cyan-700 dark:text-cyan-400">
                    {result.riskLevel}
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    URL / Link Risk
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                    {urlRiskScore}/100
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {result.extractedLinks.length} link(s) inspected
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Attachment Risk
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                    {fileResult.riskScore}/100
                  </div>
                  <div className="mt-1 text-xs font-medium text-cyan-700 dark:text-cyan-400 truncate" title={fileResult.sanitizedFileName}>
                    {fileResult.riskLevel} · {fileResult.sanitizedFileName}
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-cyan-500/40 bg-cyan-500/10">
                  <div className="text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                    Overall Assessment
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {combinedScore}/100
                  </div>
                  <div className="mt-1 text-xs font-semibold text-cyan-800 dark:text-cyan-300">
                    {overallLabel}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
