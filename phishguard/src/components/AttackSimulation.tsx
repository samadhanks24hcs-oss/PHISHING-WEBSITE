import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Landmark,
  LockOpen,
  Play,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { evaluateSimulation, SIMULATION_SCENARIOS } from '../modules/simulation';
import { SimulationAttempt, SimulationScenario } from '../modules/types';

interface AttackSimulationProps {
  attempts: Record<string, SimulationAttempt>;
  onCompleteAttempt: (attempt: SimulationAttempt) => void;
}

export const AttackSimulation: React.FC<AttackSimulationProps> = ({
  attempts,
  onCompleteAttempt,
}) => {
  const [activeScenarioId, setActiveScenarioId] = useState<SimulationScenario['id']>('fake-login');
  const [startedMap, setStartedMap] = useState<Record<string, boolean>>({});
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>({});
  const [latestResultMap, setLatestResultMap] = useState<Record<string, SimulationAttempt | null>>({});

  const scenario =
    SIMULATION_SCENARIOS.find((s) => s.id === activeScenarioId) || SIMULATION_SCENARIOS[0];
  const isStarted = Boolean(startedMap[scenario.id]);
  const selectedIds = selectedMap[scenario.id] || [];
  const result = latestResultMap[scenario.id] ?? attempts[scenario.id] ?? null;
  const showResults = Boolean(latestResultMap[scenario.id]);

  const handleStart = () => {
    setStartedMap((prev) => ({ ...prev, [scenario.id]: true }));
    setLatestResultMap((prev) => ({ ...prev, [scenario.id]: null }));
    if (!selectedMap[scenario.id]) {
      setSelectedMap((prev) => ({ ...prev, [scenario.id]: [] }));
    }
  };

  const toggleIndicator = (id: string) => {
    if (showResults) return;
    setSelectedMap((prev) => {
      const current = prev[scenario.id] || [];
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      return { ...prev, [scenario.id]: next };
    });
  };

  const handleSubmitInspection = () => {
    const attempt = evaluateSimulation(scenario, selectedIds);
    setLatestResultMap((prev) => ({ ...prev, [scenario.id]: attempt }));
    onCompleteAttempt(attempt);
  };

  const handleRetry = () => {
    setSelectedMap((prev) => ({ ...prev, [scenario.id]: [] }));
    setLatestResultMap((prev) => ({ ...prev, [scenario.id]: null }));
    setStartedMap((prev) => ({ ...prev, [scenario.id]: true }));
  };

  const renderScenarioArtifact = (id: SimulationScenario['id']) => {
    if (id === 'fake-login') {
      return (
        <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#080D1A] overflow-hidden">
          {/* Mock Browser Chrome */}
          <div className="px-4 py-2.5 bg-slate-200 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-800 flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400/60" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400/60" />
            </div>
            <div className="flex-1 flex items-center gap-2 px-3 py-1 rounded bg-white dark:bg-[#0B1224] border border-slate-300 dark:border-slate-700 font-mono text-xs text-red-600 dark:text-red-400 overflow-x-auto">
              <LockOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">http://cloudvault-drive-auth.xyz/sso/login</span>
            </div>
          </div>

          {/* Fictional Login Page */}
          <div className="p-6 max-w-md mx-auto">
            <div className="p-3 rounded-lg bg-red-600/10 border border-red-500/40 text-xs font-medium text-red-700 dark:text-red-300 text-center mb-4">
              URGENT: Session expires in 03:45 — Re-authenticate now or lose unsaved files
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 space-y-4">
              <div className="text-center">
                <div className="text-base font-bold text-slate-900 dark:text-slate-50">
                  CloudVault Workspace SSO
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Fictional Sandbox Login Artifact (Inputs Disabled)
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Work Email
                  </div>
                  <input
                    type="text"
                    readOnly
                    value="alex.morgan@company.example"
                    className="w-full px-3 py-2 text-xs font-mono rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300"
                  />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Enter Corporate Password, 4-Digit Recovery PIN & Backup Code
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="Disabled in educational sandbox"
                    className="w-full px-3 py-2 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/60 text-slate-500"
                  />
                </div>
                <button
                  type="button"
                  disabled
                  className="w-full py-2 text-xs font-semibold rounded bg-blue-600/60 text-white cursor-not-allowed"
                >
                  Verify Session (Disabled in Sandbox)
                </button>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 text-center">
                <div>Need help? Contact support@cloudvau1t-helpdesk.top</div>
                <div>CloudVault Workspace · Privacy Policy · Terms</div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (id === 'fake-bank') {
      return (
        <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080D1A] overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs space-y-1">
            <div className="flex flex-wrap gap-x-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400">From:</span>
              <span className="font-mono text-slate-900 dark:text-slate-100">
                Meridian Security &lt;alerts@meridian-bank-security-notice.xyz&gt;
              </span>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Subject:</span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                Action Required: $1,840.00 Wire Transfer Pending (15 Minutes Left)
              </span>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <span className="font-semibold text-slate-500 dark:text-slate-400">Timestamp:</span>
              <span className="font-mono text-slate-600 dark:text-slate-300">14:22 UTC</span>
            </div>
          </div>

          <div className="p-6 text-sm text-slate-700 dark:text-slate-300 space-y-3 leading-relaxed">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <Landmark className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
              <span>Meridian National Bank (Fictional Training Entity)</span>
            </div>
            <p>Dear Valued Customer,</p>
            <p>
              An international outgoing wire transfer of <strong className="font-mono">$1,840.00</strong> has been queued on your checking account. You have <strong className="text-red-600 dark:text-red-400">15 minutes remaining to cancel</strong> before funds are permanently released.
            </p>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                Inert Link Preview:
              </div>
              <div className="font-mono text-blue-600 dark:text-cyan-400 break-all">
                http://198.51.100.18/meridian/cancel-wire
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              On the next screen, please enter your debit card PIN and 6-digit SMS OTP code to block the transfer immediately.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#080D1A] overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs space-y-1">
          <div className="flex flex-wrap gap-x-2">
            <span className="font-semibold text-slate-500 dark:text-slate-400">From:</span>
            <span className="font-mono text-slate-900 dark:text-slate-100">
              ApexTech Loyalty Desk &lt;winner-desk@apextech-promo-claim.top&gt;
            </span>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Subject:</span>
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              Congratulations! Claim Your $1,500 Executive Tech Bundle Today
            </span>
          </div>
        </div>

        <div className="p-6 text-sm text-slate-700 dark:text-slate-300 space-y-3 leading-relaxed">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            <Award className="w-4 h-4 text-amber-500" />
            <span>ApexTech Rewards Program (Fictional Training Entity)</span>
          </div>
          <p>
            Congratulations! You are today’s randomly selected <strong>$1,500 Tech Bundle</strong> winner in our annual member appreciation draw!
          </p>
          <p className="text-xs">
            To claim your shipment before the allocation expires, follow our shortened claim portal and pay a refundable <strong>$4.95 verification fee via credit card and confirm your Date of Birth</strong>:
          </p>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 font-mono text-xs text-blue-600 dark:text-cyan-400">
            Claim URL (Inert): https://rb.gy/win-apex-claim
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
            ApexTech Rewards · Manage email preferences
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header + Scenario Selector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Phishing Attack Simulation Lab
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Practice spotting credential traps, spoofed alerts, and reward scams in safe, fictional sandboxes. Zero real organizations are impersonated and no inputs are ever transmitted.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
            Completed: {Object.keys(attempts).length} / {SIMULATION_SCENARIOS.length} scenarios
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {SIMULATION_SCENARIOS.map((item) => {
            const isActive = item.id === scenario.id;
            const pastAttempt = attempts[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScenarioId(item.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isActive
                    ? 'border-blue-600 dark:border-cyan-500 bg-blue-50/60 dark:bg-slate-800/70'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.code} · {item.difficulty}</span>
                  {pastAttempt && (
                    <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      Best: {pastAttempt.score}%
                    </span>
                  )}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.title}
                </div>
                <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {item.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Simulation Workspace */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
              {scenario.code} · {scenario.category}
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
              {scenario.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {scenario.description}
            </p>
          </div>

          {!isStarted && (
            <button
              type="button"
              onClick={handleStart}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Start Simulation
            </button>
          )}
        </div>

        {/* Pre-start view vs active sandbox */}
        {!isStarted ? (
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong className="font-semibold text-slate-800 dark:text-slate-200">
                Simulation Briefing:
              </strong>{' '}
              {scenario.fictionalContext}
            </div>

            {renderScenarioArtifact(scenario.id)}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Start Simulation Inspection
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Artifact Preview */}
            <div className="lg:col-span-6 space-y-3">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Simulated Artifact Preview
              </div>
              {renderScenarioArtifact(scenario.id)}
            </div>

            {/* Interactive Checklist */}
            <div className="lg:col-span-6 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Select All Genuine Phishing Red Flags
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Careful: some items below are normal/benign UI elements included as realistic distractors.
                </p>
              </div>

              <div className="space-y-2.5">
                {scenario.indicators.map((ind) => {
                  const checked = selectedIds.includes(ind.id);
                  return (
                    <div
                      key={ind.id}
                      className={`rounded-lg border p-3.5 transition-colors ${
                        showResults
                          ? ind.isRedFlag
                            ? checked
                              ? 'border-emerald-500/60 bg-emerald-50/60 dark:bg-emerald-950/20'
                              : 'border-amber-500/60 bg-amber-50/60 dark:bg-amber-950/20'
                            : checked
                              ? 'border-red-500/60 bg-red-50/60 dark:bg-red-950/20'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-[#080D1A]'
                          : checked
                            ? 'border-blue-600 dark:border-cyan-500 bg-blue-50/60 dark:bg-slate-800/70'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#080D1A]'
                      }`}
                    >
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={showResults}
                          onChange={() => toggleIndicator(ind.id)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                            {ind.label}
                          </div>

                          {showResults && (
                            <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold">
                                {ind.isRedFlag ? (
                                  checked ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Correctly Identified Red Flag
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                                      <AlertTriangle className="w-3.5 h-3.5" />
                                      Missed Red Flag
                                    </span>
                                  )
                                ) : checked ? (
                                  <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                                    <XCircle className="w-3.5 h-3.5" />
                                    False Positive (Not a Phishing Indicator)
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                                    <ShieldAlert className="w-3.5 h-3.5" />
                                    Correctly Ignored Benign Element
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                                {ind.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      </label>
                    </div>
                  );
                })}
              </div>

              {!showResults ? (
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSubmitInspection}
                    className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors cursor-pointer"
                  >
                    Submit Inspection
                  </button>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {selectedIds.length} selected
                  </span>
                </div>
              ) : (
                result && (
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080D1A] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Scenario Awareness Score
                        </div>
                        <div className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-cyan-400">
                          {result.score}%
                        </div>
                      </div>
                      <div className="text-right text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 space-y-0.5">
                        <div>
                          Red flags spotted: {result.correctRedFlags} / {result.totalRedFlags}
                        </div>
                        <div>False positives: {result.falsePositives}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Retry Scenario
                      </button>
                      {SIMULATION_SCENARIOS.map((s) =>
                        s.id !== scenario.id ? (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setActiveScenarioId(s.id)}
                            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                          >
                            Try {s.code}
                          </button>
                        ) : null
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* Final Simulation Report Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#111A2E] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              Final Simulation Readiness Report
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Consolidated performance across all three sandboxed phishing simulation scenarios
            </p>
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-blue-600 dark:text-cyan-400">
            {Object.keys(attempts).length > 0
              ? `Overall Average: ${Math.round(
                  Object.values(attempts).reduce((acc, a) => acc + a.score, 0) /
                    Object.values(attempts).length
                )}%`
              : 'No scenarios completed yet'}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SIMULATION_SCENARIOS.map((item) => {
            const att = attempts[item.id];
            return (
              <div
                key={item.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#080D1A] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {item.code}: {item.title}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {att ? `${att.score}%` : 'Pending'}
                  </span>
                </div>
                {att ? (
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Red flags: {att.correctRedFlags}/{att.totalRedFlags} · False positives:{' '}
                    {att.falsePositives}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveScenarioId(item.id)}
                    className="text-xs font-medium text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
                  >
                    Launch {item.code}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
