import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  Info,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { analyzeEmailHeaders, HEADER_PRESETS } from '../modules/headerAnalyzer';
import { exportSingleScanPdf } from '../modules/reportExport';
import { HeaderAnalysisResult, HeaderAuthStatus } from '../modules/types';
import { RiskGauge } from './RiskGauge';

interface HeaderAnalyzerProps {
  isDemoMode: boolean;
  onScanComplete: (result: HeaderAnalysisResult) => void;
  demoTrigger?: { presetId: string; nonce: number } | null;
}

export const HeaderAnalyzer: React.FC<HeaderAnalyzerProps> = ({
  isDemoMode,
  onScanComplete,
  demoTrigger,
}) => {
  const [rawHeader, setRawHeader] = useState<string>(() =>
    isDemoMode ? HEADER_PRESETS[1].rawHeader : ''
  );
  const [result, setResult] = useState<HeaderAnalysisResult | null>(null);
  const [isDemoRun, setIsDemoRun] = useState<boolean>(isDemoMode);
  const [presetHint, setPresetHint] = useState<string>('');
  const [lastScannedKey, setLastScannedKey] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const runAnalysis = (text: string, markAsDemo = false) => {
    if (!text.trim()) {
      setErrorMsg('Please paste raw email header text or select an example header first.');
      return;
    }
    setErrorMsg('');
    setPresetHint('');
    const signature = `${markAsDemo ? 'demo' : 'live'}::${text.trim()}`;
    const analysis = analyzeEmailHeaders(text);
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
      const preset = HEADER_PRESETS.find((p) => p.id === demoTrigger.presetId) || HEADER_PRESETS[1];
      setRawHeader(preset.rawHeader);
      runAnalysis(preset.rawHeader, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoTrigger?.nonce]);

  useEffect(() => {
    if (!isDemoMode && isDemoRun) {
      setResult(null);
      setIsDemoRun(false);
      setRawHeader('');
      setLastScannedKey('');
      setPresetHint('');
    }
  }, [isDemoMode, isDemoRun]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runAnalysis(rawHeader, isDemoMode);
  };

  const handleLoadPreset = (raw: string) => {
    setRawHeader(raw);
    setErrorMsg('');
    if (isDemoMode) {
      runAnalysis(raw, true);
    } else {
      setResult(null);
      setIsDemoRun(false);
      setPresetHint('Example headers loaded. Click "Analyze Headers" below to inspect them.');
    }
  };

  const handleClear = () => {
    setRawHeader('');
    setResult(null);
    setErrorMsg('');
    setPresetHint('');
    setIsDemoRun(false);
  };

  const mapTone = (level: HeaderAnalysisResult['riskLevel']) => {
    if (level === 'Critical') return 'critical';
    if (level === 'High') return 'high';
    if (level === 'Medium') return 'medium';
    if (level === 'Low') return 'low';
    return 'safe';
  };

  const renderAuthBadge = (status: HeaderAuthStatus) => {
    if (status === 'PASS') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          PASS
        </span>
      );
    }
    if (status === 'FAIL') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
          <XCircle className="w-4 h-4" />
          FAIL
        </span>
      );
    }
    if (status === 'SOFTFAIL' || status === 'NONE') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Info className="w-4 h-4" />
        UNAVAILABLE
      </span>
    );
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    exportSingleScanPdf({
      scanType: 'Email Header Analysis',
      timestamp: result.timestamp,
      targetSummary: `From: ${result.fromAddress} | Reply-To: ${result.replyToAddress}`,
      riskScore: result.riskScore,
      riskClassification: result.riskLevel,
      indicators: result.indicators,
      recommendations: result.recommendations,
      extraNotes: result.authChecks.map(
        (c) => `${c.mechanism}: ${c.status} — ${c.detail}`
      ),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header + Example Presets */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Email Header Analyzer
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Paste raw email headers to inspect From, Reply-To, Return-Path, Received relay hops, and SPF/DKIM/DMARC outcomes reported in Authentication-Results.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {HEADER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.rawHeader)}
                title={preset.description}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-cyan-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Offline Analysis Honesty Banner */}
      <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
          <strong className="font-semibold">Offline Header Inspection Only:</strong> PhishGuard does not perform live DNS lookups or verify mail-server signatures externally. It evaluates only the fields contained in the pasted header text and marks omitted checks as UNAVAILABLE.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="raw-email-headers"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Raw Email Header Text
            </label>
            <textarea
              id="raw-email-headers"
              rows={13}
              value={rawHeader}
              onChange={(e) => setRawHeader(e.target.value)}
              placeholder="Paste raw headers here (From:, Reply-To:, Return-Path:, Received:, Authentication-Results: ...)"
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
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

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" />
              Analyze Headers
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
          </div>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-10 text-center">
              <FileCode2 className="w-10 h-10 mx-auto text-blue-600 dark:text-cyan-400 opacity-80" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
                Ready for Email Header Inspection
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Paste raw header text or select an example above, then click <strong className="font-semibold text-slate-800 dark:text-slate-200">Analyze Headers</strong> to run inspection.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                  {isDemoRun && (
                    <div className="mb-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                      Sample Demo Header Result (Educational Demonstration)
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

              {result.malformedWarning && (
                <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200">
                  {result.malformedWarning}
                </div>
              )}

              {/* SPF / DKIM / DMARC Grid */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Supplied Authentication Outcomes (SPF · DKIM · DMARC)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {result.authChecks.map((chk) => (
                    <div
                      key={chk.mechanism}
                      className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                          {chk.mechanism}
                        </span>
                        {renderAuthBadge(chk.status)}
                      </div>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {chk.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Extracted Key Fields */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2.5">
                  Parsed Header Fields
                </h3>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#080D1A] px-4">
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-slate-500 dark:text-slate-400">From</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 break-all sm:text-right">
                      {result.fromAddress}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-slate-500 dark:text-slate-400">Reply-To</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 break-all sm:text-right">
                      {result.replyToAddress}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-slate-500 dark:text-slate-400">Return-Path</dt>
                    <dd className="font-mono text-slate-900 dark:text-slate-100 break-all sm:text-right">
                      {result.returnPathAddress}
                    </dd>
                  </div>
                  <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <dt className="font-semibold text-slate-500 dark:text-slate-400">Received Hops</dt>
                    <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {result.receivedHops.length} hop(s) parsed
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Received Relay Chain */}
              {result.receivedHops.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Mail Relay Path (Received Headers)
                  </h3>
                  <div className="space-y-1.5">
                    {result.receivedHops.map((hop, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] font-mono text-[11px] text-slate-700 dark:text-slate-300 break-all"
                      >
                        Hop {idx + 1}: {hop}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Header Warning Indicators ({result.indicators.length})
                </h3>
                {result.indicators.length === 0 ? (
                  <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                      All supplied authentication checks passed and sender domains align cleanly.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {result.indicators.map((ind) => (
                      <div
                        key={ind.id}
                        className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {ind.severity === 'high' ? (
                              <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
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
                          {ind.evidence}
                        </div>
                        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ind.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommendations */}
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
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
