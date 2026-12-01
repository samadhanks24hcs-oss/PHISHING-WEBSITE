import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Globe,
  Info,
  Lock,
  LockOpen,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { exportSingleScanPdf } from '../modules/reportExport';
import { analyzeWebsite, WEBSITE_PRESETS } from '../modules/websiteScanner';
import { WebsiteAnalysisResult } from '../modules/types';
import { RiskGauge } from './RiskGauge';

interface WebsiteScannerProps {
  isDemoMode: boolean;
  onScanComplete: (result: WebsiteAnalysisResult) => void;
  demoTrigger?: { presetId: string; nonce: number } | null;
}

export const WebsiteScanner: React.FC<WebsiteScannerProps> = ({
  isDemoMode,
  onScanComplete,
  demoTrigger,
}) => {
  const [urlInput, setUrlInput] = useState<string>(() =>
    isDemoMode ? WEBSITE_PRESETS[1].url : ''
  );
  const [result, setResult] = useState<WebsiteAnalysisResult | null>(null);
  const [isDemoRun, setIsDemoRun] = useState<boolean>(isDemoMode);
  const [presetHint, setPresetHint] = useState<string>('');
  const [lastScannedKey, setLastScannedKey] = useState<string>('');

  const runInspection = (targetUrl: string, markAsDemo = false) => {
    setPresetHint('');
    const signature = `${markAsDemo ? 'demo' : 'live'}::${targetUrl.trim()}`;
    const analysis = analyzeWebsite(targetUrl);
    const finalResult = markAsDemo ? { ...analysis, isSampleDemo: true } : analysis;
    setResult(finalResult);
    setIsDemoRun(markAsDemo);
    if ((!finalResult.parseError || finalResult.indicators.length > 0) && signature !== lastScannedKey) {
      setLastScannedKey(signature);
      onScanComplete(finalResult);
    }
  };

  useEffect(() => {
    if (demoTrigger) {
      const preset = WEBSITE_PRESETS.find((p) => p.id === demoTrigger.presetId) || WEBSITE_PRESETS[1];
      setUrlInput(preset.url);
      runInspection(preset.url, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoTrigger?.nonce]);

  useEffect(() => {
    if (!isDemoMode && isDemoRun) {
      setResult(null);
      setIsDemoRun(false);
      setUrlInput('');
      setLastScannedKey('');
      setPresetHint('');
    }
  }, [isDemoMode, isDemoRun]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runInspection(urlInput, isDemoMode);
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    exportSingleScanPdf({
      scanType: 'Website & URL Analysis',
      timestamp: result.timestamp,
      targetSummary: result.rawUrl,
      riskScore: result.riskScore,
      riskClassification: `${result.riskLevel} (${result.status})`,
      indicators: result.indicators,
      recommendations: result.recommendations,
      extraNotes: result.anatomy
        ? [
            `Hostname: ${result.anatomy.hostname} | Protocol: ${result.anatomy.protocol.toUpperCase()} | Registered Domain: ${result.anatomy.registeredDomain}`,
          ]
        : undefined,
    });
  };

  const mapTone = (score: number) => {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    if (score >= 35) return 'medium';
    if (score >= 15) return 'low';
    return 'safe';
  };

  return (
    <div className="space-y-6">
      {/* Input Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Fake Website & URL Security Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inspect any URL string locally for deceptive subdomains, raw IP hosts, Punycode IDN homographs, lookalike brand spelling, URL shorteners, encoded redirects, and protocol risks. PhishGuard never visits or fetches the entered URL.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label="Website URL to analyze"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter URL to inspect, e.g. https://login.example.com"
              className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#080D1A] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Analyze Website
          </button>
        </form>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Test Examples:
          </span>
          {WEBSITE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setUrlInput(preset.url);
                if (isDemoMode) {
                  runInspection(preset.url, true);
                } else {
                  setResult(null);
                  setIsDemoRun(false);
                  setPresetHint('Example URL loaded. Click "Analyze Website" to inspect it.');
                }
              }}
              title={preset.note}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-cyan-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {presetHint && (
          <div className="mt-3 p-2.5 rounded-lg border border-cyan-300 dark:border-cyan-800/60 bg-cyan-50/70 dark:bg-cyan-950/30 text-xs text-cyan-800 dark:text-cyan-300">
            {presetHint}
          </div>
        )}
      </div>

      {/* Mandatory Safety Truth Banner */}
      <div className="rounded-xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed space-y-1">
          <p>
            <strong className="font-semibold">Important Security Facts:</strong> An HTTPS padlock only indicates encrypted transit—it never guarantees a website is legitimate. Furthermore, local JavaScript URL parsing cannot verify live domain reputation, server certificates, or malware hosting.
          </p>
        </div>
      </div>

      {/* Results View */}
      {!result ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-10 text-center">
          <Globe className="w-10 h-10 mx-auto text-blue-600 dark:text-cyan-400 opacity-80" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-50">
            Enter a URL Above to Run Local Inspection
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
            Click <strong className="font-semibold text-slate-800 dark:text-slate-200">Analyze Website</strong> or pick one of the test examples to dissect the URL anatomy without making any network requests.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Score + Domain Anatomy */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
              {isDemoRun && (
                <div className="mb-3 text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                  Sample Demo Website Result (Educational Demonstration)
                </div>
              )}
              <RiskGauge
                score={result.riskScore}
                label={`${result.riskLevel} · ${result.status}`}
                tone={mapTone(result.riskScore)}
              />

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF Report
                </button>
              </div>

              {result.parseError && (
                <div className="mt-4 p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200">
                  {result.parseError}
                </div>
              )}
            </div>

            {result.anatomy && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-4">
                  Extracted Hostname & Domain Anatomy
                </h2>

                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Extracted Hostname</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right break-all">
                      {result.anatomy.hostname}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Protocol</dt>
                    <dd className="font-mono font-medium text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                      {result.anatomy.protocol === 'https' ? (
                        <Lock className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <LockOpen className="w-3.5 h-3.5 text-amber-500" />
                      )}
                      {result.anatomy.protocol.toUpperCase()}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Registered Domain</dt>
                    <dd className="font-mono font-semibold text-blue-600 dark:text-cyan-400 text-right break-all">
                      {result.anatomy.registeredDomain}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Subdomain(s)</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200 text-right break-all">
                      {result.anatomy.subdomains}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Top-Level Domain</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200">
                      {result.anatomy.tld !== '(none)' ? `.${result.anatomy.tld}` : '(none)'}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Host Type</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200">
                      {result.anatomy.isIpAddress ? 'Raw IP Address' : 'Domain Hostname'}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Punycode IDN</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200">
                      {result.anatomy.hasPunycode ? 'Yes (xn--)' : 'No'}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Path</dt>
                    <dd className="font-mono text-slate-800 dark:text-slate-200 text-right break-all">
                      {result.anatomy.path}
                    </dd>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">URL Length</dt>
                    <dd className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {result.anatomy.totalLength} chars
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>

          {/* Right: Indicators & Recommendations */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50 mb-3">
                Detected Warning Indicators ({result.indicators.length})
              </h2>

              {result.indicators.length === 0 ? (
                <div className="p-4 rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                    No structural URL phishing rules were triggered locally. Remember that clean-looking domains can still host deceptive content—always verify the exact site owner.
                  </div>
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

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2.5">
                Security Recommendations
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
        </div>
      )}
    </div>
  );
};
